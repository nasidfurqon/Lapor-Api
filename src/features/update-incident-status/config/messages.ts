import { IncidentStatus } from '#shared/api';

/**
 * Teks UC-09 — persis spec.md (Rujukan langkah 1–2/4–5, Rincian 2a/5a dan pengaman 403, FR-005/FR-005a; clarify T-01 – T-06).
 * Kunci = nilai IncidentStatus yang akan dikirim (`Incident.nextOfficerStatus()`).
 */
export type OfficerNextStatus = IncidentStatus.in_progress | IncidentStatus.resolved;

/** Tombol perubahan status (langkah 1 dan 4). */
export const ACTION_LABELS: Readonly<Record<OfficerNextStatus, string>> = {
	[IncidentStatus.in_progress]: 'Tiba di lokasi · mulai pemadaman',
	[IncidentStatus.resolved]: 'Pemadaman selesai'
};

/** Judul dialog konfirmasi (T-03). */
export const DIALOG_TITLES: Readonly<Record<OfficerNextStatus, string>> = {
	[IncidentStatus.in_progress]: 'Tandai tiba di lokasi?',
	[IncidentStatus.resolved]: 'Nyatakan pemadaman selesai?'
};

/** Isi dialog konfirmasi (T-03). */
export const DIALOG_BODIES: Readonly<Record<OfficerNextStatus, string>> = {
	[IncidentStatus.in_progress]:
		'Status akan menjadi Pemadaman Berlangsung dan tidak dapat dikembalikan.',
	[IncidentStatus.resolved]: 'Pelapor akan diminta mengonfirmasi. Status tidak dapat dikembalikan.'
};

/** Tombol Ya pada dialog (T-03). */
export const CONFIRM_LABELS: Readonly<Record<OfficerNextStatus, string>> = {
	[IncidentStatus.in_progress]: 'Ya, mulai pemadaman',
	[IncidentStatus.resolved]: 'Ya, selesai'
};

export const CANCEL_LABEL = 'Batal';

/** Kotak Info Sukses sesudah 200 (T-01/T-02); label dari STATUS_LABELS. */
export const STATUS_UPDATED_MESSAGE = (label: string): string =>
	`Status diperbarui menjadi ${label}.`;

/** Kotak Info Peringatan P3e, 409 (T-04). */
export const STATUS_CHANGED_MESSAGE = 'Status kejadian sudah berubah. Status terbaru ditampilkan.';

/** Kotak Info Galat, 403 (T-05). */
export const NOT_AUTHORIZED_MESSAGE = 'Anda tidak berwenang mengubah status kejadian ini.';

/** Kotak Info Galat, gagal kirim (T-06). */
export const SEND_FAILED_MESSAGE = 'Status belum terkirim. Periksa jaringan lalu coba lagi.';

/** Kotak Info P4 (FR-005a). */
export const AWAITING_CONFIRMATION_MESSAGE = 'Menunggu konfirmasi pelapor.';
