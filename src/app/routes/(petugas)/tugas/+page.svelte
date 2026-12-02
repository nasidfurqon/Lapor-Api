<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { notificationListPage } from '#pages/notifikasi';
	import { TaskListPage } from '#pages/tugas';
	import { incidentDetailService, taskListService } from '../../../providers/assignment';
	import { notificationPermissionService } from '../../../providers/notification';
	import { profileService } from '../../../providers/profile';

	// UC-08 langkah 1 (FR-009c, research R-04): TL -> TLS : openList() setiap Daftar Tugas dibuka
	// (tab Tugas, setelah masuk, notifikasi), kecuali kembali dari detail (popstate) — kartu dan
	// posisi gulir tetap (design D-9).
	afterNavigate((navigation) => {
		if (navigation.type !== 'popstate') void taskListService.openList();
	});

	// UC-07 (FR-009a, T-05): TL -> NPS : promptIfFirstTime() — sekali per perangkat
	onMount(() => {
		void notificationPermissionService.promptIfFirstTime();
	});
</script>

<TaskListPage
	onOpenTask={(task) => incidentDetailService.openDetail(task.incident.id)}
	onRefresh={() => taskListService.refresh()}
	onTabNotifications={() => notificationListPage.open()}
	onTabAccount={() => profileService.openAccount()}
	onContinuePermission={() => notificationPermissionService.continueRequest()}
/>
