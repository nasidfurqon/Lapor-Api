/**
 * ApiClient «boundary» — class-UC-01. Satu-satunya jalan ke REST API tim web (CLAUDE.md §4).
 * - base URL dari VITE_API_BASE_URL, atau API tiruan bila VITE_API_MODE=mock (research R-08)
 * - batas waktu REQUEST_TIMEOUT_MS (research R-07)
 * - non-2xx → ApiError(status, fieldErrors, message); gagal terhubung / batas waktu → NetworkError
 * - 401 dan 403 hanya dipetakan ke ApiError; tindakannya ditambahkan UC yang memakai sesi (UC-02+)
 * Tidak ada log isi permintaan/respons (FR-010, constitution VI).
 */
import { API_BASE_URL, API_MODE, REQUEST_TIMEOUT_MS } from '../config';
import { ApiError, FieldError, NetworkError } from './errors';
import { handleMockRequest } from './mock';
import { REGISTRATION_API_FIELDS, type CitizenRegistrationData } from './types';

interface RawResponse {
	status: number;
	body: unknown;
}

interface ErrorBody {
	message?: unknown;
	errors?: Record<string, unknown>;
}

export class ApiClient {
	/** Titik sambung token sesi; belum dipakai di UC-01 (diisi mulai UC-02). */
	private tokenProvider?: () => string | null;

	postRegistration(citizen: CitizenRegistrationData): Promise<void> {
		return this.request('POST', '/auth/register', {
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
		const token = this.tokenProvider?.();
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
