/**
 * IncidentDetailService «control» — class-UC-08 (robustness "Ambil detail kejadian", "Periksa peran dan
 * penugasan", "Tampilkan detail kejadian", "4a …", "4b …", "4c …", "4d …", "Buka peta", "5a …";
 * design D-1, D-3, D-4, D-6, D-10). Mewujudkan IncidentNavigation UC-07 (FR-011, plan P-6).
 * Tidak ada tombol ubah status atau konfirmasi di UC-08 (FR-007, FR-008, T-12).
 */
import { Incident } from '#entities/incident';
import type { MapApp, WebBrowser } from '#features/open-map';
import type { IncidentNavigation, SessionAccess } from '#features/push-notifications';
import { ApiError, type ApiClient, type IncidentDetailData } from '#shared/api';
import type { IncidentDetailPage } from './incident-detail-page.svelte';

export class IncidentDetailService implements IncidentNavigation {
	private incident: Incident | null = null;

	constructor(
		private readonly page: IncidentDetailPage,
		private readonly api: ApiClient,
		private readonly session: SessionAccess,
		private readonly mapApp: MapApp,
		private readonly browser: WebBrowser
	) {}

	/** TL -> IDS : openDetail(task.incident.id); ID -> IDS : openDetail(incidentId) (Coba Lagi 4d) */
	async openDetail(incidentId: string): Promise<void> {
		// IDS -> ID : open(incidentId), showLoading()
		this.page.open(incidentId);
		this.page.showLoading();
		this.incident = null;

		let data: IncidentDetailData;
		try {
			// IDS -> API : getIncidentDetail(incidentId) — GET /incidents/{id}
			data = await this.api.getIncidentDetail(incidentId);
		} catch (error) {
			// *a: handler UC-02 sudah membuka layar Masuk; tanpa pesan 4d (D-11)
			if (error instanceof ApiError && error.status === 401) return;
			// 4d: jaringan / batas waktu / galat server / respons tak terduga; tanpa detail lama
			this.page.showLoadFailed();
			return;
		}

		// IDS -> I : Incident.fromDetail(data) (I -> R : Report.fromIncidentDetail(data))
		this.incident = Incident.fromDetail(data);
		// IDS -> AS : currentRole() — P2 (policeOfficer) atau P2i (agencyOfficer). Sampai UC-09 selesai
		// isi P2 sama dengan P2i, jadi peran belum mengubah tampilan (T-12, design D-10).
		this.session.currentRole();
		// IDS -> ID : showDetail(incident)
		this.page.showDetail(this.incident);

		if (data.assignmentWithdrawn) {
			// 4c: IDS -> ID : showWithdrawn() — P2t ditentukan data detail (D-4)
			this.page.showWithdrawn();
		}
		// 4a: tanpa pesan tambahan sampai UC-09 — P2 tanpa tombol perubahan status (FR-007).
		// 4b: tanpa pesan tambahan — P2i tanpa tombol ubah status atau konfirmasi (FR-008, BR-18).
	}

	/** PNS -> IDS : openIncidentDetail(incidentId) — notifikasi penugasan / disposisi (FR-011) */
	openIncidentDetail(incidentId: string): void {
		// IDS -> IDS : openDetail(incidentId)
		void this.openDetail(incidentId);
	}

	/** PNS -> IDS : openAssignmentWithdrawn(incidentId) — notifikasi penarikan (UC-07 1c; D-4) */
	openAssignmentWithdrawn(incidentId: string): void {
		// IDS -> IDS : openDetail(incidentId); P2t dari data detail (assignmentWithdrawn)
		void this.openDetail(incidentId);
	}

	/** ID -> IDS : openMap() — langkah 5 dan 5a (FR-006) */
	async openMap(): Promise<void> {
		const location = this.incident?.mainReport?.location;
		if (!location) return;
		// IDS -> MA : open(location) — koordinat laporan utama (T-09)
		if (await this.mapApp.open(location)) return;
		// 5a: IDS -> WB : openMap(location) — peta web di peramban
		if (await this.browser.openMap(location)) return;
		// 5a: IDS -> ID : showMapOpenFailed()
		this.page.showMapOpenFailed();
	}
}
