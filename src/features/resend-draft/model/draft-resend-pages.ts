/**
 * DraftResendPages «utility» — class-UC-04 (penyelarasan P-1); pola P-1 UC-02 / D-10 UC-03.
 * Halaman dan ReportSubmissionService disuntikkan lapisan app sebagai interface struktural,
 * karena features tidak boleh mengimpor pages maupun feature lain (research R-07).
 */
import type { ReportDraft } from '#entities/draft';
import type { Report, SubmitOutcome } from '#entities/report';

/** DraftListPage «boundary» (S7). */
export interface DraftListPageView {
	show(drafts: ReportDraft[]): void;
	showSending(deviceReportId: string): void;
	showOffline(): void;
	showSendFailed(): void;
}

/**
 * CitizenHomePage «boundary» (S3) — bagian Draf Laporan (FR-005b, clarify 2026-12-02; design D-12, D-15).
 * Metode tampilan kirim ulang sama dengan Daftar Draf, karena layar asal menerima hasilnya.
 */
export interface CitizenHomePageView {
	showDrafts(drafts: ReportDraft[]): void;
	showSending(deviceReportId: string): void;
	showOffline(): void;
	showSendFailed(): void;
}

/** ReportSentPage (S5) dan DuplicateReportPage (S5c) «boundary» — dari UC-03. */
export interface ReportResultPageView {
	open(report: Report): void;
}

/** OutOfAreaPage «boundary» (S5b) — dari UC-03. */
export interface OutOfAreaPageView {
	open(): void;
}

export interface DraftResendPages {
	readonly draftListPage: DraftListPageView;
	readonly citizenHomePage: CitizenHomePageView;
	readonly reportSentPage: ReportResultPageView;
	readonly outOfAreaPage: OutOfAreaPageView;
	readonly duplicateReportPage: ReportResultPageView;
}

/** Tipe struktural untuk ReportSubmissionService (pola D-10; impor antar-feature dilarang, R-07). */
export interface ReportSubmitter {
	submit(report: Report): Promise<SubmitOutcome>;
}
