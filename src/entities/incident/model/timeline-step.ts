import type { IncidentStatus } from '#shared/api';

/** TimelineStepState (enum) — class-UC-05. Gaya Linimasa Status design.md §7.11: Selesai / Aktif / Menunggu. */
export enum TimelineStepState {
	done = 'done',
	active = 'active',
	pending = 'pending'
}

/** TimelineStep «utility» — class-UC-05. Satu tahap linimasa; tahap menunggu tanpa tanggal (FR-008). */
export class TimelineStep {
	constructor(
		readonly status: IncidentStatus,
		readonly changedAt: Date | null,
		readonly state: TimelineStepState
	) {}
}
