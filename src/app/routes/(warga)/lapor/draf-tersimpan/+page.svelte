<script lang="ts">
	import { open as openCitizenHome } from '#pages/beranda-warga';
	import { DraftSavedPage } from '#pages/draf';
	import { draftResendService } from '../../../../providers/draft';
</script>

<DraftSavedPage onOpenDrafts={() => draftResendService.openDraftList()} onHome={openCitizenHome} />
