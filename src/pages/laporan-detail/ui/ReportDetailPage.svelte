<!--
	ReportDetailPage «boundary» — class-UC-05; layar storyboard S9 Detail Laporan, dengan keadaan
	S9b (5a), S9c (5b), dan S15 UC-10 (5c) pada layar yang sama (clarify T-10/T-13).
	Pola Figma "Detail Laporan (Warga)" (Design System Mobile v0.7) + bagian Data Laporan:
	lencana + nomor (tanpa judul, T-14) → Kotak Info 5a/5b → Data Laporan (foto "1 / N", koordinat +
	akurasi, peta, keterangan, tanggal) → Petugas Polres (sejak Petugas Ditugaskan, T-06) → Riwayat Status.
	Tidak pernah menampilkan posisi, koordinat, atau jarak petugas (BR-14).
	UC-10 (class-UC-10, design D-2): di bawah lencana + nomor — Kotak Info hasil penutupan (S15c sukses,
	6a peringatan, 6b/6c galat), Kotak Info permintaan + tombol Nyatakan pemadaman selesai (S15), Kotak Info
	ditutup otomatis (S15t), dan dialog konfirmasi (S15d). Tanpa tindakan apa pun pada status Ditutup (FR-010).
-->
<script lang="ts">
	import { REJECTION_REASON_LABELS, StatusBadge } from '#entities/incident';
	import { formatReportDateTime } from '#shared/lib';
	import { AppBar, Button, InfoBox, PullToRefresh, SkeletonCard } from '#shared/ui';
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
	import { detailView, reportDetailPage } from '../model/report-detail-page.svelte';
	import { PhotoCarousel } from '#widgets/photo-carousel';
	import { ReportMapView } from '#widgets/report-map';
	import {
		ALREADY_CLOSED_MESSAGE,
		AUTO_CLOSED_MESSAGE,
		CLOSE_ACTION_LABEL,
		CLOSE_FAILED_MESSAGE,
		CLOSED_MESSAGE,
		CONFIRMATION_REQUEST_MESSAGE,
		closeConfirmationDialog,
		CloseConfirmationDialogView,
		DUPLICATE_WAITING_MESSAGE,
		NOT_AUTHORIZED_MESSAGE
	} from '#features/close-report';
	import { onDestroy } from 'svelte';

	interface Props {
		onRetry: (reportNumber: string) => void;
		onBack: () => void;
		/** UC-10: RD -> RHS : requestClose() */
		onRequestClose: () => void;
		/** UC-10: CD -> RHS : confirmClose() */
		onConfirmClose: () => void;
	}

	let { onRetry, onBack, onRequestClose, onConfirmClose }: Props = $props();

	const COORDINATE_DIGITS = 6;

	// UC-10: layar ditinggalkan → RD -> RD : hideClosedNotice() (FR-006; research R-09)
	onDestroy(() => reportDetailPage.hideClosedNotice());

	// UC-10 (pelajaran UC-09 T035): detail lain dibuka tanpa melepas halaman (mis. dari notifikasi) →
	// dialog yang masih terbuka ditutup
	$effect(() => {
		if (detailView.mode === 'loading') closeConfirmationDialog.close();
	});
</script>

<PullToRefresh
	onRefresh={() => detailView.reportNumber && onRetry(detailView.reportNumber)}
	disabled={detailView.mode === 'loading'}
/>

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

		<!-- UC-10: hasil penutupan (langkah 7, 6a, 6b, 6c) -->
		{#if detailView.notice === 'closed'}
			<InfoBox kind="sukses"><p>{CLOSED_MESSAGE}</p></InfoBox>
		{:else if detailView.notice === 'alreadyClosed'}
			<InfoBox kind="peringatan"><p>{ALREADY_CLOSED_MESSAGE}</p></InfoBox>
		{:else if detailView.notice === 'notAuthorized'}
			<InfoBox kind="galat"><p>{NOT_AUTHORIZED_MESSAGE}</p></InfoBox>
		{:else if detailView.notice === 'closeFailed'}
			<InfoBox kind="galat"><p>{CLOSE_FAILED_MESSAGE}</p></InfoBox>
		{/if}

		<!-- UC-10 langkah 2 (S15): permintaan + batas; tombol hanya laporan utama (FR-001, FR-002) -->
		{#if detailView.closure?.deadline}
			{@const deadline = formatReportDateTime(detailView.closure.deadline)}
			<InfoBox kind="info">
				<p>
					{detailView.closure.canClose
						? CONFIRMATION_REQUEST_MESSAGE(deadline)
						: DUPLICATE_WAITING_MESSAGE(deadline)}
				</p>
			</InfoBox>
			{#if detailView.closure.canClose}
				<Button variant="primer" onclick={onRequestClose}>{CLOSE_ACTION_LABEL}</Button>
			{/if}
		{/if}

		<!-- UC-10 *a (S15t): ditutup otomatis (FR-007) -->
		{#if detailView.autoClosed}
			<InfoBox kind="info"><p>{AUTO_CLOSED_MESSAGE}</p></InfoBox>
		{/if}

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
			<PhotoCarousel url={report.photoUrls[0] ?? ''} />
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

	<CloseConfirmationDialogView onConfirm={onConfirmClose} />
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
