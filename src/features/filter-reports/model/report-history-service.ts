/**
 * ReportHistoryService «control» — class-UC-05 (design D-2; research R-01).
 * Pengelola riwayat laporan Warga: daftar (langkah 1–2), saringan (3), detail (4–5, 4a, 5a–5c),
 * dan Laporan Terakhir di Beranda (clarify T-15). Urutan panggilan = sequence-UC-05.puml.
 * Status, laporan ganda, dan penolakan diambil dari API (NFR-02); saringan di aplikasi (P-4).
 * Tanpa log isi respons (FR-015).
 * UC-10 (class-UC-10, design D-1, D-9; CDR-UC-10): bagian konfirmasi Pemadaman Selesai (5c) —
 * presentDetail/presentClosure, requestClose, confirmClose, reloadDetail; urutan = sequence-UC-10.puml.
 */
import type { DraftRepository, ReportDraft } from '#entities/draft';
import { Report } from '#entities/report';
import { ApiError, IncidentStatus, type ApiClient } from '#shared/api';
import { HistoryFilter, HistoryFilterKind } from './history-filter';
import { HistoryItem } from './history-item';
import type { CloseConfirmationDialog, ReportHistoryPages } from './report-history-pages';

/** Jumlah kartu Laporan Terakhir di Beranda (clarify T-15). */
const RECENT_REPORTS_LIMIT = 3;

export class ReportHistoryService {
	private reports: Report[] = [];
	private drafts: ReportDraft[] = [];
	private filter: HistoryFilter = new HistoryFilter(HistoryFilterKind.all);
	/** Detail implementasi (design-notes §8, clarify sesi 5): daftar terakhir gagal dimuat → keadaan 2b. */
	private loadFailed = false;
	private readonly draftRepository: DraftRepository;
	/** UC-10 (design D-10): laporan yang sedang tampil di detail, untuk requestClose/confirmClose. */
	private currentReport: Report | null = null;
	/** UC-10 (design D-10): penutupan sedang dikirim — mencegah permintaan ganda (FR-005a). */
	private closing = false;

	/** note over RHS: dibuat lapisan app (app/providers/history.ts). UC-10: + closeDialog (research R-01). */
	constructor(
		private readonly pages: ReportHistoryPages,
		private readonly api: ApiClient,
		drafts: DraftRepository,
		private readonly ownerProvider: () => string | null,
		private readonly closeDialog: CloseConfirmationDialog
	) {
		this.draftRepository = drafts;
	}

	/** CH -> RHS : openHistory() — langkah 1: tab Laporan; chip kembali ke Semua (FR-006). */
	async openHistory(): Promise<void> {
		this.filter = new HistoryFilter(HistoryFilterKind.all);
		this.pages.reportHistoryPage.open();
		this.pages.reportHistoryPage.showLoading();
		await this.loadHistory();
	}

	/** RH -> RHS : refresh() — tarik-untuk-segarkan atau Coba Lagi 2b; chip tetap (FR-002a). */
	async refresh(): Promise<void> {
		this.pages.reportHistoryPage.showLoading();
		await this.loadHistory();
	}

	/** RH -> RHS : applyFilter(filter) — langkah 3; tanpa API (P-4). */
	applyFilter(filter: HistoryFilter): void {
		this.filter = filter;
		this.render();
	}

	/**
	 * RH / CH / RD -> RHS : openDetail(reportNumber) — langkah 4–5 (4a, 5a, 5b, 5c, *a).
	 * Dipanggil juga dari kartu Laporan Terakhir dan tombol Coba Lagi 4a.
	 */
	async openDetail(reportNumber: string): Promise<void> {
		const detailPage = this.pages.reportDetailPage;
		// UC-10: laporan sebelumnya tidak lagi tampil (design D-10)
		this.currentReport = null;
		detailPage.open();
		detailPage.showLoading();

		let report: Report;
		try {
			// RHS -> API : getReportDetail(reportNumber); RHS -> SR : Report.fromDetail(data)
			report = Report.fromDetail(await this.api.getReportDetail(reportNumber));
		} catch (error) {
			// *a: handler UC-02 sudah membuka layar Masuk; tanpa pesan 4a
			if (error instanceof ApiError && error.status === 401) return;
			// 4a: jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga
			detailPage.showLoadFailed();
			return;
		}

		// 5, 5a, 5b, 5c (UC-10 plan P-4): RHS -> RHS : presentDetail(report)
		this.presentDetail(report);
	}

	/**
	 * RD -> RHS : requestClose() — UC-10 langkah 3; RHS -> CD : open() (langkah 4).
	 * Diabaikan selama penutupan dikirim atau bila laporan bukan Pemadaman Selesai (FR-001, FR-005a).
	 */
	requestClose(): void {
		if (this.closing || this.currentReport?.status() !== IncidentStatus.resolved) return;
		this.closeDialog.open();
	}

