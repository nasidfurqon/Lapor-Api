import type { ReportSubmissionData } from '#shared/api';
import {
	DESCRIPTION_MAX_LENGTH,
	DESCRIPTION_TOO_LONG_MESSAGE,
	LOCATION_MISSING_MESSAGE,
	PHOTO_MISSING_MESSAGE
} from '../config/messages';
import type { GeoLocation } from './geo-location';
import type { Incident } from './incident';
import type { Photo } from './photo';
import { ReportField, ReportFieldError } from './report-field-error';

/**
 * Report «entity» — class-UC-03 (domain: Laporan); data-model.md.
 * Getter `location`, `description`, `reportNumber`, `incident` adalah akses atribut class diagram,
 * bukan operasi baru (analyze I2).
 */
export class Report {
	/** Nomor unik perangkat, dibuat sekali per laporan dan dipakai ulang (R-15, FR-13). */
	readonly deviceReportId: string;
	readonly photo: Photo;
	/** Waktu lapor = waktu foto diambil (clarify Q3). */
	readonly reportedAt: Date;
	#location: GeoLocation | null = null;
	#description = '';
	#reportNumber: string | null = null;
	#incident: Incident | null = null;

	/** Nomor unik yang dipulihkan oleh restore(); null di luar restore() (UC-04 T013, analyze A1). */
	static #restoreId: string | null = null;

	constructor(photo: Photo) {
		this.deviceReportId = Report.#restoreId ?? crypto.randomUUID();
		this.photo = photo;
		this.reportedAt = photo.takenAt;
	}

	get location(): GeoLocation | null {
		return this.#location;
	}

	get description(): string {
		return this.#description;
	}

	get reportNumber(): string | null {
		return this.#reportNumber;
	}

	get incident(): Incident | null {
		return this.#incident;
	}

	setLocation(location: GeoLocation): void {
		this.#location = location;
	}

	/** Disimpan apa adanya, tanpa trim (clarify Q5). */
	setDescription(text: string): void {
		this.#description = text;
	}

	/** Dihitung per code point; spasi ikut dihitung (R-16). */
	descriptionLength(): number {
		return Array.from(this.#description).length;
	}

	/** Langkah 6: foto (pengaman), lokasi, keterangan ≤ 300. */
	validate(): ReportFieldError[] {
		const errors: ReportFieldError[] = [];
		if (this.photo.blob.size === 0) {
			errors.push(new ReportFieldError(ReportField.photo, PHOTO_MISSING_MESSAGE));
		}
		if (this.#location === null) {
			errors.push(new ReportFieldError(ReportField.location, LOCATION_MISSING_MESSAGE));
		}
		if (this.descriptionLength() > DESCRIPTION_MAX_LENGTH) {
			errors.push(new ReportFieldError(ReportField.description, DESCRIPTION_TOO_LONG_MESSAGE));
		}
		return errors;
	}

	/** Langkah 7: hanya dipanggil bila validate() kosong (lokasi sudah ada). */
	toSubmissionData(compressedPhoto: Blob): ReportSubmissionData {
		const location = this.#location;
		return {
			deviceReportId: this.deviceReportId,
			photo: compressedPhoto,
			latitude: location?.latitude ?? 0,
			longitude: location?.longitude ?? 0,
			accuracyM: location?.accuracyM ?? 0,
			reportedAt: this.reportedAt,
			description: this.#description
		};
	}

	/**
	 * UC-04 D-2: D -> R : Report.restore(…); nomor unik perangkat tidak dibuat ulang (FR-13).
	 * Dipakai ReportDraft.toReport() saat kirim ulang draf.
	 */
	static restore(
		deviceReportId: string,
		photo: Photo,
		location: GeoLocation,
		description: string
	): Report {
		Report.#restoreId = deviceReportId;
		let report: Report;
		try {
			report = new Report(photo);
		} finally {
			Report.#restoreId = null;
		}
		report.setLocation(location);
		report.setDescription(description);
		return report;
	}

	markSent(reportNumber: string, incident: Incident): void {
		this.#reportNumber = reportNumber;
		this.#incident = incident;
	}
}
