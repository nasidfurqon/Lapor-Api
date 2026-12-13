/**
 * ApiClient «boundary» — class-UC-01. Satu-satunya jalan ke REST API tim web (CLAUDE.md §4).
 * Format mengikuti API tim web `laporapi-api-web` (docs/03-api/kesesuaian-api-web.md):
 * - base URL dari VITE_API_BASE_URL (asal server, tanpa `/api`), atau API tiruan bila VITE_API_MODE=mock
 * - semua path diawali `/api`; status huruf besar; galat `{ error: { code, message, fields? } }`
 * - batas waktu REQUEST_TIMEOUT_MS (research R-07)
 * - non-2xx → ApiError(status, fieldErrors, message, code); gagal terhubung / batas waktu → NetworkError
 * - UC-02: token sesi lewat setTokenProvider(); 401 pada path selain login → handler setUnauthorizedHandler() (*a)
 * - UC-03: POST /api/reports multipart; 422 OUTSIDE_SERVICE_AREA → OutOfAreaError (10a)
 * - UC-05/UC-10: GET /api/reports/mine, GET /api/reports/:id, POST /api/reports/:id/close.
 *   Kunci di aplikasi tetap nomor laporan; ApiClient memetakan nomor → id (UUID) API.
 * - UC-07: GET /api/notifications; POST /api/devices belum ada di API web (temuan C1)
 * - UC-08/UC-09: GET /api/assignments, GET /api/reports/:id (bentuk petugas), POST /api/reports/:id/status.
 *   "id kejadian" di aplikasi = id laporan utama kejadian (semua aksi API memakai id laporan).
 * - Foto API butuh token → loadPhoto() mengambilnya sebagai object URL.
 * Posisi petugas dan nomor HP pelapor tidak pernah dibaca (BR-14, NFR-09).
 * Tidak ada log isi permintaan/respons (FR-010, constitution VI).
 */
import { API_BASE_URL, API_MODE, REPORT_UPLOAD_TIMEOUT_MS, REQUEST_TIMEOUT_MS } from '../config';
import { ApiError, FieldError, NetworkError, OutOfAreaError } from './errors';
import { handleMockRequest } from './mock';
import {
	INCIDENT_STATUS_API_VALUES,
	INCIDENT_STATUS_VALUES,
	LOGIN_ROLE_VALUES,
	LoginResult,
	NotificationEventType,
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
	type AreaCheckData,
	type TaskData,
	type UserProfileData,
	UserRole
} from './types';

const LOGIN_PATH = '/api/auth/login';
const REGISTER_PATH = '/api/auth/register';
const REPORTS_PATH = '/api/reports';
/** UC-05: daftar laporan milik Warga; tanpa parameter status (saringan di aplikasi, research R-06 / P-4). */
const REPORTS_MINE_PATH = '/api/reports/mine';
/** UC-07: belum ada di API web (temuan C1); gagal → diam, sesuai FR-001a. */
const DEVICES_PATH = '/api/devices';
const NOTIFICATIONS_PATH = '/api/notifications';
const ASSIGNMENTS_PATH = '/api/assignments';
/** UC-02 revisi (clarify 2026-12-02): profil pengguna yang sedang masuk. */
const ME_PATH = '/api/auth/me';
/** UC-03 revisi (clarify 2026-12-02): pemeriksaan wilayah Sekadau untuk Beranda Warga. */
const AREA_CHECK_PATH = '/api/areas/check';

/** Kanal masuk aplikasi Android (API web UC-02 3c). */
const LOGIN_CHANNEL = 'android';
/** Kode galat 422 untuk lokasi di luar Kabupaten Sekadau (API web). */
const OUT_OF_AREA_CODE = 'OUTSIDE_SERVICE_AREA';
/** Catatan entri riwayat Ditutup otomatis oleh API web (ClosureService.AUTO_CLOSE_NOTE). */
const AUTO_CLOSE_NOTE = 'Ditutup otomatis setelah 3 hari tanpa konfirmasi Warga';

/** Permintaan tanpa header Authorization. */
const UNAUTHENTICATED_PATHS: readonly string[] = [LOGIN_PATH, REGISTER_PATH];

interface RawResponse {
	status: number;
	body: unknown;
}

/** Objek JSON mentah; nilai dibaca lewat toText/toDate/… */
type Raw = Record<string, unknown>;

