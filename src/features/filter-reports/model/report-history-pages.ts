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

/**
 * ReportDetailPage «boundary» (S9; keadaan S9b, S9c; UC-10: S15, S15c, S15t — class-UC-10, design D-2).
 */
export interface ReportDetailPageView {
	open(): void;
	showLoading(): void;
	showLoadFailed(): void;
	showDetail(report: Report): void;
	showRejection(reason: RejectionReason, adminNote: string | null): void;
	showMainReport(mainReportNumber: string): void;
	// UC-10
	showConfirmationRequest(deadline: Date | null, canClose: boolean): void;
	showAutoClosed(): void;
	showClosed(): void;
	hideClosedNotice(): void;
	showAlreadyClosed(): void;
	showNotAuthorized(): void;
	showCloseFailed(): void;
}

/**
 * CloseConfirmationDialog «boundary» — class-UC-10 (S15d). Diwujudkan `closeConfirmationDialog` di
 * features/close-report dan disuntik lapisan app, karena features tidak saling mengimpor (research R-01, plan P-5).
 */
export interface CloseConfirmationDialog {
	open(): void;
	close(): void;
	showSubmitting(): void;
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
