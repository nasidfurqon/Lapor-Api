/**
 * ApiClient «boundary» — class-UC-01. Satu-satunya jalan ke REST API tim web (CLAUDE.md §4).
 * - base URL dari VITE_API_BASE_URL, atau API tiruan bila VITE_API_MODE=mock (research R-08)
 * - batas waktu REQUEST_TIMEOUT_MS (research R-07)
 * - non-2xx → ApiError(status, fieldErrors, message); gagal terhubung / batas waktu → NetworkError
 * - UC-02: token sesi dipasang lewat setTokenProvider(); respons 401 pada path selain
 *   /auth/login memanggil handler dari setUnauthorizedHandler() (spec *a, research R-09)
 * Tidak ada log isi permintaan/respons (FR-010, constitution VI).
 */
import { API_BASE_URL, API_MODE, REQUEST_TIMEOUT_MS } from '../config';
import { ApiError, FieldError, NetworkError } from './errors';
import { handleMockRequest } from './mock';
import {
	LOGIN_ROLE_VALUES,
	LoginResult,
	REGISTRATION_API_FIELDS,
	type CitizenRegistrationData,
	type LoginRequestData
} from './types';

/** Path masuk: 401 di sini berarti kredensial salah (4a), bukan sesi berakhir (*a). */
const LOGIN_PATH = '/auth/login';
const REGISTER_PATH = '/auth/register';

/** Permintaan tanpa header Authorization (contracts/post-auth-login.md, T039). */
const UNAUTHENTICATED_PATHS: readonly string[] = [LOGIN_PATH, REGISTER_PATH];

interface RawResponse {
	status: number;
	body: unknown;
}

interface LoginBody {
	token?: unknown;
	peran?: unknown;
}

interface ErrorBody {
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

		// Token tidak sah atau peran tidak dikenal → role null → 4d (data-model.md LoginResult)
		return new LoginResult(token, token === '' ? null : role);
	}

	postRegistration(citizen: CitizenRegistrationData): Promise<void> {
		return this.request('POST', REGISTER_PATH, {
			nama: citizen.name,
			no_hp: citizen.phoneNumber,
			alamat: citizen.address,
			kata_sandi: citizen.password
		}).then(() => undefined);
	}

	private async request(method: string, path: string, body?: unknown): Promise<RawResponse> {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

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
		const headers: Record<string, string> = {
			Accept: 'application/json',
			'Content-Type': 'application/json'
		};
		const token = UNAUTHENTICATED_PATHS.includes(path) ? null : this.tokenProvider?.();
		if (token) headers.Authorization = `Bearer ${token}`;

		const res = await fetch(API_BASE_URL + path, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body),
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

export const apiClient = new ApiClient();
