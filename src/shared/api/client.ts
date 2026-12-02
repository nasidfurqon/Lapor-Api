/**
 * ApiClient «boundary» — class-UC-01. Satu-satunya jalan ke REST API tim web (CLAUDE.md §4).
 * - base URL dari VITE_API_BASE_URL, atau API tiruan bila VITE_API_MODE=mock (research R-08)
 * - batas waktu REQUEST_TIMEOUT_MS (research R-07)
 * - non-2xx → ApiError(status, fieldErrors, message); gagal terhubung / batas waktu → NetworkError
 * - UC-02: token sesi dipasang lewat setTokenProvider(); respons 401 pada path selain
 *   /auth/login memanggil handler dari setUnauthorizedHandler() (spec *a, research R-09)
 * - UC-03: POST /reports multipart (FormData) dengan batas waktu unggah sendiri; 422 code
 *   out_of_area → OutOfAreaError (spec 8a, research R-13)
 * - UC-05: GET /reports/mine dan GET /reports/{no} (contracts/get-reports-mine.md,
 *   get-report-detail.md); posisi petugas tidak pernah dibaca (BR-14)
 * - UC-07: POST /devices dan GET /notifications (specs/007-uc07-notifikasi/contracts/post-devices.md,
 *   get-notifications.md); token perangkat tidak pernah masuk log atau pesan galat (FR-012)
 * - UC-08: GET /assignments dan GET /incidents/{id} (specs/008-uc08-tugas-petugas/contracts/
 *   get-assignments.md, get-incident-detail.md); nomor HP pelapor tidak pernah dibaca (NFR-09)
 * - UC-09: PATCH /incidents/{id}/status (specs/009-uc09-ubah-status/contracts/patch-incident-status.md)
 * Tidak ada log isi permintaan/respons (FR-010, constitution VI).
 */
import { API_BASE_URL, API_MODE, REPORT_UPLOAD_TIMEOUT_MS, REQUEST_TIMEOUT_MS } from '../config';
import { ApiError, FieldError, NetworkError, OutOfAreaError } from './errors';
import { handleMockRequest } from './mock';
import {
	INCIDENT_STATUS_VALUES,
	LOGIN_ROLE_VALUES,
	LoginResult,
	NOTIFICATION_EVENT_VALUES,
	PRIORITY_VALUES,
	REGISTRATION_API_FIELDS,
	REJECTION_REASON_VALUES,
	RejectionReason,
	ReportResult,
	type CitizenRegistrationData,
	type IncidentDetailData,
	type IncidentStatus,
	type LoginRequestData,
	type NotificationData,
	type Priority,
	type ReportDetailData,
	type ReportSubmissionData,
	type ReportSummaryData,
	type StatusHistoryData,
	type TaskData
} from './types';

/** Path masuk: 401 di sini berarti kredensial salah (4a), bukan sesi berakhir (*a). */
const LOGIN_PATH = '/auth/login';
const REGISTER_PATH = '/auth/register';
const REPORTS_PATH = '/reports';
/** UC-05: daftar laporan milik Warga; tanpa parameter status (saringan di aplikasi, research R-06 / P-4). */
const REPORTS_MINE_PATH = '/reports/mine';
/** UC-07: pendaftaran token perangkat (contracts/post-devices.md). */
const DEVICES_PATH = '/devices';
/** UC-07: daftar notifikasi milik akun yang masuk (contracts/get-notifications.md). */
const NOTIFICATIONS_PATH = '/notifications';
/** UC-08: daftar kejadian yang ditugaskan/didisposisikan (contracts/get-assignments.md). */
const ASSIGNMENTS_PATH = '/assignments';
/** UC-08: detail kejadian untuk Petugas (contracts/get-incident-detail.md). */
const INCIDENTS_PATH = '/incidents';

/** Kode galat 422 untuk lokasi di luar Kabupaten Sekadau (contracts/post-reports.md). */
const OUT_OF_AREA_CODE = 'out_of_area';

/** Permintaan tanpa header Authorization (contracts/post-auth-login.md, T039). */
const UNAUTHENTICATED_PATHS: readonly string[] = [LOGIN_PATH, REGISTER_PATH];

interface RawResponse {
	status: number;
	body: unknown;
}

interface LoginBody {
	token?: unknown;
	peran?: unknown;
	user_id?: unknown;
}

