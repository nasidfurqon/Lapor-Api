import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { TimelineStep } from '#entities/incident';
import type { Report } from '#entities/report';
import type { RejectionReason } from '#shared/api';
import { MapLoadError, reportMap } from '#widgets/report-map';

interface DetailView {
	mode: 'loading' | 'detail' | 'failed';
	report: Report | null;
	timeline: TimelineStep[];
	mapUnavailable: boolean;
	rejection: { reason: RejectionReason; adminNote: string | null } | null;
	mainReportNumber: string | null;
	/** nomor laporan yang dibuka, untuk Coba Lagi 4a */
	reportNumber: string | null;
}

/** Keadaan tampilan ReportDetailPage (S9); data-model.md "Keadaan tampilan". */
export const detailView = $state<DetailView>({
	mode: 'loading',
	report: null,
	timeline: [],
	mapUnavailable: false,
	rejection: null,
	mainReportNumber: null,
	reportNumber: null
});

const DETAIL_PATH = '/riwayat/detail';

/** Dicatat saat openDetail agar Coba Lagi 4a membuka nomor yang sama (pesan RD -> RHS : openDetail). */
export function rememberReportNumber(reportNumber: string): void {
	detailView.reportNumber = reportNumber;
}

/**
 * ReportDetailPage «boundary» — class-UC-05 (S9; keadaan S9b, S9c, dan S15 UC-10).
 * Satu layar untuk semua status (clarify T-10/T-13).
 */
export const reportDetailPage = {
	/** RHS -> RD : open() */
	open(): void {
		if (page.url.pathname !== DETAIL_PATH) void goto(resolve('/(warga)/riwayat/detail'));
	},
	/** RHS -> RD : showLoading() — kerangka kartu (design D-4) */
	showLoading(): void {
		detailView.mode = 'loading';
		detailView.report = null;
		detailView.timeline = [];
		detailView.mapUnavailable = false;
		detailView.rejection = null;
		detailView.mainReportNumber = null;
	},
	/** RHS -> RD : showLoadFailed() — 4a */
	showLoadFailed(): void {
		detailView.mode = 'failed';
	},
	/** RHS -> RD : showDetail(report); RD -> I : timeline(); RD -> MAP : render(location) */
	showDetail(report: Report): void {
		detailView.report = report;
		detailView.reportNumber = report.reportNumber;
		detailView.timeline = report.incident?.timeline() ?? [];
		detailView.mode = 'detail';
		const location = report.location;
		if (location) {
			reportMap.render(location).catch((error: unknown) => {
				if (error instanceof MapLoadError) this.showMapUnavailable();
			});
		}
	},
	/** RD -> RD : showMapUnavailable() — FR-007a */
	showMapUnavailable(): void {
		detailView.mapUnavailable = true;
	},
	/** RHS -> RD : showRejection(rejectionReason, adminNote) — 5a (S9b) */
	showRejection(reason: RejectionReason, adminNote: string | null): void {
		detailView.rejection = { reason, adminNote };
	},
	/** RHS -> RD : showMainReport(mainReportNumber) — 5b (S9c) */
	showMainReport(mainReportNumber: string): void {
		detailView.mainReportNumber = mainReportNumber;
	}
};
