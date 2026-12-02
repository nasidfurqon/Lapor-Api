<script lang="ts">
	import { onMount } from 'svelte';
	import { CitizenHomePage } from '#pages/beranda-warga';
	import { notificationListPage } from '#pages/notifikasi';
	import { rememberReportNumber } from '#pages/laporan-detail';
	import { draftResendService } from '../../../providers/draft';
	import { homeLocationService } from '../../../providers/home-location';
	import { reportHistoryService } from '../../../providers/history';
	import { notificationPermissionService } from '../../../providers/notification';
	import { profileService } from '../../../providers/profile';
	import { reportService } from '../../../providers/report';

	// UC-05 FR-012c: Laporan Terakhir dimuat setiap Beranda dibuka, termasuk kembali dari detail (sesi 4)
	onMount(() => {
		void reportHistoryService.loadRecentReports();
		// UC-04 FR-005b (clarify 2026-12-02): CH -> DRS : loadHomeDrafts() — setiap Beranda dibuka
		void draftResendService.loadHomeDrafts();
		void preparePermissionsAndLocation();
	});

	/**
	 * UC-03 revisi (FR-019, design D-12): penjelasan izin lokasi lebih dulu (sekali per perangkat),
	 * lalu lokasi + wilayah diambil, lalu penjelasan izin notifikasi UC-07 (FR-009a, T-05).
	 */
	async function preparePermissionsAndLocation(): Promise<void> {
		await homeLocationService.promptIfFirstTime();
		void homeLocationService.loadLocation();
		void notificationPermissionService.promptIfFirstTime();
	}

	function openReport(reportNumber: string): void {
		rememberReportNumber(reportNumber);
		void reportHistoryService.openDetail(reportNumber);
	}
</script>

<CitizenHomePage
	onReport={() => reportService.startReport()}
	onOpenDrafts={() => draftResendService.openDraftList()}
	onResendDraft={(deviceReportId) => draftResendService.resendFromHome(deviceReportId)}
	onTabAccount={() => profileService.openAccount()}
	onRefresh={() =>
		Promise.all([
			reportHistoryService.loadRecentReports(),
			draftResendService.loadHomeDrafts(),
			homeLocationService.loadLocation()
		])}
	onTabReports={() => reportHistoryService.openHistory()}
	onOpenReport={openReport}
	onTabNotifications={() => notificationListPage.open()}
	onContinuePermission={() => notificationPermissionService.continueRequest()}
	onContinueLocation={() => homeLocationService.continueRequest()}
/>
