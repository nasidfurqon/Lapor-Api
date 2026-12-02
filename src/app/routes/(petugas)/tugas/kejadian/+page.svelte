<script lang="ts">
	import { IncidentDetailPage } from '#pages/kejadian-detail';
	import { incidentDetailService } from '../../../../providers/assignment';

	// UC-08 P2/P2i/P2t. Kembali: history.back() → Daftar Tugas tanpa memuat ulang (FR-009c).
	// Slot statusActions diisi UC-09 (4a, T-12); UC-08 tidak memberikannya (FR-007).
</script>

<IncidentDetailPage
	onRetry={(incidentId) => incidentDetailService.openDetail(incidentId)}
	onOpenMap={() => incidentDetailService.openMap()}
	onBack={() => history.back()}
/>
