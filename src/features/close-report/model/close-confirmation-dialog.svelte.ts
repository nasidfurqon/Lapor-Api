/** Keadaan tampilan CloseConfirmationDialog (data-model.md closeConfirmationDialogState); tanpa salinan di perangkat. */
export const closeConfirmationDialogState = $state<{ open: boolean; submitting: boolean }>({
	open: false,
	submitting: false
});

/**
 * CloseConfirmationDialog «boundary» — class-UC-10 (robustness "Dialog Konfirmasi Selesai"; design D-4).
 * Dialog tetap terbuka selama penutupan dikirim (FR-005a); ditutup oleh ReportHistoryService pada setiap
 * hasil, atau oleh Batal. Disuntik ke ReportHistoryService lewat antarmuka struktural (research R-01, plan P-5).
 */
export const closeConfirmationDialog = {
	/** RHS -> CD : open() — langkah 4 */
	open(): void {
		closeConfirmationDialogState.submitting = false;
		closeConfirmationDialogState.open = true;
	},
	/** CD -> CD : close() — Batal (5a); RHS -> CD : close() — setiap hasil penutupan */
	close(): void {
		closeConfirmationDialogState.open = false;
		closeConfirmationDialogState.submitting = false;
	},
	/** RHS -> CD : showSubmitting() — langkah 6: Ya nonaktif + indikator memuat, dialog tetap terbuka (FR-005a) */
	showSubmitting(): void {
		closeConfirmationDialogState.submitting = true;
	}
};
