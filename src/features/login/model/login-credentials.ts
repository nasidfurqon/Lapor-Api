/**
 * LoginCredentials «utility» — class-UC-02; mewujudkan control robustness "Periksa isian masuk".
 * Nomor HP dan kata sandi hanya di memori selama proses masuk (FR-010, NFR-06).
 */
import { REQUIRED_FIELD_MESSAGE } from '#entities/user';
import { FieldError, RegistrationField, type LoginRequestData } from '#shared/api';

export class LoginCredentials implements LoginRequestData {
	constructor(
		readonly phoneNumber: string,
		readonly password: string
	) {}

	/**
	 * Langkah 2 / 2a (FR-001a): nomor HP kosong setelah trim = kosong;
	 * kata sandi dihitung apa adanya (kosong hanya bila panjang 0). Urutan: phoneNumber, password.
	 */
	validate(): FieldError[] {
		const errors: FieldError[] = [];
		if (this.phoneNumber.trim() === '') {
			errors.push(new FieldError(RegistrationField.phoneNumber, REQUIRED_FIELD_MESSAGE));
		}
		if (this.password.length === 0) {
			errors.push(new FieldError(RegistrationField.password, REQUIRED_FIELD_MESSAGE));
		}
		return errors;
	}
}
