<!--
	ReportHistoryPage «boundary» — class-UC-05; layar storyboard S8 Riwayat Laporan.
	Pola Daftar design.md §8: Bilah Atas → chip saringan → Kotak Info bila ada → kartu → Status Kosong.
	Langkah 2–3, 2a, 2b (clarify sesi 1–3, 5); tarik-untuk-segarkan (T-12); navigasi bawah (T-01).
	Tombol dan gerakan diteruskan ke rute lewat prop (rute merangkai ReportHistoryService,
	DraftResendService, ReportService, CitizenHomePage.open).
-->
<script lang="ts">
	import { STATUS_LABELS } from '#entities/incident';
	import { FilterChips, type HistoryFilter } from '#features/filter-reports';
	import { AppBar, BottomNav, Button, EmptyState, InfoBox, SkeletonCard } from '#shared/ui';
	import { ReportList } from '#widgets/report-list';
	import {
		CREATE_REPORT_LABEL,
		EMPTY_MESSAGE,
		FILTER_EMPTY,
		LOAD_FAILED_MESSAGE,
		LOADING_LABEL,
		NO_DRAFTS,
		RETRY_LABEL,
		TITLE
	} from '../config/messages';
	import { historyView } from '../model/report-history-page.svelte';

	interface Props {
		onFilter: (filter: HistoryFilter) => void;
		onRefresh: () => void;
		onOpenReport: (reportNumber: string) => void;
		onOpenDrafts: () => void;
		onCreateReport: () => void;
		onHome: () => void;
		/** UC-07: tab Notifikasi (T-12) */
		onNotifications: () => void;
		/** UC-02 FR-012: tab Akun (clarify 2026-12-02) */
		onAccount: () => void;
	}

	let {
		onFilter,
		onRefresh,
		onOpenReport,
		onOpenDrafts,
		onCreateReport,
		onHome,
		onNotifications,
		onAccount
	}: Props = $props();

	/** tiga kerangka kartu selama memuat (design D-4) */
	const SKELETONS = [1, 2, 3];

	function selectFilter(filter: HistoryFilter): void {
		historyView.activeFilter = filter;
		onFilter(filter);
	}

	// Tarik-untuk-segarkan (research R-10; FR-002a): hanya bila daftar di posisi paling atas.
	// Layar sentuh memakai touch events, karena WebView Android mengirim pointercancel begitu
	// gulir dimulai (touch-action: pan-y) sehingga jarak tarikan tidak pernah terbaca (converge T079).
	// Pointer events hanya untuk mouse (peramban pengembangan).
	let pullStartY: number | null = null;
	let pullDistance = 0;

	function pullThreshold(): number {
		const value = getComputedStyle(document.documentElement).getPropertyValue('--tarik-ambang');
		return Number.parseFloat(value) || 0;
	}

	function startPull(clientY: number): void {
		pullStartY = window.scrollY <= 0 ? clientY : null;
		pullDistance = 0;
	}

	function movePull(clientY: number): void {
		if (pullStartY !== null) pullDistance = clientY - pullStartY;
	}

	function endPull(): void {
		const pulled = pullStartY !== null && pullDistance > pullThreshold();
		pullStartY = null;
		pullDistance = 0;
		if (pulled && historyView.mode !== 'loading') onRefresh();
	}

	function onTouchStart(event: TouchEvent): void {
		if (event.touches.length === 1) startPull(event.touches[0].clientY);
	}

	function onTouchMove(event: TouchEvent): void {
		if (event.touches.length === 1) movePull(event.touches[0].clientY);
	}

	function onPointerDown(event: PointerEvent): void {
		if (event.pointerType === 'mouse') startPull(event.clientY);
	}

	function onPointerMove(event: PointerEvent): void {
		if (event.pointerType === 'mouse') movePull(event.clientY);
	}

	function onPointerUp(event: PointerEvent): void {
		if (event.pointerType === 'mouse') endPull();
	}
</script>

<main
	class="layar"
	ontouchstart={onTouchStart}
	ontouchmove={onTouchMove}
	ontouchend={endPull}
	onpointerdown={onPointerDown}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
>
	<AppBar title={TITLE} />
	<FilterChips active={historyView.activeFilter} onFilter={selectFilter} />

	{#if historyView.mode === 'loading'}
		<div class="kerangka" aria-busy="true" aria-label={LOADING_LABEL}>
			{#each SKELETONS as skeleton (skeleton)}
				<SkeletonCard />
			{/each}
		</div>
	{:else if historyView.mode === 'failed'}
		<InfoBox kind="peringatan">
			<p>{LOAD_FAILED_MESSAGE}</p>
			<Button variant="garis" full={false} onclick={onRefresh}>{RETRY_LABEL}</Button>
		</InfoBox>
		{#if historyView.drafts.length > 0}
			<ReportList drafts={historyView.drafts} {onOpenReport} {onOpenDrafts} />
		{/if}
	{:else if historyView.mode === 'empty'}
		<EmptyState
			message={EMPTY_MESSAGE}
			actionLabel={CREATE_REPORT_LABEL}
			onAction={onCreateReport}
		/>
	{:else if historyView.mode === 'noDrafts'}
		<EmptyState message={NO_DRAFTS} />
	{:else if historyView.mode === 'filterEmpty' && historyView.filterStatus}
		<EmptyState message={FILTER_EMPTY(STATUS_LABELS[historyView.filterStatus])} />
	{:else if historyView.mode === 'drafts'}
		<ReportList drafts={historyView.drafts} {onOpenReport} {onOpenDrafts} />
	{:else}
		<ReportList items={historyView.items} {onOpenReport} {onOpenDrafts} />
	{/if}
</main>

<BottomNav active="reports" {onHome} onReports={() => {}} {onNotifications} {onAccount} />

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		box-sizing: border-box;
		padding: 0 var(--layar-padding) calc(var(--navigasi-tinggi) + var(--layar-padding));
		touch-action: pan-y;
	}

	.kerangka {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
