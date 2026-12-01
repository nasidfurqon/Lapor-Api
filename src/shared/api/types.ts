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