interface ErrorBody {
	error?: { code?: unknown; message?: unknown; fields?: Record<string, unknown> };
}

export class ApiClient {
	private tokenProvider?: () => string | null;
	private userIdProvider?: () => string | null;
	private unauthorizedHandler?: () => void;
	/** nomor laporan (LA-xxxx) → id laporan API, diisi dari kirim laporan dan daftar laporan */
	private readonly reportIds = new Map<string, string>();
	/** id laporan API → nomor laporan (untuk notifikasi Warga) */
	private readonly reportNumbers = new Map<string, string>();
	/** URL foto API → object URL yang sudah diambil dengan token */
	private readonly photos = new Map<string, Promise<string>>();

	/** UC-02 (PL): penyedia token sesi untuk header Authorization. */
	setTokenProvider(provider: () => string | null): void {
		this.tokenProvider = provider;
	}

	/** UC-08: penyedia id pengguna sesi, untuk mengenali penugasan yang ditarik (kesesuaian B.9). */
	setUserIdProvider(provider: () => string | null): void {
		this.userIdProvider = provider;
	}

	/** UC-02 (PL): dipanggil saat respons 401 pada permintaan selain POST login (*a). */
	setUnauthorizedHandler(handler: () => void): void {
		this.unauthorizedHandler = handler;
	}

	/** UC-02 langkah 3–4: POST /api/auth/login (kesesuaian B.2). */
	async postLogin(credentials: LoginRequestData): Promise<LoginResult> {
		const { body } = await this.request('POST', LOGIN_PATH, {
			phoneNumber: credentials.phoneNumber,
			password: credentials.password,
			channel: LOGIN_CHANNEL
		});
		const raw = toRaw(body);
		const user = toRaw(raw.user);
		const token = toText(raw.token);
		const rawRole = toText(user.role);
		const role = Object.hasOwn(LOGIN_ROLE_VALUES, rawRole) ? LOGIN_ROLE_VALUES[rawRole] : null;
		const userId = toId(user.id);

		// Token kosong, peran tidak dikenal, atau id kosong → role null → 4d (UC-02 FR-003b)
		this.forgetReports();
		return new LoginResult(token, token === '' || userId === '' ? null : role, userId);
	}

	/**
	 * UC-11 halaman Akun (FR-002; semula UC-02 FR-013, design D-12): GET /api/auth/me.
	 * PS -> API : getCurrentUser(). Tanpa user, nama kosong, atau peran bukan Warga/Petugas →
	 * ApiError (respons tak terduga, UC-11 FR-003). Nomor HP tidak ditulis ke log (UC-11 FR-007).
	 */
	async getCurrentUser(): Promise<UserProfileData> {
		const { status, body } = await this.request('GET', ME_PATH);
		const user = toRaw(toRaw(body).user);
		const name = toText(user.name);
		const rawRole = toText(user.role);
		const role = Object.hasOwn(LOGIN_ROLE_VALUES, rawRole) ? LOGIN_ROLE_VALUES[rawRole] : null;
		if (name === '' || role === null || role === UserRole.admin) throw new ApiError(status);
		const unitName =
			toText(toRaw(user.agency).name) || toText(toRaw(user.policeSector).name) || null;
		return {
			name,
			phoneNumber: toText(user.phoneNumber),
			role,
			address: toText(user.address) || null,
			unitName
		};
	}

	/**
	 * UC-03 revisi (FR-020, clarify 2026-12-02; design D-16): GET /api/areas/check?lat=&lng=.
	 * HLS -> API : checkArea(location). Wilayah ditentukan API (FR-016). `inside` bukan boolean →
	 * ApiError (respons tak terduga). Koordinat tidak ditulis ke log (constitution VI).
	 */
	async checkArea(location: { latitude: number; longitude: number }): Promise<AreaCheckData> {
		const query = `?lat=${encodeURIComponent(String(location.latitude))}&lng=${encodeURIComponent(String(location.longitude))}`;
		const { status, body } = await this.request('GET', AREA_CHECK_PATH + query);
		const raw = toRaw(body);
		if (typeof raw.inside !== 'boolean') throw new ApiError(status);
		return { inside: raw.inside, districtName: toText(toRaw(raw.district).name) || null };
	}

	/** UC-01 langkah 5–6: POST /api/auth/register (kesesuaian B.1). Balikan 201 tidak dibaca. */
	postRegistration(citizen: CitizenRegistrationData): Promise<void> {
		return this.request('POST', REGISTER_PATH, {
			name: citizen.name,
			phoneNumber: citizen.phoneNumber,
			address: citizen.address,
			password: citizen.password
		}).then(() => undefined);
	}

