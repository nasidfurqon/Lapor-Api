/**
 * DeviceNotifications «boundary» — class-UC-07 (robustness "Notifikasi Perangkat"; tasks T009).
 * Adaptor plugin @capacitor/push-notifications (research R-01 – R-07):
 * - izin notifikasi (Android 13+ menampilkan dialog sistem; Android ≤ 12 selalu granted, R-03);
 * - token perangkat lewat register() → 'registration' / 'registrationError' (R-05);
 * - ketukan notifikasi lewat 'pushNotificationActionPerformed' (R-06).
 * Tampilan notifikasi di perangkat (layar belakang dan depan) dilakukan sistem operasi/plugin lewat
 * presentationOptions di capacitor.config.ts (P-2); tidak ada pendengar pushNotificationReceived.
 * Token perangkat tidak pernah ditulis ke log (FR-012). Di peramban fungsi push tidak aktif.
 */
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { NotificationEventType, type NotificationData } from '../api';
import { REQUEST_TIMEOUT_MS } from '../config';
import { PermissionState } from './device-permissions';

/** Status izin mentah plugin → PermissionState UC-03 (research R-03). */
function toPermissionState(receive: string): PermissionState {
	if (receive === 'granted') return PermissionState.granted;
	if (receive === 'denied') return PermissionState.denied;
	return PermissionState.prompt; // 'prompt' | 'prompt-with-rationale'
}

/** Nilai data FCM (selalu string) → teks. */
function text(value: unknown): string {
	return typeof value === 'string' ? value : '';
}

/**
 * Notifikasi yang diketuk → NotificationData. Data FCM API web (PushService.buildMessage,
 * docs/03-api/kesesuaian-api-web.md B.7): `id`, `reportId`, `recipientId`, `createdAt`, semuanya string.
 * API web tidak mengirim jenis peristiwa; tujuan ditentukan `reportId` seperti daftar notifikasi
 * (Warga → Detail Laporan; Petugas → Detail Kejadian, P2t dari data detail).
 * Data tidak valid → null; aplikasi terbuka tanpa berpindah layar (plan P-6).
 */
function toNotificationData(
	title: unknown,
	body: unknown,
	data: Record<string, unknown> | undefined
): NotificationData | null {
	const raw = data ?? {};
	const id = text(raw.id);
	const reportId = text(raw.reportId);
	const recipientId = text(raw.recipientId);
	const sentAt = new Date(text(raw.createdAt));
	if (id === '' || reportId === '' || recipientId === '') return null;

	return {
		id,
		title: text(title),
		body: text(body),
		sentAt: Number.isNaN(sentAt.getTime()) ? new Date() : sentAt,
		eventType: NotificationEventType.statusChanged,
		incidentId: reportId,
		reportNumber: reportId,
		recipientId
	};
}

export class DeviceNotifications {
	/** NPS -> DN : checkPermission() */
	async checkPermission(): Promise<PermissionState> {
		try {
			return toPermissionState((await PushNotifications.checkPermissions()).receive);
		} catch {
			// Peramban tanpa dukungan push (pengembangan saja; pola DevicePermissions)
			return PermissionState.granted;
		}
	}

	/** NPS -> DN : requestPermission() */
	async requestPermission(): Promise<PermissionState> {
		try {
			return toPermissionState((await PushNotifications.requestPermissions()).receive);
		} catch {
			return PermissionState.denied;
		}
	}

	/**
	 * PNS -> DN : getDeviceToken(). register() tidak meminta izin, sehingga pendaftaran berjalan apa pun
	 * status izin (T-06). Gagal (registrationError, tanpa google-services.json, batas waktu) → ditolak.
	 */
	async getDeviceToken(): Promise<string> {
		if (!Capacitor.isNativePlatform()) throw new Error('push tidak tersedia');

		const handles: PluginListenerHandle[] = [];
		try {
			return await new Promise<string>((resolve, reject) => {
				const timer = setTimeout(() => reject(new Error('batas waktu')), REQUEST_TIMEOUT_MS);
				const done = (fn: () => void) => {
					clearTimeout(timer);
					fn();
				};
				void (async () => {
					try {
						handles.push(
							await PushNotifications.addListener('registration', (token) =>
								done(() => resolve(token.value))
							)
						);
						handles.push(
							await PushNotifications.addListener('registrationError', () =>
								done(() => reject(new Error('pendaftaran gagal')))
							)
						);
						await PushNotifications.register();
					} catch {
						done(() => reject(new Error('pendaftaran gagal')));
					}
				})();
			});
		} finally {
			for (const handle of handles) void handle.remove();
		}
	}

	/** PNS -> DN : onTapped((data) => handleTap(data)) */
	onTapped(handler: (data: NotificationData) => void): void {
		if (!Capacitor.isNativePlatform()) return;
		void PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
			const { title, body, data } = action.notification;
			const notification = toNotificationData(title, body, data as Record<string, unknown>);
			if (notification !== null) handler(notification);
		}).catch(() => undefined);
	}
}

export const deviceNotifications = new DeviceNotifications();
