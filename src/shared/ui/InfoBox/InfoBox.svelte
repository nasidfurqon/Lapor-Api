<!--
	InfoBox — design.md §7.7 (Design System Mobile v0.7, komponen "DS Mobile/Kotak Info").
	Pesan yang menetap di layar. Jenis galat/peringatan diumumkan sebagai role="alert",
	jenis info/sukses sebagai role="status".
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Kind = 'info' | 'peringatan' | 'galat' | 'sukses';

	interface Props {
		kind?: Kind;
		children: Snippet;
	}

	let { kind = 'info', children }: Props = $props();
	const role = $derived(kind === 'galat' || kind === 'peringatan' ? 'alert' : 'status');
</script>

<div
	class="kotak-info"
	{role}
	style:--latar="var(--umpan-{kind}-latar)"
	style:--warna="var(--umpan-{kind}-teks)"
>
	{@render children()}
</div>

<style>
	.kotak-info {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
		box-sizing: border-box;
		padding: var(--ruang-3) var(--ruang-4);
		border-left: var(--tebal-garis-info) solid var(--warna);
		border-radius: var(--sudut-l);
		background: var(--latar);
		color: var(--warna);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal);
	}

	.kotak-info :global(p) {
		margin: 0;
	}
</style>
