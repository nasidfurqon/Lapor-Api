<script lang="ts">
	import { onMount } from 'svelte';
	import { open as openCitizenHome } from '#pages/beranda-warga';
	import { DraftListPage } from '#pages/draf';
	import { draftResendService } from '../../../providers/draft';

	// Daftar selalu segar saat rute dibuka langsung atau dimuat ulang (CDR revisi I2, plan.md)
	onMount(() => {
		void draftResendService.openDraftList();
	});
</script>

<DraftListPage
	onResend={(id) => draftResendService.resend(id)}
	onBack={openCitizenHome}
	onRefresh={() => draftResendService.openDraftList()}
/>
