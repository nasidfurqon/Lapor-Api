/**
 * Session «entity» — konsep domain Sesi (class-UC-02, §0.4).
 * Token dan peran pengguna yang sudah masuk. Kata sandi tidak pernah menjadi bagian sesi (FR-010).
 * Hubungan User 1 — 0..1 Session bersifat konseptual (design-notes D-8).
 */
import type { UserRole } from '#shared/api';
import type { SessionData } from '#shared/lib';

export class Session implements SessionData {
	constructor(
		readonly token: string,
		readonly role: UserRole,
		/** Identitas akun (class-UC-02 revisi CDR-UC-04); pemilik draf UC-04. */
		readonly userId: string
	) {}
}
