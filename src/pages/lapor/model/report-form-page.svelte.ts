import { resolve } from '$app/paths';
import type { GeoLocation, Report, ReportFieldError } from '#entities/report';
import { goto } from '$app/navigation';
import { inReportFlow } from './flow-navigation';

export type LocationStatus = 'searching' | 'found' | 'error';

interface ReportFormView {
	report: Report | null;
	photoUrl: string | null;
	locationStatus: LocationStatus;
	location: GeoLocation | null;
	charCount: number;
	fieldErrors: ReportFieldError[];
	sendFailed: boolean;
	draftSaveFailed: boolean;
	dialogOpen: boolean;
}

/** Keadaan tampilan ReportFormPage (S4, S4b, S4c); data-model.md "Keadaan tampilan" (R-09). */
export const reportFormView = $state<ReportFormView>({
	report: null,
	photoUrl: null,
	locationStatus: 'searching',
	location: null,
	charCount: 0,
	fieldErrors: [],
	sendFailed: false,
	draftSaveFailed: false,
	dialogOpen: false
});

/** ReportFormPage «boundary» — class-UC-03; metode dipanggil ReportService / komponen. */
export const reportFormPage = {
	/** RS -> RF : open(report) */
	open(report: Report): void {
		if (reportFormView.photoUrl) URL.revokeObjectURL(reportFormView.photoUrl);
		reportFormView.report = report;
		// UC-05 D-1: laporan lokal selalu punya foto; penjaga null tanpa mengubah perilaku
		reportFormView.photoUrl = report.photo ? URL.createObjectURL(report.photo.blob) : '';
		reportFormView.locationStatus = 'searching';
		reportFormView.location = null;
		reportFormView.charCount = report.descriptionLength();
		reportFormView.fieldErrors = [];
		reportFormView.sendFailed = false;
		reportFormView.draftSaveFailed = false;
		reportFormView.dialogOpen = false;
		void goto(resolve('/(warga)/lapor'), { replaceState: inReportFlow() });
	},
	/** RS -> RF : showLocating() — "Mencari lokasi…" */
	showLocating(): void {
		reportFormView.locationStatus = 'searching';
	},
	/** RS -> RF : showLocation(location) — akurasi apa adanya */
	showLocation(location: GeoLocation): void {
		reportFormView.location = location;
		reportFormView.locationStatus = 'found';
	},
	/** RS -> RF : showLocationError() — pesan 5a + Coba Lagi */
	showLocationError(): void {
		if (reportFormView.location === null) reportFormView.locationStatus = 'error';
	},
	/** RF -> RF : showCharCount(length) — "n/300" */
	showCharCount(length: number): void {
		reportFormView.charCount = length;
	},
	/** RS -> RF : showFieldErrors(fieldErrors) — 8a */
	showFieldErrors(fieldErrors: ReportFieldError[]): void {
		reportFormView.fieldErrors = fieldErrors;
	},
	/** RS -> RF : showSendFailed() — 10c */
	showSendFailed(): void {
		reportFormView.sendFailed = true;
	},
	/** DSS -> RF : showDraftSaveFailed() — UC-04 2a; isian tetap */
	showDraftSaveFailed(): void {
		reportFormView.draftSaveFailed = true;
	},
	/** CD -> RF : resumeEditing() — 6a Tidak; isian tetap */
	resumeEditing(): void {
		reportFormView.dialogOpen = false;
	}
};
