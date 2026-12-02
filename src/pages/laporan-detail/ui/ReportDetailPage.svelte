<!--
	ReportDetailPage «boundary» — class-UC-05; layar storyboard S9 Detail Laporan, dengan keadaan
	S9b (5a), S9c (5b), dan S15 UC-10 (5c) pada layar yang sama (clarify T-10/T-13).
	Pola Figma "Detail Laporan (Warga)" (Design System Mobile v0.7) + bagian Data Laporan:
	lencana + nomor (tanpa judul, T-14) → Kotak Info 5a/5b → Data Laporan (foto "1 / N", koordinat +
	akurasi, peta, keterangan, tanggal) → Petugas Polres (sejak Petugas Ditugaskan, T-06) → Riwayat Status.
	Tidak pernah menampilkan posisi, koordinat, atau jarak petugas (BR-14).
-->
<script lang="ts">
	import { REJECTION_REASON_LABELS, StatusBadge } from '#entities/incident';
	import { formatReportDateTime } from '#shared/lib';
	import { AppBar, Button, InfoBox, SkeletonCard } from '#shared/ui';
	import { StatusTimeline } from '#widgets/status-timeline';
	import {
		ACCURACY_LABEL,
		DUPLICATE_MESSAGE,
		HISTORY_LABEL,
		LOAD_FAILED_MESSAGE,
		LOADING_LABEL,
		MAIN_REPORT_LABEL,
		NO_ADMIN_NOTE,
		OFFICER_LABEL,
		REJECTION_TITLE,
		REPORT_DATA_LABEL,
		RETRY_LABEL,
		TITLE
	} from '../config/messages';
	import { detailView } from '../model/report-detail-page.svelte';
	import { PhotoCarousel } from '#widgets/photo-carousel';
	import { ReportMapView } from '#widgets/report-map';

	interface Props {
		onRetry: (reportNumber: string) => void;
		onBack: () => void;
	}

	let { onRetry, onBack }: Props = $props();

	const COORDINATE_DIGITS = 6;
</script>

<main class="layar">
	<AppBar title={TITLE} {onBack} />

	{#if detailView.mode === 'loading'}
		<div class="kerangka" aria-busy="true" aria-label={LOADING_LABEL}>
			<SkeletonCard />
			<SkeletonCard />
		</div>
	{:else if detailView.mode === 'failed'}
		<InfoBox kind="peringatan">
			<p>{LOAD_FAILED_MESSAGE}</p>
			<Button
				variant="garis"
				full={false}
				onclick={() => detailView.reportNumber && onRetry(detailView.reportNumber)}
			>
				{RETRY_LABEL}
			</Button>
		</InfoBox>
	{:else if detailView.report}
		{@const report = detailView.report}
		{@const incident = report.incident}
		<section class="atas">
			<StatusBadge status={report.status()} />
			<span class="nomor">{report.reportNumber}</span>
		</section>

		{#if detailView.rejection}
			<InfoBox kind="galat">
				<p>
					<strong>{REJECTION_TITLE}:</strong>
					{REJECTION_REASON_LABELS[detailView.rejection.reason]}
				</p>
				<p>{detailView.rejection.adminNote ?? NO_ADMIN_NOTE}</p>
			</InfoBox>
		{/if}

		{#if detailView.mainReportNumber}
			<InfoBox kind="info">
				<p>{DUPLICATE_MESSAGE}</p>
				<p>{MAIN_REPORT_LABEL}: <span class="nomor">{detailView.mainReportNumber}</span></p>
			</InfoBox>
		{/if}

		<section class="bagian">
			<h2 class="judul-bagian">{REPORT_DATA_LABEL}</h2>
			<PhotoCarousel urls={report.photoUrls} />
			{#if report.location}
				<p class="koordinat">
					<span class="nomor">
						{report.location.latitude.toFixed(COORDINATE_DIGITS)}, {report.location.longitude.toFixed(
							COORDINATE_DIGITS
						)}
					</span>
					<span class="sekunder">{ACCURACY_LABEL(report.location.accuracyM)}</span>
				</p>
			{/if}
			<ReportMapView unavailable={detailView.mapUnavailable} />
			{#if report.description !== ''}
				<p class="keterangan">{report.description}</p>
			{/if}
			<p class="sekunder">{formatReportDateTime(report.reportedAt)}</p>
		</section>

		{#if incident?.policeOfficer}
			<section class="bagian">
				<h2 class="judul-bagian">{OFFICER_LABEL}</h2>
				<p class="petugas">{incident.policeOfficer.name}</p>
			</section>
		{/if}

		<section class="bagian">
			<h2 class="judul-bagian">{HISTORY_LABEL}</h2>
			<StatusTimeline steps={detailView.timeline} />
		</section>
	{/if}
</main>

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) var(--layar-padding);
	}

	.kerangka,
	.bagian {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}

	.atas {
		display: flex;
		align-items: center;
		gap: var(--ruang-3);
		padding-top: var(--ruang-2);
	}

	.nomor {
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
		font-weight: var(--mono-s-tebal);
		color: var(--teks-utama);
	}

	.judul-bagian {
		margin: 0;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--overline-ukuran);
		line-height: var(--overline-tinggi);
		font-weight: var(--overline-tebal);
		letter-spacing: var(--overline-jarak);
		text-transform: uppercase;
	}

	.koordinat {
		display: flex;
		flex-wrap: wrap;
		gap: var(--ruang-2);
		margin: 0;
	}

	.keterangan,
	.petugas {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.petugas {
		font-weight: var(--isi-m-tebal-kuat);
	}

	.sekunder {
		margin: 0;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}
</style>
