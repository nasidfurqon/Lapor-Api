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
