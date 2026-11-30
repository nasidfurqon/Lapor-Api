/**
 * Satu-satunya instans AuthService (class-UC-02, revisi P-1; research R-05).
 * Lapisan app merangkai navigasi halaman ke AuthService agar features tidak mengimpor pages.
 */
import { AuthService } from '#features/login';
import { open as openCitizenHome } from '#pages/beranda-warga';
import { open, openAfterSessionExpired } from '#pages/masuk';
import { open as openTaskList } from '#pages/tugas';

export const authService = new AuthService({
	loginPage: { open, openAfterSessionExpired },
	citizenHomePage: { open: openCitizenHome },
	taskListPage: { open: openTaskList }
});
