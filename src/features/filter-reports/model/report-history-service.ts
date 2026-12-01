/**
 * ReportHistoryService «control» — class-UC-05 (design D-2; research R-01).
 * Pengelola riwayat laporan Warga: daftar (langkah 1–2), saringan (3), detail (4–5, 4a, 5a–5c),
 * dan Laporan Terakhir di Beranda (clarify T-15). Urutan panggilan = sequence-UC-05.puml.
 * Status, laporan ganda, dan penolakan diambil dari API (NFR-02); saringan di aplikasi (P-4).
 * Tanpa log isi respons (FR-015).
 */
import type { DraftRepository, ReportDraft } from '#entities/draft';
import { Report } from '#entities/report';
import { ApiError, IncidentStatus, type ApiClient } from '#shared/api';
import { HistoryFilter, HistoryFilterKind } from './history-filter';
import { HistoryItem } from './history-item';
import type { ReportHistoryPages } from './report-history-pages';

/** Jumlah kartu Laporan Terakhir di Beranda (clarify T-15). */
const RECENT_REPORTS_LIMIT = 3;

export class ReportHistoryService {
	private reports: Report[] = [];
	private drafts: ReportDraft[] = [];
	private filter: HistoryFilter = new HistoryFilter(HistoryFilterKind.all);
	/** Detail implementasi (design-notes §8, clarify sesi 5): daftar terakhir gagal dimuat → keadaan 2b. */
	private loadFailed = false;
	private readonly draftRepository: DraftRepository;

	/** note over RHS: dibuat lapisan app (app/providers/history.ts). */
	constructor(
		private readonly pages: ReportHistoryPages,
		private readonly api: ApiClient,
		drafts: DraftRepository,
		private readonly ownerProvider: () => string | null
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
		// 5c. RHS -> SR : status(); Pemadaman Selesai → bagian konfirmasi UC-10 (ref UC-10; belum ada)
		// layar Detail Laporan yang sama tetap tampil; isi UC-10 dibuat saat UC-10 dikerjakan
		if (report.status() === IncidentStatus.resolved) return;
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
