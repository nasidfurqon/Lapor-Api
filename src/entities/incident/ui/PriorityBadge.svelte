<!--
	PriorityBadge — design.md §7.4a "DS Mobile/Lencana Prioritas" (UC-08, research R-06).
	Tinggi 24, sudut 8, teks Overline. Darurat: latar prioritas/darurat + ikon segitiga peringatan;
	Tidak Darurat: prioritas/biasa. Hanya sisi petugas. Dipakai bersama StatusBadge.
	Prioritas belum ditetapkan (null) → pemanggil tidak merender komponen ini (FR-003b, T-06).
-->
<script lang="ts">
	import { Priority } from '#shared/api';
	import { Icon } from '#shared/ui';
	import { PRIORITY_LABELS } from '../config/messages';

	interface Props {
		priority: Priority;
	}

	let { priority }: Props = $props();

	const emergency = $derived(priority === Priority.emergency);
</script>

<span class="lencana" class:darurat={emergency}>
	{#if emergency}
		<Icon name="peringatan" size="var(--ikon-ukuran-s)" />
	{/if}
	{PRIORITY_LABELS[priority]}
</span>

<style>
	.lencana {
		display: inline-flex;
		align-items: center;
		gap: var(--ruang-1);
		box-sizing: border-box;
		height: var(--lencana-prioritas-tinggi);
		padding: 0 var(--ruang-2);
		border-radius: var(--sudut-s);
		background: var(--prioritas-biasa-latar);
		color: var(--prioritas-biasa-teks);
		font-family: var(--huruf-isi);
		font-size: var(--overline-ukuran);
		line-height: var(--overline-tinggi);
		font-weight: var(--overline-tebal);
		letter-spacing: var(--overline-jarak);
		text-transform: uppercase;
		white-space: nowrap;
	}

	.lencana.darurat {
		background: var(--prioritas-darurat-latar);
		color: var(--prioritas-darurat-teks);
	}
</style>
