/**
 * Instans UC-08 (class-UC-08; plan.md "Berkas per slice"; research R-02).
 * Lapisan app merangkai halaman, ApiClient, sesi (AuthService sebagai SessionAccess), dan Buka peta
 * (MapApp, WebBrowser) ke dua control UC-08 — UC-09: juga StatusChangeDialog (plan.md UC-09) — agar pages/tugas tidak mengimpor pages/kejadian-detail
 * dan features/push-notifications tidak mengimpor pages (pola UC-07 P-4).
 */
import { mapApp, webBrowser } from '#features/open-map';
import { statusChangeDialog } from '#features/update-incident-status';
import { IncidentDetailService, incidentDetailPage } from '#pages/kejadian-detail';
import { TaskListService, taskListPage } from '#pages/tugas';
import { apiClient } from '#shared/api';
import { authService } from './auth';

export const taskListService = new TaskListService(taskListPage, apiClient);

export const incidentDetailService = new IncidentDetailService(
	incidentDetailPage,
	apiClient,
	authService,
	mapApp,
	webBrowser,
	statusChangeDialog
);
