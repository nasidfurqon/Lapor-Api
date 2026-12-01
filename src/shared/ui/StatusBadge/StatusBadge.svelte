<!--
	StatusBadge — design.md §7.4 (Design System Mobile v0.7, "DS Mobile/Lencana Status": 7 status + Draf).
	Komponen bersama, pertama dibuat di UC-03 (research R-20). Label status hanya ditulis di sini.
	'draft' = laporan yang masih tersimpan di perangkat (UC-04), belum menjadi status di server.
-->
<script lang="ts">
	import { IncidentStatus } from '../../api';

	type BadgeStatus = IncidentStatus | 'draft';

	interface Props {
		status: BadgeStatus;
	}

	let { status }: Props = $props();

	const LABELS: Readonly<Record<BadgeStatus, string>> = {
		draft: 'Draf',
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
	class:draf={status === 'draft'}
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
		padding: 0 var(--ruang-3);
		border-radius: var(--sudut-penuh);
		border: var(--tebal-garis) solid transparent;
		background: var(--latar);
		color: var(--warna);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.lencana.draf {
		border: var(--tebal-garis) dashed var(--garis-kuat);
	}

	.titik {
		width: var(--lencana-titik);
		height: var(--lencana-titik);
		border-radius: var(--sudut-penuh);
		background: var(--warna);
	}
</style>
