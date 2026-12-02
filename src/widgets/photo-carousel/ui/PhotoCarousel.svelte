<!--
	PhotoCarousel — foto laporan di bagian Data Laporan (FR-007a; clarify sesi 2, T-09; tasks T053).
	Foto berurutan dengan CSS scroll-snap horizontal; penanda "{urutan} / {jumlah}" diperbarui saat digeser,
	hanya tampil bila foto lebih dari satu (UC-08 FR-005, US2/AC9; tasks T050).
-->
<script lang="ts">
	import { apiPhoto } from '#shared/api';
	import { PHOTO_ALT } from '../config/messages';

	interface Props {
		urls: string[];
	}

	let { urls }: Props = $props();

	let current = $state(1);

	function onScroll(event: Event): void {
		const strip = event.currentTarget as HTMLElement;
		const width = strip.clientWidth || 1;
		current = Math.min(urls.length, Math.round(strip.scrollLeft / width) + 1);
	}
</script>

<div class="carousel">
	<div class="jalur" onscroll={onScroll}>
		{#each urls as url, index (index)}
			<img class="foto" use:apiPhoto={url} alt={PHOTO_ALT(index + 1, urls.length)} />
		{/each}
	</div>
	{#if urls.length > 1}
		<span class="penanda" aria-live="polite">{current} / {urls.length}</span>
	{/if}
</div>

<style>
	.carousel {
		position: relative;
	}

	.jalur {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		border-radius: var(--sudut-m);
		scrollbar-width: none;
	}

	.foto {
		flex: none;
		width: 100%;
		height: var(--foto-detail-tinggi);
		object-fit: cover;
		scroll-snap-align: start;
		background: var(--latar-lembut);
	}

	.penanda {
		position: absolute;
		right: var(--ruang-3);
		bottom: var(--ruang-3);
		padding: 0 var(--ruang-2);
		border-radius: var(--sudut-penuh);
		background: var(--latar-gelap);
		color: var(--teks-on-brand);
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
	}
</style>
