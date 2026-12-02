import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { Incident, TimelineStep } from '#entities/incident';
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
}

/** Keadaan tampilan IncidentDetailPage (data-model.md "Keadaan tampilan"); tanpa salinan di perangkat. */
export const incidentDetailView = $state<IncidentDetailView>({
	mode: 'loading',
	incidentId: null,
	incident: null,
	timeline: [],
	mapUnavailable: false,
	withdrawn: false,
	mapOpenFailed: false
});

const DETAIL_PATH = '/tugas/kejadian';

/**
 * IncidentDetailPage «boundary» — class-UC-08 (P2 Petugas Polres, P2i Petugas Instansi, P2t Penugasan
 * Ditarik pada satu halaman; design D-2). Metode dipanggil IncidentDetailService.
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
	},
	/** IDS -> ID : showLoadFailed() — 4d, tanpa detail lama (FR-009b) */
	showLoadFailed(): void {
		incidentDetailView.incident = null;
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
	}
};

/** IncidentDetailPage «boundary» sebagai antarmuka struktural untuk IncidentDetailService. */
export type IncidentDetailPage = typeof incidentDetailPage;
