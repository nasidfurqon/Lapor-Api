/**
 * NotificationPages, SessionAccess, ReportDetailOpener, IncidentNavigation «utility» — class-UC-07
 * (revisi plan P-4). Halaman, sesi, dan pembuka detail disuntikkan lapisan app sebagai interface
 * struktural, karena features/push-notifications tidak boleh mengimpor pages, widgets, atau
 * features lain (features/login, features/filter-reports).
 */
import type { Notification } from '#entities/notification';
import type { UserRole } from '#shared/api';

/** PageNavigation «utility» — LoginPage.open() (3a tanpa sesi). */
export interface PageNavigation {
	open(): void;
}

/** ReportDetailOpener «utility» — direalisasi ReportHistoryService UC-05 (tujuan Warga). */
export interface ReportDetailOpener {
	openDetail(reportNumber: string): Promise<void>;
}

/**
 * IncidentNavigation «utility» — tujuan Petugas: P2/P2i (openIncidentDetail) dan P2t
 * (openAssignmentWithdrawn) milik UC-08. Sampai UC-08 selesai, lapisan app mengisinya dengan
 * Daftar Tugas (clarify DT-1).
 */
export interface IncidentNavigation {
	openIncidentDetail(incidentId: string): void;
	openAssignmentWithdrawn(incidentId: string): void;
}

/** SessionAccess «utility» — direalisasi AuthService UC-02 (D-5, P-3). */
export interface SessionAccess {
	setSessionStartedHandler(handler: () => void): void;
	sessionRestored(): Promise<void>;
	currentUserId(): string | null;
	currentRole(): UserRole | null;
	openCurrentHome(): void;
}

/** NotificationPages «utility» — class-UC-07. */
export interface NotificationPages {
	readonly loginPage: PageNavigation;
	readonly reportDetail: ReportDetailOpener;
	readonly incidentNavigation: IncidentNavigation;
}

/** NotificationListPage «boundary» (S11 Warga, P0 Petugas; D-2). */
export interface NotificationListPageView {
	open(): void;
	showLoading(): void;
	showNotifications(notifications: Notification[]): void;
	showEmpty(): void;
	showLoadFailed(): void;
	showPermissionOff(): void;
	hidePermissionOff(): void;
}

/** NotificationPermissionDialog «boundary» (Dialog Izin Notifikasi; T-05). */
export interface NotificationPermissionDialogView {
	open(): void;
	close(): void;
}
