<!--
	TaskListPage «boundary» — class-UC-02, diisi UC-08; layar storyboard P1 Daftar Tugas.
	Pola Daftar design.md §8: Bilah Atas → kartu → Status Kosong. UC-08 langkah 1–3, 2a, 2b
	(clarify T-01 – T-07, T-13); tarik-untuk-segarkan (T-05). Kembali dari detail tidak memuat ulang:
	kartu tetap dari taskListView (FR-009c). Tombol dan gerakan diteruskan ke rute lewat prop.
	UC-07: navigasi bawah Petugas [Tugas, Notifikasi] (FR-003, T-12) → onTabNotifications;
	dialog izin notifikasi (FR-009a, T-05) → onContinuePermission.
-->
<script lang="ts">
	import type { TaskItem } from '#entities/assignment';
	import {
		AppBar,
		BottomNav,
		Button,
		EmptyState,
		InfoBox,
		PullToRefresh,
		SkeletonCard
	} from '#shared/ui';
	import { NotificationPermissionDialog } from '#widgets/notification-permission';
	import {
		EMPTY_MESSAGE,
		LOAD_FAILED_MESSAGE,
		LOADING_LABEL,
		RETRY_LABEL,
		TITLE
	} from '../config/messages';
	import { taskListView } from '../model/task-list-page.svelte';
	import TaskCard from './TaskCard.svelte';

	interface Props {
		onOpenTask: (task: TaskItem) => void;
		onRefresh: () => void;
		onTabNotifications: () => void;
		/** UC-11 FR-001: tab Akun (semula UC-02 FR-012) */
		onTabAccount: () => void;
		onContinuePermission: () => void;
	}

	let { onOpenTask, onRefresh, onTabNotifications, onTabAccount, onContinuePermission }: Props =
		$props();

	/** tiga kerangka kartu selama memuat (pola UC-05/UC-07) */
	const SKELETONS = [1, 2, 3];
</script>

<PullToRefresh {onRefresh} disabled={taskListView.mode === 'loading'} />

<main class="layar">
	<AppBar title={TITLE} logo />

	{#if taskListView.mode === 'loading'}
		<div class="kerangka" aria-busy="true" aria-label={LOADING_LABEL}>
			{#each SKELETONS as skeleton (skeleton)}
				<SkeletonCard />
			{/each}
		</div>
	{:else if taskListView.mode === 'failed'}
		<InfoBox kind="galat">
			<p>{LOAD_FAILED_MESSAGE}</p>
			<Button variant="garis" full={false} onclick={onRefresh}>{RETRY_LABEL}</Button>
		</InfoBox>
	{:else if taskListView.mode === 'empty'}
		<EmptyState message={EMPTY_MESSAGE} icon="laporan" />
	{:else}
		<ul class="daftar">
			{#each taskListView.tasks as task (task.incident.id)}
				<li><TaskCard {task} onOpen={onOpenTask} /></li>
			{/each}
		</ul>
	{/if}
</main>

<BottomNav
	role="officer"
	active="tasks"
	onTasks={() => {}}
	onNotifications={onTabNotifications}
	onAccount={onTabAccount}
/>

<NotificationPermissionDialog onContinue={onContinuePermission} />

<style>
	.layar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-4);
		box-sizing: border-box;
		padding: 0 var(--layar-padding) calc(var(--navigasi-tinggi) + var(--layar-padding));
	}

	.kerangka,
	.daftar {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-3);
	}

	.daftar {
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