	/**
	 * UC-03 langkah 9–10 dan UC-04 kirim ulang: POST /api/reports multipart (kesesuaian B.3).
	 * `clientId` = deviceReportId → kiriman ulang dibalas 200 dengan laporan lama (FR-13).
	 * 2xx tanpa nomor laporan atau dengan status tidak dikenal → ApiError (10c, respons tak terduga).
	 */
	async postReport(data: ReportSubmissionData): Promise<ReportResult> {
		const form = new FormData();
		form.append('photo', data.photo, 'report.jpg');
		form.append('deviceLat', String(data.latitude));
		form.append('deviceLng', String(data.longitude));
		form.append('gpsAccuracy', String(data.accuracyM));
		form.append('reportedAt', toIsoWithOffset(data.reportedAt));
		form.append('description', data.description);
		form.append('clientId', data.deviceReportId);

		const { status, body } = await this.request(
			'POST',
			REPORTS_PATH,
			form,
			REPORT_UPLOAD_TIMEOUT_MS
		);
		const report = toRaw(toRaw(body).report);
		const reportNumber = toText(report.reportNumber);
		const incidentStatus = toIncidentStatus(report.status);
		if (reportNumber === '' || incidentStatus === null) throw new ApiError(status);

		this.rememberReport(reportNumber, toId(report.id));
		return new ReportResult(
			reportNumber,
			incidentStatus,
			report.isDuplicate === true,
			toText(report.primaryReportNumber) || reportNumber
		);
	}

	/**
	 * UC-05 langkah 2: GET /api/reports/mine (kesesuaian B.4).
	 * RHS -> API : getMyReports(). Item tanpa nomor atau dengan status tidak dikenal dilewati;
	 * body tanpa larik `reports` → ApiError (respons tak terduga, 2b).
	 */
	async getMyReports(): Promise<ReportSummaryData[]> {
		const { status, body } = await this.request('GET', REPORTS_MINE_PATH);
		const items = toRaw(body).reports;
		if (!Array.isArray(items)) throw new ApiError(status);

		const reports: ReportSummaryData[] = [];
		for (const item of items) {
			const raw = toRaw(item);
			const reportNumber = toText(raw.reportNumber);
			const incidentStatus = toIncidentStatus(raw.status);
			const reportedAt = toDate(raw.reportedAt);
			if (reportNumber === '' || incidentStatus === null || reportedAt === null) continue;
			this.rememberReport(reportNumber, toId(raw.id));
			reports.push({
				reportNumber,
				photoUrl: toText(raw.photoUrl),
				reportedAt,
				status: incidentStatus,
				mainReportNumber: toText(raw.primaryReportNumber) || reportNumber
			});
		}
		return reports;
	}

	/**
	 * UC-05 langkah 4–5 dan UC-10: GET /api/reports/:id bentuk Warga (kesesuaian B.5).
	 * RHS -> API : getReportDetail(reportNumber). `reportNumber` boleh berupa id API (dari notifikasi).
	 * Respons yang tidak memenuhi kontrak → ApiError (4a). Hanya nama Petugas Polres yang dibaca (BR-14).
	 */
	async getReportDetail(reportNumber: string): Promise<ReportDetailData> {
		const id = await this.resolveReportId(reportNumber);
		const { status, body } = await this.request('GET', `${REPORTS_PATH}/${encodeURIComponent(id)}`);
		const raw = toRaw(toRaw(body).report);
		const number = toText(raw.reportNumber);
		const incidentStatus = toIncidentStatus(raw.status);
		const reportedAt = toDate(raw.reportedAt);
		const photoUrl = toText(raw.photoUrl);
		const history = Array.isArray(raw.history) ? raw.history.map(toRaw) : [];
		const statusHistory = toStatusHistory(history);
		if (
			number === '' ||
			incidentStatus === null ||
			reportedAt === null ||
			typeof raw.latitude !== 'number' ||
			typeof raw.longitude !== 'number' ||
			photoUrl === '' ||
			statusHistory.length === 0
		) {
			throw new ApiError(status);
		}
		this.rememberReport(number, toId(raw.id) || id);

		const rejection = raw.rejection == null ? null : toRaw(raw.rejection);
		const reasonCode = toText(rejection?.code);
		const rejectionReason =
			rejection === null
				? null
				: Object.hasOwn(REJECTION_REASON_VALUES, reasonCode)
					? REJECTION_REASON_VALUES[reasonCode]
					: RejectionReason.other;
		const officer = raw.handlingOfficer == null ? null : toRaw(raw.handlingOfficer);
		// Ditutup otomatis = entri riwayat CLOSED bercatatan penutupan otomatis (kesesuaian B.5)
		const closedEntry = history.filter((entry) => entry.status === 'CLOSED').at(-1);

		return {
			reportNumber: number,
			// API web: satu foto per laporan
			photoUrls: [photoUrl],
			reportedAt,
			latitude: raw.latitude,
			longitude: raw.longitude,
			// gpsAccuracy belum dikirim API web pada bentuk Warga (temuan C2) → 0
			accuracyM: typeof raw.gpsAccuracy === 'number' ? raw.gpsAccuracy : 0,
			description: toText(raw.description),
			status: incidentStatus,
			mainReportNumber: toText(raw.primaryReportNumber) || number,
			rejectionReason,
			adminNote: toText(rejection?.note) || null,
			policeOfficerName: toText(officer?.name) || null,
			statusHistory,
			// UC-10: POST /api/reports/:id/close memakai id laporan ini
			incidentId: toId(raw.id) || id,
			hasCloseConfirmation: toText(closedEntry?.note) !== AUTO_CLOSE_NOTE
		};
	}

