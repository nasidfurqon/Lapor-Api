import { page } from '$app/state';

/**
 * Navigasi di dalam alur LAPOR (research R-12, keputusan CDR P-6).
 * Masuk ke alur dari Beranda menambah satu entri riwayat; perpindahan di dalam alur
 * mengganti entri itu (replaceState), sehingga tombol kembali selalu menuju Beranda Warga.
 */
export function inReportFlow(): boolean {
	return page.url.pathname.startsWith('/lapor');
}
