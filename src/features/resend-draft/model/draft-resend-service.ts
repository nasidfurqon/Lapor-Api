/**
 * DraftResendService «control» — class-UC-04 (robustness Tampilkan daftar draf, Kirim ulang draf,
 * Hapus draf, Tampilkan laporan terkirim, 5a, 6a, 6b, *a). Kirim ulang memakai
 * ReportSubmissionService UC-03 tanpa perubahan, dengan nomor unik yang sama (FR-13).
 * Urutan = sequence-UC-04 langkah 4–7; pemetaan hasil = data-model.md.
 */
import type { DraftRepository, ReportDraft } from '#entities/draft';
import { SubmitOutcomeKind } from '#entities/report';
import type { DraftResendPages, ReportSubmitter } from './draft-resend-pages';

export class DraftResendService {
	private sending = false;
	/** Hasil openDraftList() terakhir; detail implementasi (CDR revisi I3, plan.md). */
	private lastDrafts: ReportDraft[] = [];

	constructor(
		private readonly pages: DraftResendPages,
		private readonly repository: DraftRepository,
		private readonly submission: ReportSubmitter,
		private readonly ownerProvider: () => string | null
	) {}

	/** DSP/CH/RH -> DRS : openDraftList() — langkah 4. */
	async openDraftList(): Promise<void> {
		// DRS -> AS : currentUserId(); tanpa sesi → daftar kosong (P-8)
		const userId = this.ownerProvider();
		const drafts = userId === null ? [] : await this.repository.listDrafts(userId);
		this.lastDrafts = drafts;
		this.pages.draftListPage.show(drafts);
	}

	/** DL -> DRS : resend(deviceReportId) — langkah 5–7 dan 5a, 6a, 6b, *a. */
	async resend(deviceReportId: string): Promise<void> {
		if (this.sending) return; // satu draf dalam satu waktu (FR-006a)
		const draft = this.lastDrafts.find((item) => item.deviceReportId === deviceReportId);
		if (draft === undefined) return;

		this.sending = true;
		try {
			// 5. DRS -> DL : showSending(deviceReportId)
			this.pages.draftListPage.showSending(deviceReportId);
			// DRS -> D : toReport() — nomor unik sama (Report.restore)
			const report = draft.toReport();
			// DRS -> SS : submit(report)
			const outcome = await this.submission.submit(report);

			switch (outcome.kind) {
				case SubmitOutcomeKind.sent:
					// 6–7: tersimpan / laporan lama dikembalikan → hapus draf lalu S5
					await this.repository.remove(deviceReportId);
					this.pages.reportSentPage.open(outcome.report ?? report);
					break;
				case SubmitOutcomeKind.duplicate:
					// 6a (8b): hapus draf lalu S5c
					await this.repository.remove(deviceReportId);
					this.pages.duplicateReportPage.open(outcome.report ?? report);
					break;
				case SubmitOutcomeKind.outOfArea:
					// 6a (8a): hapus draf lalu S5b
					await this.repository.remove(deviceReportId);
					this.pages.outOfAreaPage.open();
					break;
				case SubmitOutcomeKind.offline:
					// 5a: draf tetap
					this.pages.draftListPage.showOffline();
					break;
				case SubmitOutcomeKind.failed:
				case SubmitOutcomeKind.invalid:
					// 6b (invalid = pengaman, D-5): draf tetap
					this.pages.draftListPage.showSendFailed();
					break;
				case SubmitOutcomeKind.sessionExpired:
					// *a: layar Masuk sudah dibuka AuthService.handleSessionExpired() (handler 401 UC-02); draf tetap
					break;
			}
		} finally {
			this.sending = false;
		}
	}
}