	/**
	 * CD -> RHS : confirmClose() — UC-10 langkah 5–7, 6a, 6b, 6c, *a UC-02 (sequence-UC-10.puml).
	 * Tepat satu permintaan per tekan Ya; tanpa antrean atau kirim otomatis (FR-005a, FR-005b).
	 */
	async confirmClose(): Promise<void> {
		const incident = this.currentReport?.incident;
		if (this.closing || !incident) return;
		this.closing = true;
		const detailPage = this.pages.reportDetailPage;
		// converge T041: laporan yang ditutup; hasil hanya ditampilkan bila detail itu masih tampil
		const closingNumber = this.currentReport?.reportNumber ?? null;
		const stillShown = (): boolean => this.currentReport?.reportNumber === closingNumber;
		// 6. RHS -> CD : showSubmitting(); RHS -> API : postIncidentClose(incident.id)
		this.closeDialog.showSubmitting();
		try {
			await this.api.postIncidentClose(incident.id);
			// 7. RHS -> CD : close(); RHS -> RHS : reloadDetail(); berhasil → RHS -> RD : showClosed() (DT-1)
			this.closeDialog.close();
			if (!stillShown()) return;
			if (await this.reloadDetail()) detailPage.showClosed();
		} catch (error) {
			// setiap hasil galat: RHS -> CD : close()
			this.closeDialog.close();
			// converge T041: Warga sudah membuka laporan lain (Batal/Kembali selama mengirim) → tanpa Kotak Info hasil
			if (!stillShown()) return;
			if (error instanceof ApiError && error.status === 409) {
				// 6a: muat ulang; berhasil → RHS -> RD : showAlreadyClosed() (FR-008)
				if (await this.reloadDetail()) detailPage.showAlreadyClosed();
			} else if (error instanceof ApiError && error.status === 403) {
				// 6c: tanpa muat ulang (FR-013)
				detailPage.showNotAuthorized();
			} else if (error instanceof ApiError && error.status === 401) {
				// *a UC-02: handler ApiClient sudah membuka layar Masuk (FR-012)
				return;
			} else {
				// 6b: tidak terhubung / batas waktu / galat server / respons tak terduga (FR-005b; design D-11)
				detailPage.showCloseFailed();
			}
		} finally {
			this.closing = false;
		}
	}

	/**
	 * CH -> RHS : loadRecentReports() — tambahan clarify T-15 / sesi 4: maks. 3 laporan terkirim terbaru,
	 * tanpa draf; gagal atau kosong → bagian disembunyikan tanpa pesan.
	 */
	async loadRecentReports(): Promise<void> {
		const home = this.pages.citizenHomePage;
		let reports: Report[];
		try {
			// RHS -> API : getMyReports(); RHS -> SR : Report.fromSummary(data)
			reports = (await this.api.getMyReports()).map((data) => Report.fromSummary(data));
		} catch {
			// gagal (termasuk 401: handler UC-02) → sembunyikan tanpa pesan
			home.hideRecentReports();
			return;
		}
		if (reports.length === 0) {
			home.hideRecentReports();
			return;
		}
		const newest = [...reports]
			.sort((a, b) => b.reportedAt.getTime() - a.reportedAt.getTime())
			.slice(0, RECENT_REPORTS_LIMIT);
		home.showRecentReports(newest);
	}

	/**
	 * RHS -> RHS : presentDetail(report) — UC-05 langkah 5, 5a, 5b; UC-10 langkah 2 / *a lewat presentClosure
	 * (class-UC-10, design D-9). Dipakai openDetail() dan reloadDetail().
	 */
	private presentDetail(report: Report): void {
		this.currentReport = report;
		const detailPage = this.pages.reportDetailPage;
		// 5. RHS -> RD : showDetail(report)
		detailPage.showDetail(report);
		const incident = report.incident;
		// 5a. RHS -> SR : isRejected(); RHS -> RD : showRejection(rejectionReason, adminNote)
		if (report.isRejected() && incident?.rejectionReason) {
			detailPage.showRejection(incident.rejectionReason, incident.adminNote);
		}
		// 5b. RHS -> SR : isDuplicate(); RHS -> RD : showMainReport(mainReportNumber)
		if (report.isDuplicate() && incident) {
			detailPage.showMainReport(incident.mainReportNumber);
		}
		// 5c. RHS -> RHS : presentClosure(report)
		this.presentClosure(report);
	}

