<!--
	BottomNav — design.md §7.8 ("DS Mobile/Navigasi Bawah"; UC-05 tasks T015, UC-07 tasks T016).
	UC-07 FR-003 (clarify T-12; UC-05 FR-001 menunda tab Notifikasi ke UC-07):
	- Warga (role="citizen"): Beranda, Laporan, Notifikasi, Akun;
	- Petugas (role="officer"): Tugas, Notifikasi, Akun.
	Tab Akun diatur UC-11 FR-001 (semula UC-02 FR-012). Tinggi 64, Shadow/Navbar; tab aktif: ikon dalam pil
	brand/lembut, ikon dan label brand/teks. Area sentuh tiap tab ≥ 44 dp.
-->
<script lang="ts">
	import Icon, { type IconName } from '../Icon/Icon.svelte';

	type Tab = 'home' | 'reports' | 'notifications' | 'tasks' | 'account';

	interface Props {
		role?: 'citizen' | 'officer';
		active: Tab;
		onHome?: () => void;
		onReports?: () => void;
		onNotifications?: () => void;
		onTasks?: () => void;
		onAccount?: () => void;
	}

	let {
		role = 'citizen',
		active,
		onHome,
		onReports,
		onNotifications,
		onTasks,
		onAccount
	}: Props = $props();

	interface TabItem {
		readonly id: Tab;
		readonly label: string;
		readonly icon: IconName;
		readonly onSelect: (() => void) | undefined;
	}

	const tabs: TabItem[] = $derived(
		role === 'officer'
			? [
					{ id: 'tasks', label: 'Tugas', icon: 'laporan', onSelect: onTasks },
					{
						id: 'notifications',
						label: 'Notifikasi',
						icon: 'notifikasi',
						onSelect: onNotifications
					},
					{ id: 'account', label: 'Akun', icon: 'akun', onSelect: onAccount }
				]
			: [
					{ id: 'home', label: 'Beranda', icon: 'beranda', onSelect: onHome },
					{ id: 'reports', label: 'Laporan', icon: 'laporan', onSelect: onReports },
					{
						id: 'notifications',
						label: 'Notifikasi',
						icon: 'notifikasi',
						onSelect: onNotifications
					},
					{ id: 'account', label: 'Akun', icon: 'akun', onSelect: onAccount }
				]
	);
</script>

<nav class="navigasi" aria-label="Navigasi utama">
	{#each tabs as tab (tab.id)}
		<button
			class="tab"
			class:aktif={active === tab.id}
			type="button"
			aria-current={active === tab.id ? 'page' : undefined}
			onclick={() => tab.onSelect?.()}
		>
			<span class="pil"><Icon name={tab.icon} /></span>
			<span class="label">{tab.label}</span>
		</button>
	{/each}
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
