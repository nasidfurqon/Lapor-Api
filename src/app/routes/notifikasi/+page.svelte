<script lang="ts">
	import { onMount } from 'svelte';
	import { open as openCitizenHome } from '#pages/beranda-warga';
	import { NotificationListPage } from '#pages/notifikasi';
	import { open as openTaskList } from '#pages/tugas';
	import { UserRole } from '#shared/api';
	import { deviceSettings } from '#shared/lib';
	import { authService } from '../../providers/auth';
	import { reportHistoryService } from '../../providers/history';
	import { notificationListService, pushNotificationService } from '../../providers/notification';
	import { profileService } from '../../providers/profile';

	// Satu rute untuk S11 (Warga) dan P0 (Petugas); navigasi bawah menurut peran (D-2, T-12)
	const role = authService.currentRole() === UserRole.citizen ? 'citizen' : 'officer';

	// NL -> NLS : openList() — setiap layar Notifikasi dibuka, dari tab maupun lewat navigasi kembali
	// (mis. Kembali dari Detail Laporan), sehingga daftar selalu diminta ulang dari API (FR-003a, US5-8;
	// convergence T047). Tab di layar lain hanya membuka rute ini.
	onMount(() => {
		void notificationListService.openList();
	});
</script>

<NotificationListPage
	{role}
	onOpen={(notification) => pushNotificationService.openTarget(notification)}
	onRefresh={() => notificationListService.refresh()}
	onOpenSettings={() => deviceSettings.openAppPermissionSettings()}
	onHome={openCitizenHome}
	onReports={() => reportHistoryService.openHistory()}
	onTasks={openTaskList}
	onAccount={() => profileService.openAccount()}
/>
