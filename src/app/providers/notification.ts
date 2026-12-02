/**
 * Instans UC-07 (class-UC-07; plan.md "Berkas per slice"; sequence `note over PNS`; tasks T019).
 * Lapisan app merangkai dialog, halaman, sesi (AuthService sebagai SessionAccess), pembuka detail
 * (ReportHistoryService sebagai ReportDetailOpener), dan tujuan Petugas ke fitur push, agar
 * features/push-notifications tidak mengimpor pages, widgets, atau features lain (P-4).
 * Diimpor +layout.svelte sebelum restoreSession(), sehingga handler sesi dan ketukan terpasang lebih
 * dulu (research R-06).
 */
import {
	NotificationListService,
	NotificationPermissionService,
	PushNotificationService
} from '#features/push-notifications';
import { rememberReportNumber } from '#pages/laporan-detail';
import { open as openLogin } from '#pages/masuk';
import { notificationListPage } from '#pages/notifikasi';
import { apiClient } from '#shared/api';
import { deviceNotifications, permissionPromptStore } from '#shared/lib';
import { notificationPermissionDialog } from '#widgets/notification-permission';
import { incidentDetailService } from './assignment';
import { authService } from './auth';
import { reportHistoryService } from './history';

export const notificationPermissionService = new NotificationPermissionService(
	notificationPermissionDialog,
	deviceNotifications,
	permissionPromptStore
);

export const pushNotificationService = new PushNotificationService(
	{
		loginPage: { open: openLogin },
		// ReportDetailOpener = ReportHistoryService.openDetail (UC-05); nomor diingat untuk Coba Lagi 4a
		reportDetail: {
			openDetail(reportNumber: string): Promise<void> {
				rememberReportNumber(reportNumber);
				return reportHistoryService.openDetail(reportNumber);
			}
		},
		// UC-08 (FR-011, plan P-6): P2/P2i/P2t lewat IncidentDetailService; menggantikan tujuan
		// sementara Daftar Tugas (UC-07 clarify DT-1)
		incidentNavigation: incidentDetailService
	},
	apiClient,
	deviceNotifications,
	authService
);

export const notificationListService = new NotificationListService(
	notificationListPage,
	apiClient,
	notificationPermissionService
);
