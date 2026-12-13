import type { RegistrationField } from './types';

/** FieldError «utility» — galat pada satu isian (class-UC-01). */
export class FieldError {
	constructor(
		readonly field: RegistrationField,
		readonly message: string
	) {}
}

/**
 * ApiError «utility» — respons non-2xx dari API (class-UC-01).
 * `code` = `error.code` API tim web (mis. ACCOUNT_INACTIVE, CHANNEL_NOT_ALLOWED); '' bila tidak ada.
 */
export class ApiError extends Error {
	constructor(
		readonly status: number,
		readonly fieldErrors: FieldError[] = [],
		readonly message: string = '',
		readonly code: string = ''
	) {
		super(message);
		this.name = 'ApiError';
	}
}

/** NetworkError «utility» — tidak terhubung ke API atau batas waktu habis (class-UC-01, spec 5a). */
export class NetworkError extends Error {
	constructor() {
		super('');
		this.name = 'NetworkError';
	}
}

/** OutOfAreaError «utility» — class-UC-03. Respons 422 dengan code OUTSIDE_SERVICE_AREA (spec 10a). */
export class OutOfAreaError extends Error {
	constructor() {
		super('');
		this.name = 'OutOfAreaError';
	}
}
