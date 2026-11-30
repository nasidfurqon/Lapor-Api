<!--
	Button — design.md §7.2 (5 gaya, Design System 2.0). Komponen bersama, pertama dibuat di UC-01.
	Keadaan: ditekan (:active) dan nonaktif (disabled). Keadaan memuat belum dibuat (plan P-2).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Variant = 'primer' | 'sekunder' | 'garis' | 'teks' | 'bahaya';

	interface Props {
		variant?: Variant;
		type?: 'button' | 'submit' | 'reset';
		disabled?: boolean;
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
	}

	let {
		variant = 'primer',
		type = 'button',
		disabled = false,
		onclick,
		children
	}: Props = $props();
</script>

<button class="tombol {variant}" {type} {disabled} {onclick}>
	{@render children()}
</button>

<style>
	.tombol {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--ruang-2);
		box-sizing: border-box;
		width: 100%;
		min-height: var(--tinggi-sentuh);
		padding: var(--ruang-3) var(--ruang-4);
		border: var(--tebal-garis) solid transparent;
		border-radius: var(--sudut-m);
		font-family: var(--huruf-isi);
		font-size: var(--tombol-ukuran);
		line-height: var(--tombol-tinggi);
		font-weight: var(--tombol-tebal);
		cursor: pointer;
	}

	.tombol:focus-visible {
		outline: none;
		box-shadow: var(--cincin-fokus);
	}

	.tombol:disabled {
		opacity: var(--opasitas-nonaktif);
		box-shadow: none;
		cursor: not-allowed;
	}

	.primer {
		background: var(--brand-primer);
		color: var(--teks-on-brand);
		box-shadow: var(--bayangan-primer);
	}
	.primer:active:not(:disabled) {
		background: var(--brand-primer-tekan);
	}

	.sekunder {
		background: var(--brand-lembut);
		color: var(--brand-teks);
	}

	.garis {
		background: var(--latar-permukaan);
		border-color: var(--garis-kuat);
		color: var(--teks-utama);
	}

	.teks {
		background: transparent;
		color: var(--brand-teks);
	}

	/* DS 2.0: Bahaya memakai arang gelap agar tidak tertukar dengan aksi utama oranye */
	.bahaya {
		background: var(--latar-gelap);
		color: var(--teks-on-brand);
	}
</style>
