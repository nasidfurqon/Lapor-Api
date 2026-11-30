<!--
	AppBar — design.md §7.1. Komponen bersama, pertama dibuat di UC-01.
	Tombol kembali hanya tampil bila onBack diberikan (UC-01 tanpa onBack, plan P-3).
-->
<script lang="ts">
	interface Props {
		title: string;
		onBack?: () => void;
	}

	let { title, onBack }: Props = $props();
</script>

<header class="app-bar">
	{#if onBack}
		<button class="kembali" type="button" aria-label="Kembali" onclick={onBack}>←</button>
	{/if}
	<h2 class="judul">{title}</h2>
</header>

<style>
	.app-bar {
		display: flex;
		align-items: center;
		gap: var(--ruang-2);
		min-height: var(--tinggi-sentuh);
		background: transparent;
	}

	.kembali {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: var(--tinggi-sentuh);
		min-height: var(--tinggi-sentuh);
		padding: 0;
		border: none;
		background: transparent;
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		font-size: var(--h3-ukuran);
		line-height: var(--h3-tinggi);
		font-weight: var(--h3-tebal);
		cursor: pointer;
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
