<!--
	AppBar — design.md §7.1 (Design System Mobile v0.7, "DS Mobile/Bilah Atas").
	Jenis Utama (tanpa onBack): judul saja; dengan logo=true, Logo/Simbol Merah (design.md §1a) di kiri judul. Jenis Kembali (dengan onBack): ikon kembali 24 lalu judul.
	Bilah selebar layar: menembus padding samping .layar dan menempel di atas saat digulir.
-->
<script lang="ts">
	import Icon from '../Icon/Icon.svelte';
	import LogoSymbol from '../LogoSymbol/LogoSymbol.svelte';

	interface Props {
		title: string;
		onBack?: () => void;
		/** Tampilkan Logo/Simbol Merah di kiri judul (bilah atas Utama di beranda). */
		logo?: boolean;
	}

	let { title, onBack, logo = false }: Props = $props();
</script>

<header class="bilah-atas">
	{#if onBack}
		<button class="kembali" type="button" aria-label="Kembali" onclick={onBack}>
			<Icon name="kembali" />
		</button>
	{/if}
	{#if logo}
		<span class="logo"><LogoSymbol size="var(--logo-bilah)" /></span>
	{/if}
	<h2 class="judul">{title}</h2>
</header>

<style>
	.bilah-atas {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: var(--ruang-1);
		box-sizing: border-box;
		min-height: var(--tinggi-bilah-atas);
		margin: calc(-1 * var(--ruang-3)) calc(-1 * var(--layar-padding)) 0;
		padding: 0 var(--ruang-4);
		background: var(--latar-permukaan);
		border-bottom: var(--tebal-garis) solid var(--garis-default);
	}

	.kembali {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--tinggi-sentuh);
		height: var(--tinggi-sentuh);
		margin-left: calc(-1 * var(--ruang-3));
		padding: 0;
		border: none;
		border-radius: var(--sudut-penuh);
		background: transparent;
		color: var(--teks-utama);
		cursor: pointer;
	}

	.logo {
		display: inline-flex;
		margin-right: var(--ruang-1);
		color: var(--brand-primer);
	}

	.kembali:active {
		background: var(--latar-kanvas);
	}

	.kembali:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
	}

	.judul {
		flex: 1;
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-judul);
		font-size: var(--h2-ukuran);
		line-height: var(--h2-tinggi);
		font-weight: var(--h2-tebal);
		letter-spacing: var(--h2-jarak);
	}
</style>
