<script lang="ts">
	import { ReportDetailPage } from '#pages/laporan-detail';
	import { reportHistoryService } from '../../../../providers/history';

	// Kembali: history.back() → /riwayat tanpa memuat ulang (FR-002a) atau /beranda (muat ulang, sesi 4)
</script>

<ReportDetailPage
	onRetry={(reportNumber) => reportHistoryService.openDetail(reportNumber)}
	onBack={() => history.back()}
	onRequestClose={() => reportHistoryService.requestClose()}
	onConfirmClose={() => reportHistoryService.confirmClose()}
/>
