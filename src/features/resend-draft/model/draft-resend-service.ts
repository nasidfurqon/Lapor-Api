/**
 * DraftResendService «control» — class-UC-04 (robustness Tampilkan daftar draf, Kirim ulang draf,
 * Hapus draf, Tampilkan laporan terkirim, 5a, 6a, 6b, *a; revisi FR-005b: Tampilkan draf di beranda). Kirim ulang memakai
 * ReportSubmissionService UC-03 tanpa perubahan, dengan nomor unik yang sama (FR-13).
 * Urutan = sequence-UC-04 langkah 4–7; pemetaan hasil = data-model.md.
 */
import type { DraftRepository, ReportDraft } from '#entities/draft';
import { SubmitOutcomeKind } from '#entities/report';
import type {
	CitizenHomePageView,
	DraftListPageView,
	DraftResendPages,
	ReportSubmitter
} from './draft-resend-pages';

/** Jumlah maksimal kartu draf di Beranda Warga (FR-005b, clarify 2026-12-02). */
const HOME_DRAFT_LIMIT = 3;

export class DraftResendService {
	private sending = false;
	/** Hasil openDraftList() terakhir; detail implementasi (CDR revisi I3, plan.md). */
	private lastDrafts: ReportDraft[] = [];
	/** Draf yang tampil di Beranda (hasil loadHomeDrafts() terakhir); pola sama dengan lastDrafts (D-13). */
	private homeDrafts: ReportDraft[] = [];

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

	/**
	 * CH -> DRS : loadHomeDrafts() — bagian Draf Laporan di Beranda (FR-005b; design D-13).
	 * Dipanggil setiap Beranda dibuka; maks. 3 draf terbaru (listDrafts sudah terurut terbaru di atas).
	 */
	async loadHomeDrafts(): Promise<void> {
		// DRS -> AS : currentUserId(); tanpa sesi → kosong
		const userId = this.ownerProvider();
		const drafts = userId === null ? [] : await this.repository.listDrafts(userId);
		this.homeDrafts = drafts.slice(0, HOME_DRAFT_LIMIT);
		// DRS -> CH : showDrafts(drafts)
		this.pages.citizenHomePage.showDrafts(this.homeDrafts);
	}

	/** DL -> DRS : resend(deviceReportId) — langkah 5–7 dan 5a, 6a, 6b, *a dari Daftar Draf. */
	resend(deviceReportId: string): Promise<void> {
		return this.resendFrom(this.pages.draftListPage, this.lastDrafts, deviceReportId);
	}

	/** CH -> DRS : resendFromHome(deviceReportId) — alur sama, layar asal Beranda (FR-006a; design D-12). */
	resendFromHome(deviceReportId: string): Promise<void> {
		return this.resendFrom(this.pages.citizenHomePage, this.homeDrafts, deviceReportId);
	}

	/** Satu alur kirim ulang; `origin` = layar tempat Kirim ulang ditekan (menerima showSending/5a/6b). */
	private async resendFrom(
		origin: DraftListPageView | CitizenHomePageView,
		drafts: ReportDraft[],
		deviceReportId: string
	): Promise<void> {
		if (this.sending) return; // satu draf dalam satu waktu, untuk kedua layar (FR-006a)
		const draft = drafts.find((item) => item.deviceReportId === deviceReportId);
		if (draft === undefined) return;

		this.sending = true;
		try {
			// 5. DRS -> DL/CH : showSending(deviceReportId)
			origin.showSending(deviceReportId);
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
					// 6a (10b): hapus draf lalu S5c
					await this.repository.remove(deviceReportId);
					this.pages.duplicateReportPage.open(outcome.report ?? report);
					break;
				case SubmitOutcomeKind.outOfArea:
					// 6a (10a): hapus draf lalu S5b
					await this.repository.remove(deviceReportId);
					this.pages.outOfAreaPage.open();
					break;
				case SubmitOutcomeKind.offline:
					// 5a: draf tetap; pesan di layar asal
					origin.showOffline();
					break;
				case SubmitOutcomeKind.failed:
				case SubmitOutcomeKind.invalid:
					// 6b (invalid = pengaman, D-5): draf tetap; pesan di layar asal
					origin.showSendFailed();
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
