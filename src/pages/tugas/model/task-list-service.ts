/**
 * TaskListService «control» — class-UC-08 (robustness "Ambil daftar tugas", "Tampilkan daftar tugas",
 * "2a Tampilkan belum ada tugas", "2b Tampilkan gagal memuat daftar"; design D-1; plan P-3).
 * Daftar selalu diminta dari API; tidak ada salinan di perangkat (FR-009b). Penyaringan, satu entri per
 * kejadian, dan semua status ditentukan API (NFR-02, T-07, T-13).
 */
import { TaskItem } from '#entities/assignment';
import { ApiError, type ApiClient } from '#shared/api';
import type { TaskListPage } from './task-list-page.svelte';

export class TaskListService {
	constructor(
		private readonly page: TaskListPage,
		private readonly api: ApiClient
	) {}

	/** TL -> TLS : openList() — tab Tugas dibuka / tiba setelah masuk (FR-001, FR-009c) */
	async openList(): Promise<void> {
		// TLS -> TL : showLoading()
		this.page.showLoading();
		await this.load();
	}

	/** TL -> TLS : refresh() — tarik-untuk-segarkan / Coba Lagi 2b (FR-009c) */
	async refresh(): Promise<void> {
		await this.load();
	}

	/** TLS -> TLS : load() */
	private async load(): Promise<void> {
		let tasks: TaskItem[];
		try {
			// TLS -> API : getAssignments() — GET /assignments
			const data = await this.api.getAssignments();
			// loop: TLS -> TI : TaskItem.fromData(data)
			tasks = data.map((item) => TaskItem.fromData(item));
		} catch (error) {
			// *a: handler UC-02 sudah membuka layar Masuk; tanpa pesan 2b (D-11)
			if (error instanceof ApiError && error.status === 401) return;
			// 2b: jaringan / batas waktu / galat server / respons tak terduga; tanpa kartu lama
			this.page.showLoadFailed();
			return;
		}

		if (tasks.length === 0) {
			// 2a: TLS -> TL : showEmpty()
			this.page.showEmpty();
			return;
		}
		// TLS -> TL : showTasks(sortNewestFirst(tasks))
		this.page.showTasks(this.sortNewestFirst(tasks));
	}

	/** TLS -> TLS : sortNewestFirst(tasks) — assignedAt terbaru di atas (FR-003a) */
	private sortNewestFirst(tasks: TaskItem[]): TaskItem[] {
		return [...tasks].sort((a, b) => b.assignedAt.getTime() - a.assignedAt.getTime());
	}
}
