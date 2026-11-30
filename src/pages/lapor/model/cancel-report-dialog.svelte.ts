import { reportFormView } from './report-form-page.svelte';

/** CancelReportDialog «boundary» — class-UC-03 (S4c, 4a). Keadaan ada di reportFormView. */
export const cancelReportDialog = {
	/** RF -> CD : open() — "Batalkan laporan?" */
	open(): void {
		reportFormView.dialogOpen = true;
	}
};
