export type ApiMode = 'mock' | 'live';

/** Base URL REST API tim web (VITE_API_BASE_URL). Dipakai bila API_MODE = 'live'. */
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';

/** Sumber data API: 'mock' (bawaan) atau 'live' (VITE_API_MODE). */
export const API_MODE: ApiMode = import.meta.env.VITE_API_MODE === 'live' ? 'live' : 'mock';

/** Batas waktu setiap permintaan API dalam milidetik (research R-07). */
export const REQUEST_TIMEOUT_MS = 15000;

/** Batas waktu unggah POST /reports dalam milidetik (UC-03 research R-13). Lewat batas → 7a. */
export const REPORT_UPLOAD_TIMEOUT_MS = 60000;
