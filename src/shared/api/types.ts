/** Isian formulir pendaftaran — class-UC-01 `RegistrationField`. */
export enum RegistrationField {
	name = 'name',
	phoneNumber = 'phoneNumber',
	address = 'address',
	password = 'password'
}

/**
 * CitizenRegistrationData «utility» — class-UC-01 (revisi P-1).
 * Bentuk data yang dikirim ApiClient.postRegistration; dipenuhi oleh entity Citizen.
 */
export interface CitizenRegistrationData {
	readonly name: string;
	readonly phoneNumber: string;
	readonly address: string;
	readonly password: string;
}

/** Kunci isian di API tim web (docs/03-api/kebutuhan-api-mobile.md no. 1) → isian di kode (research R-09). */
export const REGISTRATION_API_FIELDS: Readonly<Record<string, RegistrationField>> = {
	nama: RegistrationField.name,
	no_hp: RegistrationField.phoneNumber,
	alamat: RegistrationField.address,
	kata_sandi: RegistrationField.password
};

/** Peran pengguna — class-UC-02 `UserRole` (data-model.md). Personel Polsek = agencyOfficer. */
export enum UserRole {
	citizen = 'citizen',
	policeOfficer = 'policeOfficer',
	agencyOfficer = 'agencyOfficer',
	admin = 'admin'
}

/**
 * LoginRequestData «utility» — class-UC-02.
 * Bentuk data yang dikirim ApiClient.postLogin; dipenuhi oleh LoginCredentials (features/login).
 */
export interface LoginRequestData {
	readonly phoneNumber: string;
	readonly password: string;
}

/**
 * LoginResult «utility» — class-UC-02 (revisi userId, CDR-UC-04).
 * role = null bila peran kosong/tidak dikenal, token tidak sah, atau user_id tidak ada (4d; UC-02 FR-003b).
 */
export class LoginResult {
	constructor(
		readonly token: string,
		readonly role: UserRole | null,
		readonly userId: string
	) {}
}

/**
 * Nilai `peran` di API tim web → UserRole (research R-08; contracts/post-auth-login.md).
 * Nilai admin belum ada di kontrak; ketiga ejaan dipetakan ke admin agar 4c berlaku.
 */
export const LOGIN_ROLE_VALUES: Readonly<Record<string, UserRole>> = {
	warga: UserRole.citizen,
	petugas_polres: UserRole.policeOfficer,
	petugas_instansi: UserRole.agencyOfficer,
	admin: UserRole.admin,
	admin_polres: UserRole.admin,
	admin_polsek: UserRole.admin
};

/** Status penanganan kejadian — class-UC-03 `IncidentStatus` (aturan-diagram §0.4). */
export enum IncidentStatus {
	received = 'received',
	verified = 'verified',
	assigned = 'assigned',
	in_progress = 'in_progress',
	resolved = 'resolved',
	closed = 'closed',
	rejected = 'rejected'
}

/** Nilai `status` mentah di API → IncidentStatus (contracts/post-reports.md). Nilai lain tidak dikenal. */
export const INCIDENT_STATUS_VALUES: Readonly<Record<string, IncidentStatus>> = {
	received: IncidentStatus.received,
	verified: IncidentStatus.verified,
	assigned: IncidentStatus.assigned,
	in_progress: IncidentStatus.in_progress,
	resolved: IncidentStatus.resolved,
	closed: IncidentStatus.closed,
	rejected: IncidentStatus.rejected
};

/**
 * ReportSubmissionData «utility» — class-UC-03.
 * Bentuk data yang dikirim ApiClient.postReport; dihasilkan Report.toSubmissionData (entities/report).
 */
export interface ReportSubmissionData {
	readonly deviceReportId: string;
	readonly photo: Blob;
	readonly latitude: number;
	readonly longitude: number;
	readonly accuracyM: number;
	readonly reportedAt: Date;
	readonly description: string;
}

/** ReportResult «utility» — class-UC-03. Balikan POST /reports yang berhasil (langkah 8, 8b). */
export class ReportResult {
	constructor(
		readonly reportNumber: string,
		readonly status: IncidentStatus,
		readonly isDuplicate: boolean,
		readonly mainReportNumber: string
	) {}
}

/**
 * RejectionReason (enum) — class-UC-05 (domain: Alasan Penolakan, aturan-diagram §0.4).
 * Daftar baku BR-13; label Indonesia di entities/incident/config/messages.ts.
 */
export enum RejectionReason {
	wasteBurningOrControlled = 'wasteBurningOrControlled',
	locationMismatch = 'locationMismatch',
	unclearOrNotFire = 'unclearOrNotFire',
	prank = 'prank',
	other = 'other'
}

/** Kode `alasan_tolak` di API → RejectionReason (contracts/get-report-detail.md, design D-7). */
export const REJECTION_REASON_VALUES: Readonly<Record<string, RejectionReason>> = {
	pembakaran_terkendali: RejectionReason.wasteBurningOrControlled,
	lokasi_tidak_sesuai: RejectionReason.locationMismatch,
	foto_tidak_jelas: RejectionReason.unclearOrNotFire,
	laporan_iseng: RejectionReason.prank,
	lainnya: RejectionReason.other
};

/** ReportSummaryData «utility» — class-UC-05. Satu item GET /reports/mine (contracts/get-reports-mine.md). */
export interface ReportSummaryData {
	readonly reportNumber: string;
	readonly photoUrl: string;
	readonly reportedAt: Date;
	/** status kejadian, bukan status laporan (BR-09) */
	readonly status: IncidentStatus;
	readonly mainReportNumber: string;
}

