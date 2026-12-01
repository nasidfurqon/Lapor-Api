/**
 * Instans UC-05 (class-UC-05; plan.md "Berkas per slice"; sequence `note over RHS`).
 * Lapisan app merangkai halaman, ApiClient, DraftRepository, dan pemilik draf ke ReportHistoryService
 * agar features tidak mengimpor pages (research R-01).
 */
import { ReportHistoryService } from '#features/filter-reports';
import { citizenHomePage } from '#pages/beranda-warga';
import { reportDetailPage } from '#pages/laporan-detail';
import { reportHistoryPage } from '#pages/riwayat';
import { apiClient } from '#shared/api';
import { authService } from './auth';
import { draftRepository } from './draft';

export const reportHistoryService = new ReportHistoryService(
	{ citizenHomePage, reportHistoryPage, reportDetailPage },
	apiClient,
	draftRepository,
	() => authService.currentUserId()
);
