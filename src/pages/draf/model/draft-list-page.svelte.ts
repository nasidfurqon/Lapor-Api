import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { ReportDraft } from '#entities/draft';

export type DraftListMessage = 'offline' | 'sendFailed' | null;

interface DraftListView {
	drafts: ReportDraft[];
	sendingId: string | null;
	message: DraftListMessage;
}

/** Keadaan tampilan DraftListPage (S7); data-model.md "Keadaan tampilan". */
export const draftListView = $state<DraftListView>({ drafts: [], sendingId: null, message: null });

/** DraftListPage «boundary» — class-UC-04 (S7); metode dipanggil DraftResendService. */
export const draftListPage = {
	/** DRS -> DL : show(drafts) — tidak menavigasi bila sudah di /draf. */
	show(drafts: ReportDraft[]): void {
		draftListView.drafts = drafts;
		draftListView.sendingId = null;
		draftListView.message = null;
		if (page.url.pathname !== '/draf') {
			void goto(resolve('/(warga)/draf'), {
				replaceState: page.url.pathname.startsWith('/lapor')
			});
		}
	},
	/** DRS -> DL : showSending(deviceReportId) — "Mengirim…", semua Kirim ulang nonaktif (FR-006a) */
	showSending(deviceReportId: string): void {
		draftListView.sendingId = deviceReportId;
		draftListView.message = null;
	},
	/** DRS -> DL : showOffline() — 5a */
	showOffline(): void {
		draftListView.sendingId = null;
		draftListView.message = 'offline';
	},
	/** DRS -> DL : showSendFailed() — 6b */
	showSendFailed(): void {
		draftListView.sendingId = null;
		draftListView.message = 'sendFailed';
	}
};
