/**
 * NotificationPermissionService «control» — class-UC-07 (robustness "Periksa izin pernah diminta",
 * "Tampilkan penjelasan izin", "Minta izin notifikasi", "Periksa izin notifikasi"; D-1).
 * Izin diminta sekali per perangkat saat pertama tiba di beranda sesuai peran (FR-009a, T-05).
 */
import { PermissionState, type DeviceNotifications, type PermissionPromptStore } from '#shared/lib';
import type { NotificationPermissionDialogView } from './notification-pages';

export class NotificationPermissionService {
	constructor(
		private readonly dialog: NotificationPermissionDialogView,
		private readonly device: DeviceNotifications,
		private readonly store: PermissionPromptStore
	) {}

	/** CH/TL -> NPS : promptIfFirstTime() */
	async promptIfFirstTime(): Promise<void> {
		// NPS -> PPS : wasAsked()
		if (await this.store.wasAsked()) return;
		// opt belum pernah diminta di perangkat ini: NPS -> PD : open()
		this.dialog.open();
	}

	/** PD -> NPS : continueRequest() — tombol Lanjutkan */
	async continueRequest(): Promise<void> {
		// NPS -> PPS : markAsked()
		await this.store.markAsked();
		try {
			// NPS -> DN : requestPermission() (dialog izin sistem)
			await this.device.requestPermission();
		} finally {
			// NPS -> PD : close()
			this.dialog.close();
		}
	}

	/** NLS -> NPS : isGranted() — diperiksa setiap kali (D-11, US6-9) */
	async isGranted(): Promise<boolean> {
		// NPS -> DN : checkPermission()
		return (await this.device.checkPermission()) === PermissionState.granted;
	}
}
