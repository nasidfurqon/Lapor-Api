/**
 * IncidentDetailService «control» — class-UC-08 (robustness "Ambil detail kejadian", "Periksa peran dan
 * penugasan", "Tampilkan detail kejadian", "4a …", "4b …", "4c …", "4d …", "Buka peta", "5a …";
 * design D-1, D-3, D-4, D-6, D-10). Mewujudkan IncidentNavigation UC-07 (FR-011, plan P-6).
 * Tidak ada tombol ubah status atau konfirmasi di UC-08 (FR-007, FR-008, T-12).
 * UC-09 (class-UC-09; design D-1, D-3, D-8 – D-11; CDR-UC-09): tanpa control baru — perubahan status
 * (requestStatusChange, confirmStatusChange) ditambahkan di sini; presentDetail() menggantikan
 * currentRole() + showDetail() langsung di openDetail() (D-3), sehingga tombol 4a terisi.
 */
import { Incident } from '#entities/incident';
import type { MapApp, WebBrowser } from '#features/open-map';
import type { IncidentNavigation, SessionAccess } from '#features/push-notifications';
import type { StatusChangeDialog } from '#features/update-incident-status';
import { ApiError, UserRole, type ApiClient, type IncidentDetailData } from '#shared/api';
import type { IncidentDetailPage } from './incident-detail-page.svelte';

export class IncidentDetailService implements IncidentNavigation {
	private incident: Incident | null = null;
	/** UC-09: penjaga satu permintaan PATCH (FR-008a, design D-8) */
	private submitting = false;

	constructor(
		private readonly page: IncidentDetailPage,
		private readonly api: ApiClient,
		private readonly session: SessionAccess,
		private readonly mapApp: MapApp,
		private readonly browser: WebBrowser,
		private readonly dialog: StatusChangeDialog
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
		// IDS -> IDS : presentDetail(incident) — showDetail, peran, dan tombol 4a (UC-09 D-3)
		this.presentDetail(this.incident);

		if (data.assignmentWithdrawn) {
			// 4c: IDS -> ID : showWithdrawn() — P2t ditentukan data detail (D-4)
			this.page.showWithdrawn();
		}
		// 4b: tanpa pesan tambahan — P2i tanpa tombol ubah status atau konfirmasi (FR-008, BR-18).
	}

	/** ID -> IDS : requestStatusChange() — UC-09 langkah 1 dan 4 */
	requestStatusChange(): void {
		// IDS -> I : nextOfficerStatus()
		const next = this.incident?.nextOfficerStatus() ?? null;
		if (next === null) return;
		// IDS -> SCD : open(nextStatus) — dialog konfirmasi (T-03)
		this.dialog.open(next);
	}

	/** SCD -> IDS : confirmStatusChange() — UC-09 langkah 2–3 dan 5–7 (Ya pada dialog) */
	async confirmStatusChange(): Promise<void> {
		const incident = this.incident;
		const next = incident?.nextOfficerStatus() ?? null;
		// ketukan ganda tidak mengirim permintaan kedua (FR-008a, D-8)
		if (this.submitting || incident === null || next === null) return;
		this.submitting = true;
		// IDS -> ID : showSubmitting()
		this.page.showSubmitting();
		try {
			// IDS -> API : patchIncidentStatus(incident.id, next)
			const data = await this.api.patchIncidentStatus(incident.id, next);
			// IDS -> I : Incident.fromDetail(data); IDS -> IDS : presentDetail(incident)
			this.incident = Incident.fromDetail(data);
			this.presentDetail(this.incident);
			// IDS -> ID : showStatusUpdated() — Kotak Info Sukses (T-01/T-02)
			this.page.showStatusUpdated();
		} catch (error) {
			if (error instanceof ApiError && error.status === 409) {
				// 409 saat kiriman ulang (rincian 2a/5a): IDS -> IDS : reloadDetail() (T-04)
				await this.reloadDetail();
			} else if (error instanceof ApiError && error.status === 403) {
				// pengaman 403: IDS -> ID : showNotAuthorized() — tanpa muat ulang (T-05, D-11)
				this.page.showNotAuthorized();
			} else if (error instanceof ApiError && error.status === 401) {
				// 2b/5b: handler UC-02 sudah membuka layar Masuk; tanpa pesan UC-09 (D-9)
				return;
			} else {
				// 2a/5a: jaringan, batas waktu, 5xx, 422, respons tak terduga (T-06, D-9)
				this.page.showSendFailed();
			}
		} finally {
			this.submitting = false;
		}
	}

	/**
	 * IDS -> IDS : presentDetail(incident) — UC-09 D-3; control "Periksa tombol sesuai penugasan dan status".
	 * Hanya Petugas Polres menerima showStatusAction(); Petugas Instansi tidak pernah (FR-002, FR-24).
	 */
	private presentDetail(incident: Incident): void {
		// IDS -> ID : showDetail(incident)
		this.page.showDetail(incident);
		// IDS -> AS : currentRole() — P2 (policeOfficer) atau P2i (agencyOfficer)
		if (this.session.currentRole() === UserRole.policeOfficer) {
			// IDS -> I : nextOfficerStatus(); IDS -> ID : showStatusAction(next)
			this.page.showStatusAction(incident.nextOfficerStatus());
		}
	}

	/** IDS -> IDS : reloadDetail() — UC-09 rincian kiriman ulang 2a/5a (409); tanpa showLoading() agar detail lama tetap tampil (D-10) */
	private async reloadDetail(): Promise<void> {
		const incident = this.incident;
		if (incident === null) return;
		let data: IncidentDetailData;
		try {
			// IDS -> API : getIncidentDetail(incident.id)
			data = await this.api.getIncidentDetail(incident.id);
		} catch (error) {
			// 401 saat memuat ulang setelah 409: handler UC-02 sudah membuka layar Masuk
			if (error instanceof ApiError && error.status === 401) return;
			// IDS -> ID : showLoadFailed() — 4d UC-08 + Coba Lagi
			this.page.showLoadFailed();
			return;
		}
		// IDS -> I : Incident.fromDetail(data); IDS -> IDS : presentDetail(incident)
		this.incident = Incident.fromDetail(data);
		this.presentDetail(this.incident);
		// IDS -> ID : showStatusChanged() — Kotak Info Peringatan P3e
		this.page.showStatusChanged();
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
