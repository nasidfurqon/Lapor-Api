import { goto } from '$app/navigation';
import { resolve } from '$app/paths';

/** RegisterPage.open() — class-UC-01 (pesan `LP -> RP : open()`). */
export function open(): void {
	void goto(resolve('/daftar'));
}
