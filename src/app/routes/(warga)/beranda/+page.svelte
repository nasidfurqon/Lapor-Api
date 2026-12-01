<script lang="ts">
	import { onMount } from 'svelte';
	import { CitizenHomePage } from '#pages/beranda-warga';
	import { rememberReportNumber } from '#pages/laporan-detail';
	import { authService } from '../../../providers/auth';
	import { draftResendService } from '../../../providers/draft';
	import { reportHistoryService } from '../../../providers/history';
	import { reportService } from '../../../providers/report';

	// UC-05 FR-012c: Laporan Terakhir dimuat setiap Beranda dibuka, termasuk kembali dari detail (sesi 4)
	onMount(() => {
		void reportHistoryService.loadRecentReports();
	});

	function openReport(reportNumber: string): void {
		rememberReportNumber(reportNumber);
		void reportHistoryService.openDetail(reportNumber);
	}
</script>

<CitizenHomePage
	onReport={() => reportService.startReport()}
	onDrafts={() => draftResendService.openDraftList()}
	onLogout={() => authService.logout()}
	onTabReports={() => reportHistoryService.openHistory()}
	onOpenReport={openReport}
/>
