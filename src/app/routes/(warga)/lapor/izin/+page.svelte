<script lang="ts">
	import { open as openCitizenHome } from '#pages/beranda-warga';
	import { PermissionPage } from '#pages/lapor';
	import { deviceSettings } from '#shared/lib';
	import { reportService } from '../../../../providers/report';
</script>

<PermissionPage
	onContinue={() => reportService.requestPermissions()}
	onOpenSettings={() => deviceSettings.openAppPermissionSettings()}
	onBack={openCitizenHome}
/>
