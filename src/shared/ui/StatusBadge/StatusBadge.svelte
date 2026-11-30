<!--
	StatusBadge — design.md §7.4 (Lencana/Status), label dan warna §2.3, saran §11.
	Komponen bersama, pertama dibuat di UC-03 (research R-20). Label status hanya ditulis di sini.
-->
<script lang="ts">
	import { IncidentStatus } from '../../api';

	interface Props {
		status: IncidentStatus;
	}

	let { status }: Props = $props();

	const LABELS: Readonly<Record<IncidentStatus, string>> = {
		[IncidentStatus.received]: 'Diterima',
		[IncidentStatus.verified]: 'Terverifikasi',
		[IncidentStatus.assigned]: 'Petugas Ditugaskan',
		[IncidentStatus.in_progress]: 'Pemadaman Berlangsung',
		[IncidentStatus.resolved]: 'Pemadaman Selesai',
		[IncidentStatus.closed]: 'Ditutup',
		[IncidentStatus.rejected]: 'Ditolak'
	};
</script>

<span
	class="lencana"
	style:--latar="var(--st-{status}-bg)"
	style:--warna="var(--st-{status}-fg)"
	class:ditutup={status === IncidentStatus.closed}
>
	<span class="titik" aria-hidden="true"></span>
	{LABELS[status]}
</span>

<style>
	.lencana {
		display: inline-flex;
		align-items: center;
		gap: var(--lencana-jarak);
		box-sizing: border-box;
		min-height: var(--lencana-tinggi);
		padding: var(--ruang-1) var(--ruang-3) var(--ruang-1) var(--ruang-2);
		border-radius: var(--sudut-penuh);
		border: var(--tebal-garis) solid transparent;
		background: var(--latar);
		color: var(--warna);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.lencana.ditutup {
		border-color: var(--warna);
	}

	.titik {
		width: var(--lencana-titik);
		height: var(--lencana-titik);
		border-radius: var(--sudut-penuh);
		background: var(--warna);
	}
</style>
