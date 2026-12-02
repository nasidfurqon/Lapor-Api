/**
 * Instans UC-03 revisi lokasi dan wilayah di Beranda (class-UC-03; clarify 2026-12-02; design D-11).
 * Lapisan app merangkai CitizenHomePage, izin, lokasi, ApiClient, dan penanda izin lokasi ke
 * HomeLocationService. Tidak mengimpor providers/report agar tidak terjadi impor melingkar.
 */
import { HomeLocationService } from '#features/home-location';
import { citizenHomePage } from '#pages/beranda-warga';
import { apiClient } from '#shared/api';
import { devicePermissions, locationPromptStore, locationProvider } from '#shared/lib';

export const homeLocationService = new HomeLocationService(
	{ citizenHomePage },
	devicePermissions,
	locationProvider,
	apiClient,
	locationPromptStore
);
