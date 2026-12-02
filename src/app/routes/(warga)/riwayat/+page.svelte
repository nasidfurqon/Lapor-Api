<script lang="ts">
	import { open as openCitizenHome } from '#pages/beranda-warga';
	import { rememberReportNumber } from '#pages/laporan-detail';
	import { notificationListPage } from '#pages/notifikasi';
	import { ReportHistoryPage } from '#pages/riwayat';
	import { draftResendService } from '../../../providers/draft';
	import { reportHistoryService } from '../../../providers/history';
	import { profileService } from '../../../providers/profile';
	import { reportService } from '../../../providers/report';

	// Tanpa onMount load: kembali dari detail tidak memuat ulang (FR-002a, research R-09)
	function openReport(reportNumber: string): void {
		rememberReportNumber(reportNumber);
		void reportHistoryService.openDetail(reportNumber);
	}
</script>

<ReportHistoryPage
	onFilter={(filter) => reportHistoryService.applyFilter(filter)}
	onRefresh={() => reportHistoryService.refresh()}
	onOpenReport={openReport}
	onOpenDrafts={() => draftResendService.openDraftList()}
	onCreateReport={() => reportService.startReport()}
	onHome={openCitizenHome}
	onNotifications={() => notificationListPage.open()}
	onAccount={() => profileService.openAccount()}
/>
