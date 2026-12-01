<script lang="ts">
	import './layout.css';
	import '../styles/tokens.css';
	import '@fontsource/bricolage-grotesque/700.css';
	import '@fontsource/bricolage-grotesque/800.css';
	import '@fontsource/hanken-grotesk/400.css';
	import '@fontsource/hanken-grotesk/600.css';
	import '@fontsource/hanken-grotesk/700.css';
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { authService } from '../providers/auth';
	// UC-04: memasang titik sambung 7a (setOfflineHandler) sejak aplikasi dibuka
	import '../providers/draft';
	// UC-07 (research R-06): handler sesi dan ketukan notifikasi terpasang sebelum restoreSession()
	import '../providers/notification';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// UC-02 pemicu lanjutan: dipanggil sekali saat aplikasi dibuka (research R-06, keputusan P-3)
	onMount(() => {
		void authService.restoreSession();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	{@render children()}
</div>

<style>
	:global(body) {
		margin: 0;
		background: var(--latar-kanvas);
	}

	.app {
		min-height: 100dvh;
		box-sizing: border-box;
		padding-top: calc(env(safe-area-inset-top) + var(--ruang-3));
		background: var(--latar-kanvas);
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
	}
</style>