interface ReportBody {
	report_no?: unknown;
	status?: unknown;
	is_duplicate?: unknown;
	main_report_no?: unknown;
}

/** Item GET /reports/mine (contracts/get-reports-mine.md). */
interface ReportSummaryBody {
	report_no?: unknown;
	foto_url?: unknown;
	waktu?: unknown;
	status?: unknown;
	main_report_no?: unknown;
}

/** Balikan GET /reports/{no} (contracts/get-report-detail.md). */
interface ReportDetailBody extends ReportSummaryBody {
	foto_urls?: unknown;
	lat?: unknown;
	lng?: unknown;
	akurasi?: unknown;
	keterangan?: unknown;
	alasan_tolak?: unknown;
	catatan_admin?: unknown;
	petugas_polres?: unknown;
	riwayat?: unknown;
	/** UC-10 (contracts/get-report-detail-uc10.md) */
	incident_id?: unknown;
	konfirmasi_selesai?: unknown;
}

/** Item GET /notifications (contracts/get-notifications.md). */
interface NotificationBody {
	id?: unknown;
	judul?: unknown;
	isi?: unknown;
	waktu?: unknown;
	jenis?: unknown;
	incident_id?: unknown;
	report_no?: unknown;
	recipient_id?: unknown;
}

/** Item GET /assignments (contracts/get-assignments.md). */
interface AssignmentBody {
	incident_id?: unknown;
	main_report_no?: unknown;
	status?: unknown;
	prioritas?: unknown;
	waktu_ditugaskan?: unknown;
}

/** Balikan GET /incidents/{id} (contracts/get-incident-detail.md). Field lain (mis. nomor HP) tidak dibaca. */
interface IncidentDetailBody {
	incident_id?: unknown;
	main_report_no?: unknown;
	status?: unknown;
	prioritas?: unknown;
	foto_urls?: unknown;
	waktu?: unknown;
	lat?: unknown;
	lng?: unknown;
	akurasi?: unknown;
	keterangan?: unknown;
	riwayat?: unknown;
	penugasan_ditarik?: unknown;
}

interface ErrorBody {
	code?: unknown;
	message?: unknown;
	errors?: Record<string, unknown>;
}

export class ApiClient {
	private tokenProvider?: () => string | null;
	private unauthorizedHandler?: () => void;

	/** UC-02 (PL): penyedia token sesi untuk header Authorization. */
	setTokenProvider(provider: () => string | null): void {
		this.tokenProvider = provider;
	}

	/** UC-02 (PL): dipanggil saat respons 401 pada permintaan selain POST /auth/login (*a). */
	setUnauthorizedHandler(handler: () => void): void {
		this.unauthorizedHandler = handler;
	}

	/** UC-02 langkah 3–4: POST /auth/login (contracts/post-auth-login.md). */
	async postLogin(credentials: LoginRequestData): Promise<LoginResult> {
		const { body } = await this.request('POST', LOGIN_PATH, {
			no_hp: credentials.phoneNumber,
			kata_sandi: credentials.password
		});
		const loginBody = (body ?? {}) as LoginBody;
		const token = typeof loginBody.token === 'string' ? loginBody.token : '';
		const peran = loginBody.peran;
		const role =
			typeof peran === 'string' && Object.hasOwn(LOGIN_ROLE_VALUES, peran)
				? LOGIN_ROLE_VALUES[peran]
				: null;

		// user_id: string tak kosong, atau angka hingga → string (UC-04 R-06; contracts/post-auth-login-user-id.md)
		const rawUserId = loginBody.user_id;
		const userId =
			typeof rawUserId === 'string'
				? rawUserId
				: typeof rawUserId === 'number' && Number.isFinite(rawUserId)
					? String(rawUserId)
					: '';

		// Token tidak sah, peran tidak dikenal, atau user_id kosong → role null → 4d (UC-02 FR-003b)
		return new LoginResult(token, token === '' || userId === '' ? null : role, userId);
	}

