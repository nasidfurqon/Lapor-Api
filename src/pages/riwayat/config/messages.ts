/** Teks layar S8 Riwayat Laporan (spec.md UC-05; tasks T046, T061). */

export const TITLE = 'Riwayat Laporan';

/** 2a (clarify T-04) */
export const EMPTY_MESSAGE = 'Belum ada riwayat laporan.';
export const CREATE_REPORT_LABEL = 'Buat Laporan';

/** 2b (clarify T-05) */
export const LOAD_FAILED_MESSAGE =
	'Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi.';
export const RETRY_LABEL = 'Coba Lagi';

/** Saringan tanpa hasil (clarify T-03) */
export const FILTER_EMPTY = (label: string): string => `Tidak ada laporan berstatus ${label}.`;
/** Chip Draf tanpa draf — teks UC-04 (clarify sesi 2, T-02) */
export const NO_DRAFTS = 'Tidak ada draf laporan.';

export const LOADING_LABEL = 'Memuat riwayat laporan';
