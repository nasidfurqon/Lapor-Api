<script lang="ts">
	import { onMount } from 'svelte';
	import { CitizenHomePage } from '#pages/beranda-warga';
	import { notificationListPage } from '#pages/notifikasi';
	import { rememberReportNumber } from '#pages/laporan-detail';
	import { draftResendService } from '../../../providers/draft';
	import { reportHistoryService } from '../../../providers/history';
	import { notificationPermissionService } from '../../../providers/notification';
	import { profileService } from '../../../providers/profile';
	import { reportService } from '../../../providers/report';

	// UC-05 FR-012c: Laporan Terakhir dimuat setiap Beranda dibuka, termasuk kembali dari detail (sesi 4)
	onMount(() => {
		void reportHistoryService.loadRecentReports();
		// UC-04 FR-005b (clarify 2026-12-02): CH -> DRS : loadHomeDrafts() — setiap Beranda dibuka
		void draftResendService.loadHomeDrafts();
		// UC-07 (FR-009a, T-05): CH -> NPS : promptIfFirstTime() — sekali per perangkat
		void notificationPermissionService.promptIfFirstTime();
	});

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
		Promise.all([reportHistoryService.loadRecentReports(), draftResendService.loadHomeDrafts()])}
	onTabReports={() => reportHistoryService.openHistory()}
	onOpenReport={openReport}
	onTabNotifications={() => notificationListPage.open()}
	onContinuePermission={() => notificationPermissionService.continueRequest()}
/>
