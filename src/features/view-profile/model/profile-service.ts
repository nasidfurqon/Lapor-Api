/**
 * ProfileService «control» — class-UC-11 (robustness: Tampilkan profil, Tampilkan profil gagal
 * dimuat; semula class-UC-02 revisi, design D-9 UC-02). Urutan = sequence-UC-11 langkah 1–3 dan 2a.
 * Profil diminta dari API setiap halaman Akun dibuka dan tidak disimpan di perangkat (UC-11 FR-002).
 */
import { UserProfile } from '#entities/user';
import { ApiError, type ApiClient } from '#shared/api';
import type { ProfilePages } from './profile-pages';

export class ProfileService {
	constructor(
		private readonly pages: ProfilePages,
		private readonly api: Pick<ApiClient, 'getCurrentUser'>
	) {}

	/** CH/TL -> PS : openAccount() — tab Akun (UC-11 FR-001) */
	async openAccount(): Promise<void> {
		// PS -> AP : open()
		this.pages.accountPage.open();
		// PS -> PS : loadProfile()
		await this.loadProfile();
	}

	/** PS -> PS / AP -> PS : loadProfile() — UC-11 FR-002, Coba Lagi UC-11 FR-003 */
	async loadProfile(): Promise<void> {
		// PS -> AP : showLoading()
		this.pages.accountPage.showLoading();
		try {
			// PS -> API : getCurrentUser() — GET /api/auth/me
			const data = await this.api.getCurrentUser();
			// PS -> UP : UserProfile.fromData(data); PS -> AP : showProfile(profile)
			this.pages.accountPage.showProfile(UserProfile.fromData(data));
		} catch (error) {
			// sesi berakhir (UC-11 FR-006): handler 401 sudah membuka layar Masuk; tanpa pesan FR-003
			if (error instanceof ApiError && error.status === 401) return;
			// UC-11 FR-003: jaringan / batas waktu / galat server / respons tak terduga
			this.pages.accountPage.showLoadFailed();
		}
	}
}
