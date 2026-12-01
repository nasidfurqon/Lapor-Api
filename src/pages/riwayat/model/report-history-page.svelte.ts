import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { ReportDraft } from '#entities/draft';
import { HistoryFilter, HistoryFilterKind, type HistoryItem } from '#features/filter-reports';
import type { IncidentStatus } from '#shared/api';

export type HistoryMode =
	'loading' | 'list' | 'drafts' | 'empty' | 'filterEmpty' | 'noDrafts' | 'failed';

interface HistoryView {
	mode: HistoryMode;
	items: HistoryItem[];
	drafts: ReportDraft[];
	filterStatus: IncidentStatus | null;
	/** chip aktif di UI; tetap saat kembali dari detail (FR-002a) */
	activeFilter: HistoryFilter;
}

/** Keadaan tampilan ReportHistoryPage (S8); data-model.md "Keadaan tampilan". */
export const historyView = $state<HistoryView>({
	mode: 'loading',
	items: [],
	drafts: [],
	filterStatus: null,
	activeFilter: new HistoryFilter(HistoryFilterKind.all)
});

const HISTORY_PATH = '/riwayat';

/** ReportHistoryPage «boundary» — class-UC-05 (S8); metode dipanggil ReportHistoryService. */
export const reportHistoryPage = {
	/** RHS -> RH : open() — judul "Riwayat Laporan"; chip Semua aktif (FR-006). */
	open(): void {
		historyView.activeFilter = new HistoryFilter(HistoryFilterKind.all);
		if (page.url.pathname !== HISTORY_PATH) void goto(resolve('/(warga)/riwayat'));
	},
	/** RHS -> RH : showLoading() — kerangka kartu (design D-4). */
	showLoading(): void {
		historyView.mode = 'loading';
	},
	/** RHS -> RH : showHistory(items) */
	showHistory(items: HistoryItem[]): void {
		historyView.items = items;
		historyView.drafts = [];
		historyView.mode = 'list';
	},
	/** RHS -> RH : showEmpty() — 2a */
	showEmpty(): void {
		historyView.items = [];
		historyView.drafts = [];
		historyView.mode = 'empty';
	},
	/** RHS -> RH : showNoDrafts() — chip Draf tanpa draf */
	showNoDrafts(): void {
		historyView.items = [];
		historyView.drafts = [];
		historyView.mode = 'noDrafts';
	},
	/** RHS -> RH : showFilterEmpty(status) — chip status tanpa hasil */
	showFilterEmpty(status: IncidentStatus): void {
		historyView.items = [];
		historyView.drafts = [];
		historyView.filterStatus = status;
		historyView.mode = 'filterEmpty';
	},
	/** RHS -> RH : showLoadFailed() — 2b; kartu draf diisi showDraftCards() berikutnya (analyze U1). */
	showLoadFailed(): void {
		historyView.items = [];
		historyView.drafts = [];
		historyView.mode = 'failed';
	},
	/**
	 * RHS -> RH : showDraftCards(drafts) — UC-04 FR-012 (ditetapkan UC-04, dibuat UC-05).
	 * Mode `failed` tidak diganti (kartu draf di bawah pesan 2b, analyze U1); selain itu mode `drafts`.
	 */
	showDraftCards(drafts: ReportDraft[]): void {
		historyView.items = [];
		historyView.drafts = drafts;
		if (historyView.mode !== 'failed') historyView.mode = 'drafts';
	}
};
