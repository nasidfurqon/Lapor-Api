<script lang="ts">
	import { CitizenHomePage } from '#pages/beranda-warga';
	import { authService } from '../../../providers/auth';
	import { draftResendService } from '../../../providers/draft';
	import { reportService } from '../../../providers/report';
</script>

<CitizenHomePage
	onReport={() => reportService.startReport()}
	onDrafts={() => draftResendService.openDraftList()}
	onLogout={() => authService.logout()}
/>
