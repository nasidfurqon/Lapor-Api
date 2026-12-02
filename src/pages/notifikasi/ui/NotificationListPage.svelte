<!--
	NotificationListPage «boundary» — class-UC-07; layar storyboard S11 Notifikasi Warga dan
	P0 Notifikasi Petugas (satu layar, isi menurut peran; D-2).
	Pola Daftar design.md §8: Bilah Atas → Kotak Info bila ada → entri → Status Kosong.
	Langkah 2–3, 1d, 2a, 2b (clarify T-01 – T-05, T-12); tarik-untuk-segarkan (T-02); tanpa tanda
	dibaca maupun lencana (T-04). Tombol dan gerakan diteruskan ke rute lewat prop.
-->
<script lang="ts">
	import type { Notification } from '#entities/notification';
	import { formatReportDateTime } from '#shared/lib';
	import { AppBar, BottomNav, Button, EmptyState, InfoBox, SkeletonCard } from '#shared/ui';
	import {
		EMPTY_MESSAGE,
		LOAD_FAILED_MESSAGE,
		LOADING_LABEL,
		OPEN_SETTINGS_LABEL,
		PERMISSION_OFF_MESSAGE,
		RETRY_LABEL,
		TITLE
	} from '../config/messages';
	import { notificationListView } from '../model/notification-list-page.svelte';

	interface Props {
		role: 'citizen' | 'officer';
		onOpen: (notification: Notification) => void;
		onRefresh: () => void;
		onOpenSettings: () => void;
		onHome: () => void;
		onReports: () => void;
		onTasks: () => void;
		/** UC-02 FR-012: tab Akun (clarify 2026-12-02) */
		onAccount: () => void;
	}

	let { role, onOpen, onRefresh, onOpenSettings, onHome, onReports, onTasks, onAccount }: Props =
		$props();

	/** tiga kerangka kartu selama memuat (pola UC-05) */
	const SKELETONS = [1, 2, 3];

	// Tarik-untuk-segarkan, pola ReportHistoryPage UC-05 (touch events untuk WebView Android,
	// pointer events hanya untuk mouse di peramban pengembangan).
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
		if (pulled && notificationListView.mode !== 'loading') onRefresh();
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
	<AppBar title={TITLE} />

	{#if notificationListView.permissionOff}
		<InfoBox kind="peringatan">
			<p>{PERMISSION_OFF_MESSAGE}</p>
			<Button variant="garis" full={false} onclick={onOpenSettings}>{OPEN_SETTINGS_LABEL}</Button>
		</InfoBox>
	{/if}

	{#if notificationListView.mode === 'loading'}
		<div class="kerangka" aria-busy="true" aria-label={LOADING_LABEL}>
			{#each SKELETONS as skeleton (skeleton)}
				<SkeletonCard />
			{/each}
		</div>
	{:else if notificationListView.mode === 'failed'}
		<InfoBox kind="galat">
			<p>{LOAD_FAILED_MESSAGE}</p>
			<Button variant="garis" full={false} onclick={onRefresh}>{RETRY_LABEL}</Button>
		</InfoBox>
	{:else if notificationListView.mode === 'empty'}
		<EmptyState message={EMPTY_MESSAGE} icon="notifikasi" />
	{:else}
		<ul class="daftar">
			{#each notificationListView.notifications as notification (notification.id)}
				<li>
					<button class="entri" type="button" onclick={() => onOpen(notification)}>
						<span class="judul">{notification.title}</span>
						<span class="isi">{notification.body}</span>
						<span class="waktu">{formatReportDateTime(notification.sentAt)}</span>
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</main>

<BottomNav
	{role}
	active="notifications"
	{onHome}
	{onReports}
	{onTasks}
	{onAccount}
	onNotifications={() => {}}
/>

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

	.entri {
		display: flex;
		flex-direction: column;
		gap: var(--ruang-1);
		box-sizing: border-box;
		width: 100%;
		min-height: var(--tinggi-sentuh);
		padding: var(--ruang-4);
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-l);
		background: var(--latar-permukaan);
		box-shadow: var(--elevasi-1);
		text-align: left;
		cursor: pointer;
	}

	.entri:focus-visible {
		outline: var(--tebal-garis-fokus) solid var(--brand-primer);
	}

	.judul {
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		font-weight: var(--label-s-tebal);
		color: var(--teks-utama);
	}

	.isi {
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
		color: var(--teks-sekunder);
	}

	.waktu {
		font-family: var(--huruf-isi);
		font-size: var(--label-s-ukuran);
		line-height: var(--label-s-tinggi);
		color: var(--teks-sekunder);
	}
</style>
