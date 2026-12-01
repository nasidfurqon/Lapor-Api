/**
 * NotificationListService «control» — class-UC-07 (robustness "Ambil daftar notifikasi",
 * "Tampilkan daftar notifikasi", "2a …", "2b …", "1d Tampilkan notifikasi dimatikan"; D-1).
 * Daftar selalu diminta dari API; tidak ada salinan di perangkat (FR-003a, T-02). Notifikasi yang tiba
 * saat layar terbuka tidak memuat ulang daftar (T-07).
 */
import { Notification } from '#entities/notification';
import { ApiError, type ApiClient } from '#shared/api';
import type { NotificationListPageView } from './notification-pages';
import type { NotificationPermissionService } from './notification-permission-service';

export class NotificationListService {
	constructor(
		private readonly page: NotificationListPageView,
		private readonly api: ApiClient,
		private readonly permissions: NotificationPermissionService
	) {}

	/** NL -> NLS : openList() — tab Notifikasi (FR-003) */
	async openList(): Promise<void> {
		// NLS -> NL : open(), showLoading()
		this.page.open();
		this.page.showLoading();
		await this.load();
	}

	/** NL -> NLS : refresh() — tarik-untuk-segarkan / Coba Lagi (FR-003a, FR-003d) */
	async refresh(): Promise<void> {
		await this.load();
	}

	/** NLS -> NLS : load() */
	private async load(): Promise<void> {
		// NLS -> NPS : isGranted() → 1d Kotak Info (FR-009b)
		if (await this.permissions.isGranted()) {
			this.page.hidePermissionOff();
		} else {
			this.page.showPermissionOff();
		}

		let notifications: Notification[];
		try {
			// NLS -> API : getNotifications() — GET /notifications
			const data = await this.api.getNotifications();
			// loop: NLS -> N : Notification.fromData(data)
			notifications = data.map((item) => Notification.fromData(item));
		} catch (error) {
			// *a: handler UC-02 sudah membuka layar Masuk; tanpa pesan 2b
			if (error instanceof ApiError && error.status === 401) return;
			// 2b: jaringan / batas waktu / galat server / respons tak terduga; tanpa entri lama
			this.page.showLoadFailed();
			return;
		}

		if (notifications.length === 0) {
			// 2a: NLS -> NL : showEmpty()
			this.page.showEmpty();
			return;
		}
		// NLS -> NL : showNotifications(sortNewestFirst(notifications))
		this.page.showNotifications(this.sortNewestFirst(notifications));
	}

	/** NLS -> NLS : sortNewestFirst() — terbaru di atas (FR-003a) */
	private sortNewestFirst(notifications: Notification[]): Notification[] {
		return [...notifications].sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime());
	}
}
