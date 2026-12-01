<!--
	DraftListPage «boundary» — class-UC-04; layar storyboard S7 Daftar Draf (FR-005, FR-006a).
	Pola Daftar dan Kosong design.md §8. Kirim ulang → DL -> DRS : resend(deviceReportId).
	Pesan 5a dan 6b di kotak info; selama mengirim semua tombol Kirim ulang nonaktif.
-->
<script lang="ts">
	import { AppBar } from '#shared/ui';
	import {
		DRAFT_LIST_TITLE,
		EMPTY_DRAFTS_MESSAGE,
		OFFLINE_MESSAGE,
		SEND_FAILED_MESSAGE
	} from '../config/messages';
	import { draftListView } from '../model/draft-list-page.svelte';
	import DraftCard from './DraftCard.svelte';

	interface Props {
		onResend: (deviceReportId: string) => void;
		onBack: () => void;
	}

	let { onResend, onBack }: Props = $props();
</script>

<main class="layar">
	<AppBar title={DRAFT_LIST_TITLE} {onBack} />

	{#if draftListView.message !== null}
		<div class="kotak-info" role="alert">
			<p class="kotak-info-isi">
				{draftListView.message === 'offline' ? OFFLINE_MESSAGE : SEND_FAILED_MESSAGE}
			</p>
		</div>
	{/if}

	{#if draftListView.drafts.length === 0}
		<p class="kosong">{EMPTY_DRAFTS_MESSAGE}</p>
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
		padding: var(--ruang-4) var(--layar-padding) var(--layar-padding);
	}

	.daftar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.kosong {
		margin: var(--ruang-8) 0 0;
		text-align: center;
		color: var(--teks-sekunder);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal);
	}

	.kotak-info {
		padding: var(--ruang-3);
		border-radius: var(--sudut-m);
		background: var(--latar-lembut);
	}

	.kotak-info-isi {
		margin: 0;
		color: var(--teks-utama);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi-kuat);
		font-weight: var(--isi-m-tebal-kuat);
	}
</style>
