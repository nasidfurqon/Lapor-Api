/**
 * ReportDraft «entity» — class-UC-04 (domain: Draf Laporan, §0.4); data-model.md.
 * Laporan yang tersimpan di perangkat karena belum dapat dikirim. Waktu lapor = photo.takenAt.
 * Nomor unik perangkat sama dengan laporan yang gagal dikirim dan tidak pernah dibuat ulang (FR-13).
 */
import { Report, type GeoLocation, type Photo } from '#entities/report/@x/draft';
import type { ReportDraftData } from '#shared/lib';

export class ReportDraft {
	constructor(
		readonly deviceReportId: string,
		readonly ownerId: string,
		readonly photo: Photo,
		readonly location: GeoLocation,
		readonly description: string
	) {}

	/** DR -> D : toData() */
	toData(): ReportDraftData {
		return {
			deviceReportId: this.deviceReportId,
			ownerId: this.ownerId,
			photo: this.photo.blob,
			takenAt: this.photo.takenAt,
			latitude: this.location.latitude,
			longitude: this.location.longitude,
			accuracyM: this.location.accuracyM,
			description: this.description
		};
	}

	/** DRS -> D : toReport(); D -> R : Report.restore(…) */
	toReport(): Report {
		return Report.restore(this.deviceReportId, this.photo, this.location, this.description);
	}
}
