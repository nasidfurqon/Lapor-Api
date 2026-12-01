/**
 * SecureStorage «utility» — class-UC-02. Penyimpanan aman token sesi (spec langkah 5, NFR-06).
 * - Android: @aparajita/capacitor-secure-storage (AES-GCM, kunci Android KeyStore) — research R-01
 * - Web (pengembangan): memori modul saja; plugin versi web menyimpan ke penyimpanan peramban tanpa enkripsi,
 *   jadi tidak dipakai (research R-02). Sesi di peramban hilang saat halaman dimuat ulang.
 * Hanya token dan peran yang disimpan; kata sandi tidak pernah (FR-010). Tanpa log.
 */
import { Capacitor } from '@capacitor/core';
import { SecureStorage as SecureStoragePlugin } from '@aparajita/capacitor-secure-storage';
import { UserRole } from '../api';

/** SessionData «utility» — class-UC-02. Bentuk JSON di kunci `session` (research R-03). */
export interface SessionData {
	readonly token: string;
	readonly role: UserRole;
	/** Identitas akun dari server (UC-04 D-1); pemilik draf. */
	readonly userId: string;
}

const SESSION_KEY = 'session';

/** Peran yang boleh menjadi sesi; admin tidak pernah disimpan (4c). */
const SESSION_ROLES: readonly string[] = [
	UserRole.citizen,
	UserRole.policeOfficer,
	UserRole.agencyOfficer
];

let memorySession: SessionData | null = null;

/** Data tidak sah (token bukan string tak kosong, peran bukan peran sesi) dianggap tidak ada token. */
function toSessionData(value: unknown): SessionData | null {
	if (typeof value !== 'object' || value === null) return null;
	const { token, role, userId } = value as Record<string, unknown>;
	if (typeof token !== 'string' || token === '') return null;
	if (typeof role !== 'string' || !SESSION_ROLES.includes(role)) return null;
	// Sesi lama tanpa userId → tidak ada sesi; masuk ulang sekali (UC-02 FR-009b)
	if (typeof userId !== 'string' || userId === '') return null;
	return { token, role: role as UserRole, userId };
}

export class SecureStorage {
	async loadSession(): Promise<SessionData | null> {
		if (!Capacitor.isNativePlatform()) return memorySession;
		try {
			return toSessionData(await SecureStoragePlugin.get(SESSION_KEY));
		} catch {
			// Data rusak atau tidak dapat dibaca → tidak ada token (research R-03)
			return null;
		}
	}

	async saveSession(session: SessionData): Promise<void> {
		const data: SessionData = { token: session.token, role: session.role, userId: session.userId };
		if (!Capacitor.isNativePlatform()) {
			memorySession = data;
			return;
		}
		// Galat plugin dibiarkan dilempar ke AuthService (keputusan P-5 → 4d)
		await SecureStoragePlugin.set(SESSION_KEY, {
			token: data.token,
			role: data.role,
			userId: data.userId
		});
	}

	async clearSession(): Promise<void> {
		if (!Capacitor.isNativePlatform()) {
			memorySession = null;
			return;
		}
		await SecureStoragePlugin.remove(SESSION_KEY);
	}
}

export const secureStorage = new SecureStorage();
