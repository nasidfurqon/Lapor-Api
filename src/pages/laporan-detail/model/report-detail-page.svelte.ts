import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { TimelineStep } from '#entities/incident';
import type { Report } from '#entities/report';
import type { RejectionReason } from '#shared/api';
import { MapLoadError, reportMap } from '#widgets/report-map';
import { CLOSED_NOTICE_MS } from '../config/messages';

/** Kotak Info hasil penutupan UC-10 (data-model.md §3). */
type CloseNotice = 'closed' | 'alreadyClosed' | 'notAuthorized' | 'closeFailed';

interface DetailView {
	mode: 'loading' | 'detail' | 'failed';
	report: Report | null;
	timeline: TimelineStep[];
	mapUnavailable: boolean;
	rejection: { reason: RejectionReason; adminNote: string | null } | null;
	mainReportNumber: string | null;
	/** nomor laporan yang dibuka, untuk Coba Lagi 4a */
	reportNumber: string | null;
	/** UC-10 langkah 2: Kotak Info permintaan; canClose = laporan utama (tombol tampil) */
	closure: { deadline: Date | null; canClose: boolean } | null;
	/** UC-10 *a: Kotak Info ditutup otomatis (S15t) */
	autoClosed: boolean;
	/** UC-10: Kotak Info hasil penutupan (langkah 7, 6a, 6b, 6c) */
	notice: CloseNotice | null;
}

/** Keadaan tampilan ReportDetailPage (S9); data-model.md "Keadaan tampilan". */
export const detailView = $state<DetailView>({
	mode: 'loading',
	report: null,
	timeline: [],
	mapUnavailable: false,
	rejection: null,
	mainReportNumber: null,
	reportNumber: null,
	closure: null,
	autoClosed: false,
	notice: null
});

/** Pengatur waktu Kotak Info Sukses UC-10 (research R-09). */
let closedNoticeTimer: ReturnType<typeof setTimeout> | null = null;

function clearClosedNoticeTimer(): void {
	if (closedNoticeTimer !== null) clearTimeout(closedNoticeTimer);
	closedNoticeTimer = null;
}

/** Bagian UC-10 dikosongkan sebelum detail baru diisi (research R-10). */
function resetClosure(): void {
	clearClosedNoticeTimer();
	detailView.closure = null;
	detailView.autoClosed = false;
	detailView.notice = null;
}

const DETAIL_PATH = '/riwayat/detail';

/** Dicatat saat openDetail agar Coba Lagi 4a membuka nomor yang sama (pesan RD -> RHS : openDetail). */
export function rememberReportNumber(reportNumber: string): void {
	detailView.reportNumber = reportNumber;
}

/**
 * ReportDetailPage «boundary» — class-UC-05 (S9; keadaan S9b, S9c), diperluas class-UC-10
 * (S15, S15c, S15t pada layar yang sama; design D-2). Satu layar untuk semua status (clarify T-10/T-13).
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
		resetClosure();
	},
	/** RHS -> RD : showLoadFailed() — 4a */
	showLoadFailed(): void {
		detailView.mode = 'failed';
	},
	/** RHS -> RD : showDetail(report); RD -> I : timeline(); RD -> MAP : render(location) */
	showDetail(report: Report): void {
		// UC-10 muat ulang tanpa showLoading(): bagian UC-10 lama dikosongkan dulu (R-10)
		resetClosure();
		detailView.rejection = null;
		detailView.mainReportNumber = null;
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
	},
	/**
	 * RHS -> RD : showConfirmationRequest(deadline, canClose) — UC-10 langkah 2 (S15).
	 * canClose = laporan utama → tombol tampil; laporan ganda → teks menunggu pelapor utama (FR-001, FR-002).
	 */
	showConfirmationRequest(deadline: Date | null, canClose: boolean): void {
		detailView.closure = { deadline, canClose };
	},
	/** RHS -> RD : showAutoClosed() — UC-10 *a (S15t; FR-007) */
	showAutoClosed(): void {
		detailView.autoClosed = true;
	},
	/** RHS -> RD : showClosed() — UC-10 langkah 7 (S15c): Kotak Info Sukses, hilang 4 detik (FR-006) */
	showClosed(): void {
		clearClosedNoticeTimer();
		detailView.notice = 'closed';
		closedNoticeTimer = setTimeout(() => reportDetailPage.hideClosedNotice(), CLOSED_NOTICE_MS);
	},
	/** RD -> RD : hideClosedNotice() — 4 detik berlalu atau layar ditinggalkan (FR-006; design D-14) */
	hideClosedNotice(): void {
		clearClosedNoticeTimer();
		if (detailView.notice === 'closed') detailView.notice = null;
	},
	/** RHS -> RD : showAlreadyClosed() — UC-10 6a: Kotak Info Peringatan (FR-008) */
	showAlreadyClosed(): void {
		detailView.notice = 'alreadyClosed';
	},
	/**
	 * RHS -> RD : showNotAuthorized() — UC-10 6c: Kotak Info Galat; tombol dan permintaan disembunyikan
	 * selama layar terbuka, tanpa penanda di perangkat (FR-013).
	 */
	showNotAuthorized(): void {
		detailView.closure = null;
		detailView.notice = 'notAuthorized';
	},
	/** RHS -> RD : showCloseFailed() — UC-10 6b: Kotak Info Galat; permintaan dan tombol tetap (FR-005b) */
	showCloseFailed(): void {
		detailView.notice = 'closeFailed';
	}
};
