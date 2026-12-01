<!--
	DraftSavedPage «boundary» — class-UC-04; layar storyboard S6 Disimpan sebagai Draf (FR-003).
	Pola Layar hasil design.md §7.10 (DS Mobile v0.7, nada info). Lihat Daftar Draf → DSP -> DRS : openDraftList();
	Kembali ke Beranda → DSP -> CH : open(). ResultLayout (pages/lapor-hasil) tidak diimpor (R-16).
-->
<script lang="ts">
	import { Button, Icon } from '#shared/ui';
	import {
		BACK_HOME_LABEL,
		DRAFT_SAVED_MESSAGE,
		DRAFT_SAVED_TITLE,
		VIEW_DRAFTS_LABEL
	} from '../config/messages';

	interface Props {
		onOpenDrafts: () => void;
		onHome: () => void;
	}

	let { onOpenDrafts, onHome }: Props = $props();
</script>

<main class="layar">
	<div class="isi">
		<span class="ikon" aria-hidden="true"><Icon name="cek" size="var(--ikon-hasil)" /></span>
		<h2 class="judul">{DRAFT_SAVED_TITLE}</h2>
		<p class="pesan">{DRAFT_SAVED_MESSAGE}</p>
	</div>
	<div class="aksi">
		<Button onclick={onOpenDrafts}>{VIEW_DRAFTS_LABEL}</Button>
		<Button variant="teks" onclick={onHome}>{BACK_HOME_LABEL}</Button>
	</div>
</main>

<style>
	.layar {
		box-sizing: border-box;
		min-height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--ruang-8);
		padding: var(--ruang-12) var(--layar-padding) var(--layar-padding);
	}

	.isi {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-3);
		text-align: center;
	}

	/* Wadah ikon hasil: lingkaran, ikon 48, warna mengikuti nada (sukses / info / peringatan) */
	.ikon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: var(--ruang-6);
		border-radius: var(--sudut-penuh);
		background: var(--umpan-info-latar);
		color: var(--umpan-info-teks);
	}

	.judul {
		margin: 0;
		font-family: var(--huruf-judul);
		font-size: var(--h1-ukuran);
		line-height: var(--h1-tinggi);
		font-weight: var(--h1-tebal);
		letter-spacing: var(--h1-jarak);
		color: var(--teks-utama);
	}

	.pesan {
		margin: 0;
		color: var(--teks-sekunder);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal);
	}

	.aksi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
