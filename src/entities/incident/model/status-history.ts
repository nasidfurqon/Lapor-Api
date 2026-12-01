import type { IncidentStatus } from '#shared/api';

/**
 * StatusHistory «entity» — class-UC-05 (domain: Riwayat Status, §0.4).
 * Satu perubahan status kejadian beserta waktunya; tanpa nama pengubah (clarify T-07).
 */
export class StatusHistory {
	/** SR -> SH : new StatusHistory(status, changedAt) */
	constructor(
		readonly status: IncidentStatus,
		readonly changedAt: Date
	) {}
}
