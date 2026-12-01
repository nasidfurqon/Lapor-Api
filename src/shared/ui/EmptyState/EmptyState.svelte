<!--
	EmptyState — design.md §7.13 ("DS Mobile/Status Kosong"; UC-05 tasks T014).
	Kartu bergaris, padding 32/24, wadah ikon brand/lembut (ikon 32), pesan Isi/M sekunder rata tengah,
	tombol Sekunder hanya bila spec menyediakan aksi (actionLabel).
-->
<script lang="ts">
	import Button from '../Button/Button.svelte';
	import Icon, { type IconName } from '../Icon/Icon.svelte';

	interface Props {
		message: string;
		icon?: IconName;
		actionLabel?: string;
		onAction?: () => void;
	}

	let { message, icon = 'laporan', actionLabel, onAction }: Props = $props();
</script>

<section class="kosong" role="status">
	<span class="wadah-ikon" aria-hidden="true"><Icon name={icon} size="var(--kosong-ikon)" /></span>
	<p class="pesan">{message}</p>
	{#if actionLabel}
		<Button variant="sekunder" full={false} onclick={() => onAction?.()}>{actionLabel}</Button>
	{/if}
</section>

<style>
	.kosong {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--ruang-3);
		box-sizing: border-box;
		padding: var(--kosong-padding-y) var(--kosong-padding-x);
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-xl);
		background: var(--latar-permukaan);
		text-align: center;
	}

	.wadah-ikon {
		display: flex;
		padding: var(--ruang-3);
		border-radius: var(--sudut-penuh);
		background: var(--brand-lembut);
		color: var(--brand-teks);
	}

	.pesan {
		margin: 0;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal);
	}
</style>
