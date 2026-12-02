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
	import { AppBar, BottomNav, Button, EmptyState, InfoBox, SkeletonCard } from '#shared/ui';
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
		/** UC-02 FR-012: tab Akun (clarify 2026-12-02) */
		onTabAccount: () => void;
		onContinuePermission: () => void;
	}

	let { onOpenTask, onRefresh, onTabNotifications, onTabAccount, onContinuePermission }: Props =
		$props();

	/** tiga kerangka kartu selama memuat (pola UC-05/UC-07) */
	const SKELETONS = [1, 2, 3];

	// Tarik-untuk-segarkan, pola ReportHistoryPage UC-05 / NotificationListPage UC-07.
	let pullStartY: number | null = null;
	let pullDistance = 0;

	function pullThreshold(): number {
		const value = getComputedStyle(document.documentElement).getPropertyValue('--tarik-ambang');
		return Number.parseFloat(value) || 0;
	}

	function startPull(clientY: number): void {
		pullStartY = window.scrollY <= 0 ? clientY : null;
		pullDistance = 0;
	}

	function movePull(clientY: number): void {
		if (pullStartY !== null) pullDistance = clientY - pullStartY;
	}

	function endPull(): void {
		const pulled = pullStartY !== null && pullDistance > pullThreshold();
		pullStartY = null;
		pullDistance = 0;
		if (pulled && taskListView.mode !== 'loading') onRefresh();
	}

	function onTouchStart(event: TouchEvent): void {
		if (event.touches.length === 1) startPull(event.touches[0].clientY);
	}

	function onTouchMove(event: TouchEvent): void {
		if (event.touches.length === 1) movePull(event.touches[0].clientY);
	}

	function onPointerDown(event: PointerEvent): void {
		if (event.pointerType === 'mouse') startPull(event.clientY);
	}

	function onPointerMove(event: PointerEvent): void {
		if (event.pointerType === 'mouse') movePull(event.clientY);
	}

	function onPointerUp(event: PointerEvent): void {
		if (event.pointerType === 'mouse') endPull();
	}
</script>

<main
	class="layar"
	ontouchstart={onTouchStart}
	ontouchmove={onTouchMove}
	ontouchend={endPull}
	onpointerdown={onPointerDown}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
>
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
		touch-action: pan-y;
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
