import type { ReportDraft } from '#entities/draft';
import type { GeoLocation, Report } from '#entities/report';
import { homeDraftsView } from './home-drafts.svelte';
import { homeLocationView } from './home-location.svelte';

/** Keadaan bagian Laporan Terakhir di Beranda Warga (UC-05 clarify T-15; data-model.md "Keadaan tampilan"). */
export const recentReportsView = $state<{ reports: Report[]; visible: boolean }>({
	reports: [],
	visible: false
});

/**
 * CitizenHomePage «boundary» — perluasan class-UC-05 (bagian Laporan Terakhir).
 * Metode dipanggil ReportHistoryService.loadRecentReports(); open() tetap di model/navigation.ts (UC-02).
 * UC-04 revisi FR-005b (clarify 2026-12-02): bagian Draf Laporan, dipanggil DraftResendService.
 */
export const citizenHomePage = {
	/** RHS -> CH : showRecentReports(reports) — maks. 3, terbaru di atas, tanpa draf */
	showRecentReports(reports: Report[]): void {
		recentReportsView.reports = reports;
		recentReportsView.visible = reports.length > 0;
	},
	/** RHS -> CH : hideRecentReports() — 0 laporan atau gagal dimuat; tanpa pesan galat */
	hideRecentReports(): void {
		recentReportsView.reports = [];
		recentReportsView.visible = false;
	},
	/** DRS -> CH : showDrafts(drafts) — maks. 3 draf terbaru; kosong → "Tidak ada draf laporan." */
	showDrafts(drafts: ReportDraft[]): void {
		homeDraftsView.drafts = drafts;
		homeDraftsView.sendingId = null;
		homeDraftsView.message = null;
	},
	/** DRS -> CH : showSending(deviceReportId) — "Mengirim…", semua Kirim ulang di Beranda nonaktif (FR-006a) */
	showSending(deviceReportId: string): void {
		homeDraftsView.sendingId = deviceReportId;
		homeDraftsView.message = null;
	},
	/** DRS -> CH : showOffline() — 5a di bagian Draf Laporan (FR-009) */
	showOffline(): void {
		homeDraftsView.sendingId = null;
		homeDraftsView.message = 'offline';
	},
	/** DRS -> CH : showSendFailed() — 6b di bagian Draf Laporan (FR-010a) */
	showSendFailed(): void {
		homeDraftsView.sendingId = null;
		homeDraftsView.message = 'sendFailed';
	},
	// --- UC-03 revisi: lokasi dan wilayah di Beranda (FR-019–FR-021, clarify 2026-12-02) ---
	/** HLS -> CH : showLocationPrompt() */
	showLocationPrompt(): void {
		homeLocationView.prompt = true;
	},
	/** HLS -> CH : hideLocationPrompt() */
	hideLocationPrompt(): void {
		homeLocationView.prompt = false;
	},
	/** HLS -> CH : showLocating() — "Mencari lokasi…" */
	showLocating(): void {
		homeLocationView.status = 'searching';
		homeLocationView.outsideArea = false;
		homeLocationView.required = false;
	},
	/** HLS -> CH : showLocation(location) — koordinat 5 desimal + akurasi */
	showLocation(location: GeoLocation): void {
		homeLocationView.location = location;
		homeLocationView.status = 'found';
	},
	/** HLS -> CH : showOutsideArea() — lencana "Di luar wilayah Sekadau" */
	showOutsideArea(): void {
		homeLocationView.outsideArea = true;
	},
	/** HLS -> CH : showLocationDenied() — "Izin lokasi belum diberikan." */
	showLocationDenied(): void {
		homeLocationView.status = 'denied';
		homeLocationView.location = null;
		homeLocationView.outsideArea = false;
		// pesan GPS dari LAPOR sebelumnya tidak berlaku lagi (converge T086)
		homeLocationView.required = false;
	},
	/** HLS -> CH : showLocationUnavailable() — "Lokasi tidak ditemukan. Aktifkan GPS." */
	showLocationUnavailable(): void {
		homeLocationView.status = 'unavailable';
		homeLocationView.location = null;
		homeLocationView.outsideArea = false;
	},
	/** RS -> CH : showLocationRequired() — LAPOR ditekan tanpa lokasi (FR-021) */
	showLocationRequired(): void {
		homeLocationView.required = true;
	}
};
