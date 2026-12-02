import type { IncidentStatus } from '#shared/api';

/** Keadaan tampilan StatusChangeDialog (data-model §3); tanpa salinan di perangkat. */
export const statusChangeDialogState = $state<{ open: boolean; nextStatus: IncidentStatus | null }>(
	{
		open: false,
		nextStatus: null
	}
);

/**
 * StatusChangeDialog «boundary» — class-UC-09 (robustness "Dialog Konfirmasi Perubahan Status";
 * design D-4; pola LogoutDialog UC-04). Teks dipilih dari nextStatus: in_progress → langkah 1,
 * resolved → langkah 4 (clarify T-03).
 */
export const statusChangeDialog = {
	/** IDS -> SCD : open(nextStatus) */
	open(nextStatus: IncidentStatus): void {
		statusChangeDialogState.nextStatus = nextStatus;
		statusChangeDialogState.open = true;
	},
	/** SCD -> SCD : close() — Batal; juga sebelum confirmStatusChange() pada Ya */
	close(): void {
		statusChangeDialogState.open = false;
	}
};

/** StatusChangeDialog «boundary» sebagai antarmuka struktural untuk IncidentDetailService. */
export type StatusChangeDialog = typeof statusChangeDialog;
