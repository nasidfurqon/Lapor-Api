/**
 * DraftRepository «utility» — class-UC-04 (penyelarasan P-1). Mengubah ReportDraft ↔ ReportDraftData
 * dan memakai DraftStore. listDrafts() adalah fungsi baca daftar draf untuk Riwayat UC-05 (CDR P-3).
 */
import { GeoLocation, Photo } from '#entities/report/@x/draft';
import type { DraftStore } from '#shared/lib';
import { ReportDraft } from './report-draft';

export class DraftRepository {
	constructor(private readonly store: DraftStore) {}

	/** DSS -> DR : save(draft); DraftStorageError diteruskan (2a). */
	async save(draft: ReportDraft): Promise<void> {
		await this.store.save(draft.toData());
	}

	/** DRS -> DR : listDrafts(userId); urutan dari DraftStore (terbaru di atas) dipertahankan. */
	async listDrafts(ownerId: string): Promise<ReportDraft[]> {
		const items = await this.store.listByOwner(ownerId);
		return items.map((data) => {
			const photo = new Photo(data.photo, data.takenAt);
			const location = new GeoLocation(data.latitude, data.longitude, data.accuracyM);
			return new ReportDraft(data.deviceReportId, data.ownerId, photo, location, data.description);
		});
	}

	/** DRS -> DR : remove(deviceReportId); galat diabaikan (design-notes D-6). */
	async remove(deviceReportId: string): Promise<void> {
		try {
			await this.store.remove(deviceReportId);
		} catch {
			// draf tertinggal aman: kirim ulang mengembalikan laporan yang sama (FR-13)
		}
	}
}
