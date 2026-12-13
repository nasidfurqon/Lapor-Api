/** Teks layar S3 Beranda Warga (design.md §7.9, Design System 2.0 "Pelapor · Beranda"). */

export const HOME_HEADLINE = 'Ada kebakaran?';
export const HOME_HINT =
	'Tekan tombol di bawah. Foto, lokasi, dan waktu akan dikirim ke Polres Sekadau.';
export const REPORT_BUTTON_LABEL = 'LAPOR';
export const REPORT_BUTTON_SUBLABEL = 'Kebakaran';
/** Judul bilah atas Beranda (Design System Mobile v0.7, pola Beranda). */
export const APP_TITLE = 'Lapor Api';
/** UC-04 FR-005b (clarify 2026-12-02): bagian Draf Laporan di bawah Laporan Terakhir. */
export const DRAFTS_SECTION_LABEL = 'Draf Laporan';
export const VIEW_ALL_DRAFTS_LABEL = 'Lihat Semua';

// Tombol Keluar dan dialog S3c dipindah ke pages/akun (UC-11 FR-004, FR-005; semula UC-02 FR-014).

/** UC-05 (clarify T-15): bagian Laporan Terakhir (label Overline sesuai Figma Beranda Warga). */
export const RECENT_REPORTS_LABEL = 'Laporan Terakhir';

/** UC-03 revisi (FR-019–FR-021, clarify 2026-12-02): lokasi dan wilayah di Beranda. */
export const LOCATION_PERMISSION_EXPLANATION =
	'Izinkan lokasi agar Lapor Api dapat menandai tempat kejadian dan memastikan Anda berada di wilayah Sekadau.';
export const CONTINUE_LABEL = 'Lanjutkan';
export const LOCATING_MESSAGE = 'Mencari lokasi…';
export const LOCATION_DENIED_MESSAGE = 'Izin lokasi belum diberikan.';
export const LOCATION_UNAVAILABLE_MESSAGE = 'Lokasi tidak ditemukan. Aktifkan GPS.';
export const LOCATION_REQUIRED_MESSAGE =
	'Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi.';
export const OUTSIDE_AREA_BADGE = 'Di luar wilayah Sekadau';
/** Popup Di Luar Wilayah: teks sama dengan layar 10a (clarify 2026-12-02). */
export const OUT_OF_AREA_MESSAGE =
	'Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110.';
export const CALL_110_SHORT_LABEL = 'Hubungi 110';
export const CLOSE_LABEL = 'Tutup';
export const ACCURACY_PREFIX = '±';

/** UC-06 FR-001 (clarify T-01): label tombol 110 di Beranda. */
export const CALL_110_LABEL = 'Hubungi Call Center 110';
