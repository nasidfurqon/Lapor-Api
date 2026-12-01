<!--
	FilterChip — design.md §7.15 ("DS Mobile/Chip Filter"; UC-05 tasks T012).
	Tinggi 36, sudut penuh. Aktif: latar/gelap + teks putih; bawaan: permukaan + garis garis/kuat.
	Area sentuh ≥ 44 dp (constitution VII) lewat padding vertikal tombol.
-->
<script lang="ts">
	interface Props {
		label: string;
		active: boolean;
		onclick: () => void;
	}

	let { label, active, onclick }: Props = $props();
</script>

<button class="sentuh" type="button" aria-pressed={active} {onclick}>
	<span class="chip" class:aktif={active}>{label}</span>
</button>

<style>
	.sentuh {
		display: inline-flex;
		align-items: center;
		flex: none;
		min-height: var(--tinggi-sentuh);
		padding: 0;
		border: none;
		background: none;
		cursor: pointer;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		box-sizing: border-box;
		height: var(--chip-tinggi);
		padding: 0 var(--ruang-4);
		border: var(--tebal-garis) solid var(--garis-kuat);
		border-radius: var(--sudut-penuh);
		background: var(--latar-permukaan);
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
		white-space: nowrap;
	}

	.chip.aktif {
		border-color: var(--latar-gelap);
		background: var(--latar-gelap);
		color: var(--teks-on-brand);
	}

	.sentuh:focus-visible .chip {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
		outline-offset: var(--tebal-garis);
	}
</style>
