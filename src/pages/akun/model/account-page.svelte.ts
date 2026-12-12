import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { UserProfile } from '#entities/user';

export type AccountStatus = 'loading' | 'loaded' | 'failed';

/** Keadaan tampilan halaman Akun (UC-11 FR-002, FR-003; semula UC-02 FR-013, UC-11 FR-003). Profil hanya di memori. */
export const accountView = $state<{ status: AccountStatus; profile: UserProfile | null }>({
	status: 'loading',
	profile: null
});

/** AccountPage «boundary» — class-UC-11 (S12 Akun; semula class-UC-02 revisi); metode dipanggil ProfileService. */
export const accountPage = {
	/** PS -> AP : open() — tidak menavigasi bila sudah di /akun */
	open(): void {
		if (page.url.pathname !== '/akun') void goto(resolve('/akun'));
	},
	/** PS -> AP : showLoading() */
	showLoading(): void {
		accountView.status = 'loading';
		accountView.profile = null;
	},
	/** PS -> AP : showProfile(profile) — UC-11 FR-002 */
	showProfile(profile: UserProfile): void {
		accountView.profile = profile;
		accountView.status = 'loaded';
	},
	/** PS -> AP : showLoadFailed() — UC-11 FR-003 */
	showLoadFailed(): void {
		accountView.profile = null;
		accountView.status = 'failed';
	}
};
