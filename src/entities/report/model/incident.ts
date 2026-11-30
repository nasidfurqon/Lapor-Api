import type { IncidentStatus } from '#shared/api';

/**
 * Incident «entity» — class-UC-03 (domain: Kejadian). Status melekat pada kejadian (BR-09).
 * Laporan baru: mainReportNumber = nomor laporan itu sendiri; laporan ganda: nomor laporan utama.
 */
export class Incident {
	constructor(
		readonly status: IncidentStatus,
		readonly mainReportNumber: string
	) {}
}
