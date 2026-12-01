import type { ReportDraft } from '#entities/draft';
import type { Report } from '#entities/report';

/** HistoryItemKind (enum) — class-UC-05. */
export enum HistoryItemKind {
	report = 'report',
	draft = 'draft'
}

/**
 * HistoryItem «utility» — class-UC-05 (design D-9). Membungkus laporan terkirim atau draf dengan satu
 * waktu urut: report.reportedAt atau draft.photo.takenAt (waktu lapor UC-04). Urutan campuran (T-02).
 */
export class HistoryItem {
	private constructor(
		readonly kind: HistoryItemKind,
		readonly report: Report | null,
		readonly draft: ReportDraft | null,
		readonly time: Date
	) {}

	/** RHS -> HI : HistoryItem.ofReport(report) */
	static ofReport(report: Report): HistoryItem {
		return new HistoryItem(HistoryItemKind.report, report, null, report.reportedAt);
	}

	/** RHS -> HI : HistoryItem.ofDraft(draft) */
	static ofDraft(draft: ReportDraft): HistoryItem {
		return new HistoryItem(HistoryItemKind.draft, null, draft, draft.photo.takenAt);
	}
}
