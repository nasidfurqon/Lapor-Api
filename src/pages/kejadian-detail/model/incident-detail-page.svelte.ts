import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { Incident, TimelineStep } from '#entities/incident';
import type { IncidentStatus } from '#shared/api';
import { MapLoadError, reportMap } from '#widgets/report-map';

export type IncidentDetailMode = 'loading' | 'detail' | 'failed';

interface IncidentDetailView {
	mode: IncidentDetailMode;
	/** kejadian yang dibuka, untuk Coba Lagi 4d (plan P-1) */
	incidentId: string | null;
	incident: Incident | null;
	timeline: TimelineStep[];
	mapUnavailable: boolean;
	/** 4c — P2t */
	withdrawn: boolean;
	/** 5a — aplikasi peta dan peramban tidak dapat dibuka */
	mapOpenFailed: boolean;
	/** UC-09: tahap yang dikirim tombol perubahan status; null = tanpa tombol (FR-001, FR-002) */
	statusAction: IncidentStatus | null;
	/** UC-09: tampilan Petugas Polres (syarat Kotak Info "Menunggu konfirmasi pelapor.", FR-005a) */
	officerView: boolean;
	/** UC-09: perubahan status sedang dikirim (FR-008a) */
	submitting: boolean;
	/** UC-09: Kotak Info hasil perubahan status */
	notice: StatusNotice;
}

/** UC-09 Kotak Info: Sukses (200), Peringatan P3e (409), Galat (403, gagal kirim). */
export type StatusNotice = 'updated' | 'changed' | 'notAuthorized' | 'sendFailed' | null;

/** Keadaan tampilan IncidentDetailPage (data-model.md "Keadaan tampilan"); tanpa salinan di perangkat. */
export const incidentDetailView = $state<IncidentDetailView>({
	mode: 'loading',
	incidentId: null,
	incident: null,
	timeline: [],
	mapUnavailable: false,
	withdrawn: false,
	mapOpenFailed: false,
	statusAction: null,
	officerView: false,
	submitting: false,
	notice: null
});

const DETAIL_PATH = '/tugas/kejadian';

/**
 * IncidentDetailPage «boundary» — class-UC-08 (P2 Petugas Polres, P2i Petugas Instansi, P2t Penugasan
 * Ditarik pada satu halaman; design D-2). Metode dipanggil IncidentDetailService.
 * UC-09 (class-UC-09, design D-2): P3 Pemadaman Berlangsung, P4 Pemadaman Selesai, dan P3e Status Sudah
 * Berubah adalah halaman yang sama; enam metode show* untuk tombol dan Kotak Info perubahan status.
 */
export const incidentDetailPage = {
	/** IDS -> ID : open(incidentId) — nomor kejadian diingat untuk Coba Lagi 4d (plan P-1) */
	open(incidentId: string): void {
		incidentDetailView.incidentId = incidentId;
		if (page.url.pathname !== DETAIL_PATH) void goto(resolve('/(petugas)/tugas/kejadian'));
	},
	/** IDS -> ID : showLoading() — kerangka kartu (design D-12) */
	showLoading(): void {
		incidentDetailView.mode = 'loading';
		incidentDetailView.incident = null;
		incidentDetailView.timeline = [];
		incidentDetailView.mapUnavailable = false;
		incidentDetailView.withdrawn = false;
		incidentDetailView.mapOpenFailed = false;
		incidentDetailView.statusAction = null;
		incidentDetailView.officerView = false;
		incidentDetailView.submitting = false;
		incidentDetailView.notice = null;
	},
	/** IDS -> ID : showLoadFailed() — 4d, tanpa detail lama (FR-009b) */
	showLoadFailed(): void {
		incidentDetailView.incident = null;
		incidentDetailView.submitting = false;
		incidentDetailView.mode = 'failed';
	},
	/**
	 * IDS -> ID : showDetail(incident); ID -> I : timeline(); ID -> RM : render(location).
	 * Data laporan utama (T-09); linimasa seperti UC-05 (T-11). Peta gagal → showMapUnavailable().
	 */
	showDetail(incident: Incident): void {
		incidentDetailView.incident = incident;
		incidentDetailView.timeline = incident.timeline();
		incidentDetailView.mode = 'detail';
		const location = incident.mainReport?.location;
		if (location) {
			reportMap.render(location).catch((error: unknown) => {
				if (error instanceof MapLoadError) this.showMapUnavailable();
			});
		}
	},
	/** ID -> ID : showMapUnavailable() — "Peta tidak dapat dimuat." (T-09) */
	showMapUnavailable(): void {
		incidentDetailView.mapUnavailable = true;
	},
	/** IDS -> ID : showWithdrawn() — 4c, P2t (FR-009) */
	showWithdrawn(): void {
		incidentDetailView.withdrawn = true;
	},
	/** IDS -> ID : showMapOpenFailed() — 5a (FR-006) */
	showMapOpenFailed(): void {
		incidentDetailView.mapOpenFailed = true;
	},
	/** IDS -> ID : showStatusAction(next) — UC-09 FR-001; null = tanpa tombol (FR-002, langkah 7) */
	showStatusAction(nextStatus: IncidentStatus | null): void {
		incidentDetailView.statusAction = nextStatus;
		incidentDetailView.officerView = true;
	},
	/** IDS -> ID : showSubmitting() — UC-09 langkah 2/5; tombol nonaktif + indikator memuat (T-07) */
	showSubmitting(): void {
		incidentDetailView.submitting = true;
		incidentDetailView.notice = null;
	},
	/** IDS -> ID : showStatusUpdated() — UC-09 langkah 3/6–7; Kotak Info Sukses (T-01/T-02) */
	showStatusUpdated(): void {
		incidentDetailView.submitting = false;
		incidentDetailView.notice = 'updated';
	},
	/** IDS -> ID : showStatusChanged() — UC-09 rincian kiriman ulang 2a/5a (409), P3e; Kotak Info Peringatan (T-04) */
	showStatusChanged(): void {
		incidentDetailView.submitting = false;
		incidentDetailView.notice = 'changed';
	},
	/** IDS -> ID : showNotAuthorized() — UC-09 pengaman 403; tombol disembunyikan selama layar terbuka (T-05) */
	showNotAuthorized(): void {
		incidentDetailView.submitting = false;
		incidentDetailView.statusAction = null;
		incidentDetailView.notice = 'notAuthorized';
	},
	/** IDS -> ID : showSendFailed() — UC-09 2a/5a; status dan tombol tetap (T-06) */
	showSendFailed(): void {
		incidentDetailView.submitting = false;
		incidentDetailView.notice = 'sendFailed';
	}
};

/** IncidentDetailPage «boundary» sebagai antarmuka struktural untuk IncidentDetailService. */
export type IncidentDetailPage = typeof incidentDetailPage;
