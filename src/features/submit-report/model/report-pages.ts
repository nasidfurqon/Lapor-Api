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
	readonly citizenHomePage: PageNavigation;
	readonly permissionPage: PermissionPageView;
	readonly photoPreviewPage: PhotoPreviewPageView;
	readonly reportFormPage: ReportFormPageView;
	readonly reportSentPage: ReportResultPageView;
	readonly outOfAreaPage: OutOfAreaPageView;
	readonly duplicateReportPage: ReportResultPageView;
}
