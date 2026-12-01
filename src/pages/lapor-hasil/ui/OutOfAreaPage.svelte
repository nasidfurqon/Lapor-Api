<!--
	OutOfAreaPage «boundary» — class-UC-03; layar S5b Di Luar Wilayah (spec 8a, FR-014).
	Telepon 110: Call110Button UC-06 (OA -> CB : Call110Button("Telepon 110"); design D-6),
	menggantikan tautan tel:110 R-19 agar alternatif 2a UC-06 juga berlaku di sini.
	Kembali ke Beranda → OA -> CH : open(). Tidak ada nomor laporan (laporan tidak tersimpan).
-->
<script lang="ts">
	import { Call110Button } from '#features/call-110';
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
		<Call110Button label={CALL_110_LABEL} />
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
</style>