	/**
	 * RHS -> RHS : presentClosure(report) — UC-10 langkah 2 (Pemadaman Selesai) dan *a (Ditutup otomatis).
	 * Data API tidak lengkap → tanpa bagian UC-10 dan tanpa pesan galat (FR-014).
	 */
	private presentClosure(report: Report): void {
		const incident = report.incident;
		if (!incident) return;
		const detailPage = this.pages.reportDetailPage;
		// RHS -> SR : status()
		const status = report.status();
		if (status === IncidentStatus.resolved) {
			// RHS -> I : confirmationDeadline()
			const deadline = incident.confirmationDeadline();
			if (deadline === null || incident.id === '') return;
			// RHS -> SR : isDuplicate(); canClose = !isDuplicate() (clarify T-07; design D-8)
			detailPage.showConfirmationRequest(deadline, !report.isDuplicate());
		} else if (status === IncidentStatus.closed) {
			// RHS -> I : isAutoClosed(); *a → RHS -> RD : showAutoClosed()
			if (incident.isAutoClosed()) detailPage.showAutoClosed();
		}
	}

	/**
	 * RHS -> RHS : reloadDetail() — UC-10 langkah 7 dan 6a: muat ulang seluruh detail tanpa kerangka
	 * (research R-06, R-07). true = berhasil; 401 → false tanpa pesan (UC-02); galat lain → 4a (DT-1).
	 */
	private async reloadDetail(): Promise<boolean> {
		const reportNumber = this.currentReport?.reportNumber;
		if (!reportNumber) return false;
		try {
			// RHS -> API : getReportDetail(reportNumber); RHS -> SR : Report.fromDetail(data)
			const report = Report.fromDetail(await this.api.getReportDetail(reportNumber));
			this.presentDetail(report);
			return true;
		} catch (error) {
			if (error instanceof ApiError && error.status === 401) return false;
			// RHS -> RD : showLoadFailed() — 4a UC-05 dengan Coba Lagi
			this.pages.reportDetailPage.showLoadFailed();
			return false;
		}
	}

	/** RHS -> RHS : loadHistory() — langkah 2: draf lokal milik Warga + daftar dari API. */
	private async loadHistory(): Promise<void> {
		// RHS -> AS : currentUserId() (ownerProvider); RHS -> DR : listDrafts(ownerId)
		const ownerId = this.ownerProvider();
		try {
			this.drafts = ownerId ? await this.draftRepository.listDrafts(ownerId) : [];
		} catch {
			this.drafts = [];
		}

		try {
			// RHS -> API : getMyReports()
			const data = await this.api.getMyReports();
			// RHS -> SR : Report.fromSummary(data); SR -> I : new Incident(status, mainReportNumber)
			this.reports = data.map((summary) => Report.fromSummary(summary));
			this.loadFailed = false;
		} catch (error) {
			// *a: handler UC-02 sudah membuka layar Masuk; tanpa pesan 2b
			if (error instanceof ApiError && error.status === 401) return;
			// 2b: tanpa salinan daftar lama (T-05)
			this.reports = [];
			this.loadFailed = true;
		}
		this.render();
	}

	/** RHS -> RHS : render() — data-model.md "Aturan render"; cabang 2b didahulukan (clarify sesi 5, U2). */
	private render(): void {
		const page = this.pages.reportHistoryPage;
		const drafts = [...this.drafts].sort(
			(a, b) => b.photo.takenAt.getTime() - a.photo.takenAt.getTime()
		);

		// 2b: pesan tetap tampil apa pun chip-nya; kartu draf hanya untuk chip Semua / Draf
		if (this.loadFailed) {
			page.showLoadFailed();
			if (this.filter.kind !== HistoryFilterKind.status) page.showDraftCards(drafts);
			return;
		}

		switch (this.filter.kind) {
			case HistoryFilterKind.all: {
				// 2a: tidak ada laporan terkirim dan tidak ada draf
				if (this.reports.length === 0 && drafts.length === 0) {
					page.showEmpty();
					return;
				}
				// RHS -> HI : HistoryItem.ofReport / ofDraft; RHS -> RHS : sortNewestFirst(items)
				const items = [
					...this.reports.map((report) => HistoryItem.ofReport(report)),
					...drafts.map((draft) => HistoryItem.ofDraft(draft))
				];
				page.showHistory(this.sortNewestFirst(items));
				return;
			}
			case HistoryFilterKind.draft: {
				if (drafts.length === 0) page.showNoDrafts();
				else page.showDraftCards(drafts);
				return;
			}
			case HistoryFilterKind.status: {
				const status = this.filter.status;
				// RHS -> SR : status() — laporan ganda tersaring menurut status kejadian (BR-09)
				const matching = this.reports.filter((report) => report.status() === status);
				if (status === null || matching.length === 0) {
					if (status !== null) page.showFilterEmpty(status);
					return;
				}
				page.showHistory(
					this.sortNewestFirst(matching.map((report) => HistoryItem.ofReport(report)))
				);
				return;
			}
		}
	}

	/** RHS -> RHS : sortNewestFirst(items) — waktu lapor terbaru di atas (T-02). */
	private sortNewestFirst(items: HistoryItem[]): HistoryItem[] {
		return [...items].sort((a, b) => b.time.getTime() - a.time.getTime());
	}
}
