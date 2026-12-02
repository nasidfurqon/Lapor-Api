/**
 * ProfileService «control» — class-UC-02 revisi (robustness: Tampilkan profil, Tampilkan profil gagal
 * dimuat; clarify 2026-12-02; design D-9). Urutan = sequence-UC-02 bagian "Halaman Akun".
 * Profil diminta dari API setiap halaman Akun dibuka dan tidak disimpan di perangkat (FR-013).
 */
import { UserProfile } from '#entities/user';
import { ApiError, type ApiClient } from '#shared/api';
import type { ProfilePages } from './profile-pages';

export class ProfileService {
	constructor(
		private readonly pages: ProfilePages,
		private readonly api: Pick<ApiClient, 'getCurrentUser'>
	) {}

	/** CH/TL -> PS : openAccount() — tab Akun (FR-012) */
	async openAccount(): Promise<void> {
		// PS -> AP : open()
		this.pages.accountPage.open();
		// PS -> PS : loadProfile()
		await this.loadProfile();
	}

	/** PS -> PS / AP -> PS : loadProfile() — FR-013, Coba Lagi FR-013a */
	async loadProfile(): Promise<void> {
		// PS -> AP : showLoading()
		this.pages.accountPage.showLoading();
		try {
			// PS -> API : getCurrentUser() — GET /api/auth/me
			const data = await this.api.getCurrentUser();
			// PS -> UP : UserProfile.fromData(data); PS -> AP : showProfile(profile)
			this.pages.accountPage.showProfile(UserProfile.fromData(data));
		} catch (error) {
			// *a: handler 401 UC-02 sudah membuka layar Masuk; tanpa pesan FR-013a
			if (error instanceof ApiError && error.status === 401) return;
			// FR-013a: jaringan / batas waktu / galat server / respons tak terduga
			this.pages.accountPage.showLoadFailed();
		}
	}
}
