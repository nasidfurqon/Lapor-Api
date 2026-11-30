<!--
	CitizenHomePage «boundary» — class-UC-02/UC-03; layar storyboard S3 Beranda Warga.
	UC-03 langkah 1: tombol LAPOR (design.md §7.9) → CH -> RS : startReport() lewat prop onReport.
-->
<script lang="ts">
	import { AppBar } from '#shared/ui';

	interface Props {
		onReport: () => void;
	}

	let { onReport }: Props = $props();
</script>

<main class="layar">
	<AppBar title="Beranda Warga" />
	<section class="kartu">
		<button class="lapor" type="button" onclick={onReport}>
			<span class="ikon" aria-hidden="true">📷</span>
			<span class="teks">LAPOR</span>
		</button>
	</section>
</main>

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
	}

	.kartu {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-4);
		padding: var(--ruang-6) var(--ruang-4);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
	}

	.lapor {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--ruang-1);
		width: var(--tombol-lapor-diameter);
		height: var(--tombol-lapor-diameter);
		border: none;
		border-radius: var(--sudut-penuh);
		background: var(--tombol-lapor-gradasi);
		box-shadow: var(--cahaya-lapor);
		color: var(--teks-on-brand);
		cursor: pointer;
	}

	.lapor:active {
		background: var(--brand-primer-tekan);
	}

	.lapor:focus-visible {
		outline: none;
		box-shadow: var(--cincin-fokus);
	}

	.ikon {
		font-size: var(--h1-ukuran);
	}

	.teks {
		font-family: var(--huruf-judul);
		font-size: var(--display-l-ukuran);
		line-height: var(--display-l-tinggi);
		font-weight: var(--display-l-tebal);
		letter-spacing: var(--display-l-jarak);
	}
</style>
