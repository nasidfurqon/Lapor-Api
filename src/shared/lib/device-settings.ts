/**
 * DeviceSettings «boundary» — class-UC-03 (robustness "Pengaturan Perangkat"; 2a Buka Pengaturan).
 * Memanggil plugin native lokal AppSettings (android/app/.../AppSettingsPlugin.java; research R-18,
 * constitution 1.1.0). Di peramban tidak ada tindakan.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';

interface AppSettingsPlugin {
	openAppPermissionSettings(): Promise<void>;
}

const AppSettings = registerPlugin<AppSettingsPlugin>('AppSettings');

export class DeviceSettings {
	openAppPermissionSettings(): void {
		if (!Capacitor.isNativePlatform()) return;
		void AppSettings.openAppPermissionSettings().catch(() => undefined);
	}
}

export const deviceSettings = new DeviceSettings();
