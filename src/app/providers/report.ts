/**
 * Satu-satunya instans ReportSubmissionService dan ReportService (class-UC-03; research R-08).
 * Lapisan app merangkai halaman ke ReportService agar features tidak mengimpor pages.
 */
import { ReportService, ReportSubmissionService } from '#features/submit-report';
import { citizenHomePage, open as openCitizenHome, outOfAreaDialog } from '#pages/beranda-warga';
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
import { homeLocationService } from './home-location';

export const reportSubmissionService = new ReportSubmissionService(
	apiClient,
	networkStatus,
	photoCompressor
);

export const reportService = new ReportService(
	{
		// UC-03 revisi (FR-021): pesan GPS saat LAPOR dan popup Di Luar Wilayah
		citizenHomePage: {
			open: openCitizenHome,
			showLocationRequired: () => citizenHomePage.showLocationRequired()
		},
		permissionPage,
		photoPreviewPage,
		reportFormPage,
		reportSentPage,
		outOfAreaPage,
		duplicateReportPage,
		outOfAreaDialog
	},
	reportSubmissionService,
	devicePermissions,
	deviceCamera,
	locationProvider,
	homeLocationService
);
