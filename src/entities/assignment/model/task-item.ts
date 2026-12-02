import type { TaskData } from '#shared/api';
import { Incident } from '#entities/incident/@x/assignment';

/**
 * TaskItem «utility» — class-UC-08 (design D-7). Satu kartu Daftar Tugas (P1): kejadian + waktu ditugaskan.
 * Robustness: `Penugasan`/`Disposisi` (waktu ditugaskan). Kelas Assignment/Disposition tidak dibuat (D-7).
 */
export class TaskItem {
	constructor(
		readonly incident: Incident,
		/** waktu ditugaskan paling awal (penugasan atau disposisi, T-13) */
		readonly assignedAt: Date
	) {}

	/** TLS -> TI : TaskItem.fromData(data); TI -> I : Incident.fromTask(data) */
	static fromData(data: TaskData): TaskItem {
		return new TaskItem(Incident.fromTask(data), data.assignedAt);
	}
}
