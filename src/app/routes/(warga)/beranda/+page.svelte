<script lang="ts">
	import { CitizenHomePage } from '#pages/beranda-warga';
	import { reportService } from '../../../providers/report';
</script>

<CitizenHomePage onReport={() => reportService.startReport()} />
