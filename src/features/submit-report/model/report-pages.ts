/**
 * ReportPages «utility» — class-UC-03; pola P-1 UC-02 (research R-08).
 * features tidak boleh mengimpor pages, jadi halaman disuntikkan dari lapisan app sebagai
 * interface struktural dengan metode yang sama dengan class diagram.
 */
import type { GeoLocation, Photo, Report, ReportFieldError } from '#entities/report';

/** PageNavigation «utility» — sama dengan class-UC-02 (ditulis ulang; impor antar-feature dilarang). */
export interface PageNavigation {
	open(): void;
}

/**
 * CitizenHomePage «boundary» (S3) — UC-03 revisi (FR-021): pesan GPS saat LAPOR ditekan.
 * open() dari UC-02 tetap lewat PageNavigation.
 */
export interface CitizenHomePageView extends PageNavigation {
	showLocationRequired(): void;
}

/** OutOfAreaDialog «boundary» (Popup Di Luar Wilayah, usulan S3d; UC-03 revisi FR-021). */
export interface OutOfAreaDialogView {
	open(): void;
}

/** Nilai ReportReadiness (features/home-location), ditulis ulang karena impor antar-feature dilarang (D-10). */
export type ReportReadinessValue =
	'ready' | 'permissionDenied' | 'locationUnavailable' | 'outsideArea';

/** HomeLocationService (features/home-location), tipe struktural untuk RS -> HLS : checkBeforeReport() (D-11). */
export interface HomeLocationCheck {
	checkBeforeReport(): Promise<ReportReadinessValue>;
}

/** PermissionPage «boundary» (S3a). */
export interface PermissionPageView {
	showExplanation(): void;
	showDenied(): void;
}

/** PhotoPreviewPage «boundary» (S3b). */
export interface PhotoPreviewPageView {
	show(photo: Photo): void;
}

/** ReportFormPage «boundary» (S4, S4b). */
export interface ReportFormPageView {
	open(report: Report): void;
	showLocating(): void;
	showLocation(location: GeoLocation): void;
	showLocationError(): void;
	showCharCount(length: number): void;
	showFieldErrors(fieldErrors: ReportFieldError[]): void;
	showSendFailed(): void;
	resumeEditing(): void;
}

/** ReportSentPage (S5) dan DuplicateReportPage (S5c) «boundary». */
export interface ReportResultPageView {
	open(report: Report): void;
}

/** OutOfAreaPage «boundary» (S5b). */
export interface OutOfAreaPageView {
	open(): void;
}

export interface ReportPages {
	readonly citizenHomePage: CitizenHomePageView;
	readonly permissionPage: PermissionPageView;
	readonly photoPreviewPage: PhotoPreviewPageView;
	readonly reportFormPage: ReportFormPageView;
	readonly reportSentPage: ReportResultPageView;
	readonly outOfAreaPage: OutOfAreaPageView;
	readonly duplicateReportPage: ReportResultPageView;
	readonly outOfAreaDialog: OutOfAreaDialogView;
}
