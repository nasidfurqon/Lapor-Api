import {
	IncidentStatus,
	type IncidentDetailData,
	type ReportDetailData,
	type ReportSubmissionData,
	type ReportSummaryData
} from '#shared/api';
import { PoliceOfficer } from '#entities/user/@x/incident';
import {
	DESCRIPTION_MAX_LENGTH,
	DESCRIPTION_TOO_LONG_MESSAGE,
	LOCATION_MISSING_MESSAGE,
	PHOTO_MISSING_MESSAGE
} from '../config/messages';
import { GeoLocation } from './geo-location';
import { CloseConfirmation, Incident, StatusHistory } from '#entities/incident/@x/report';
import type { Photo } from './photo';
import { ReportField, ReportFieldError } from './report-field-error';

/**
 * Report «entity» — class-UC-03 (domain: Laporan); data-model.md.
 * Getter `location`, `description`, `reportNumber`, `incident` adalah akses atribut class diagram,
 * bukan operasi baru (analyze I2).
 * UC-05 (design D-1, research R-13; revisi CDR-UC-05): juga mewakili laporan yang dibaca dari API.
 * Laporan dari API: `photo = null`, `deviceReportId = ''`, `photoUrls` terisi; laporan lokal: `photoUrls = []`.
 */
export class Report {
	/** Nomor unik perangkat, dibuat sekali per laporan dan dipakai ulang (R-15, FR-13). */
	readonly deviceReportId: string;
	/** null untuk laporan yang dibaca dari API (UC-05 D-1). */
	readonly photo: Photo | null;
	/** URL foto laporan dari API, urutan tampil (UC-05); [] untuk laporan lokal. */
	readonly photoUrls: string[] = [];
	/** Waktu lapor = waktu foto diambil (clarify Q3). */
	readonly reportedAt: Date;
	#location: GeoLocation | null = null;
	#description = '';
	#reportNumber: string | null = null;
	#incident: Incident | null = null;

	/** Nomor unik yang dipulihkan oleh restore(); null di luar restore() (UC-04 T013, analyze A1). */
	static #restoreId: string | null = null;
	/** Data API yang dipakai fromSummary()/fromDetail(); null di luar kedua pabrik (UC-05 R-13). */
	static #fromApi: { reportedAt: Date; photoUrls: string[] } | null = null;

	constructor(photo: Photo) {
		const fromApi = Report.#fromApi;
		if (fromApi) {
			// Laporan dari API: tanpa Blob foto dan tanpa nomor unik perangkat (D-1)
			this.deviceReportId = '';
			this.photo = null;
			this.photoUrls = fromApi.photoUrls;
			this.reportedAt = fromApi.reportedAt;
		} else {
			this.deviceReportId = Report.#restoreId ?? crypto.randomUUID();
			this.photo = photo;
			this.reportedAt = photo.takenAt;
		}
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
		if (this.photo === null || this.photo.blob.size === 0) {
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

	/** Membuat Report dari data API tanpa randomUUID dan tanpa Blob (pola bendera statis restore()). */
	static #createFromApi(reportedAt: Date, photoUrls: string[]): Report {
		Report.#fromApi = { reportedAt, photoUrls };
		try {
			return new Report(null as unknown as Photo);
		} finally {
			Report.#fromApi = null;
		}
	}

	/** RHS -> SR : Report.fromSummary(data); SR -> I : new Incident(status, mainReportNumber) — UC-05 langkah 2. */
	static fromSummary(data: ReportSummaryData): Report {
		const report = Report.#createFromApi(data.reportedAt, data.photoUrl ? [data.photoUrl] : []);
		report.markSent(data.reportNumber, new Incident(data.status, data.mainReportNumber));
		return report;
	}

	/**
	 * RHS -> SR : Report.fromDetail(data) — UC-05 langkah 5.
	 * SR -> SH : new StatusHistory(…); SR -> PO : new PoliceOfficer(name) bila ada; SR -> I : new Incident(…).
	 * UC-10 langkah 1 (class-UC-10, design D-6): SR -> KS : new CloseConfirmation() bila data API memuat
	 * Konfirmasi Selesai; id kejadian dari data detail (FR-014: tidak ada → '').
	 */
	static fromDetail(data: ReportDetailData): Report {
		const report = Report.#createFromApi(data.reportedAt, [...data.photoUrls]);
		const statusHistory = data.statusHistory.map(
			(entry) => new StatusHistory(entry.status, entry.changedAt)
		);
		const policeOfficer =
			data.policeOfficerName !== null ? new PoliceOfficer(data.policeOfficerName) : null;
		const closeConfirmation = data.hasCloseConfirmation ? new CloseConfirmation() : null;
		report.markSent(
			data.reportNumber,
			new Incident(
				data.status,
				data.mainReportNumber,
				data.rejectionReason,
				data.adminNote,
				policeOfficer,
				statusHistory,
				data.incidentId,
				null,
				null,
				closeConfirmation
			)
		);
		report.setLocation(new GeoLocation(data.latitude, data.longitude, data.accuracyM));
		report.setDescription(data.description);
		return report;
	}

	/**
	 * I -> R : Report.fromIncidentDetail(data) — UC-08 langkah 4 (class-UC-08; research R-08).
	 * Laporan utama kejadian untuk Petugas: foto, waktu lapor, lokasi, keterangan (T-09).
	 * Tanpa markSent(): laporan ini tidak perlu menunjuk balik ke kejadian.
	 */
	static fromIncidentDetail(data: IncidentDetailData): Report {
		const report = Report.#createFromApi(data.reportedAt, [...data.photoUrls]);
		report.setLocation(new GeoLocation(data.latitude, data.longitude, data.accuracyM));
		report.setDescription(data.description);
		return report;
	}

	/** RHS -> SR : status() — status kejadian (BR-09); hanya untuk laporan yang sudah punya kejadian. */
	status(): IncidentStatus {
		if (this.#incident === null) throw new Error('Laporan belum memiliki kejadian');
		return this.#incident.status;
	}

	/** RHS -> SR : isRejected() — 5a. */
	isRejected(): boolean {
		return this.status() === IncidentStatus.rejected;
	}

	/** RHS -> SR : isDuplicate() — 5b; laporan baru: nomor utama = nomor sendiri (pola UC-03). */
	isDuplicate(): boolean {
		return this.#incident !== null && this.#incident.mainReportNumber !== this.#reportNumber;
	}
}
