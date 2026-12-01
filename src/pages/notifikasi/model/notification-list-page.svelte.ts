import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { Notification } from '#entities/notification';

export type NotificationListMode = 'loading' | 'list' | 'empty' | 'failed';

interface NotificationListView {
	mode: NotificationListMode;
	notifications: Notification[];
	/** Kotak Info 1d; tetap tampil pada 2a/2b (FR-009b, US8-6) */
	permissionOff: boolean;
}

/** Keadaan tampilan NotificationListPage; tidak disimpan di perangkat (T-02). */
export const notificationListView = $state<NotificationListView>({
	mode: 'loading',
	notifications: [],
	permissionOff: false
});

const NOTIFICATIONS_PATH = '/notifikasi';

/**
 * NotificationListPage «boundary» — class-UC-07 (S11 Notifikasi Warga, P0 Notifikasi Petugas; D-2).
 * Metode dipanggil NotificationListService.
 */
export const notificationListPage = {
	/** NLS -> NL : open() */
	open(): void {
		if (page.url.pathname !== NOTIFICATIONS_PATH) void goto(resolve('/notifikasi'));
	},
	/** NLS -> NL : showLoading() */
	showLoading(): void {
		notificationListView.mode = 'loading';
	},
	/** NLS -> NL : showNotifications(notifications) — terbaru di atas (FR-003a, FR-003b) */
	showNotifications(notifications: Notification[]): void {
		notificationListView.notifications = notifications;
		notificationListView.mode = 'list';
	},
	/** NLS -> NL : showEmpty() — 2a (FR-003c) */
	showEmpty(): void {
		notificationListView.notifications = [];
		notificationListView.mode = 'empty';
	},
	/** NLS -> NL : showLoadFailed() — 2b, tanpa entri lama (FR-003d) */
	showLoadFailed(): void {
		notificationListView.notifications = [];
		notificationListView.mode = 'failed';
	},
	/** NLS -> NL : showPermissionOff() — 1d (FR-009b) */
	showPermissionOff(): void {
		notificationListView.permissionOff = true;
	},
	/** NLS -> NL : hidePermissionOff() */
	hidePermissionOff(): void {
		notificationListView.permissionOff = false;
	}
};
