import {
	IncidentStatus,
	type IncidentDetailData,
	type Priority,
	type RejectionReason,
	type TaskData
} from '#shared/api';
import { Report } from '#entities/report/@x/incident';
import type { PoliceOfficer } from '#entities/user/@x/incident';
import type { CloseConfirmation } from './close-confirmation';
import { StatusHistory } from './status-history';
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

/** Tahap berikutnya yang diubah Petugas Polres (BR-05, BR-06; UC-09 data-model §1). */
const OFFICER_NEXT_STATUS: Readonly<Partial<Record<IncidentStatus, IncidentStatus>>> = {
	[IncidentStatus.assigned]: IncidentStatus.in_progress,
	[IncidentStatus.in_progress]: IncidentStatus.resolved
};

/** Status akhir: tanpa tahap menunggu (BR-07, FR-008). */
const FINAL_STATUSES: readonly IncidentStatus[] = [IncidentStatus.closed, IncidentStatus.rejected];

/**
 * Jendela konfirmasi 72 jam sejak Pemadaman Selesai (UC-10 clarify T-01). Hanya untuk menampilkan batas;
 * penutupan otomatis dilakukan API (FR-009, BR-16).
 */
const CONFIRMATION_WINDOW_MS = 72 * 60 * 60 * 1000;

/**
 * Incident «entity» — class-UC-03, dipindah ke entities/incident dan diperluas UC-05 (P-1, design D-5).
 * Domain: Kejadian. Status, alasan penolakan, catatan admin, petugas, dan riwayat melekat pada kejadian (BR-09).
 * Laporan baru: mainReportNumber = nomor laporan itu sendiri; laporan ganda: nomor laporan utama.
 * Parameter UC-05 opsional, sehingga `new Incident(status, mainReportNumber)` UC-03 tetap sah.
 * UC-08 (class-UC-08, design D-5; CDR-UC-08): tiga parameter opsional lagi di akhir — `id`, `priority`
 * (null = belum ditetapkan → lencana tidak tampil, FR-003b), `mainReport` (laporan utama, T-09) — serta
 * fromTask() dan fromDetail(). Pemanggilan UC-03/UC-05 tetap sah.
 * UC-09 (class-UC-09, design D-6; CDR-UC-09): nextOfficerStatus() — tahap yang diubah Petugas Polres.
 * UC-10 (class-UC-10, design D-3, D-7; CDR-UC-10): parameter ke-10 `closeConfirmation` (null = tanpa
 * Konfirmasi Selesai), confirmationDeadline(), dan isAutoClosed(). Pemanggilan sebelumnya tetap sah.
 */
export class Incident {
	/** SR -> I : new Incident(status, mainReportNumber, rejectionReason, adminNote, policeOfficer, statusHistory) */
	constructor(
		readonly status: IncidentStatus,
		readonly mainReportNumber: string,
		readonly rejectionReason: RejectionReason | null = null,
		readonly adminNote: string | null = null,
		readonly policeOfficer: PoliceOfficer | null = null,
		readonly statusHistory: StatusHistory[] = [],
		readonly id: string = '',
		readonly priority: Priority | null = null,
		readonly mainReport: Report | null = null,
		readonly closeConfirmation: CloseConfirmation | null = null
	) {}

	/** TI -> I : Incident.fromTask(data) — UC-08 langkah 2 (satu entri Daftar Tugas). */
	static fromTask(data: TaskData): Incident {
		return new Incident(
			data.status,
			data.mainReportNumber,
			null,
			null,
			null,
			[],
			data.incidentId,
			data.priority
		);
	}

	/**
	 * IDS -> I : Incident.fromDetail(data) — UC-08 langkah 4.
	 * I -> R : Report.fromIncidentDetail(data) — data laporan utama saja (T-09).
	 */
	static fromDetail(data: IncidentDetailData): Incident {
		const statusHistory = data.statusHistory.map(
			(entry) => new StatusHistory(entry.status, entry.changedAt)
		);
		const mainReport = Report.fromIncidentDetail(data);
		return new Incident(
			data.status,
			data.mainReportNumber,
			null,
			null,
			null,
			statusHistory,
			data.id,
			data.priority,
			mainReport
		);
	}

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

	/**
	 * IDS -> I : nextOfficerStatus() — UC-09; pemetaan tampilan, bukan validasi transisi (NFR-02).
	 * assigned → in_progress, in_progress → resolved, status lain → null (tanpa tombol, FR-002).
	 */
	nextOfficerStatus(): IncidentStatus | null {
		return OFFICER_NEXT_STATUS[this.status] ?? null;
	}

	/**
	 * RHS -> I : confirmationDeadline() — UC-10 langkah 2 (design D-3; clarify T-01).
	 * Waktu entri riwayat `resolved` terakhir + 72 jam; tanpa entri → null (FR-014).
	 */
	confirmationDeadline(): Date | null {
		const resolved = this.statusHistory.findLast(
			(entry) => entry.status === IncidentStatus.resolved
		);
		return resolved ? new Date(resolved.changedAt.getTime() + CONFIRMATION_WINDOW_MS) : null;
	}

	/** RHS -> I : isAutoClosed() — UC-10 *a: Ditutup tanpa Konfirmasi Selesai (FR-007, design D-7). */
	isAutoClosed(): boolean {
		return this.status === IncidentStatus.closed && this.closeConfirmation === null;
	}
}
