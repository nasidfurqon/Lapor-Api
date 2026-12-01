<!--
	FilterChips — saringan Riwayat Laporan (UC-05 FR-006; clarify T-03, sesi 2 T-02; tasks T059).
	Sembilan chip berurutan: Semua, Draf, lalu tujuh status (label dari entities/incident, sumber yang
	sama dengan StatusBadge). Tepat satu aktif; dapat digulir horizontal.
-->
<script lang="ts">
	import { STATUS_LABELS } from '#entities/incident';
	import { IncidentStatus } from '#shared/api';
	import { FilterChip } from '#shared/ui';
	import { HistoryFilter, HistoryFilterKind } from '../model/history-filter';

	interface Props {
		active: HistoryFilter;
		onFilter: (filter: HistoryFilter) => void;
	}

	let { active, onFilter }: Props = $props();

	const ALL_LABEL = 'Semua';
	const STATUSES: readonly IncidentStatus[] = [
		IncidentStatus.received,
		IncidentStatus.verified,
		IncidentStatus.assigned,
		IncidentStatus.in_progress,
		IncidentStatus.resolved,
		IncidentStatus.closed,
		IncidentStatus.rejected
	];

	const isActive = (kind: HistoryFilterKind, status: IncidentStatus | null = null) =>
		active.kind === kind && active.status === status;
</script>

<div class="chip-saringan" role="group" aria-label="Saring menurut status">
	<FilterChip
		label={ALL_LABEL}
		active={isActive(HistoryFilterKind.all)}
		onclick={() => onFilter(new HistoryFilter(HistoryFilterKind.all))}
	/>
	<FilterChip
		label={STATUS_LABELS.draft}
		active={isActive(HistoryFilterKind.draft)}
		onclick={() => onFilter(new HistoryFilter(HistoryFilterKind.draft))}
	/>
	{#each STATUSES as status (status)}
		<FilterChip
			label={STATUS_LABELS[status]}
			active={isActive(HistoryFilterKind.status, status)}
			onclick={() => onFilter(new HistoryFilter(HistoryFilterKind.status, status))}
		/>
	{/each}
</div>

<style>
	.chip-saringan {
		display: flex;
		gap: var(--ruang-2);
		overflow-x: auto;
		margin: 0 calc(-1 * var(--layar-padding));
		padding: 0 var(--layar-padding);
		scrollbar-width: none;
	}
</style>
