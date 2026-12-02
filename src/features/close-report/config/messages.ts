/**
 * Teks UC-10 Menyatakan pemadaman selesai (spec.md FR-001 – FR-008, FR-013; research R-11).
 * Layar S15 (permintaan), S15d (dialog), S15c (Ditutup), S15t (ditutup otomatis).
 */

/** FR-001 — tombol pada laporan utama berstatus Pemadaman Selesai */
export const CLOSE_ACTION_LABEL = 'Nyatakan pemadaman selesai';

/** FR-003 — dialog konfirmasi (research R-11, final; plan P-2) */
export const DIALOG_TITLE = 'Nyatakan pemadaman selesai?';
export const DIALOG_BODY = 'Laporan akan ditutup dan tidak dapat dibuka kembali.';
export const CONFIRM_LABEL = 'Ya, api sudah padam';
export const CANCEL_LABEL = 'Batal';

/** FR-002 — Kotak Info permintaan pada laporan utama; `deadline` sudah diformat `20 Nov 2026 · 10.02 WIB` */
export const CONFIRMATION_REQUEST_MESSAGE = (deadline: string): string =>
	`Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum ${deadline}. Tanpa konfirmasi, laporan ditutup otomatis.`;

/** FR-002 — Kotak Info pada laporan ganda (clarify T-07, jawaban ke-7), tanpa tombol */
export const DUPLICATE_WAITING_MESSAGE = (deadline: string): string =>
	`Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai ${deadline}. Tanpa konfirmasi, laporan ditutup otomatis.`;

/** FR-007 — *a ditutup otomatis (S15t) */
export const AUTO_CLOSED_MESSAGE =
	'Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari.';

/** FR-006 — Kotak Info Sukses langkah 7 (S15c) */
export const CLOSED_MESSAGE = 'Laporan ditutup. Terima kasih atas konfirmasi Anda.';

/** FR-008 — 6a, Kotak Info Peringatan */
export const ALREADY_CLOSED_MESSAGE = 'Laporan ini sudah ditutup. Status terbaru ditampilkan.';

/** FR-013 — 6c, Kotak Info Galat */
export const NOT_AUTHORIZED_MESSAGE = 'Anda tidak berwenang menutup laporan ini.';

/** FR-005b — 6b, Kotak Info Galat */
export const CLOSE_FAILED_MESSAGE = 'Laporan belum ditutup. Periksa jaringan lalu coba lagi.';
