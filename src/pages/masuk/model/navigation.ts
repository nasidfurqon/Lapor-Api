import { goto } from '$app/navigation';
import { resolve } from '$app/paths';

/**
 * LoginPage.openAfterRegistration() — class-UC-01 (pesan `RP -> LP : openAfterRegistration()`).
 * Penanda berhasil dibawa lewat history state, bukan URL (research R-05).
 */
export function openAfterRegistration(): void {
	void goto(resolve('/masuk'), { state: { registered: true } });
}
