<script lang="ts">
	import { onMount } from 'svelte';
	import { AccountPage } from '#pages/akun';
	import { open as openCitizenHome } from '#pages/beranda-warga';
	import { notificationListPage } from '#pages/notifikasi';
	import { open as openTaskList } from '#pages/tugas';
	import { UserRole } from '#shared/api';
	import { authService } from '../../providers/auth';
	import { reportHistoryService } from '../../providers/history';
	import { profileService } from '../../providers/profile';

	// Satu rute halaman Akun untuk Warga dan Petugas (pola rute /notifikasi; UC-11 FR-001; semula UC-02 FR-012, plan T053)
	const role = authService.currentRole() === UserRole.citizen ? 'citizen' : 'officer';

	// UC-11 FR-002: profil diminta dari API setiap halaman Akun dibuka (termasuk navigasi kembali ke /akun)
	onMount(() => {
		void profileService.loadProfile();
	});
</script>

<AccountPage
	{role}
	onRetry={() => profileService.loadProfile()}
	onLogout={() => authService.logout()}
	onHome={openCitizenHome}
	onReports={() => reportHistoryService.openHistory()}
	onNotifications={() => notificationListPage.open()}
	onTasks={openTaskList}
/>
