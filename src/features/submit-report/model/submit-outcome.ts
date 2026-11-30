import type { Report, ReportFieldError } from '#entities/report';

/** Hasil ReportSubmissionService.submit() — class-UC-03 `SubmitOutcomeKind`. */
export enum SubmitOutcomeKind {
	sent = 'sent',
	duplicate = 'duplicate',
	invalid = 'invalid',
	offline = 'offline',
	outOfArea = 'outOfArea',
	sessionExpired = 'sessionExpired',
	failed = 'failed'
}

/** SubmitOutcome «utility» — class-UC-03. Pemetaan ke tindakan: data-model.md. */
export class SubmitOutcome {
	constructor(
		readonly kind: SubmitOutcomeKind,
		readonly fieldErrors: ReportFieldError[] = [],
		readonly report: Report | null = null
	) {}
}
