/**
 * Instans UC-04 (class-UC-04; plan.md "Struktur"). Lapisan app merangkai halaman, penyimpanan,
 * dan pemilik draf ke service agar features tidak saling mengimpor (research R-07, R-08).
 */
import { DraftRepository } from '#entities/draft';
import { DraftResendService } from '#features/resend-draft';
import { DraftSaveService } from '#features/save-draft';
import { citizenHomePage } from '#pages/beranda-warga';
import { draftListPage, draftSavedPage } from '#pages/draf';
import { reportFormPage } from '#pages/lapor';
import { duplicateReportPage, outOfAreaPage, reportSentPage } from '#pages/lapor-hasil';
import { draftStore } from '#shared/lib';
import { authService } from './auth';
import { reportService, reportSubmissionService } from './report';

export const draftRepository = new DraftRepository(draftStore);

/** ownerProvider: pemilik draf = Warga yang sedang masuk (D-1). */
const ownerProvider = (): string | null => authService.currentUserId();

/** UC-04 US1: simpan draf saat 7a UC-03 (DSS), dirangkai ke titik sambung ReportService. */
export const draftSaveService = new DraftSaveService(
	{ reportFormPage, draftSavedPage },
	draftRepository,
	ownerProvider
);

reportService.setOfflineHandler((report) => {
	void draftSaveService.saveDraft(report);
});

/**
 * UC-04 US3: Daftar Draf dan kirim ulang (DRS) memakai ReportSubmissionService UC-03.
 * Revisi FR-005b (clarify 2026-12-02): citizenHomePage = bagian Draf Laporan di Beranda.
 */
export const draftResendService = new DraftResendService(
	{ draftListPage, citizenHomePage, reportSentPage, outOfAreaPage, duplicateReportPage },
	draftRepository,
	reportSubmissionService,
	ownerProvider
);
