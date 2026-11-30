/**
 * Citizen «entity» — konsep domain Warga (class-UC-01, §0.4).
 * Data hanya di memori selama pendaftaran; kata sandi tidak disimpan di perangkat (FR-010, NFR-06).
 */
import { FieldError, RegistrationField, type CitizenRegistrationData } from '#shared/api';
import {
	PASSWORD_MIN_LENGTH,
	PASSWORD_MIN_LENGTH_MESSAGE,
	REQUIRED_FIELD_MESSAGE
} from '../config/messages';
import { User } from './user';

export class Citizen extends User implements CitizenRegistrationData {
	constructor(
		readonly name: string,
		readonly phoneNumber: string,
		readonly address: string,
		readonly password: string
	) {
		super();
	}

	/**
	 * Langkah 4 / 4a: semua isian wajib terisi dan kata sandi minimal 8 karakter.
	 * Nama, nomor HP, alamat: kosong setelah trim = kosong (FR-003a); tanpa pemeriksaan format nomor HP.
	 * Kata sandi: dihitung apa adanya, tanpa trim (FR-003a).
	 * Mengembalikan semua galat sekaligus, urut name, phoneNumber, address, password.
	 */
	validate(): FieldError[] {
		const errors: FieldError[] = [];

		if (this.name.trim() === '') {
			errors.push(new FieldError(RegistrationField.name, REQUIRED_FIELD_MESSAGE));
		}
		if (this.phoneNumber.trim() === '') {
			errors.push(new FieldError(RegistrationField.phoneNumber, REQUIRED_FIELD_MESSAGE));
		}
		if (this.address.trim() === '') {
			errors.push(new FieldError(RegistrationField.address, REQUIRED_FIELD_MESSAGE));
		}
		if (this.password.length === 0) {
			errors.push(new FieldError(RegistrationField.password, REQUIRED_FIELD_MESSAGE));
		} else if (this.password.length < PASSWORD_MIN_LENGTH) {
			errors.push(new FieldError(RegistrationField.password, PASSWORD_MIN_LENGTH_MESSAGE));
		}

		return errors;
	}
}
