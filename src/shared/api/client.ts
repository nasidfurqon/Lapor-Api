/**
 * ApiClient «boundary» — class-UC-01. Satu-satunya jalan ke REST API tim web (CLAUDE.md §4).
 * - base URL dari VITE_API_BASE_URL, atau API tiruan bila VITE_API_MODE=mock (research R-08)
 * - batas waktu REQUEST_TIMEOUT_MS (research R-07)
 * - non-2xx → ApiError(status, fieldErrors, message); gagal terhubung / batas waktu → NetworkError
 * - UC-02: token sesi dipasang lewat setTokenProvider(); respons 401 pada path selain
 *   /auth/login memanggil handler dari setUnauthorizedHandler() (spec *a, research R-09)
 * - UC-03: POST /reports multipart (FormData) dengan batas waktu unggah sendiri; 422 code
 *   out_of_area → OutOfAreaError (spec 8a, research R-13)
 * Tidak ada log isi permintaan/respons (FR-010, constitution VI).
 */
import { API_BASE_URL, API_MODE, REPORT_UPLOAD_TIMEOUT_MS, REQUEST_TIMEOUT_MS } from '../config';
import { ApiError, FieldError, NetworkError, OutOfAreaError } from './errors';
import { handleMockRequest } from './mock';
import {
	INCIDENT_STATUS_VALUES,
	LOGIN_ROLE_VALUES,
	LoginResult,
	REGISTRATION_API_FIELDS,
	ReportResult,
	type CitizenRegistrationData,
	type LoginRequestData,
	type ReportSubmissionData
} from './types';

/** Path masuk: 401 di sini berarti kredensial salah (4a), bukan sesi berakhir (*a). */
const LOGIN_PATH = '/auth/login';
const REGISTER_PATH = '/auth/register';
const REPORTS_PATH = '/reports';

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
					? await handleMockRequest(method, path, body, controller.signal)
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

export const apiClient = new ApiClient();