	/**
	 * UC-07 prasyarat sesi + langkah 1: POST /api/devices (contracts/post-devices.md; FR-001a).
	 * Belum ada di API web (temuan C1): gagal → ApiError, ditangani diam oleh pemanggil.
	 */
	async registerDevice(deviceToken: string): Promise<void> {
		await this.request('POST', DEVICES_PATH, { token: deviceToken, platform: 'android' });
	}

	/**
	 * UC-07 langkah 2: GET /api/notifications (kesesuaian B.7).
	 * Respons tanpa larik `notifications` → ApiError (2b). Item tanpa id/judul/waktu dilewati.
	 * API web tidak mengirim jenis peristiwa; tujuan ketukan ditentukan `reportId`
	 * (Warga → Detail Laporan; Petugas → Detail Kejadian, dan P2t dari data detail).
	 */
	async getNotifications(): Promise<NotificationData[]> {
		const { status, body } = await this.request('GET', NOTIFICATIONS_PATH);
		const items = toRaw(body).notifications;
		if (!Array.isArray(items)) throw new ApiError(status);

		const notifications: NotificationData[] = [];
		for (const item of items) {
			const raw = toRaw(item);
			const id = toId(raw.id);
			const title = toText(raw.title);
			const sentAt = toDate(raw.createdAt);
			const reportId = toId(raw.reportId);
			if (id === '' || title === '' || sentAt === null || reportId === '') continue;
			notifications.push({
				id,
				title,
				body: toText(raw.body),
				sentAt,
				eventType: NotificationEventType.statusChanged,
				incidentId: reportId,
				reportNumber: this.reportNumbers.get(reportId) ?? reportId,
				// daftar API selalu milik pemilik token
				recipientId: this.userIdProvider?.() ?? ''
			});
		}
		return notifications;
	}

	/**
	 * UC-08 langkah 2: GET /api/assignments (kesesuaian B.8).
	 * TLS -> API : getAssignments(). Tanpa larik `assignments` → ApiError (2b).
	 * Satu entri per kejadian dengan waktu paling awal (T-13); kunci = id laporan utama.
	 */
	async getAssignments(): Promise<TaskData[]> {
		const { status, body } = await this.request('GET', ASSIGNMENTS_PATH);
		const items = toRaw(body).assignments;
		if (!Array.isArray(items)) throw new ApiError(status);

		const byIncident = new Map<string, TaskData>();
		for (const item of items) {
			const raw = toRaw(item);
			const reportId = toId(raw.reportId);
			const mainReportNumber = toText(raw.reportNumber);
			const incidentStatus = toIncidentStatus(raw.status);
			const assignedAt = toDate(raw.assignedAt);
			if (
				reportId === '' ||
				mainReportNumber === '' ||
				incidentStatus === null ||
				assignedAt === null
			) {
				continue;
			}
			const key = toId(raw.incidentId) || reportId;
			const existing = byIncident.get(key);
			if (existing && existing.assignedAt <= assignedAt) continue;
			byIncident.set(key, {
				incidentId: reportId,
				mainReportNumber,
				status: incidentStatus,
				priority: toPriority(raw.priority),
				assignedAt
			});
		}
		return [...byIncident.values()];
	}

