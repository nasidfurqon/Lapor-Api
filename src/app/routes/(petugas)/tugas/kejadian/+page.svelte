<script lang="ts">
	import { IncidentDetailPage } from '#pages/kejadian-detail';
	import { incidentDetailService } from '../../../../providers/assignment';

	// UC-08 P2/P2i/P2t; UC-09 P3/P4/P3e. Kembali: history.back() → Daftar Tugas tanpa memuat ulang (FR-009c).
</script>

<IncidentDetailPage
	onRetry={(incidentId) => incidentDetailService.openDetail(incidentId)}
	onOpenMap={() => incidentDetailService.openMap()}
	onBack={() => history.back()}
	onRequestStatusChange={() => incidentDetailService.requestStatusChange()}
	onConfirmStatusChange={() => incidentDetailService.confirmStatusChange()}
/>
