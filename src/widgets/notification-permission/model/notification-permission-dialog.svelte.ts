/** Keadaan tampilan NotificationPermissionDialog (Dialog Izin Notifikasi; UC-07 T-05). */
export const notificationPermissionDialogView = $state<{ visible: boolean }>({ visible: false });

/** NotificationPermissionDialog «boundary» — class-UC-07 (robustness "Dialog Izin Notifikasi"). */
export const notificationPermissionDialog = {
	/** NPS -> PD : open() */
	open(): void {
		notificationPermissionDialogView.visible = true;
	},
	/** NPS -> PD : close() */
	close(): void {
		notificationPermissionDialogView.visible = false;
	}
};
