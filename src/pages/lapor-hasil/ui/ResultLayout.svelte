<!--
	Kerangka Layar hasil — design.md §7.10 (pola Hasil DS Mobile v0.7: rata tengah, wadah ikon 48 bernada
	sukses/info/peringatan, judul H1, isi, tombol Primer lalu Teks di bawah).
	Dipakai bersama ReportSentPage, OutOfAreaPage, DuplicateReportPage di slice ini.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Icon, type IconName } from '#shared/ui';

	interface Props {
		icon: IconName;
		tone?: 'sukses' | 'info' | 'peringatan';
		title?: string;
		children: Snippet;
		actions: Snippet;
	}

	let { icon, tone = 'sukses', title, children, actions }: Props = $props();
</script>

<main class="layar">
	<div class="isi">
		<span class="ikon nada-{tone}" aria-hidden="true">
			<Icon name={icon} size="var(--ikon-hasil)" />
		</span>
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
	}

	.nada-sukses {
		background: var(--umpan-sukses-latar);
		color: var(--umpan-sukses-teks);
	}

	.nada-info {
		background: var(--umpan-info-latar);
		color: var(--umpan-info-teks);
	}

	.nada-peringatan {
		background: var(--umpan-peringatan-latar);
		color: var(--umpan-peringatan-teks);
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

	.aksi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
