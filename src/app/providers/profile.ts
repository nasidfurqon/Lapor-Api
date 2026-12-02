/**
 * Instans UC-02 revisi halaman Akun (class-UC-02; clarify 2026-12-02; design D-9).
 * Lapisan app merangkai AccountPage dan ApiClient ke ProfileService (features tidak mengimpor pages).
 */
import { ProfileService } from '#features/view-profile';
import { accountPage } from '#pages/akun';
import { apiClient } from '#shared/api';

export const profileService = new ProfileService({ accountPage }, apiClient);
