<!--
	CitizenHomePage «boundary» — class-UC-02/UC-03; layar storyboard S3 Beranda Warga.
	UC-03 langkah 1: tombol LAPOR (design.md §7.9) → CH -> RS : startReport() lewat prop onReport.
	UC-04 langkah 4 (FR-005b, clarify 2026-12-02): bagian Draf Laporan di bawah Laporan Terakhir, maks. 3
	kartu (homeDraftsView, diisi CH <- DRS : showDrafts()); Lihat Semua / ketuk kartu → onOpenDrafts
	(CH -> DRS : openDraftList()); Kirim ulang → onResendDraft (CH -> DRS : resendFromHome(id)); 5a/6b di bagian ini.
	UC-11 FR-001/FR-005 (semula UC-02 FR-012/FR-014): tab Akun → onTabAccount (CH -> PS : openAccount());
	tombol Keluar dipindah ke halaman Akun.
	Tampilan mengikuti Design System Mobile v0.7 (pola Beranda): bilah atas Utama, judul ajakan,
	kalimat penjelas, dan tombol LAPOR bulat 184 berwarna brand/primer dengan ikon api.
	UC-05: navigasi bawah [Beranda, Laporan] (FR-001, T-01) → onTabReports (CH -> RHS : openHistory());
	bagian Laporan Terakhir maks. 3 kartu (FR-012c, T-15) → onOpenReport (CH -> RHS : openDetail(no)).
	UC-06: tombol Hubungi Call Center 110 → Call110Button (CH -> CB : Call110Button(label); P-2 gaya garis).
	UC-07: navigasi bawah [Beranda, Laporan, Notifikasi] (FR-003, T-12) → onTabNotifications
	(NL -> NLS : openList()); dialog izin notifikasi (FR-009a, T-05) → onContinuePermission
	UC-03 revisi (FR-019–FR-021, clarify 2026-12-02): baris lokasi + lencana wilayah di atas LAPOR
	(homeLocationView), dialog izin lokasi → onContinueLocation (CH -> HLS : continueRequest()),
	OutOfAreaDialog (RS -> OAD : open()). LAPOR menunggu pemeriksaan lokasi (tombol nonaktif).
	(PD -> NPS : continueRequest()). Lonceng di bilah atas tidak dibuat (bukan perilaku spec).
-->
<script lang="ts">
	import { DraftCard, EMPTY_DRAFTS_MESSAGE } from '#entities/draft';
	import { ReportCard } from '#entities/report';
	import { Call110Button } from '#features/call-110';
	import { OFFLINE_MESSAGE, SEND_FAILED_MESSAGE } from '#features/resend-draft';
	import { AppBar, BottomNav, EmptyState, Icon, InfoBox, PullToRefresh } from '#shared/ui';
	import { NotificationPermissionDialog } from '#widgets/notification-permission';
	import {
		ACCURACY_PREFIX,
		APP_TITLE,
		CALL_110_LABEL,
		DRAFTS_SECTION_LABEL,
		HOME_HEADLINE,
		HOME_HINT,
		LOCATING_MESSAGE,
		LOCATION_DENIED_MESSAGE,
		LOCATION_REQUIRED_MESSAGE,
		LOCATION_UNAVAILABLE_MESSAGE,
		OUTSIDE_AREA_BADGE,
		RECENT_REPORTS_LABEL,
		REPORT_BUTTON_LABEL,
		REPORT_BUTTON_SUBLABEL,
		VIEW_ALL_DRAFTS_LABEL
	} from '../config/messages';
	import { homeDraftsView } from '../model/home-drafts.svelte';
	import { homeLocationView } from '../model/home-location.svelte';
	import { recentReportsView } from '../model/recent-reports.svelte';
	import LocationPermissionDialog from './LocationPermissionDialog.svelte';
	import OutOfAreaDialog from './OutOfAreaDialog.svelte';

	interface Props {
		onReport: () => unknown;
		onOpenDrafts: () => void;
		onResendDraft: (deviceReportId: string) => void;
		onTabAccount: () => void;
		/** tarik-untuk-segarkan: muat ulang Laporan Terakhir dan Draf Laporan (2026-12-02) */
		onRefresh: () => unknown;
		onTabReports: () => void;
		onOpenReport: (reportNumber: string) => void;
		onTabNotifications: () => void;
		onContinuePermission: () => void;
		/** UC-03 revisi FR-019: Lanjutkan pada penjelasan izin lokasi */
		onContinueLocation: () => void;
	}

	let {
		onReport,
		onOpenDrafts,
		onResendDraft,
		onTabAccount,
		onRefresh,
		onTabReports,
		onOpenReport,
		onTabNotifications,
		onContinuePermission,
		onContinueLocation
	}: Props = $props();

	/** LAPOR menunggu pemeriksaan lokasi/wilayah (FR-021); tidak dapat ditekan dua kali. */
	let starting = $state(false);

	async function handleReport(): Promise<void> {
		if (starting) return;
		starting = true;
		try {
			await onReport();
		} finally {
			starting = false;
		}
	}
