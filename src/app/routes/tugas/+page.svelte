<script lang="ts">
	import { onMount } from 'svelte';
	import { notificationListPage } from '#pages/notifikasi';
	import { TaskListPage } from '#pages/tugas';
	import { notificationPermissionService } from '../../providers/notification';

	// UC-07 (FR-009a, T-05): TL -> NPS : promptIfFirstTime() — sekali per perangkat
	onMount(() => {
		void notificationPermissionService.promptIfFirstTime();
	});
</script>

<TaskListPage
	onTabNotifications={() => notificationListPage.open()}
	onContinuePermission={() => notificationPermissionService.continueRequest()}
/>
