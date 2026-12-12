/** Teks halaman Akun (usulan S12) dan dialog Keluar (S3c) — UC-11 FR-002, FR-004 (semula UC-02 FR-013, UC-11 FR-004). */

import { UserRole } from '#shared/api';

export const ACCOUNT_TITLE = 'Akun';
export const LOADING_LABEL = 'Memuat profil';
export const NAME_LABEL = 'Nama';
export const PHONE_LABEL = 'Nomor HP';
export const ROLE_LABEL = 'Peran';
export const ADDRESS_LABEL = 'Alamat';
/** Satu label untuk instansi atau Polsek (tasks T045: UserProfile hanya membawa unitName). */
export const UNIT_LABEL = 'Instansi / Polsek';
export const RETRY_LABEL = 'Coba Lagi';
export const LOGOUT_LABEL = 'Keluar';

/** Label peran di halaman Akun (UC-11 FR-002). */
export const ROLE_NAMES: Readonly<Record<UserRole, string>> = {
	[UserRole.citizen]: 'Warga',
	[UserRole.policeOfficer]: 'Petugas Polres',
	[UserRole.agencyOfficer]: 'Petugas Instansi',
	[UserRole.admin]: 'Admin'
};

/** Dialog S3c Keluar dari Akun (UC-11 FR-004; semula UC-04 FR-004b, lalu UC-02 FR-014). */
export const LOGOUT_TITLE = 'Keluar dari akun?';
export const YES_LABEL = 'Ya';
export const NO_LABEL = 'Tidak';
