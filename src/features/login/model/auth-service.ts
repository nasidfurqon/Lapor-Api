/**
 * AuthService «control» — class-UC-02; mewujudkan control robustness "Periksa sesi tersimpan",
 * "Periksa isian masuk", "Periksa koneksi jaringan", "Kirim data masuk", "Periksa peran pengguna",
 * "Simpan token sesi", "Buka beranda sesuai peran", dan "*a Hapus token sesi".
 * Urutan panggilan sama dengan sequence-UC-02.puml. Tanpa log nomor HP, kata sandi, atau token.
 */
import { Session } from '#entities/user';
import { ApiError, NetworkError, UserRole, apiClient, type LoginResult } from '#shared/api';
import { networkStatus, secureStorage } from '#shared/lib';
import type { LoginCredentials } from './login-credentials';
import { LoginOutcome, LoginOutcomeKind } from './login-outcome';

/** PageNavigation «utility» — class-UC-02 (revisi P-1). */
export interface PageNavigation {
	open(): void;
}

/** LoginPageNavigation «utility» — class-UC-02 (revisi P-1). */
export interface LoginPageNavigation extends PageNavigation {
	openAfterSessionExpired(): void;
}

/** AuthPages «utility» — class-UC-02 (revisi P-1); dirangkai di lapisan app (research R-05). */
export interface AuthPages {
	readonly loginPage: LoginPageNavigation;
	readonly citizenHomePage: PageNavigation;
	readonly taskListPage: PageNavigation;
}

export class AuthService {
	private currentSession: Session | null = null;

	constructor(private readonly pages: AuthPages) {}

	/** Pemicu lanjutan: aplikasi dibuka (FR-009a). */
	async restoreSession(): Promise<void> {
		apiClient.setTokenProvider(() => this.currentSession?.token ?? null);
		apiClient.setUnauthorizedHandler(() => {
			void this.handleSessionExpired();
		});

		const data = await secureStorage.loadSession();
		if (data === null) {
			// PL tanpa token
			this.pages.loginPage.open();
			return;
		}
		// PL token tersimpan
		const session = new Session(data.token, data.role, data.userId);
		this.currentSession = session;
		this.openHome(session);
	}

	/** Langkah 2–6 dan alur alternatif 2a, 3a, 4a–4d. */
	async login(credentials: LoginCredentials): Promise<LoginOutcome> {
		// 2. Periksa isian masuk
		const fieldErrors = credentials.validate();
		if (fieldErrors.length > 0) {
			// 2a
			return new LoginOutcome(LoginOutcomeKind.invalid, fieldErrors);
		}

		// 3. Periksa koneksi lalu kirim data ke API
		if (!(await networkStatus.isOnline())) {
			// 3a (sebelum mengirim)
			return new LoginOutcome(LoginOutcomeKind.offline);
		}

		let result: LoginResult;
		try {
			result = await apiClient.postLogin(credentials);
		} catch (error) {
			if (error instanceof NetworkError) return new LoginOutcome(LoginOutcomeKind.offline); // 3a
			if (error instanceof ApiError && error.status === 401) {
				return new LoginOutcome(LoginOutcomeKind.invalidCredentials); // 4a
			}
			if (error instanceof ApiError && error.status === 423) {
				return new LoginOutcome(LoginOutcomeKind.accountDisabled); // 4b
			}
			if (error instanceof ApiError && error.status === 403) {
				return new LoginOutcome(LoginOutcomeKind.adminRejected); // 4c
			}
			return new LoginOutcome(LoginOutcomeKind.failed); // 4d
		}

		// 4. Periksa peran pengguna; token admin/peran tidak dikenal tidak disimpan
		const kind = this.checkRole(result.role);
		if (kind !== LoginOutcomeKind.success || result.role === null) {
			return new LoginOutcome(kind);
		}

		// 5. Simpan token secara aman
		const session = new Session(result.token, result.role, result.userId);
		try {
			await secureStorage.saveSession(session);
		} catch {
			// Keputusan P-5: gagal menyimpan token → 4d, tidak masuk
			return new LoginOutcome(LoginOutcomeKind.failed);
		}
		this.currentSession = session;

		// 6. Buka beranda sesuai peran
		this.openHome(session);
		return new LoginOutcome(LoginOutcomeKind.success);
	}

	/** Control "Periksa peran pengguna" (FR-003a): admin → 4c, kosong/tidak dikenal → 4d. */
	checkRole(role: UserRole | null): LoginOutcomeKind {
		if (role === UserRole.admin) return LoginOutcomeKind.adminRejected;
		if (role === null) return LoginOutcomeKind.failed;
		return LoginOutcomeKind.success;
	}

	/** Control "Buka beranda sesuai peran" (FR-004). */
	openHome(session: Session): void {
		if (session.role === UserRole.citizen) {
			this.pages.citizenHomePage.open();
		} else {
			this.pages.taskListPage.open();
		}
	}

	/** UC-04 D-1: pemilik draf (DSS/DRS -> AS : currentUserId()). */
	currentUserId(): string | null {
		return this.currentSession?.userId ?? null;
	}

	/**
	 * UC-04 FR-004b: LD -> AS : logout(); layar Masuk tanpa pesan; draf tidak dihapus.
	 * Pola handleSessionExpired(): layar Masuk tetap dibuka walaupun penghapusan token gagal.
	 */
	async logout(): Promise<void> {
		try {
			// AS -> SST : clearSession()
			await secureStorage.clearSession();
		} finally {
			this.currentSession = null;
			// AS -> LP : open()
			this.pages.loginPage.open();
		}
	}

	/** *a: token kedaluwarsa (401) saat aplikasi dipakai (FR-009). */
	async handleSessionExpired(): Promise<void> {
		try {
			await secureStorage.clearSession();
		} finally {
			// Tetap kembali ke layar Masuk walaupun penghapusan token gagal (FR-009, T038)
			this.currentSession = null;
			this.pages.loginPage.openAfterSessionExpired();
		}
	}
}
