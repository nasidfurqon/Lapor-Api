<!--
	DraftListPage «boundary» — class-UC-04; layar storyboard S7 Daftar Draf (FR-005, FR-006a).
	Pola Daftar dan Status Kosong design.md §8 (DS Mobile v0.7). Kirim ulang → DL -> DRS : resend(deviceReportId).
	Pesan 5a dan 6b di kotak info; selama mengirim semua tombol Kirim ulang nonaktif.
-->
<script lang="ts">
	import { DraftCard, EMPTY_DRAFTS_MESSAGE } from '#entities/draft';
	import { OFFLINE_MESSAGE, SEND_FAILED_MESSAGE } from '#features/resend-draft';
	import { AppBar, EmptyState, InfoBox, PullToRefresh } from '#shared/ui';
	import { DRAFT_LIST_TITLE } from '../config/messages';
	import { draftListView } from '../model/draft-list-page.svelte';

	interface Props {
		onResend: (deviceReportId: string) => void;
		onBack: () => void;
		/** tarik-untuk-segarkan: baca ulang draf dari perangkat (2026-12-02) */
		onRefresh: () => unknown;
	}

	let { onResend, onBack, onRefresh }: Props = $props();
</script>

<PullToRefresh {onRefresh} disabled={draftListView.sendingId !== null} />

<main class="layar">
	<AppBar title={DRAFT_LIST_TITLE} {onBack} />

	{#if draftListView.message !== null}
		<InfoBox kind={draftListView.message === 'offline' ? 'peringatan' : 'galat'}>
			<p>{draftListView.message === 'offline' ? OFFLINE_MESSAGE : SEND_FAILED_MESSAGE}</p>
		</InfoBox>
	{/if}

	{#if draftListView.drafts.length === 0}
		<EmptyState message={EMPTY_DRAFTS_MESSAGE} icon="laporan" />
	{:else}
		<ul class="daftar">
			{#each draftListView.drafts as draft (draft.deviceReportId)}
				<li>
					<DraftCard
						{draft}
						sending={draftListView.sendingId === draft.deviceReportId}
						disabled={draftListView.sendingId !== null}
						onResend={() => onResend(draft.deviceReportId)}
					/>
				</li>
			{/each}
		</ul>
	{/if}
</main>

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
	}

	.daftar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
