/**
 * PermissionPromptStore «utility» — class-UC-07 (tasks T010; research R-04).
 * Penanda "izin notifikasi sudah diminta" per perangkat (FR-009a, T-05). Disimpan di Preferences;
 * tidak dihapus saat keluar akun, sehingga penjelasan izin tidak muncul lagi untuk akun lain.
 */
import { Preferences } from '@capacitor/preferences';

const ASKED_KEY = 'notification_permission_asked';

export class PermissionPromptStore {
	/** NPS -> PPS : wasAsked() */
	async wasAsked(): Promise<boolean> {
		try {
			const { value } = await Preferences.get({ key: ASKED_KEY });
			return value === '1';
		} catch {
			return false;
		}
	}

	/** NPS -> PPS : markAsked() */
	async markAsked(): Promise<void> {
		try {
			await Preferences.set({ key: ASKED_KEY, value: '1' });
		} catch {
			// Gagal menyimpan penanda tidak menghalangi permintaan izin
		}
	}
}

export const permissionPromptStore = new PermissionPromptStore();
