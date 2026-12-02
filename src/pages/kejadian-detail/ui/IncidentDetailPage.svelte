<!--
	IncidentDetailPage «boundary» — class-UC-08; layar storyboard P2 Detail Kejadian (Petugas Polres),
	P2i Detail Kejadian (Petugas Instansi), dan P2t Penugasan Ditarik pada satu halaman (design D-2).
	Pola Detail design.md §8 dan Detail Laporan UC-05: lencana + nomor → Kotak Info (P2t) → Data Laporan
	(foto "1 / N", keterangan, tanggal lapor, koordinat + akurasi, peta mini) → Riwayat Status → Buka peta.
	Data laporan utama saja (T-09); lencana prioritas disembunyikan bila belum ditetapkan (T-06).
	UC-09 (design D-2; plan P-2, R-03): P3 Pemadaman Berlangsung, P4 Pemadaman Selesai, dan P3e Status Sudah
	Berubah adalah halaman ini juga. Kotak Info perubahan status di bawah lencana + nomor; tombol perubahan
	status di atas Buka peta bila `statusAction` (hanya Petugas Polres, FR-001/FR-002); dialog konfirmasi
	(T-03), ditutup saat kejadian lain dimuat (T035). Petugas Instansi (P2i) tidak pernah mendapat tombol
	(FR-008). Slot `statusActions` UC-08 dihapus.
-->
<script lang="ts">
	import { PriorityBadge, STATUS_LABELS, StatusBadge } from '#entities/incident';
	import {
		AWAITING_CONFIRMATION_MESSAGE,
		NOT_AUTHORIZED_MESSAGE,
		SEND_FAILED_MESSAGE,
		STATUS_CHANGED_MESSAGE,
		STATUS_UPDATED_MESSAGE,
		StatusActionButton,
		StatusChangeDialogView,
		statusChangeDialog
	} from '#features/update-incident-status';
	import { IncidentStatus } from '#shared/api';
	import { formatReportDateTime } from '#shared/lib';
	import { AppBar, Button, Icon, InfoBox, PullToRefresh, SkeletonCard } from '#shared/ui';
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
		/** UC-09 langkah 1/4: ID -> IDS : requestStatusChange() */
		onRequestStatusChange: () => void;
		/** UC-09: SCD -> IDS : confirmStatusChange() (Ya pada dialog) */
		onConfirmStatusChange: () => void;
	}

	let { onRetry, onOpenMap, onBack, onRequestStatusChange, onConfirmStatusChange }: Props =
		$props();

	const COORDINATE_DIGITS = 6;

	// T035: kejadian lain dimuat tanpa halaman dilepas (mis. notifikasi diketuk saat dialog terbuka) →
	// SCD -> SCD : close(), agar teks dialog tidak berbeda dengan perubahan yang dikirim (FR-002a).
	$effect(() => {
		if (incidentDetailView.mode === 'loading') statusChangeDialog.close();
	});
</script>

<PullToRefresh
	onRefresh={() => incidentDetailView.incidentId && onRetry(incidentDetailView.incidentId)}
	disabled={incidentDetailView.mode === 'loading'}
/>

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

		{#if incidentDetailView.notice === 'updated'}
			<InfoBox kind="sukses">
				<p>{STATUS_UPDATED_MESSAGE(STATUS_LABELS[incident.status])}</p>
			</InfoBox>
		{:else if incidentDetailView.notice === 'changed'}
			<InfoBox kind="peringatan">
				<p>{STATUS_CHANGED_MESSAGE}</p>
			</InfoBox>
		{:else if incidentDetailView.notice === 'notAuthorized'}
			<InfoBox kind="galat">
				<p>{NOT_AUTHORIZED_MESSAGE}</p>
			</InfoBox>
		{:else if incidentDetailView.notice === 'sendFailed'}
			<InfoBox kind="galat">
				<p>{SEND_FAILED_MESSAGE}</p>
			</InfoBox>
		{/if}

		{#if incidentDetailView.officerView && incident.status === IncidentStatus.resolved}
			<InfoBox kind="info">
				<p>{AWAITING_CONFIRMATION_MESSAGE}</p>
			</InfoBox>
		{/if}

		{#if report}
			<section class="bagian">
				<h2 class="judul-bagian">{REPORT_DATA_LABEL}</h2>
				<PhotoCarousel url={report.photoUrls[0] ?? ''} />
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
			{#if incidentDetailView.statusAction !== null}
				<StatusActionButton
					nextStatus={incidentDetailView.statusAction}
					submitting={incidentDetailView.submitting}
					onclick={onRequestStatusChange}
				/>
			{/if}
			<Button onclick={onOpenMap}>
				<Icon name="peta" />
				{OPEN_MAP_LABEL}
			</Button>
			{#if incidentDetailView.mapOpenFailed}
				<p class="peta-gagal" role="status">{MAP_OPEN_FAILED_MESSAGE}</p>
			{/if}
		</section>
	{/if}
</main>

<StatusChangeDialogView onConfirm={onConfirmStatusChange} />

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
