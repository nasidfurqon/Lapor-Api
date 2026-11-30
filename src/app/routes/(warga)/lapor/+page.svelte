<script lang="ts">
	import { open as openCitizenHome } from '#pages/beranda-warga';
	import { ReportFormPage } from '#pages/lapor';
	import { reportService } from '../../../providers/report';
</script>

<ReportFormPage
	onDescriptionInput={(text) => reportService.updateDescription(text)}
	onRetryLocation={() => reportService.locate()}
	onSubmit={() => reportService.submit()}
	onDiscard={() => reportService.discardReport()}
	onHome={openCitizenHome}
/>