	/**
	 * UC-03 langkah 7–8: POST /reports multipart (contracts/post-reports.md).
	 * 2xx tanpa report_no atau dengan status tidak dikenal → ApiError (8c, respons tak terduga).
	 */
	async postReport(data: ReportSubmissionData): Promise<ReportResult> {
		const form = new FormData();
		form.append('foto', data.photo, 'report.jpg');
		form.append('lat', String(data.latitude));
		form.append('lng', String(data.longitude));
		form.append('akurasi', String(data.accuracyM));
		form.append('waktu', toIsoWithOffset(data.reportedAt));
		form.append('keterangan', data.description);
		form.append('device_report_id', data.deviceReportId);

		const { status, body } = await this.request(
			'POST',
			REPORTS_PATH,
			form,
			REPORT_UPLOAD_TIMEOUT_MS
		);
		const reportBody = (body ?? {}) as ReportBody;
		const reportNumber = typeof reportBody.report_no === 'string' ? reportBody.report_no : '';
		const rawStatus = typeof reportBody.status === 'string' ? reportBody.status : '';
		const incidentStatus = Object.hasOwn(INCIDENT_STATUS_VALUES, rawStatus)
			? INCIDENT_STATUS_VALUES[rawStatus]
			: undefined;
		if (reportNumber === '' || incidentStatus === undefined) throw new ApiError(status);

		const mainReportNumber =
			typeof reportBody.main_report_no === 'string' && reportBody.main_report_no !== ''
				? reportBody.main_report_no
				: reportNumber;
		return new ReportResult(
			reportNumber,
			incidentStatus,
			reportBody.is_duplicate === true,
			mainReportNumber
		);
	}

	postRegistration(citizen: CitizenRegistrationData): Promise<void> {
		return this.request('POST', REGISTER_PATH, {
			nama: citizen.name,
			no_hp: citizen.phoneNumber,
			alamat: citizen.address,
			kata_sandi: citizen.password
		}).then(() => undefined);
	}

	/**
	 * UC-05 langkah 2: GET /reports/mine (contracts/get-reports-mine.md).
	 * RHS -> API : getMyReports(). Item tanpa report_no atau dengan status tidak dikenal dilewati;
	 * body tanpa larik `data` → ApiError (respons tak terduga, 2b).
	 */
	async getMyReports(): Promise<ReportSummaryData[]> {
		const { status, body } = await this.request('GET', REPORTS_MINE_PATH);
		const data = (body as { data?: unknown } | null)?.data;
		if (!Array.isArray(data)) throw new ApiError(status);

		const reports: ReportSummaryData[] = [];
		for (const item of data) {
			const raw = (item ?? {}) as ReportSummaryBody;
			const reportNumber = toText(raw.report_no);
			const incidentStatus = toIncidentStatus(raw.status);
			const reportedAt = toDate(raw.waktu);
			if (reportNumber === '' || incidentStatus === null || reportedAt === null) continue;
			reports.push({
				reportNumber,
				photoUrl: toText(raw.foto_url),
				reportedAt,
				status: incidentStatus,
				mainReportNumber: toText(raw.main_report_no) || reportNumber
			});
		}
		return reports;
	}

	/**
	 * UC-05 langkah 4–5: GET /reports/{no} (contracts/get-report-detail.md).
	 * RHS -> API : getReportDetail(reportNumber). Respons yang tidak memenuhi kontrak → ApiError (4a).
	 * Hanya nama Petugas Polres yang dibaca; posisi dan kontak diabaikan (BR-14).
	 */
	async getReportDetail(reportNumber: string): Promise<ReportDetailData> {
		const { status, body } = await this.request(
			'GET',
			`${REPORTS_PATH}/${encodeURIComponent(reportNumber)}`
		);
		const raw = (body ?? {}) as ReportDetailBody;
		const number = toText(raw.report_no);
		const incidentStatus = toIncidentStatus(raw.status);
		const reportedAt = toDate(raw.waktu);
		const photoUrls = Array.isArray(raw.foto_urls)
			? raw.foto_urls.filter((url): url is string => typeof url === 'string' && url !== '')
			: [];
		const statusHistory = toStatusHistory(raw.riwayat);
		if (
			number === '' ||
			incidentStatus === null ||
			reportedAt === null ||
			typeof raw.lat !== 'number' ||
			typeof raw.lng !== 'number' ||
			photoUrls.length === 0 ||
			statusHistory.length === 0
		) {
			throw new ApiError(status);
		}

		const rawReason = raw.alasan_tolak;
		const rejectionReason =
			typeof rawReason === 'string'
				? Object.hasOwn(REJECTION_REASON_VALUES, rawReason)
					? REJECTION_REASON_VALUES[rawReason]
					: RejectionReason.other
				: null;
		const officer = (raw.petugas_polres ?? null) as { nama?: unknown } | null;

		return {
			reportNumber: number,
			photoUrls,
			reportedAt,
			latitude: raw.lat,
			longitude: raw.lng,
			accuracyM: typeof raw.akurasi === 'number' ? raw.akurasi : 0,
			description: toText(raw.keterangan),
			status: incidentStatus,
			mainReportNumber: toText(raw.main_report_no) || number,
			rejectionReason,
			adminNote: toText(raw.catatan_admin) || null,
			policeOfficerName: toText(officer?.nama) || null,
			statusHistory,
			// UC-10: longgar — data tidak lengkap tidak melempar ApiError (FR-014, research R-04)
			incidentId: toText(raw.incident_id),
			hasCloseConfirmation: raw.konfirmasi_selesai !== false
		};
	}

