/** Teks layar P1 Daftar Tugas — persis spec.md UC-08 (2a, 2b, clarify T-01, T-03, T-04). */
export const TITLE = 'Daftar Tugas';
export const LOADING_LABEL = 'Memuat daftar tugas';
/** 2a (FR-009a, clarify T-03) */
export const EMPTY_MESSAGE = 'Belum ada tugas.';
/** 2b (FR-009b, clarify T-04) */
export const LOAD_FAILED_MESSAGE =
	'Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi.';
export const RETRY_LABEL = 'Coba Lagi';
/** "Ditugaskan {waktu}" (FR-003, clarify T-01) */
export const ASSIGNED_AT_LABEL = (time: string): string => `Ditugaskan ${time}`;
