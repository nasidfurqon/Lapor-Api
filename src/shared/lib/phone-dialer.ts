/**
 * PhoneDialer «boundary» — class-UC-06 (robustness "Aplikasi Telepon"; storyboard S10).
 * Membuka aplikasi telepon bawaan dengan nomor terisi lewat tautan tel: memakai plugin resmi
 * @capacitor/app-launcher (constitution 1.2.0, design D-2, research R-01). Hanya membuka, tidak
 * memanggil; tanpa izin CALL_PHONE; tanpa pemeriksaan SIM/sinyal (FR-008a); tanpa API (FR-006).
 * Di peramban, implementasi web plugin membuka tautan lewat window.open (research R-03).
 */
import { AppLauncher } from '@capacitor/app-launcher';

export class PhoneDialer {
	/**
	 * CB -> PD : open(PHONE_NUMBER); PD --> CB : opened.
	 * true = aplikasi telepon terbuka berisi nomor; false = tidak dapat dibuka (2a) atau plugin galat.
	 */
	async open(phoneNumber: string): Promise<boolean> {
		try {
			const { completed } = await AppLauncher.openUrl({ url: `tel:${phoneNumber}` });
			return completed;
		} catch {
			return false;
		}
	}
}

export const phoneDialer = new PhoneDialer();
