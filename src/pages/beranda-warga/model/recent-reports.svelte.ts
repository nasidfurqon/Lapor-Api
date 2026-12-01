import type { Report } from '#entities/report';

/** Keadaan bagian Laporan Terakhir di Beranda Warga (UC-05 clarify T-15; data-model.md "Keadaan tampilan"). */
export const recentReportsView = $state<{ reports: Report[]; visible: boolean }>({
	reports: [],
	visible: false
});

/**
 * CitizenHomePage «boundary» — perluasan class-UC-05 (bagian Laporan Terakhir).
 * Metode dipanggil ReportHistoryService.loadRecentReports(); open() tetap di model/navigation.ts (UC-02).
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
	}
};
