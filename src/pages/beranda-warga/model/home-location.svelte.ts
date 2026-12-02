import type { GeoLocation } from '#entities/report';

export type HomeLocationStatus = 'idle' | 'searching' | 'found' | 'denied' | 'unavailable';

/**
 * Keadaan lokasi dan wilayah di Beranda Warga (UC-03 revisi FR-019–FR-021, clarify 2026-12-02).
 * Diubah lewat metode CitizenHomePage di recent-reports.svelte.ts (dipanggil HomeLocationService
 * dan ReportService). Lokasi hanya di memori.
 */
export const homeLocationView = $state<{
	/** penjelasan izin lokasi tampil (FR-019) */
	prompt: boolean;
	status: HomeLocationStatus;
	location: GeoLocation | null;
	/** lencana "Di luar wilayah Sekadau" (FR-020) */
	outsideArea: boolean;
	/** pesan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi." (FR-021) */
	required: boolean;
}>({ prompt: false, status: 'idle', location: null, outsideArea: false, required: false });

/** Keadaan popup Di Luar Wilayah (OutOfAreaDialog, usulan S3d). */
export const outOfAreaDialogView = $state<{ open: boolean }>({ open: false });

/** OutOfAreaDialog «boundary» — class-UC-03 revisi (FR-021). */
export const outOfAreaDialog = {
	/** RS -> OAD : open() */
	open(): void {
		outOfAreaDialogView.open = true;
	},
	/** OAD -> OAD : close() — Tutup */
	close(): void {
		outOfAreaDialogView.open = false;
	}
};