	/**
	 * UC-07 prasyarat sesi + langkah 1: POST /devices (contracts/post-devices.md; FR-001a).
	 * PNS -> API : registerDevice(deviceToken). Non-2xx → ApiError; 401 tetap memanggil handler *a.
	 */
	async registerDevice(deviceToken: string): Promise<void> {
		await this.request('POST', DEVICES_PATH, { token: deviceToken, platform: 'android' });
	}

	/**
	 * UC-07 langkah 2: GET /notifications (contracts/get-notifications.md; FR-003a, FR-003b).
	 * NLS -> API : getNotifications(). Respons tanpa larik data → ApiError (2b).
	 * Item dengan field wajib kosong atau jenis tidak dikenal dilewati.
	 */
	async getNotifications(): Promise<NotificationData[]> {
		const { status, body } = await this.request('GET', NOTIFICATIONS_PATH);
		const data = (body as { data?: unknown } | null)?.data;
		if (!Array.isArray(data)) throw new ApiError(status);

		const notifications: NotificationData[] = [];
		for (const item of data) {
			const raw = (item ?? {}) as NotificationBody;
			const id = toText(raw.id);
			const title = toText(raw.judul);
			const body = toText(raw.isi);
			const sentAt = toDate(raw.waktu);
			const kind = toText(raw.jenis);
			const eventType = Object.hasOwn(NOTIFICATION_EVENT_VALUES, kind)
				? NOTIFICATION_EVENT_VALUES[kind]
				: null;
			const incidentId = toText(raw.incident_id);
			const recipientId = toText(raw.recipient_id);
			if (
				id === '' ||
				title === '' ||
				sentAt === null ||
				eventType === null ||
				incidentId === '' ||
				recipientId === ''
			) {
				continue;
			}
			notifications.push({
				id,
				title,
				body,
				sentAt,
				eventType,
				incidentId,
				reportNumber: toText(raw.report_no) || null,
				recipientId
			});
		}
		return notifications;
	}

	/**
	 * UC-08 langkah 2: GET /assignments (contracts/get-assignments.md).
	 * TLS -> API : getAssignments(). Tanpa larik `data` → ApiError (2b). Item tanpa field wajib, dengan
	 * status tidak dikenal, atau waktu_ditugaskan tidak sah dilewati; prioritas tidak dikenal → null (T-06).
	 */
	async getAssignments(): Promise<TaskData[]> {
		const { status, body } = await this.request('GET', ASSIGNMENTS_PATH);
		const data = (body as { data?: unknown } | null)?.data;
		if (!Array.isArray(data)) throw new ApiError(status);

		const tasks: TaskData[] = [];
		for (const item of data) {
			const raw = (item ?? {}) as AssignmentBody;
			const incidentId = toText(raw.incident_id);
			const mainReportNumber = toText(raw.main_report_no);
			const incidentStatus = toIncidentStatus(raw.status);
			const assignedAt = toDate(raw.waktu_ditugaskan);
			if (
				incidentId === '' ||
				mainReportNumber === '' ||
				incidentStatus === null ||
				assignedAt === null
			) {
				continue;
			}
			tasks.push({
				incidentId,
				mainReportNumber,
				status: incidentStatus,
				priority: toPriority(raw.prioritas),
				assignedAt
			});
		}
		return tasks;
	}