	/**
	 * UC-08 langkah 3–4: GET /api/reports/:id bentuk petugas (kesesuaian B.9).
	 * IDS -> API : getIncidentDetail(incidentId). Data laporan utama saja (T-09): bila id menunjuk
	 * laporan ganda, laporan utamanya diminta. Tidak memenuhi kontrak → ApiError (4d).
	 */
	async getIncidentDetail(incidentId: string): Promise<IncidentDetailData> {
		const first = await this.request('GET', `${REPORTS_PATH}/${encodeURIComponent(incidentId)}`);
		const primaryId = toId(toRaw(toRaw(toRaw(first.body).report).primaryReport).id);
		const response =
			primaryId !== '' && primaryId !== incidentId
				? await this.request('GET', `${REPORTS_PATH}/${encodeURIComponent(primaryId)}`)
				: first;
		return this.toIncidentDetailData(response.status, response.body);
	}

	/**
	 * UC-09 langkah 2 dan 5: POST /api/reports/:id/status `{ nextStatus }` (kesesuaian B.10).
	 * IDS -> API : patchIncidentStatus(incident.id, in_progress | resolved). Balikan 200 API web hanya
	 * status baru, jadi detail dimuat ulang untuk riwayat bertanggal (research R-01).
	 */
	async patchIncidentStatus(
		incidentId: string,
		status: IncidentStatus
	): Promise<IncidentDetailData> {
		await this.request('POST', `${REPORTS_PATH}/${encodeURIComponent(incidentId)}/status`, {
			nextStatus: INCIDENT_STATUS_API_VALUES[status]
		});
		return this.getIncidentDetail(incidentId);
	}

	/**
	 * UC-10 langkah 6: POST /api/reports/:id/close (kesesuaian B.11). Isi balikan diabaikan.
	 * RHS -> API : postIncidentClose(incident.id) — id = id laporan (ReportDetailData.incidentId).
	 */
	async postIncidentClose(incidentId: string): Promise<void> {
		await this.request('POST', `${REPORTS_PATH}/${encodeURIComponent(incidentId)}/close`);
	}

	/**
	 * Foto laporan (kesesuaian B.6). URL API (`/api/...`) diambil dengan token lalu dijadikan object URL;
	 * URL lain (mock, blob:, data:) dikembalikan apa adanya. Gagal → '' (foto tidak tampil).
	 */
	loadPhoto(url: string): Promise<string> {
		if (API_MODE === 'mock' || !url.startsWith('/api/')) return Promise.resolve(url);
		const cached = this.photos.get(url);
		if (cached) return cached;
		const token = this.tokenProvider?.();
		const pending = fetch(API_BASE_URL + url, {
			headers: token ? { Authorization: `Bearer ${token}` } : {}
		})
			.then((res) => (res.ok ? res.blob() : Promise.reject(new Error())))
			.then((blob) => URL.createObjectURL(blob))
			.catch(() => {
				this.photos.delete(url);
				return '';
			});
		this.photos.set(url, pending);
		return pending;
	}

	private rememberReport(reportNumber: string, id: string): void {
		if (reportNumber === '' || id === '') return;
		this.reportIds.set(reportNumber, id);
		this.reportNumbers.set(id, reportNumber);
	}

	/** Pengguna berganti: peta nomor → id dan foto milik akun lama dibuang. */
	private forgetReports(): void {
		this.reportIds.clear();
		this.reportNumbers.clear();
		for (const pending of this.photos.values()) {
			void pending.then((objectUrl) => objectUrl && URL.revokeObjectURL(objectUrl));
		}
		this.photos.clear();
	}

	/** Nomor laporan → id API. Belum dikenal (mis. aplikasi baru dibuka) → daftar dimuat dulu; tetap tidak ada → nilai itu sendiri. */
	private async resolveReportId(key: string): Promise<string> {
		if (!this.reportIds.has(key) && !this.reportNumbers.has(key)) {
			await this.getMyReports().catch(() => undefined);
		}
		return this.reportIds.get(key) ?? key;
	}