</script>

<PullToRefresh {onRefresh} disabled={homeDraftsView.sendingId !== null} />

<main class="layar">
	<AppBar title={APP_TITLE} logo />
	<section class="ajakan">
		<h1 class="judul">{HOME_HEADLINE}</h1>
		<p class="petunjuk">{HOME_HINT}</p>
	</section>
	<div class="lokasi" aria-live="polite">
		{#if homeLocationView.status === 'searching'}
			<span class="lokasi-teks">{LOCATING_MESSAGE}</span>
		{:else if homeLocationView.status === 'found' && homeLocationView.location}
			<span class="lokasi-teks mono">
				<Icon name="lokasi" size="var(--ikon-ukuran-s)" />
				{homeLocationView.location.latitude.toFixed(5)}, {homeLocationView.location.longitude.toFixed(
					5
				)} · {ACCURACY_PREFIX}{Math.round(homeLocationView.location.accuracyM)} m
			</span>
			{#if homeLocationView.outsideArea}
				<span class="lencana-wilayah">{OUTSIDE_AREA_BADGE}</span>
			{/if}
		{:else if homeLocationView.status === 'denied'}
			<span class="lokasi-teks">{LOCATION_DENIED_MESSAGE}</span>
		{:else if homeLocationView.status === 'unavailable'}
			<span class="lokasi-teks">{LOCATION_UNAVAILABLE_MESSAGE}</span>
		{/if}
	</div>
	{#if homeLocationView.required}
		<InfoBox kind="peringatan"><p>{LOCATION_REQUIRED_MESSAGE}</p></InfoBox>
	{/if}
	<div class="tengah">
		<span class="gelombang" aria-hidden="true"></span>
		<span class="gelombang tunda" aria-hidden="true"></span>
		<button
			class="lapor"
			type="button"
			disabled={starting}
			aria-busy={starting ? 'true' : undefined}
			onclick={handleReport}
		>
			<Icon name="api" size="var(--ikon-lapor)" />
			<span class="teks">{REPORT_BUTTON_LABEL}</span>
			<span class="sub">{REPORT_BUTTON_SUBLABEL}</span>
		</button>
	</div>
	<section class="aksi-lain">
		<Call110Button label={CALL_110_LABEL} variant="garis" />
	</section>
	{#if recentReportsView.visible}
		<section class="terakhir">
			<h2 class="judul-bagian">{RECENT_REPORTS_LABEL}</h2>
			<ul class="daftar">
				{#each recentReportsView.reports as report (report.reportNumber)}
					<li><ReportCard {report} onOpen={() => onOpenReport(report.reportNumber ?? '')} /></li>
				{/each}
			</ul>
		</section>
	{/if}
	<section class="terakhir" aria-labelledby="judul-draf">
		<div class="kepala-bagian">
			<h2 class="judul-bagian" id="judul-draf">{DRAFTS_SECTION_LABEL}</h2>
			<button class="lihat-semua" type="button" onclick={onOpenDrafts}>
				{VIEW_ALL_DRAFTS_LABEL}
			</button>
		</div>
		{#if homeDraftsView.message !== null}
			<InfoBox kind={homeDraftsView.message === 'offline' ? 'peringatan' : 'galat'}>
				<p>{homeDraftsView.message === 'offline' ? OFFLINE_MESSAGE : SEND_FAILED_MESSAGE}</p>
			</InfoBox>
		{/if}
		{#if homeDraftsView.drafts.length === 0}
			<EmptyState message={EMPTY_DRAFTS_MESSAGE} icon="laporan" />
		{:else}
			<ul class="daftar">
				{#each homeDraftsView.drafts as draft (draft.deviceReportId)}
					<li>
						<DraftCard
							{draft}
							sending={homeDraftsView.sendingId === draft.deviceReportId}
							disabled={homeDraftsView.sendingId !== null}
							onResend={() => onResendDraft(draft.deviceReportId)}
							onOpen={onOpenDrafts}
						/>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</main>

<BottomNav
	active="home"
	onHome={() => {}}
	onReports={onTabReports}
	onNotifications={onTabNotifications}
	onAccount={onTabAccount}
/>

<NotificationPermissionDialog onContinue={onContinuePermission} />

<LocationPermissionDialog onContinue={onContinueLocation} />

<OutOfAreaDialog />

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		padding: 0 var(--layar-padding) calc(var(--navigasi-tinggi) + var(--layar-padding));
	}

	.terakhir {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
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

	.kepala-bagian {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ruang-3);
	}

	/* Tautan Lihat Semua (gaya tombol Teks, area sentuh ≥ 44 dp) */
	.lihat-semua {
		min-height: var(--tinggi-sentuh);
		padding: 0 var(--ruang-2);
		border: none;
		background: none;
		color: var(--brand-teks);
		font-family: var(--huruf-isi);
		font-size: var(--tombol-ukuran);
		line-height: var(--tombol-tinggi);
		font-weight: var(--tombol-tebal);
		cursor: pointer;
	}

	.daftar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.ajakan {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-2);
		padding-top: var(--ruang-2);
	}

	.judul {
		margin: 0;
		color: var(--teks-utama);
		font-family: var(--huruf-judul);
		font-size: var(--h2-ukuran);
		line-height: var(--h2-tinggi);
		font-weight: var(--h2-tebal);
		letter-spacing: var(--h2-jarak);
	}

	.petunjuk {
		margin: 0;
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--isi-m-tebal);
	}

	/* Baris lokasi di atas tombol LAPOR (UC-03 revisi FR-019, FR-020) */
	.lokasi {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--ruang-2);
		min-height: var(--lencana-tinggi);
	}

	.lokasi-teks {
		display: inline-flex;
		align-items: center;
		gap: var(--ruang-1);
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.lokasi-teks.mono {
		color: var(--teks-utama);
		font-family: var(--huruf-mono);
		font-size: var(--mono-s-ukuran);
		line-height: var(--mono-s-tinggi);
		font-weight: var(--mono-s-tebal);
	}

	.lencana-wilayah {
		display: inline-flex;
		align-items: center;
		min-height: var(--lencana-tinggi);
		padding: 0 var(--ruang-2);
		border-radius: var(--sudut-penuh);
		background: var(--brand-lembut);
		color: var(--brand-teks);
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.tengah {
		position: relative;
		display: grid;
		place-items: center;
		padding: var(--ruang-6) 0;
	}

	/* Efek denyut: dua gelombang melebar dari tombol lalu memudar, bergantian setengah siklus */
	.gelombang {
		grid-area: 1 / 1;
		width: var(--tombol-lapor-diameter);
		height: var(--tombol-lapor-diameter);
		border-radius: var(--sudut-penuh);
		background: var(--lapor-denyut-warna);
		pointer-events: none;
		animation: denyut var(--lapor-denyut-durasi) ease-out infinite;
	}

	.gelombang.tunda {
		animation-delay: calc(var(--lapor-denyut-durasi) / 2);
	}

	@keyframes denyut {
		0% {
			transform: scale(1);
			opacity: 1;
		}
		100% {
			transform: scale(var(--lapor-denyut-skala));
			opacity: 0;
		}
	}

	/* "Kurangi animasi" aktif: gelombang tidak membesar, hanya berpendar di tempat */
	@keyframes pendar {
		0%,
		100% {
			opacity: 0.2;
		}
		50% {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gelombang {
			transform: scale(1.08);
			animation-name: pendar;
			animation-timing-function: ease-in-out;
		}

		.gelombang.tunda {
			display: none;
		}
	}

	/* Tombol LAPOR — design.md §7.9 ("DS Mobile/Tombol LAPOR": Default, Tekan) */
	.lapor {
		grid-area: 1 / 1;
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--isian-jarak);
		width: var(--tombol-lapor-diameter);
		height: var(--tombol-lapor-diameter);
		padding: 0;
		border: none;
		border-radius: var(--sudut-penuh);
		background: var(--brand-primer);
		box-shadow: var(--bayangan-lapor);
		color: var(--teks-on-brand);
		cursor: pointer;
	}

	/* menunggu pemeriksaan lokasi (FR-021): warna tetap, seperti keadaan Memuat Button */
	.lapor:disabled {
		cursor: progress;
	}

	.lapor:active {
		background: var(--brand-primer-tekan);
		box-shadow:
			0 0 0 var(--cincin-lapor-tekan) var(--brand-lembut),
			var(--bayangan-lapor);
	}

	.lapor:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--teks-utama);
		outline-offset: var(--cincin-lapor-tekan);
	}

	.teks {
		font-family: var(--huruf-judul);
		font-size: var(--h1-ukuran);
		line-height: var(--h1-tinggi);
		font-weight: var(--h1-tebal);
		letter-spacing: var(--h1-jarak);
	}

	.sub {
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		font-weight: var(--label-s-tebal);
	}

	.aksi-lain {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}
</style>
