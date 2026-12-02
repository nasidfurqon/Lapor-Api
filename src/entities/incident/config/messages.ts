import { IncidentStatus, Priority, RejectionReason } from '#shared/api';

/** Nilai lencana: tujuh status kejadian atau 'draft' (laporan masih di perangkat, UC-04). */
export type BadgeStatus = IncidentStatus | 'draft';

/** Label status (design.md §2.3) — satu-satunya tempat label ditulis (StatusBadge, chip, linimasa). */
export const STATUS_LABELS: Readonly<Record<BadgeStatus, string>> = {
	draft: 'Draf',
	[IncidentStatus.received]: 'Diterima',
	[IncidentStatus.verified]: 'Terverifikasi',
	[IncidentStatus.assigned]: 'Petugas Ditugaskan',
	[IncidentStatus.in_progress]: 'Pemadaman Berlangsung',
	[IncidentStatus.resolved]: 'Pemadaman Selesai',
	[IncidentStatus.closed]: 'Ditutup',
	[IncidentStatus.rejected]: 'Ditolak'
};

/** Label alasan penolakan baku BR-13 (contracts/get-report-detail.md). */
export const REJECTION_REASON_LABELS: Readonly<Record<RejectionReason, string>> = {
	[RejectionReason.wasteBurningOrControlled]: 'Pembakaran sampah atau terkendali',
	[RejectionReason.locationMismatch]: 'Lokasi tidak sesuai',
	[RejectionReason.unclearOrNotFire]: 'Foto tidak jelas atau bukan kebakaran',
	[RejectionReason.prank]: 'Laporan iseng',
	[RejectionReason.other]: 'Lainnya'
};

/** Label Lencana Prioritas (BR-08; design.md §7.4a) — UC-08. */
export const PRIORITY_LABELS: Readonly<Record<Priority, string>> = {
	[Priority.emergency]: 'Darurat',
	[Priority.nonEmergency]: 'Tidak Darurat'
};
