/** Teks layar S9 Detail Laporan (spec.md UC-05 langkah 5, 4a, 5a, 5b; Figma "Detail Laporan (Warga)"). */

export const TITLE = 'Detail Laporan';
export const LOADING_LABEL = 'Memuat detail laporan';

/** Bagian Data Laporan (clarify T-10/T-13) */
export const REPORT_DATA_LABEL = 'Data Laporan';
export const OFFICER_LABEL = 'Petugas yang menangani';
export const HISTORY_LABEL = 'Riwayat Status';
export const ACCURACY_LABEL = (meters: number): string => `Akurasi ±${Math.round(meters)} m`;
export const PHOTO_ALT = (index: number, total: number): string =>
	`Foto laporan ${index} dari ${total}`;

/** FR-007a (clarify sesi 2, T-09) */
export const MAP_UNAVAILABLE = 'Peta tidak dapat dimuat.';

/** 4a (clarify T-05) */
export const LOAD_FAILED_MESSAGE =
	'Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi.';
export const RETRY_LABEL = 'Coba Lagi';

/** 5a (clarify sesi 3, T-08) */
export const REJECTION_TITLE = 'Alasan penolakan';
export const NO_ADMIN_NOTE = 'Tidak ada catatan dari admin.';

/** 5b — teks S5c UC-03 (clarify T-10/T-13); nomor laporan utama hanya teks (T-11) */
export const DUPLICATE_MESSAGE =
	'Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama.';
export const MAIN_REPORT_LABEL = 'Laporan utama';
