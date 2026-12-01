/**
 * ReportHistoryPages «utility» — class-UC-05; pola DraftResendPages UC-04.
 * Halaman disuntikkan lapisan app sebagai interface struktural, karena features tidak boleh
 * mengimpor pages (research R-01).
 */
import type { ReportDraft } from '#entities/draft';
import type { Report } from '#entities/report';
import type { IncidentStatus, RejectionReason } from '#shared/api';
import type { HistoryItem } from './history-item';

/** ReportHistoryPage «boundary» (S8). */
export interface ReportHistoryPageView {
	open(): void;
	showLoading(): void;
	showHistory(items: HistoryItem[]): void;
	showEmpty(): void;
	showNoDrafts(): void;
	showFilterEmpty(status: IncidentStatus): void;
	showLoadFailed(): void;
	showDraftCards(drafts: ReportDraft[]): void;
}

/** ReportDetailPage «boundary» (S9; keadaan S9b, S9c, S15). */
export interface ReportDetailPageView {
	open(): void;
	showLoading(): void;
	showLoadFailed(): void;
	showDetail(report: Report): void;
	showRejection(reason: RejectionReason, adminNote: string | null): void;
	showMainReport(mainReportNumber: string): void;
}

/** CitizenHomePage «boundary» (S3) — bagian Laporan Terakhir. */
export interface RecentReportsView {
	showRecentReports(reports: Report[]): void;
	hideRecentReports(): void;
}

export interface ReportHistoryPages {
	readonly citizenHomePage: RecentReportsView;
	readonly reportHistoryPage: ReportHistoryPageView;
	readonly reportDetailPage: ReportDetailPageView;
}
