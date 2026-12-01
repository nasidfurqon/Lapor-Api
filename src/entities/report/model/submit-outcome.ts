import type { Report } from './report';
import type { ReportFieldError } from './report-field-error';

/**
 * Hasil ReportSubmissionService.submit() — class-UC-03 `SubmitOutcomeKind`.
 * Dipindah dari features/submit-report (UC-04 research R-07, keputusan CDR P-6) agar
 * features/resend-draft dapat membacanya tanpa impor antar-feature. Isi tidak berubah.
 */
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
