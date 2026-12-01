/**
 * DraftSaveService «control» — class-UC-04 (robustness Simpan draf, Tampilkan disimpan sebagai draf,
 * 2a). Dipanggil lewat titik sambung 7a ReportService.offlineHandler. Urutan = sequence-UC-04
 * langkah 2–3.
 */
import { ReportDraft, type DraftRepository } from '#entities/draft';
import type { Report } from '#entities/report';
import { DraftStorageError } from '#shared/lib';
import type { DraftSavePages } from './draft-save-pages';

export class DraftSaveService {
	constructor(
		private readonly pages: DraftSavePages,
		private readonly repository: DraftRepository,
		private readonly ownerProvider: () => string | null
	) {}

	/** RS -> DSS : saveDraft(report) — langkah 2–3 dan 2a. */
	async saveDraft(report: Report): Promise<void> {
		// DSS -> AS : currentUserId()
		const userId = this.ownerProvider();
		const location = report.location;
		const photo = report.photo;
		if (userId === null || location === null || photo === null) {
			// Pengaman (P-8; UC-05 D-1 photo null): tanpa sesi, lokasi, atau foto draf tidak dapat disimpan → 2a
			this.pages.reportFormPage.showDraftSaveFailed();
			return;
		}

		// DSS -> D : new ReportDraft(…) — nomor unik perangkat sama dengan kiriman yang gagal
		const draft = new ReportDraft(
			report.deviceReportId,
			userId,
			photo,
			location,
			report.description
		);

		try {
			// DSS -> DR : save(draft)
			await this.repository.save(draft);
		} catch (error) {
			if (error instanceof DraftStorageError) {
				// 2a
				this.pages.reportFormPage.showDraftSaveFailed();
				return;
			}
			throw error;
		}

		// 3. DSS -> DSP : open()
		this.pages.draftSavedPage.open();
	}
}
