import type { NotificationData, NotificationEventType } from '#shared/api';

/**
 * Notification «entity» — class-UC-07 (domain: Notifikasi, §0.4; data-model.md).
 * Atribut domain: judul (title), isi (body), waktu (sentAt), jenis peristiwa (eventType).
 * Hubungan domain sebagai rujukan (D-8): Kejadian (incidentId), Laporan 0..1 (reportNumber),
 * Pengguna penerima (recipientId). Tanpa status baca (T-04); objek hanya-baca.
 */
export class Notification {
	constructor(
		readonly id: string,
		readonly title: string,
		readonly body: string,
		readonly sentAt: Date,
		readonly eventType: NotificationEventType,
		readonly incidentId: string,
		readonly reportNumber: string | null,
		readonly recipientId: string
	) {}

	/** PNS/NLS -> N : Notification.fromData(data) */
	static fromData(data: NotificationData): Notification {
		return new Notification(
			data.id,
			data.title,
			data.body,
			data.sentAt,
			data.eventType,
			data.incidentId,
			data.reportNumber,
			data.recipientId
		);
	}
}
