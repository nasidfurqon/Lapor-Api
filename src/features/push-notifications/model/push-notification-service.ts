/**
 * PushNotificationService «control» — class-UC-07 (robustness "Daftarkan perangkat", "Terima notifikasi",
 * "Buka tujuan notifikasi", "3a Buka aplikasi tanpa detail", "Buka detail laporan UC-05",
 * "Buka detail kejadian UC-08"; D-1). Urutan panggilan sama dengan sequence-UC-07.puml.
 * Tampilan di perangkat dilakukan sistem operasi/plugin (P-2), jadi tidak ada handleReceived().
 * Token perangkat tidak pernah ditulis ke log (FR-012).
 */
import { Notification, type NotificationData } from '#entities/notification';
import { NotificationEventType, UserRole, type ApiClient } from '#shared/api';
import type { DeviceNotifications } from '#shared/lib';
import type { NotificationPages, SessionAccess } from './notification-pages';

export class PushNotificationService {
	/** dibuat lapisan app (app/providers/notification.ts) sebelum restoreSession() — note over PNS */
	constructor(
		private readonly pages: NotificationPages,
		private readonly api: ApiClient,
		private readonly device: DeviceNotifications,
		private readonly session: SessionAccess
	) {
		// PNS -> AS : setSessionStartedHandler(() => registerDevice())
		this.session.setSessionStartedHandler(() => void this.registerDevice());
		// PNS -> DN : onTapped((data) => handleTap(data))
		this.device.onTapped((data) => this.handleTap(data));
	}

	/**
	 * AS -> PNS : registerDevice() — setiap masuk dan setiap aplikasi dibuka dengan sesi tersimpan,
	 * apa pun status izin (FR-001a, T-06). Semua galat ditangkap tanpa pesan (D-12); 401 sudah memanggil
	 * handler *a UC-02 di ApiClient.
	 */
	async registerDevice(): Promise<void> {
		try {
			// PNS -> DN : getDeviceToken()
			const deviceToken = await this.device.getDeviceToken();
			// PNS -> API : registerDevice(deviceToken) — POST /devices
			await this.api.registerDevice(deviceToken);
		} catch {
			// gagal (jaringan / batas waktu / galat server / tanpa Firebase): diam, dicoba lagi berikutnya
		}
	}

	/** DN -> PNS : handleTap(data) — langkah 3 di perangkat, termasuk 3a (FR-004a, T-11) */
	handleTap(data: NotificationData): void {
		void (async () => {
			// PNS -> AS : sessionRestored() — tunggu restoreSession() bila aplikasi baru dibuka (P-3)
			await this.session.sessionRestored();
			// PNS -> AS : currentUserId()
			const userId = this.session.currentUserId();
			if (userId === null) {
				// 3a tidak ada sesi: PNS -> LP : open() — tanpa detail
				this.pages.loginPage.open();
				return;
			}
			if (userId !== data.recipientId) {
				// 3a notifikasi milik akun lain: PNS -> AS : openCurrentHome() — tanpa detail
				this.session.openCurrentHome();
				return;
			}
			// milik akun yang sedang masuk: PNS -> N : Notification.fromData(data)
			this.openTarget(Notification.fromData(data));
		})();
	}

	/** PNS -> PNS : openTarget() / NL -> PNS : openTarget(notification) — langkah 4 (FR-004, T-08, DT-1) */
	openTarget(notification: Notification): void {
		// PNS -> AS : currentRole()
		const role = this.session.currentRole();
		if (role === UserRole.citizen) {
			// Warga (1a): PNS -> RHS : openDetail(reportNumber) — nomor dari notifikasi (FR-005a)
			if (notification.reportNumber !== null) {
				void this.pages.reportDetail.openDetail(notification.reportNumber);
			}
			return;
		}
		if (
			role === UserRole.agencyOfficer &&
			notification.eventType === NotificationEventType.assignmentWithdrawn
		) {
			// Petugas Instansi, penarikan: PNS -> IN : openAssignmentWithdrawn(incidentId) — P2t
			this.pages.incidentNavigation.openAssignmentWithdrawn(notification.incidentId);
			return;
		}
		if (role === UserRole.policeOfficer || role === UserRole.agencyOfficer) {
			// Petugas Polres / Petugas Instansi: PNS -> IN : openIncidentDetail(incidentId) — P2 / P2i
			this.pages.incidentNavigation.openIncidentDetail(notification.incidentId);
		}
	}
}