	/**
	 * UC-08 langkah 3–4: GET /incidents/{id} (contracts/get-incident-detail.md).
	 * IDS -> API : getIncidentDetail(incidentId). Respons yang tidak memenuhi kontrak → ApiError (4d).
	 * Data laporan utama saja (T-09); nomor HP pelapor tidak dibaca (NFR-09).
	 */
	async getIncidentDetail(incidentId: string): Promise<IncidentDetailData> {
		const { status, body } = await this.request(
			'GET',
			`${INCIDENTS_PATH}/${encodeURIComponent(incidentId)}`
		);
		return toIncidentDetailData(status, body);
	}

	/**
	 * UC-09 langkah 2 dan 5: PATCH /incidents/{id}/status (specs/009-uc09-ubah-status/contracts/
	 * patch-incident-status.md). Balikan 200 = IncidentDetail sesudah perubahan (research R-01), diurai
	 * sama dengan GET detail. Galat lewat request(): 401 → handler *a, non-2xx → ApiError, gagal
	 * terhubung / batas waktu → NetworkError. Validasi transisi dan kewenangan di API (NFR-02).
	 * IDS -> API : patchIncidentStatus(incident.id, in_progress | resolved) — PATCH /incidents/{id}/status
	 */
	async patchIncidentStatus(
		incidentId: string,
		status: IncidentStatus
	): Promise<IncidentDetailData> {
		const response = await this.request(
			'PATCH',
			`${INCIDENTS_PATH}/${encodeURIComponent(incidentId)}/status`,
			{ status }
		);
		return toIncidentDetailData(response.status, response.body);
	}

	/**
	 * UC-10 langkah 6: POST /incidents/{id}/close (specs/010-uc10-nyatakan-selesai/contracts/
	 * post-incident-close.md). Isi balikan diabaikan; detail dimuat ulang sesudahnya (design D-5).
	 * Galat lewat request(): 401 → handler *a, non-2xx → ApiError (403, 409, …), gagal terhubung /
	 * batas waktu → NetworkError. Kewenangan dan status kejadian divalidasi API (NFR-02).
	 * RHS -> API : postIncidentClose(incident.id)
	 */
	async postIncidentClose(incidentId: string): Promise<void> {
		await this.request('POST', `${INCIDENTS_PATH}/${encodeURIComponent(incidentId)}/close`);
	}

	private async request(
		method: string,
		path: string,
		body?: unknown,
		timeoutMs: number = REQUEST_TIMEOUT_MS
	): Promise<RawResponse> {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);

		let response: RawResponse;
		try {
			response =
				API_MODE === 'mock'
					? await handleMockRequest(
							method,
							path,
							body,
							controller.signal,
							UNAUTHENTICATED_PATHS.includes(path) ? null : (this.tokenProvider?.() ?? null)
						)
					: await this.fetchJson(method, path, body, controller.signal);
		} catch {
			throw new NetworkError();
		} finally {
			clearTimeout(timer);
		}

		if (response.status === 401 && path !== LOGIN_PATH) {
			this.unauthorizedHandler?.();
		}
		if (response.status === 422 && (response.body as ErrorBody | null)?.code === OUT_OF_AREA_CODE) {
			throw new OutOfAreaError();
		}
		if (response.status < 200 || response.status >= 300) {
			throw this.toApiError(response);
		}
		return response;
	}

	private async fetchJson(
		method: string,
		path: string,
		body: unknown,
		signal: AbortSignal
	): Promise<RawResponse> {
		const isForm = body instanceof FormData;
		const headers: Record<string, string> = { Accept: 'application/json' };
		// FormData: Content-Type beserta boundary diisi peramban (research R-13)
		if (!isForm) headers['Content-Type'] = 'application/json';
		const token = UNAUTHENTICATED_PATHS.includes(path) ? null : this.tokenProvider?.();
		if (token) headers.Authorization = `Bearer ${token}`;

		const res = await fetch(API_BASE_URL + path, {
			method,
			headers,
			body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
			signal
		});

		const parsed: unknown = await res.json().catch(() => ({}));
		return { status: res.status, body: parsed };
	}

	private toApiError({ status, body }: RawResponse): ApiError {
		const errorBody = (body ?? {}) as ErrorBody;
		const message = typeof errorBody.message === 'string' ? errorBody.message : '';
		const fieldErrors: FieldError[] = [];

		if (errorBody.errors && typeof errorBody.errors === 'object') {
			for (const [key, value] of Object.entries(errorBody.errors)) {
				const field = REGISTRATION_API_FIELDS[key];
				const first = Array.isArray(value) ? value[0] : value;
				if (field && typeof first === 'string') fieldErrors.push(new FieldError(field, first));
			}
		}

		return new ApiError(status, fieldErrors, message);
	}
}

