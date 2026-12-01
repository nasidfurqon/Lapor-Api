<!--
	Button — design.md §7.2 (Design System Mobile v0.7, komponen "DS Mobile/Tombol": 5 gaya × 4 keadaan).
	Keadaan: Default, Tekan (:active), Nonaktif (disabled), Memuat (loading: pemutar + label dari pemanggil,
	sentuhan dinonaktifkan agar aksi tidak terkirim dua kali). `full` = lebar penuh (bawaan formulir).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Variant = 'primer' | 'sekunder' | 'garis' | 'teks' | 'bahaya';

	interface Props {
		variant?: Variant;
		type?: 'button' | 'submit' | 'reset';
		disabled?: boolean;
		loading?: boolean;
		full?: boolean;
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
	}

	let {
		variant = 'primer',
		type = 'button',
		disabled = false,
		loading = false,
		full = true,
		onclick,
		children
	}: Props = $props();
</script>

<button
	class="tombol {variant}"
	class:penuh={full}
	class:memuat={loading}
	{type}
	disabled={disabled || loading}
	aria-busy={loading ? 'true' : undefined}
	{onclick}
>
	{#if loading}
		<span class="pemutar" aria-hidden="true"></span>
	{/if}
	{@render children()}
</button>

<style>
	.tombol {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--ruang-2);
		box-sizing: border-box;
		min-height: var(--tinggi-sentuh);
		padding: 0 var(--ruang-6);
		border: var(--tebal-garis) solid transparent;
		border-radius: var(--sudut-m);
		font-family: var(--huruf-isi);
		font-size: var(--tombol-ukuran);
		line-height: var(--tombol-tinggi);
		font-weight: var(--tombol-tebal);
		cursor: pointer;
	}

	.penuh {
		width: 100%;
	}

	.tombol:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
		outline-offset: var(--tebal-garis-fokus);
	}

	.primer {
		background: var(--brand-primer);
		color: var(--teks-on-brand);
	}
	.primer:active:not(:disabled) {
		background: var(--brand-primer-tekan);
	}

	.sekunder {
		background: var(--brand-lembut);
		color: var(--brand-teks);
	}
	.sekunder:active:not(:disabled) {
		background: var(--sekunder-tekan);
	}

	.garis {
		background: var(--latar-permukaan);
		border-color: var(--garis-kuat);
		color: var(--teks-utama);
	}
	.garis:active:not(:disabled) {
		background: var(--latar-kanvas);
	}

	.teks {
		background: transparent;
		color: var(--brand-teks);
	}
	.teks:active:not(:disabled) {
		background: var(--brand-lembut);
	}

	.bahaya {
		background: var(--latar-permukaan);
		border: var(--tebal-garis-bahaya) solid var(--brand-primer);
		color: var(--brand-teks);
	}
	.bahaya:active:not(:disabled) {
		background: var(--umpan-galat-latar);
	}

	/* Nonaktif: latar dan teks nonaktif (bukan opasitas). Memuat mempertahankan warna gayanya. */
	.tombol:disabled {
		cursor: not-allowed;
	}
	.tombol:disabled:not(.memuat) {
		background: var(--latar-nonaktif);
		border-color: transparent;
		color: var(--teks-nonaktif);
	}
	.teks:disabled:not(.memuat) {
		background: transparent;
	}

	.pemutar {
		width: var(--pemutar-ukuran);
		height: var(--pemutar-ukuran);
		box-sizing: border-box;
		border: var(--tebal-garis-fokus) solid currentColor;
		border-right-color: transparent;
		border-radius: var(--sudut-penuh);
		animation: putar var(--pemutar-durasi) linear infinite;
	}

	@keyframes putar {
		to {
			transform: rotate(1turn);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pemutar {
			animation: none;
		}
	}
</style>
