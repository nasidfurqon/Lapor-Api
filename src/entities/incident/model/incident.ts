import { IncidentStatus, type RejectionReason } from '#shared/api';
import type { PoliceOfficer } from '#entities/user/@x/incident';
import type { StatusHistory } from './status-history';
import { TimelineStep, TimelineStepState } from './timeline-step';

/** Urutan tahap tetap untuk tampilan linimasa (BR-05); bukan validasi transisi (NFR-02). */
const STEP_ORDER: readonly IncidentStatus[] = [
	IncidentStatus.received,
	IncidentStatus.verified,
	IncidentStatus.assigned,
	IncidentStatus.in_progress,
	IncidentStatus.resolved,
	IncidentStatus.closed
];

/** Status akhir: tanpa tahap menunggu (BR-07, FR-008). */
const FINAL_STATUSES: readonly IncidentStatus[] = [IncidentStatus.closed, IncidentStatus.rejected];

/**
 * Incident «entity» — class-UC-03, dipindah ke entities/incident dan diperluas UC-05 (P-1, design D-5).
 * Domain: Kejadian. Status, alasan penolakan, catatan admin, petugas, dan riwayat melekat pada kejadian (BR-09).
 * Laporan baru: mainReportNumber = nomor laporan itu sendiri; laporan ganda: nomor laporan utama.
 * Parameter UC-05 opsional, sehingga `new Incident(status, mainReportNumber)` UC-03 tetap sah.
 */
export class Incident {
	/** SR -> I : new Incident(status, mainReportNumber, rejectionReason, adminNote, policeOfficer, statusHistory) */
	constructor(
		readonly status: IncidentStatus,
		readonly mainReportNumber: string,
		readonly rejectionReason: RejectionReason | null = null,
		readonly adminNote: string | null = null,
		readonly policeOfficer: PoliceOfficer | null = null,
		readonly statusHistory: StatusHistory[] = []
	) {}

	/**
	 * RD -> I : timeline() — data-model.md "timeline()", research R-12.
	 * Entri riwayat → done (entri terakhir → active); tahap urutan tetap setelah status sekarang → pending
	 * tanpa tanggal; status Ditutup/Ditolak → tanpa tahap pending.
	 */
	timeline(): TimelineStep[] {
		const steps = this.statusHistory.map(
			(entry, index) =>
				new TimelineStep(
					entry.status,
					entry.changedAt,
					index === this.statusHistory.length - 1
						? TimelineStepState.active
						: TimelineStepState.done
				)
		);
		if (FINAL_STATUSES.includes(this.status)) return steps;

		const reached = new Set(this.statusHistory.map((entry) => entry.status));
		const currentIndex = STEP_ORDER.indexOf(this.status);
		for (const status of STEP_ORDER.slice(currentIndex + 1)) {
			if (!reached.has(status))
				steps.push(new TimelineStep(status, null, TimelineStepState.pending));
		}
		return steps;
	}
}