/** StatusHistoryData «utility» — class-UC-05. Satu entri riwayat; tanpa nama pengubah (T-07). */
export interface StatusHistoryData {
	readonly status: IncidentStatus;
	readonly changedAt: Date;
}

/** ReportDetailData «utility» — class-UC-05. Balikan GET /reports/{no} (contracts/get-report-detail.md). */
export interface ReportDetailData {
	readonly reportNumber: string;
	readonly photoUrls: string[];
	readonly reportedAt: Date;
	readonly latitude: number;
	readonly longitude: number;
	readonly accuracyM: number;
	readonly description: string;
	readonly status: IncidentStatus;
	readonly mainReportNumber: string;
	readonly rejectionReason: RejectionReason | null;
	readonly adminNote: string | null;
	/** hanya nama; tanpa posisi atau kontak (BR-14) */
	readonly policeOfficerName: string | null;
	readonly statusHistory: StatusHistoryData[];
	// UC-10 (specs/010-uc10-nyatakan-selesai/contracts/get-report-detail-uc10.md)
	/** id kejadian untuk POST /incidents/{id}/close; tidak ada → '' (FR-014) */
	readonly incidentId: string;
	/** = konfirmasi_selesai !== false; hanya false eksplisit = ditutup otomatis (FR-007, FR-014) */
	readonly hasCloseConfirmation: boolean;
}

/**
 * NotificationEventType (enum) — class-UC-07; atribut domain Notifikasi.jenis peristiwa (D-9).
 * Nilai Inggris di kode, kode API Indonesia lewat NOTIFICATION_EVENT_VALUES (NFR-08, research R-07).
 */
export enum NotificationEventType {
	/** 1a, termasuk permintaan konfirmasi Pemadaman Selesai (T-10) */
	statusChanged = 'statusChanged',
	/** 1b */
	policeOfficerAssigned = 'policeOfficerAssigned',
	/** 1c */
	disposition = 'disposition',
	/** 1c */
	polsekPersonnelAssigned = 'polsekPersonnelAssigned',
	/** 1c — tujuan P2t (T-08) */
	assignmentWithdrawn = 'assignmentWithdrawn'
}

/** Kode `jenis` API → NotificationEventType (contracts/get-notifications.md, push-payload.md). */
export const NOTIFICATION_EVENT_VALUES: Readonly<Record<string, NotificationEventType>> = {
	status_berubah: NotificationEventType.statusChanged,
	penugasan_polres: NotificationEventType.policeOfficerAssigned,
	disposisi: NotificationEventType.disposition,
	penugasan_polsek: NotificationEventType.polsekPersonnelAssigned,
	penarikan: NotificationEventType.assignmentWithdrawn
};

/**
 * NotificationData «utility» — class-UC-07. Bentuk bersama item GET /notifications dan data muatan push
 * (contracts/get-notifications.md, push-payload.md; data-model.md).
 */
export interface NotificationData {
	readonly id: string;
	/** judul apa adanya dari API (T-01) */
	readonly title: string;
	/** isi apa adanya dari API (T-01) */
	readonly body: string;
	readonly sentAt: Date;
	readonly eventType: NotificationEventType;
	readonly incidentId: string;
	/** nomor laporan terbaru milik Warga (T-10); null untuk Petugas */
	readonly reportNumber: string | null;
	/** user_id penerima, untuk 3a (T-11) */
	readonly recipientId: string;
}

/**
 * Priority (enum) — class-UC-08; domain Prioritas (BR-08). Ditetapkan Admin Polsek; tidak mengubah status.
 * Label "Darurat" / "Tidak Darurat" di entities/incident/config/messages.ts (PRIORITY_LABELS).
 */
export enum Priority {
	emergency = 'emergency',
	nonEmergency = 'nonEmergency'
}

/** Kode `prioritas` API → Priority (contracts/get-assignments.md, get-incident-detail.md). */
export const PRIORITY_VALUES: Readonly<Record<string, Priority>> = {
	darurat: Priority.emergency,
	tidak_darurat: Priority.nonEmergency
};

/**
 * TaskData «utility» — class-UC-08. Satu entri GET /assignments: satu per kejadian (T-13)
 * (contracts/get-assignments.md; data-model.md).
 */
export interface TaskData {
	readonly incidentId: string;
	readonly mainReportNumber: string;
	readonly status: IncidentStatus;
	/** null = belum ditetapkan → lencana tidak tampil (FR-003b, T-06) */
	readonly priority: Priority | null;
	/** waktu paling awal Petugas ditugaskan atau menerima disposisi (T-13) */
	readonly assignedAt: Date;
}

/**
 * IncidentDetailData «utility» — class-UC-08. Balikan GET /incidents/{id}: data laporan utama saja (T-09)
 * (contracts/get-incident-detail.md; data-model.md). Tanpa nomor HP pelapor (NFR-09).
 */
export interface IncidentDetailData {
	readonly id: string;
	readonly mainReportNumber: string;
	readonly status: IncidentStatus;
	readonly priority: Priority | null;
	/** ≥ 1, urutan tampil ("1 / N") */
	readonly photoUrls: string[];
	readonly reportedAt: Date;
	readonly latitude: number;
	readonly longitude: number;
	readonly accuracyM: number;
	/** boleh kosong, ≤ 300 karakter */
	readonly description: string;
	/** ≥ 1, terlama dahulu, tanpa nama pengubah (T-11) */
	readonly statusHistory: StatusHistoryData[];
	/** true hanya bila penugasan Petugas yang meminta ditarik (BR-10, T-08, design D-4) */
	readonly assignmentWithdrawn: boolean;
}
