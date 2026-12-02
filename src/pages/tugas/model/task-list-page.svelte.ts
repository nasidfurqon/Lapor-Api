import type { TaskItem } from '#entities/assignment';
import { open } from './navigation';

export type TaskListMode = 'loading' | 'tasks' | 'empty' | 'failed';

interface TaskListView {
	mode: TaskListMode;
	tasks: TaskItem[];
}

/**
 * Keadaan tampilan TaskListPage (data-model.md "Keadaan tampilan"); tidak disimpan di perangkat.
 * Bertahan saat pindah ke detail, sehingga kembali dari detail menampilkan kartu yang sama (FR-009c).
 */
export const taskListView = $state<TaskListView>({ mode: 'loading', tasks: [] });

/**
 * TaskListPage «boundary» — class-UC-02, diperluas UC-08 (P1 Daftar Tugas).
 * Metode dipanggil TaskListService.
 */
export const taskListPage = {
	/** AS -> TL : open() (UC-02 langkah 6), NL -> TL : open() (UC-07) */
	open,
	/** TLS -> TL : showLoading() — kerangka kartu (design D-12) */
	showLoading(): void {
		taskListView.mode = 'loading';
	},
	/** TLS -> TL : showTasks(tasks) — waktu ditugaskan terbaru di atas (FR-003, FR-003a) */
	showTasks(tasks: TaskItem[]): void {
		taskListView.tasks = tasks;
		taskListView.mode = 'tasks';
	},
	/** TLS -> TL : showEmpty() — 2a (FR-009a) */
	showEmpty(): void {
		taskListView.tasks = [];
		taskListView.mode = 'empty';
	},
	/** TLS -> TL : showLoadFailed() — 2b, tanpa kartu lama (FR-009b) */
	showLoadFailed(): void {
		taskListView.tasks = [];
		taskListView.mode = 'failed';
	}
};

/** TaskListPage «boundary» sebagai antarmuka struktural untuk TaskListService. */
export type TaskListPage = typeof taskListPage;
