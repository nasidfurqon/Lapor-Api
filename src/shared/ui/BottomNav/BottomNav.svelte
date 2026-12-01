<!--
	BottomNav — design.md §7.8 ("DS Mobile/Navigasi Bawah", peran Warga; UC-05 tasks T015).
	UC-05 FR-001 (clarify T-01): tepat dua tab, Beranda dan Laporan; Notifikasi (UC-07) dan Akun
	ditambah saat UC-nya dikerjakan. Tinggi 64, Shadow/Navbar; tab aktif: ikon dalam pil brand/lembut,
	ikon dan label brand/teks. Area sentuh tiap tab ≥ 44 dp.
-->
<script lang="ts">
	import Icon from '../Icon/Icon.svelte';

	interface Props {
		active: 'home' | 'reports';
		onHome: () => void;
		onReports: () => void;
	}

	let { active, onHome, onReports }: Props = $props();
</script>

<nav class="navigasi" aria-label="Navigasi utama">
	<button
		class="tab"
		class:aktif={active === 'home'}
		type="button"
		aria-current={active === 'home' ? 'page' : undefined}
		onclick={onHome}
	>
		<span class="pil"><Icon name="beranda" /></span>
		<span class="label">Beranda</span>
	</button>
	<button
		class="tab"
		class:aktif={active === 'reports'}
		type="button"
		aria-current={active === 'reports' ? 'page' : undefined}
		onclick={onReports}
	>
		<span class="pil"><Icon name="laporan" /></span>
		<span class="label">Laporan</span>
	</button>
</nav>

<style>
	.navigasi {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 2;
		display: flex;
		box-sizing: border-box;
		height: var(--navigasi-tinggi);
		background: var(--latar-permukaan);
		box-shadow: var(--bayangan-navigasi);
	}

	.tab {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--ruang-1);
		min-height: var(--tinggi-sentuh);
		padding: 0;
		border: none;
		background: none;
		color: var(--teks-sekunder);
		cursor: pointer;
	}

	.pil {
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--navigasi-pil-lebar);
		height: var(--navigasi-pil-tinggi);
		border-radius: var(--sudut-penuh);
	}

	.label {
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.tab.aktif {
		color: var(--brand-teks);
	}

	.tab.aktif .pil {
		background: var(--brand-lembut);
	}

	.tab:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
		outline-offset: calc(-1 * var(--tebal-garis-fokus));
	}
</style>
