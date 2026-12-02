/** Teks layar P2 / P2i / P2t Detail Kejadian — persis spec.md UC-08 (4c, 4d, 5a; clarify T-04, T-08, T-10). */
export const TITLE = 'Detail Kejadian';
export const LOADING_LABEL = 'Memuat detail kejadian';
export const REPORT_DATA_LABEL = 'Data Laporan';
export const HISTORY_LABEL = 'Riwayat Status';
export const ACCURACY_LABEL = (meters: number): string => `Akurasi ±${Math.round(meters)} m`;

/** 4d (FR-009b, clarify T-04) */
export const LOAD_FAILED_MESSAGE =
	'Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi.';
export const RETRY_LABEL = 'Coba Lagi';

/** 4c — P2t (FR-009, clarify T-08) */
export const WITHDRAWN_MESSAGE =
	'Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi.';

/** Langkah 5 (FR-006) */
export const OPEN_MAP_LABEL = 'Buka peta';

/** 5a (FR-006, clarify T-10) */
export const MAP_OPEN_FAILED_MESSAGE = 'Lokasi tidak dapat dibuka di aplikasi peta.';
