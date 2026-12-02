<!--
	TaskCard — kartu kejadian di P1 Daftar Tugas (design.md §7 kartu Petugas; clarify T-01, T-06).
	Lencana prioritas (tidak dirender bila belum ditetapkan, FR-003b) + lencana status, nomor laporan utama,
	dan "Ditugaskan {waktu}". Tanpa judul, jarak, atau hitungan (FR-003). Seluruh kartu satu tombol (≥ 44 dp).
-->
<script lang="ts">
	import type { TaskItem } from '#entities/assignment';
	import { PriorityBadge, StatusBadge } from '#entities/incident';
	import { formatReportDateTime } from '#shared/lib';
	import { ASSIGNED_AT_LABEL } from '../config/messages';

	interface Props {
		task: TaskItem;
		onOpen: (task: TaskItem) => void;
	}

	let { task, onOpen }: Props = $props();
</script>

<button class="kartu" type="button" onclick={() => onOpen(task)}>
	<span class="lencana">
		{#if task.incident.priority !== null}
			<PriorityBadge priority={task.incident.priority} />
		{/if}
		<StatusBadge status={task.incident.status} />
	</span>
	<span class="nomor">{task.incident.mainReportNumber}</span>
	<span class="waktu">{ASSIGNED_AT_LABEL(formatReportDateTime(task.assignedAt))}</span>
</button>

<style>
	.kartu {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--ruang-2);
		box-sizing: border-box;
		width: 100%;
		min-height: var(--tinggi-sentuh);
		padding: var(--ruang-4);
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
		box-shadow: var(--elevasi-1);
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		text-align: left;
		cursor: pointer;
	}

	.kartu:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
		outline-offset: var(--tebal-garis);
	}

	.lencana {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--ruang-2);
	}

	.nomor {
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
		font-weight: var(--mono-s-tebal);
		color: var(--teks-utama);
	}

	.waktu {
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		color: var(--teks-sekunder);
	}
</style>
