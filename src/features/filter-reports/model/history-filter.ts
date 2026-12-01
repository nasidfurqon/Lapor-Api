import type { IncidentStatus } from '#shared/api';

/** HistoryFilterKind (enum) — class-UC-05. Chip Semua / Draf / salah satu status (FR-006). */
export enum HistoryFilterKind {
	all = 'all',
	draft = 'draft',
	status = 'status'
}

/** HistoryFilter «utility» — class-UC-05. `status` hanya terisi bila kind = status. */
export class HistoryFilter {
	constructor(
		readonly kind: HistoryFilterKind,
		readonly status: IncidentStatus | null = null
	) {}
}
