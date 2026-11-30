/**
 * RegistrationService «control» — class-UC-01; mewujudkan control robustness
 * "Periksa isian pendaftaran", "Periksa koneksi jaringan", dan "Kirim data pendaftaran".
 * Urutan panggilan sama dengan sequence-UC-01.puml.
 */
import type { Citizen } from '#entities/user';
import { ApiError, NetworkError, apiClient } from '#shared/api';
import { networkStatus } from '#shared/lib';
import { RegistrationOutcome, RegistrationOutcomeKind } from './registration-outcome';

export class RegistrationService {
	async register(citizen: Citizen): Promise<RegistrationOutcome> {
		// 4. Memeriksa isian wajib dan kata sandi minimal 8 karakter
		const fieldErrors = citizen.validate();
		if (fieldErrors.length > 0) {
			// 4a
			return new RegistrationOutcome(RegistrationOutcomeKind.invalid, fieldErrors);
		}

		// 5. Memeriksa koneksi lalu mengirim data pendaftaran
		if (!(await networkStatus.isOnline())) {
			// 5a (sebelum mengirim)
			return new RegistrationOutcome(RegistrationOutcomeKind.offline);
		}

		try {
			await apiClient.postRegistration(citizen);
			// 6 → 7
			return new RegistrationOutcome(RegistrationOutcomeKind.success);
		} catch (error) {
			if (error instanceof NetworkError) {
				// 5a (gagal terhubung / batas waktu habis)
				return new RegistrationOutcome(RegistrationOutcomeKind.offline);
			}
			if (error instanceof ApiError && error.status === 409) {
				// 6a
				return new RegistrationOutcome(RegistrationOutcomeKind.phoneTaken);
			}
			if (error instanceof ApiError && error.status === 422) {
				// 6b
				return new RegistrationOutcome(
					RegistrationOutcomeKind.apiInvalid,
					error.fieldErrors,
					error.message
				);
			}
			// 6c
			return new RegistrationOutcome(RegistrationOutcomeKind.failed);
		}
	}
}

export const registrationService = new RegistrationService();
