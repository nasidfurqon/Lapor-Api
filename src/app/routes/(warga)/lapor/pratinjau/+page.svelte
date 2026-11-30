<script lang="ts">
	import { PhotoPreviewPage } from '#pages/lapor';
	import { reportService } from '../../../../providers/report';
</script>

<PhotoPreviewPage
	onRetake={() => reportService.retakePhoto()}
	onAccept={() => reportService.acceptPhoto()}
/>
