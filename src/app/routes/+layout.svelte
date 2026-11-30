<script lang="ts">
	import './layout.css';
	import '../styles/tokens.css';
	import '@fontsource/bricolage-grotesque/700.css';
	import '@fontsource/bricolage-grotesque/800.css';
	import '@fontsource/hanken-grotesk/400.css';
	import '@fontsource/hanken-grotesk/600.css';
	import '@fontsource/hanken-grotesk/700.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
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
