<!--
	IncidentDetailPage «boundary» — class-UC-08; layar storyboard P2 Detail Kejadian (Petugas Polres),
	P2i Detail Kejadian (Petugas Instansi), dan P2t Penugasan Ditarik pada satu halaman (design D-2).
	Pola Detail design.md §8 dan Detail Laporan UC-05: lencana + nomor → Kotak Info (P2t) → Data Laporan
	(foto "1 / N", keterangan, tanggal lapor, koordinat + akurasi, peta mini) → Riwayat Status → Buka peta.
	Data laporan utama saja (T-09); lencana prioritas disembunyikan bila belum ditetapkan (T-06).
	Tidak ada tombol ubah status atau konfirmasi di UC-08 (FR-007, FR-008, T-12): slot `statusActions`
	disiapkan untuk UC-09 dan hanya dirender bila diberikan (research R-09).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { PriorityBadge, StatusBadge } from '#entities/incident';
	import { formatReportDateTime } from '#shared/lib';
	import { AppBar, Button, Icon, InfoBox, SkeletonCard } from '#shared/ui';
	import { PhotoCarousel } from '#widgets/photo-carousel';
	import { ReportMapView } from '#widgets/report-map';
	import { StatusTimeline } from '#widgets/status-timeline';
	import {
		ACCURACY_LABEL,
		HISTORY_LABEL,
		LOAD_FAILED_MESSAGE,
		LOADING_LABEL,
		MAP_OPEN_FAILED_MESSAGE,
		OPEN_MAP_LABEL,
		REPORT_DATA_LABEL,
		RETRY_LABEL,
		TITLE,
		WITHDRAWN_MESSAGE
	} from '../config/messages';
	import { incidentDetailView } from '../model/incident-detail-page.svelte';

	interface Props {
		onRetry: (incidentId: string) => void;
		onOpenMap: () => void;
		onBack: () => void;
		/** UC-09: tombol perubahan status P2 (4a). Tidak diberikan di UC-08. */
		statusActions?: Snippet;
	}

	let { onRetry, onOpenMap, onBack, statusActions }: Props = $props();

	const COORDINATE_DIGITS = 6;
</script>

<main class="layar">
	<AppBar title={TITLE} {onBack} />

	{#if incidentDetailView.mode === 'loading'}
		<div class="kerangka" aria-busy="true" aria-label={LOADING_LABEL}>
			<SkeletonCard />
			<SkeletonCard />
		</div>
	{:else if incidentDetailView.mode === 'failed'}
		<InfoBox kind="galat">
			<p>{LOAD_FAILED_MESSAGE}</p>
			<Button
				variant="garis"
				full={false}
				onclick={() => incidentDetailView.incidentId && onRetry(incidentDetailView.incidentId)}
			>
				{RETRY_LABEL}
			</Button>
		</InfoBox>
	{:else if incidentDetailView.incident}
		{@const incident = incidentDetailView.incident}
		{@const report = incident.mainReport}
		<section class="atas">
			{#if incident.priority !== null}
				<PriorityBadge priority={incident.priority} />
			{/if}
			<StatusBadge status={incident.status} />
			<span class="nomor">{incident.mainReportNumber}</span>
		</section>

		{#if incidentDetailView.withdrawn}
			<InfoBox kind="info">
				<p>{WITHDRAWN_MESSAGE}</p>
			</InfoBox>
		{/if}

		{#if report}
			<section class="bagian">
				<h2 class="judul-bagian">{REPORT_DATA_LABEL}</h2>
				<PhotoCarousel urls={report.photoUrls} />
				{#if report.description !== ''}
					<p class="keterangan">{report.description}</p>
				{/if}
				<p class="sekunder">{formatReportDateTime(report.reportedAt)}</p>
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
				<ReportMapView unavailable={incidentDetailView.mapUnavailable} />
			</section>
		{/if}

		<section class="bagian">
			<h2 class="judul-bagian">{HISTORY_LABEL}</h2>
			<StatusTimeline steps={incidentDetailView.timeline} />
		</section>

		<section class="aksi">
			<Button onclick={onOpenMap}>
				<Icon name="peta" />
				{OPEN_MAP_LABEL}
			</Button>
			{#if incidentDetailView.mapOpenFailed}
				<p class="peta-gagal" role="status">{MAP_OPEN_FAILED_MESSAGE}</p>
			{/if}
			{@render statusActions?.()}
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
	.bagian,
	.aksi {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}

	.atas {
		display: flex;
		flex-wrap: wrap;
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

	.keterangan {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.sekunder,
	.peta-gagal {
		margin: 0;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}
</style>