/** Waktu ISO 8601 dengan zona waktu perangkat, mis. 2026-11-30T14:05:00+07:00 (contracts/post-reports.md). */
function toIsoWithOffset(date: Date): string {
	const pad = (n: number) => String(Math.trunc(Math.abs(n))).padStart(2, '0');
	const offset = -date.getTimezoneOffset();
	const sign = offset >= 0 ? '+' : '-';
	return (
		`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
		`T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
		`${sign}${pad(offset / 60)}:${pad(offset % 60)}`
	);
}

/**
 * Balikan IncidentDetail (contracts UC-08 get-incident-detail.md) → IncidentDetailData; dipakai
 * getIncidentDetail() dan patchIncidentStatus() (UC-09 research R-01). Tidak memenuhi kontrak →
 * ApiError(status). Data laporan utama saja (T-09); nomor HP pelapor tidak dibaca (NFR-09).
 */
function toIncidentDetailData(status: number, body: unknown): IncidentDetailData {
	const raw = (body ?? {}) as IncidentDetailBody;
	const id = toText(raw.incident_id);
	const incidentStatus = toIncidentStatus(raw.status);
	const reportedAt = toDate(raw.waktu);
	const photoUrls = Array.isArray(raw.foto_urls)
		? raw.foto_urls.filter((url): url is string => typeof url === 'string' && url !== '')
		: [];
	const statusHistory = toStatusHistory(raw.riwayat);
	if (
		id === '' ||
		incidentStatus === null ||
		reportedAt === null ||
		typeof raw.lat !== 'number' ||
		typeof raw.lng !== 'number' ||
		photoUrls.length === 0 ||
		statusHistory.length === 0
	) {
		throw new ApiError(status);
	}

	return {
		id,
		mainReportNumber: toText(raw.main_report_no),
		status: incidentStatus,
		priority: toPriority(raw.prioritas),
		photoUrls,
		reportedAt,
		latitude: raw.lat,
		longitude: raw.lng,
		accuracyM: typeof raw.akurasi === 'number' ? raw.akurasi : 0,
		description: toText(raw.keterangan),
		statusHistory,
		assignmentWithdrawn: raw.penugasan_ditarik === true
	};
}

/** Teks dari nilai mentah; selain string → ''. */
function toText(value: unknown): string {
	return typeof value === 'string' ? value : '';
}

/** Nilai status mentah → IncidentStatus; tidak dikenal → null. */
function toIncidentStatus(value: unknown): IncidentStatus | null {
	return typeof value === 'string' && Object.hasOwn(INCIDENT_STATUS_VALUES, value)
		? INCIDENT_STATUS_VALUES[value]
		: null;
}

/** Kode `prioritas` mentah → Priority; null atau tidak dikenal → null (T-06). */
function toPriority(value: unknown): Priority | null {
	return typeof value === 'string' && Object.hasOwn(PRIORITY_VALUES, value)
		? PRIORITY_VALUES[value]
		: null;
}

/** ISO 8601 → Date; tidak sah → null. */
function toDate(value: unknown): Date | null {
	if (typeof value !== 'string') return null;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

/** `riwayat` mentah → StatusHistoryData[]; entri dengan status/waktu tidak sah dilewati (T-07: tanpa pengubah). */
function toStatusHistory(value: unknown): StatusHistoryData[] {
	if (!Array.isArray(value)) return [];
	const history: StatusHistoryData[] = [];
	for (const item of value) {
		const entry = (item ?? {}) as { status?: unknown; waktu?: unknown };
		const entryStatus = toIncidentStatus(entry.status);
		const changedAt = toDate(entry.waktu);
		if (entryStatus !== null && changedAt !== null)
			history.push({ status: entryStatus, changedAt });
	}
	return history;
}

export const apiClient = new ApiClient();