	/** Bentuk petugas GET /api/reports/:id → IncidentDetailData (UC-08, UC-09). */
	private toIncidentDetailData(status: number, body: unknown): IncidentDetailData {
		const raw = toRaw(toRaw(body).report);
		const id = toId(raw.id);
		const incidentStatus = toIncidentStatus(raw.status);
		const reportedAt = toDate(raw.reportedAt);
		const photoUrl = toText(raw.photoUrl);
		// hanya perubahan status; kegiatan internal dan nama pengubah tidak dibaca (T-11)
		const history = Array.isArray(raw.history)
			? raw.history
					.map(toRaw)
					.filter((entry) => entry.type === undefined || entry.type === 'STATUS')
			: [];
		const statusHistory = toStatusHistory(history);
		if (
			id === '' ||
			incidentStatus === null ||
			reportedAt === null ||
			typeof raw.latitude !== 'number' ||
			typeof raw.longitude !== 'number' ||
			photoUrl === '' ||
			statusHistory.length === 0
		) {
			throw new ApiError(status);
		}

		// 4c: penugasan personel Polsek milik pengguna sesi sudah ditarik (BR-10, D-4)
		const userId = this.userIdProvider?.() ?? '';
		const personnel = Array.isArray(raw.sectorPersonnel) ? raw.sectorPersonnel.map(toRaw) : [];
		const assignmentWithdrawn =
			userId !== '' && personnel.some((p) => toId(p.id) === userId && p.withdrawnAt != null);

		return {
			id,
			mainReportNumber: toText(raw.reportNumber),
			status: incidentStatus,
			priority: toPriority(toRaw(raw.priority).value),
			photoUrls: [photoUrl],
			reportedAt,
			latitude: raw.latitude,
			longitude: raw.longitude,
			accuracyM: typeof raw.gpsAccuracy === 'number' ? raw.gpsAccuracy : 0,
			description: toText(raw.description),
			statusHistory,
			assignmentWithdrawn
		};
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
		if (response.status < 200 || response.status >= 300) {
			const error = this.toApiError(response);
			if (error.status === 422 && error.code === OUT_OF_AREA_CODE) throw new OutOfAreaError();
			throw error;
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
		if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json';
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

	/** `{ error: { code, message, fields } }` → ApiError; `fields` dikenal → FieldError (UC-01 6b). */
	private toApiError({ status, body }: RawResponse): ApiError {
		const error = (body as ErrorBody | null)?.error ?? {};
		const fieldErrors: FieldError[] = [];
		if (error.fields && typeof error.fields === 'object') {
			for (const [key, value] of Object.entries(error.fields)) {
				const field = REGISTRATION_API_FIELDS[key];
				const first = Array.isArray(value) ? value[0] : value;
				if (field && typeof first === 'string') fieldErrors.push(new FieldError(field, first));
			}
		}
		return new ApiError(status, fieldErrors, toText(error.message), toText(error.code));
	}
}

/** Waktu ISO 8601 dengan zona waktu perangkat, mis. 2026-11-30T14:05:00+07:00. */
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

/** Objek JSON; selain objek → {}. */
function toRaw(value: unknown): Raw {
	return value !== null && typeof value === 'object' ? (value as Raw) : {};
}

/** Teks dari nilai mentah; selain string → ''. */
function toText(value: unknown): string {
	return typeof value === 'string' ? value : '';
}

/** Id: string, atau angka hingga → string; selain itu ''. */
function toId(value: unknown): string {
	if (typeof value === 'string') return value;
	return typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
}

/** Nilai status mentah → IncidentStatus; tidak dikenal → null. */
function toIncidentStatus(value: unknown): IncidentStatus | null {
	return typeof value === 'string' && Object.hasOwn(INCIDENT_STATUS_VALUES, value)
		? INCIDENT_STATUS_VALUES[value]
		: null;
}

/** Kode prioritas mentah → Priority; null atau tidak dikenal → null (T-06). */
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

/** `history` mentah → StatusHistoryData[]; entri tanpa status/waktu sah dilewati (tanpa nama pengubah). */
function toStatusHistory(entries: Raw[]): StatusHistoryData[] {
	const history: StatusHistoryData[] = [];
	for (const entry of entries) {
		const entryStatus = toIncidentStatus(entry.status);
		const changedAt = toDate(entry.createdAt);
		if (entryStatus !== null && changedAt !== null)
			history.push({ status: entryStatus, changedAt });
	}
	return history;
}

export const apiClient = new ApiClient();
