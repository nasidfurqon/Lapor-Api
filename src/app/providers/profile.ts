/**
 * Instans UC-11 halaman Akun (class-UC-11; semula UC-02 revisi, design D-9).
 * Lapisan app merangkai AccountPage dan ApiClient ke ProfileService (features tidak mengimpor pages).
 */
import { ProfileService } from '#features/view-profile';
import { accountPage } from '#pages/akun';
import { apiClient } from '#shared/api';

export const profileService = new ProfileService({ accountPage }, apiClient);
