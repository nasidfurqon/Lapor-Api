import { goto } from '$app/navigation';
import { resolve } from '$app/paths';

/**
 * LoginPage.openAfterRegistration() — class-UC-01 (pesan `RP -> LP : openAfterRegistration()`).
 * Penanda berhasil dibawa lewat history state, bukan URL (research R-05).
 */
export function openAfterRegistration(): void {
	void goto(resolve('/masuk'), { state: { registered: true } });
}

/** LoginPage.open() — class-UC-02 (pesan `S -> LP : open()`, PL tanpa token). */
export function open(): void {
	void goto(resolve('/masuk'));
}

/**
 * LoginPage.openAfterSessionExpired() — class-UC-02 (pesan `S -> LP : openAfterSessionExpired()`, *a).
 * Penanda dibawa lewat history state, bukan URL (research R-10).
 */
export function openAfterSessionExpired(): void {
	void goto(resolve('/masuk'), { state: { sessionExpired: true } });
}
