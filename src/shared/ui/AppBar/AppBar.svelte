<!--
	AppBar — design.md §7.1 (Design System 2.0: tombol kembali bulat 44 dengan garis). Komponen bersama, pertama dibuat di UC-01.
	Tombol kembali hanya tampil bila onBack diberikan (UC-01 tanpa onBack, plan P-3).
-->
<script lang="ts">
	import Icon from '../Icon/Icon.svelte';

	interface Props {
		title: string;
		onBack?: () => void;
	}

	let { title, onBack }: Props = $props();
</script>

<header class="app-bar">
	{#if onBack}
		<button class="kembali" type="button" aria-label="Kembali" onclick={onBack}>
			<Icon name="kembali" size="var(--ikon-ukuran-s)" />
		</button>
	{/if}
	<h2 class="judul">{title}</h2>
</header>

<style>
	.app-bar {
		display: flex;
		align-items: center;
		gap: var(--ruang-3);
		min-height: var(--tinggi-sentuh);
		background: transparent;
	}

	.kembali {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: var(--tombol-kembali-ukuran);
		height: var(--tombol-kembali-ukuran);
		padding: 0;
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-penuh);
		background: var(--latar-permukaan);
		color: var(--teks-utama);
		cursor: pointer;
	}

	.kembali:active {
		background: var(--latar-lembut);
	}

	.kembali:focus-visible {
		outline: none;
		box-shadow: var(--cincin-fokus);
	}

	.judul {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-judul);
		font-size: var(--h2-ukuran);
		line-height: var(--h2-tinggi);
		font-weight: var(--h2-tebal);
		letter-spacing: var(--h2-jarak);
	}
</style>
