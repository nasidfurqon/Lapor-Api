<!--
	Kerangka Layar hasil — design.md §7.10 (rata tengah, wadah ikon, judul H2, isi, tombol di bawah).
	Dipakai bersama ReportSentPage, OutOfAreaPage, DuplicateReportPage di slice ini.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Icon, type IconName } from '#shared/ui';

	interface Props {
		icon: IconName;
		title?: string;
		children: Snippet;
		actions: Snippet;
	}

	let { icon, title, children, actions }: Props = $props();
</script>

<main class="layar">
	<div class="isi">
		<span class="ikon" aria-hidden="true"><Icon name={icon} /></span>
		{#if title}
			<h2 class="judul">{title}</h2>
		{/if}
		{@render children()}
	</div>
	<div class="aksi">
		{@render actions()}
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
		padding: var(--ruang-8) var(--layar-padding) var(--layar-padding);
	}

	.isi {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-3);
		text-align: center;
	}

	.ikon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--hasil-ikon-ukuran);
		height: var(--hasil-ikon-ukuran);
		border-radius: var(--sudut-penuh);
		background: var(--brand-lembut);
		color: var(--brand-teks);
	}

	.judul {
		margin: 0;
		font-family: var(--huruf-judul);
		font-size: var(--h2-ukuran);
		line-height: var(--h2-tinggi);
		font-weight: var(--h2-tebal);
		letter-spacing: var(--h2-jarak);
		color: var(--teks-utama);
	}

	.aksi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
