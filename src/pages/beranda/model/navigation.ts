import { goto } from '$app/navigation';
import { resolve } from '$app/paths';

/** CitizenHomePage.open() — class-UC-02 (langkah 6 / PL). */
export function open(): void {
	void goto(resolve('/beranda'));
}
