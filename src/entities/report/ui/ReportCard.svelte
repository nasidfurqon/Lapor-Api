<!--
	ReportCard — Kartu Laporan varian Warga (design.md §7.6; Figma "Kartu Laporan Warga").
	UC-05 FR-002 (clarify T-14): foto mini (foto pertama), lencana status kejadian, nomor laporan,
	"Dikirim {tanggal lapor}"; tanpa judul. Seluruh kartu dapat diketuk (≥ 44 dp) → onOpen.
	Dipakai Riwayat Laporan (widgets/report-list) dan Laporan Terakhir di Beranda.
-->
<script lang="ts">
	import { StatusBadge } from '#entities/incident/@x/report';
	import { apiPhoto } from '#shared/api';
	import { formatReportDateTime } from '#shared/lib';
	import { Icon } from '#shared/ui';
	import type { Report } from '../model/report';

	interface Props {
		report: Report;
		onOpen: () => void;
	}

	let { report, onOpen }: Props = $props();
</script>

<button class="kartu" type="button" onclick={onOpen}>
	<img class="foto" use:apiPhoto={report.photoUrls[0] ?? ''} alt="" />
	<span class="isi">
		<span class="atas">
			<StatusBadge status={report.status()} />
			<span class="nomor">{report.reportNumber}</span>
		</span>
		<span class="waktu">
			<Icon name="riwayat" size="var(--ikon-ukuran-s)" />
			Dikirim {formatReportDateTime(report.reportedAt)}
		</span>
	</span>
</button>

<style>
	.kartu {
		display: flex;
		align-items: center;
		gap: var(--ruang-3);
		width: 100%;
		min-height: var(--tinggi-sentuh);
		box-sizing: border-box;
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

	.foto {
		flex: none;
		width: var(--kartu-foto-mini);
		height: var(--kartu-foto-mini);
		border-radius: var(--sudut-m);
		object-fit: cover;
		background: var(--latar-lembut);
	}

	.isi {
		min-width: 0;
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--ruang-2);
	}

	.atas {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--ruang-2);
	}

	.nomor {
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
		font-weight: var(--mono-s-tebal);
		color: var(--teks-sekunder);
	}

	.waktu {
		display: flex;
		align-items: center;
		gap: var(--isian-jarak);
		color: var(--teks-sekunder);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}
</style>
