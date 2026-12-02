/**
 * ProfilePages «utility» — class-UC-02 revisi (clarify 2026-12-02; design D-9, pola P-1).
 * AccountPage disuntikkan lapisan app sebagai interface struktural (features tidak mengimpor pages).
 */
import type { UserProfile } from '#entities/user';

/** AccountPage «boundary» (usulan S12 Akun). */
export interface AccountPageView {
	open(): void;
	showLoading(): void;
	showProfile(profile: UserProfile): void;
	showLoadFailed(): void;
}

export interface ProfilePages {
	readonly accountPage: AccountPageView;
}
