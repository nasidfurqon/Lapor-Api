import type { ReportDraft } from '#entities/draft';
import type { Report } from '#entities/report';
import { homeDraftsView } from './home-drafts.svelte';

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
	}
};
