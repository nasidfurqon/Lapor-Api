<!--
	OutOfAreaPage «boundary» — class-UC-03; layar S5b Di Luar Wilayah (spec 8a, FR-014).
	Telepon 110: tautan tel:110 (research R-19, design D-6; perilaku lengkap milik UC-06).
	Kembali ke Beranda → OA -> CH : open(). Tidak ada nomor laporan (laporan tidak tersimpan).
-->
<script lang="ts">
	import { Button } from '#shared/ui';
	import { CALL_110_LABEL, HOME_LABEL, OUT_OF_AREA_MESSAGE } from '../config/messages';
	import ResultLayout from './ResultLayout.svelte';

	interface Props {
		onHome: () => void;
	}

	let { onHome }: Props = $props();
</script>

<ResultLayout icon="lokasi" tone="peringatan">
	<p class="isi" role="alert">{OUT_OF_AREA_MESSAGE}</p>
	{#snippet actions()}
		<a class="telepon" href="tel:110">{CALL_110_LABEL}</a>
		<Button variant="teks" onclick={onHome}>{HOME_LABEL}</Button>
	{/snippet}
</ResultLayout>

<style>
	.isi {
		margin: 0;
		color: var(--teks-sekunder);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
	}

	/* Bergaya Tombol Primer (design.md §7.2) */
	.telepon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 100%;
		min-height: var(--tinggi-sentuh);
		padding: 0 var(--ruang-6);
		border-radius: var(--sudut-m);
		background: var(--brand-primer);
		color: var(--teks-on-brand);
		font-family: var(--huruf-isi);
		font-size: var(--tombol-ukuran);
		line-height: var(--tombol-tinggi);
		font-weight: var(--tombol-tebal);
		text-decoration: none;
	}

	.telepon:active {
		background: var(--brand-primer-tekan);
	}

	.telepon:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
		outline-offset: var(--tebal-garis-fokus);
	}
</style>
