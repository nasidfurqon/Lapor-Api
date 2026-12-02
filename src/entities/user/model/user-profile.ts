import type { UserProfileData, UserRole } from '#shared/api';

/**
 * UserProfile «entity» — class-UC-02 revisi (clarify 2026-12-02; design D-11).
 * Konsep Pengguna yang sedang masuk, seperti ditampilkan di halaman Akun (tanpa kata sandi).
 * unitName = nama instansi, atau nama Polsek untuk personel Polsek. Hanya di memori (FR-013).
 */
export class UserProfile {
	private constructor(
		readonly name: string,
		readonly phoneNumber: string,
		readonly role: UserRole,
		readonly address: string | null,
		readonly unitName: string | null
	) {}

	/** PS -> UP : UserProfile.fromData(data) */
	static fromData(data: UserProfileData): UserProfile {
		return new UserProfile(data.name, data.phoneNumber, data.role, data.address, data.unitName);
	}
}
