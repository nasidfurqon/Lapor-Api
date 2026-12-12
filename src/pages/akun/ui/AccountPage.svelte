<!--
	AccountPage «boundary» — class-UC-11 (semula class-UC-02 revisi); layar Akun (storyboard S12).
	UC-11 FR-002: profil (nama, nomor HP, peran; Warga + alamat; Petugas Instansi + instansi/Polsek) dari
	accountView yang diisi ProfileService. UC-11 FR-003: gagal → Kotak Info Galat + Coba Lagi (AP -> PS :
	loadProfile() lewat onRetry). UC-11 FR-004: tombol Keluar selalu tampil → AP -> LD : open(); Ya → onLogout.
	Navigasi bawah menurut peran dengan tab Akun aktif (UC-11 FR-001).
-->
<script lang="ts">
	import { PROFILE_LOAD_FAILED_MESSAGE } from '#features/view-profile';
	import { AppBar, BottomNav, Button, InfoBox, PullToRefresh, SkeletonCard } from '#shared/ui';
	import {
		ACCOUNT_TITLE,
		ADDRESS_LABEL,
		LOADING_LABEL,
		LOGOUT_LABEL,
		NAME_LABEL,
		PHONE_LABEL,
		RETRY_LABEL,
		ROLE_LABEL,
		ROLE_NAMES,
		UNIT_LABEL
	} from '../config/messages';
	import { accountView } from '../model/account-page.svelte';
	import { logoutDialog } from '../model/logout-dialog.svelte';
	import LogoutDialog from './LogoutDialog.svelte';

	interface Props {
		role: 'citizen' | 'officer';
		onRetry: () => void;
		onLogout: () => void;
		onHome: () => void;
		onReports: () => void;
		onNotifications: () => void;
		onTasks: () => void;
	}

	let { role, onRetry, onLogout, onHome, onReports, onNotifications, onTasks }: Props = $props();
</script>

<PullToRefresh onRefresh={onRetry} disabled={accountView.status === 'loading'} />

<main class="layar">
	<AppBar title={ACCOUNT_TITLE} />

	{#if accountView.status === 'loading'}
		<div aria-busy="true" aria-label={LOADING_LABEL}>
			<SkeletonCard />
		</div>
	{:else if accountView.status === 'failed'}
		<InfoBox kind="galat"><p>{PROFILE_LOAD_FAILED_MESSAGE}</p></InfoBox>
		<Button variant="garis" onclick={onRetry}>{RETRY_LABEL}</Button>
	{:else if accountView.profile}
		{@const profile = accountView.profile}
		<dl class="kartu">
			<div class="baris">
				<dt>{NAME_LABEL}</dt>
				<dd>{profile.name}</dd>
			</div>
			<div class="baris">
				<dt>{PHONE_LABEL}</dt>
				<dd class="mono">{profile.phoneNumber}</dd>
			</div>
			<div class="baris">
				<dt>{ROLE_LABEL}</dt>
				<dd>{ROLE_NAMES[profile.role]}</dd>
			</div>
			{#if profile.address !== null}
				<div class="baris">
					<dt>{ADDRESS_LABEL}</dt>
					<dd>{profile.address}</dd>
				</div>
			{/if}
			{#if profile.unitName !== null}
				<div class="baris">
					<dt>{UNIT_LABEL}</dt>
					<dd>{profile.unitName}</dd>
				</div>
			{/if}
		</dl>
	{/if}

	<Button variant="garis" onclick={() => logoutDialog.open()}>{LOGOUT_LABEL}</Button>
</main>

<BottomNav
	{role}
	active="account"
	{onHome}
	{onReports}
	{onNotifications}
	{onTasks}
	onAccount={() => {}}
/>

<LogoutDialog onConfirm={onLogout} />

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) calc(var(--navigasi-tinggi) + var(--layar-padding));
	}

	.kartu {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: var(--ruang-2) var(--ruang-4);
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
	}

	.baris {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-1);
		padding: var(--ruang-3) 0;
	}

	.baris + .baris {
		border-top: var(--tebal-garis) solid var(--garis-default);
	}

	dt {
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	dd {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal-kuat);
	}

	.mono {
		font-family: var(--huruf-mono);
	}
</style>
