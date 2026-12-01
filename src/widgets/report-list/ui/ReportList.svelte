<!--
	ReportList — daftar Riwayat Laporan (UC-05 langkah 2–3; tasks T044).
	Item laporan → ReportCard (entities/report); item draf → DraftHistoryCard. Urutan apa adanya
	(sudah diurutkan ReportHistoryService.sortNewestFirst, terbaru di atas).
	`drafts` dipakai untuk chip Draf dan kartu draf di bawah pesan 2b.
-->
<script lang="ts">
	import type { ReportDraft } from '#entities/draft';
	import { ReportCard } from '#entities/report';
	import { HistoryItemKind, type HistoryItem } from '#features/filter-reports';
	import DraftHistoryCard from './DraftHistoryCard.svelte';

	interface Props {
		items?: HistoryItem[];
		drafts?: ReportDraft[];
		onOpenReport: (reportNumber: string) => void;
		onOpenDrafts: () => void;
	}

	let { items = [], drafts = [], onOpenReport, onOpenDrafts }: Props = $props();
</script>

<ul class="daftar">
	{#each items as item, index (index)}
		<li>
			{#if item.kind === HistoryItemKind.report && item.report}
				{@const report = item.report}
				<ReportCard {report} onOpen={() => onOpenReport(report.reportNumber ?? '')} />
			{:else if item.draft}
				<DraftHistoryCard draft={item.draft} {onOpenDrafts} />
			{/if}
		</li>
	{/each}
	{#each drafts as draft (draft.deviceReportId)}
		<li><DraftHistoryCard {draft} {onOpenDrafts} /></li>
	{/each}
</ul>

<style>
	.daftar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
