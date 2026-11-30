import type { FieldError } from '#shared/api';

/** Jenis hasil pendaftaran — class-UC-01 `RegistrationOutcomeKind`. */
export enum RegistrationOutcomeKind {
	success = 'success',
	invalid = 'invalid',
	offline = 'offline',
	phoneTaken = 'phoneTaken',
	apiInvalid = 'apiInvalid',
	failed = 'failed'
}

/** RegistrationOutcome «utility» — balikan RegistrationService.register() (class-UC-01). */
export class RegistrationOutcome {
	constructor(
		readonly kind: RegistrationOutcomeKind,
		readonly fieldErrors: FieldError[] = [],
		readonly message: string = ''
	) {}
}
