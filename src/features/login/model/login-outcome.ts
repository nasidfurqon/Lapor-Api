/** LoginOutcomeKind — class-UC-02; hasil AuthService.login() untuk LoginPage (data-model.md). */
import type { FieldError } from '#shared/api';

export enum LoginOutcomeKind {
	success = 'success',
	invalid = 'invalid',
	offline = 'offline',
	invalidCredentials = 'invalidCredentials',
	accountDisabled = 'accountDisabled',
	adminRejected = 'adminRejected',
	failed = 'failed'
}

/** LoginOutcome «utility» — class-UC-02. */
export class LoginOutcome {
	constructor(
		readonly kind: LoginOutcomeKind,
		readonly fieldErrors: FieldError[] = []
	) {}
}
