<!--
	TaskListPage «boundary» — class-UC-02; layar storyboard P1 Daftar Tugas.
	Kerangka saja: UC-02 hanya membuka layar ini (research R-11). Isi layar milik UC-08.
	UC-07: navigasi bawah Petugas [Tugas, Notifikasi] (FR-003, T-12) → onTabNotifications
	(NL -> NLS : openList()); dialog izin notifikasi (FR-009a, T-05) → onContinuePermission
	(PD -> NPS : continueRequest()). Juga tujuan sementara ketukan notifikasi Petugas (DT-1).
-->
<script lang="ts">
	import { AppBar, BottomNav } from '#shared/ui';
	import { NotificationPermissionDialog } from '#widgets/notification-permission';

	interface Props {
		onTabNotifications: () => void;
		onContinuePermission: () => void;
	}

	let { onTabNotifications, onContinuePermission }: Props = $props();
</script>

<main class="layar">
	<AppBar title="Daftar Tugas" />
</main>

<BottomNav role="officer" active="tasks" onTasks={() => {}} onNotifications={onTabNotifications} />

<NotificationPermissionDialog onContinue={onContinuePermission} />

<style>
	.layar {
		display: flex;
		flex-direction: column;
		padding: 0 var(--layar-padding) calc(var(--navigasi-tinggi) + var(--layar-padding));
	}
</style>
