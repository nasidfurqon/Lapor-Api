/**
 * ReportService «control» — class-UC-03 (robustness C1, CI, C2, CP, CF, C3, CH, CX, 2a, 2b, 3a,
 * 4a, C9, 8a, 8b, 8c, 7a). Memegang laporan yang sedang dibuat dan memanggil halaman lewat
 * ReportPages yang disuntikkan dari lapisan app. Urutan = sequence-UC-03.
 */
import { GeoLocation, Photo, Report, ReportField, SubmitOutcomeKind } from '#entities/report';
import {
	LocationUnavailableError,
	PermissionState,
	type DeviceCamera,
	type DevicePermissions,
	type LocationProvider
} from '#shared/lib';
import type { HomeLocationCheck, ReportPages } from './report-pages';
import type { ReportSubmissionService } from './report-submission-service';

/** Batas pencarian lokasi (clarify Q3, 3a). */
const LOCATION_TIMEOUT_MS = 30000;

export class ReportService {
	private currentReport: Report | null = null;
	private currentPhoto: Photo | null = null;
	/** Titik sambung UC-04 (P-1c, research R-17); kosong di UC-03. */
	private offlineHandler: ((report: Report) => void) | null = null;

	constructor(
		private readonly pages: ReportPages,
		private readonly submission: ReportSubmissionService,
		private readonly permissions: DevicePermissions,
		private readonly camera: DeviceCamera,
		private readonly locationProvider: LocationProvider,
		/** UC-03 revisi (FR-021; design D-11): pemeriksaan lokasi dan wilayah Beranda sebelum laporan. */
		private readonly homeLocation?: HomeLocationCheck
	) {}

	/** Langkah 1: LAPOR ditekan; izin diperiksa (2a). */
	async startReport(): Promise<void> {
		this.discardReport();
		if (this.homeLocation) {
			// RS -> HLS : checkBeforeReport() (FR-021)
			const readiness = await this.homeLocation.checkBeforeReport();
			if (readiness === 'locationUnavailable') {
				// RS -> CH : showLocationRequired() — kamera tidak dibuka
				this.pages.citizenHomePage.showLocationRequired();
				return;
			}
			if (readiness === 'outsideArea') {
				// RS -> OAD : open() — popup teks 8a + Hubungi 110 / Tutup; laporan tidak dimulai
				this.pages.outOfAreaDialog.open();
				return;
			}
			// ready / permissionDenied → pemeriksaan izin 2a di bawah (izin lokasi diminta lagi)
		}
		const state = await this.permissions.checkCameraAndLocation();
		if (state === PermissionState.granted) {
			await this.openCamera();
		} else if (state === PermissionState.permanentlyDenied) {
			this.pages.permissionPage.showDenied();
		} else {
			this.pages.permissionPage.showExplanation();
		}
	}

	/** 2a: Lanjutkan pada penjelasan; kamera lalu lokasi diminta berurutan. */
	async requestPermissions(): Promise<void> {
		const state = await this.permissions.requestCameraAndLocation();
		if (state === PermissionState.granted) {
			await this.openCamera();
		} else {
			this.pages.permissionPage.showDenied();
		}
	}

	/** Langkah 2 / 2b. */
	async openCamera(): Promise<void> {
		const image = await this.camera.takePhoto();
		if (image === null) {
			// 2b (juga galat kamera apa pun, keputusan CDR P-5)
			this.pages.citizenHomePage.open();
			return;
		}
		const photo = new Photo(image.blob, image.takenAt);
		this.currentPhoto = photo;
		this.pages.photoPreviewPage.show(photo);
	}

	/** Langkah 2: Ulangi; foto lama diganti. */
	async retakePhoto(): Promise<void> {
		await this.openCamera();
	}

	/** Langkah 2: Lanjutkan → layar Isi Laporan, lalu langkah 3. */
	async acceptPhoto(): Promise<void> {
		if (this.currentPhoto === null) return;
		const report = new Report(this.currentPhoto);
		this.currentReport = report;
		this.pages.reportFormPage.open(report);
		await this.locate();
	}

	/** Langkah 3 / 3a (juga Coba Lagi). */
	async locate(): Promise<void> {
		const report = this.currentReport;
		if (report === null) return;
		this.pages.reportFormPage.showLocating();
		try {
			const reading = await this.locationProvider.getCurrentLocation(LOCATION_TIMEOUT_MS);
			const location = new GeoLocation(reading.latitude, reading.longitude, reading.accuracyM);
			if (this.currentReport !== report) return; // laporan sudah dibatalkan
			report.setLocation(location);
			this.pages.reportFormPage.showLocation(location);
		} catch (error) {
			if (!(error instanceof LocationUnavailableError) || this.currentReport !== report) return;
			this.pages.reportFormPage.showLocationError();
		}
	}

	/** Langkah 4: keterangan; balikan = panjang untuk penghitung "n/300". */
	updateDescription(text: string): number {
		if (this.currentReport === null) return 0;
		this.currentReport.setDescription(text);
		return this.currentReport.descriptionLength();
	}

	/** UC-04: titik sambung 7a diisi lapisan app (note over RS, DRS); cabang offline di submit() tetap. */
	setOfflineHandler(handler: (report: Report) => void): void {
		this.offlineHandler = handler;
	}

	/** 4a dan 8a: isian dibuang; tanpa navigasi (P-1d). */
	discardReport(): void {
		this.currentReport = null;
		this.currentPhoto = null;
	}

	/** Langkah 5–9 beserta 6a, 7a, 8a, 8b, 8c, *a. */
	async submit(): Promise<void> {
		const report = this.currentReport;
		if (report === null) return;
		const outcome = await this.submission.submit(report);

		switch (outcome.kind) {
			case SubmitOutcomeKind.invalid:
				this.pages.reportFormPage.showFieldErrors(outcome.fieldErrors);
				if (outcome.fieldErrors.some((error) => error.field === ReportField.location)) {
					this.pages.reportFormPage.showLocationError();
				}
				break;
			case SubmitOutcomeKind.offline:
				// titik sambung UC-04 (P-1c, research R-17); kosong di UC-03
				this.offlineHandler?.(report);
				break;
			case SubmitOutcomeKind.outOfArea:
				this.discardReport();
				this.pages.outOfAreaPage.open();
				break;
			case SubmitOutcomeKind.sessionExpired:
				// layar Masuk sudah dibuka AuthService.handleSessionExpired() lewat handler ApiClient (UC-02)
				break;
			case SubmitOutcomeKind.failed:
				this.pages.reportFormPage.showSendFailed();
				break;
			case SubmitOutcomeKind.duplicate:
				this.pages.duplicateReportPage.open(report);
				break;
			case SubmitOutcomeKind.sent:
				this.pages.reportSentPage.open(report);
				break;
		}
	}
}
