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
}
