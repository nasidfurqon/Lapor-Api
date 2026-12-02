<!--
	DraftListPage «boundary» — class-UC-04; layar storyboard S7 Daftar Draf (FR-005, FR-006a).
	Pola Daftar dan Status Kosong design.md §8 (DS Mobile v0.7). Kirim ulang → DL -> DRS : resend(deviceReportId).
	Pesan 5a dan 6b di kotak info; selama mengirim semua tombol Kirim ulang nonaktif.
-->
<script lang="ts">
	import { DraftCard, EMPTY_DRAFTS_MESSAGE } from '#entities/draft';
	import { OFFLINE_MESSAGE, SEND_FAILED_MESSAGE } from '#features/resend-draft';
	import { AppBar, Icon, InfoBox } from '#shared/ui';
	import { DRAFT_LIST_TITLE } from '../config/messages';
	import { draftListView } from '../model/draft-list-page.svelte';

	interface Props {
		onResend: (deviceReportId: string) => void;
		onBack: () => void;
	}

	let { onResend, onBack }: Props = $props();
</script>

<main class="layar">
	<AppBar title={DRAFT_LIST_TITLE} {onBack} />

	{#if draftListView.message !== null}
		<InfoBox kind={draftListView.message === 'offline' ? 'peringatan' : 'galat'}>
			<p>{draftListView.message === 'offline' ? OFFLINE_MESSAGE : SEND_FAILED_MESSAGE}</p>
		</InfoBox>
	{/if}

	{#if draftListView.drafts.length === 0}
		<div class="kosong">
			<span class="ikon-kosong" aria-hidden="true"
				><Icon name="laporan" size="var(--ikon-peta)" /></span
			>
			<p class="pesan-kosong">{EMPTY_DRAFTS_MESSAGE}</p>
		</div>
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

	/* Status Kosong (design.md §7.13) */
	.kosong {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-3);
		padding: var(--ruang-8) var(--ruang-6);
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
		text-align: center;
	}

	.ikon-kosong {
		display: inline-flex;
		padding: var(--ruang-4);
		border-radius: var(--sudut-penuh);
		background: var(--brand-lembut);
		color: var(--brand-teks);
	}

	.pesan-kosong {
		margin: 0;
		color: var(--teks-sekunder);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal);
	}
</style>
