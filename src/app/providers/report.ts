/**
 * Satu-satunya instans ReportSubmissionService dan ReportService (class-UC-03; research R-08).
 * Lapisan app merangkai halaman ke ReportService agar features tidak mengimpor pages.
 */
import { ReportService, ReportSubmissionService } from '#features/submit-report';
import { open as openCitizenHome } from '#pages/beranda-warga';
import { permissionPage, photoPreviewPage, reportFormPage } from '#pages/lapor';
import { duplicateReportPage, outOfAreaPage, reportSentPage } from '#pages/lapor-hasil';
import { apiClient } from '#shared/api';
import {
	deviceCamera,
	devicePermissions,
	locationProvider,
	networkStatus,
	photoCompressor
} from '#shared/lib';

export const reportSubmissionService = new ReportSubmissionService(
	apiClient,
	networkStatus,
	photoCompressor
);

export const reportService = new ReportService(
	{
		citizenHomePage: { open: openCitizenHome },
		permissionPage,
		photoPreviewPage,
		reportFormPage,
		reportSentPage,
		outOfAreaPage,
		duplicateReportPage
	},
	reportSubmissionService,
	devicePermissions,
	deviceCamera,
	locationProvider
);
