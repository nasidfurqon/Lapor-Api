/**
 * PermissionPromptStore «utility» — class-UC-07 (tasks T010; research R-04).
 * Penanda "izin sudah diminta" per perangkat, satu kunci per jenis izin (UC-07 FR-009a; UC-03 revisi
 * FR-019, design D-13: kunci lokasi). Disimpan di Preferences;
 * tidak dihapus saat keluar akun, sehingga penjelasan izin tidak muncul lagi untuk akun lain.
 */
import { Preferences } from '@capacitor/preferences';

export class PermissionPromptStore {
	constructor(private readonly key: string = 'notification_permission_asked') {}

	/** NPS -> PPS : wasAsked() */
	async wasAsked(): Promise<boolean> {
		try {
			const { value } = await Preferences.get({ key: this.key });
			return value === '1';
		} catch {
			return false;
		}
	}

	/** NPS -> PPS : markAsked() */
	async markAsked(): Promise<void> {
		try {
			await Preferences.set({ key: this.key, value: '1' });
		} catch {
			// Gagal menyimpan penanda tidak menghalangi permintaan izin
		}
	}
}

export const permissionPromptStore = new PermissionPromptStore('notification_permission_asked');

/** UC-03 revisi (FR-019): penanda penjelasan izin lokasi di Beranda Warga, sekali per perangkat. */
export const locationPromptStore = new PermissionPromptStore('location_permission_asked');
