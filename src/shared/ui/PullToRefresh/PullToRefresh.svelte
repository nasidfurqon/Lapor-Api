<!--
	PullToRefresh — tarik-untuk-segarkan bersama (design.md §7.15; UC-05 research R-10, permintaan peneliti
	2026-12-02: semua halaman data dapat ditarik ke bawah). Dipasang sekali per halaman; mendengarkan gerakan
	di window hanya selama halaman terpasang. Aktif hanya bila halaman di posisi paling atas.
	- Layar sentuh: touch events (WebView Android mengirim pointercancel saat gulir dimulai, converge T079).
	- Mouse: pointer events (peramban pengembangan).
	Indikator: lingkaran berpemutar di bawah bilah atas, turun mengikuti tarikan; berputar selama onRefresh
	berjalan (bila mengembalikan Promise) atau sesaat (bila tidak). Tidak menggeser isi halaman.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		onRefresh: () => unknown;
		/** true selama halaman sedang memuat: tarikan diabaikan */
		disabled?: boolean;
	}

	let { onRefresh, disabled = false }: Props = $props();

	/** waktu tampil minimal pemutar bila onRefresh tidak mengembalikan Promise (ms) */
	const MIN_SPIN_MS = 600;

	let startY: number | null = null;
	let distance = $state(0);
	let refreshing = $state(false);
	let threshold = 64;

	const progress = $derived(refreshing ? 1 : Math.min(distance / threshold, 1));

	function start(clientY: number): void {
		startY = !refreshing && !disabled && window.scrollY <= 0 ? clientY : null;
		distance = 0;
	}

	function move(clientY: number): void {
		if (startY !== null) distance = Math.max(0, clientY - startY);
	}

	async function end(): Promise<void> {
		const pulled = startY !== null && distance > threshold;
		startY = null;
		distance = 0;
		if (!pulled || disabled) return;
		refreshing = true;
		const started = Date.now();
		try {
			await onRefresh();
		} finally {
			const rest = MIN_SPIN_MS - (Date.now() - started);
			if (rest > 0) await new Promise((resolve) => setTimeout(resolve, rest));
			refreshing = false;
		}
	}

	onMount(() => {
		const value = getComputedStyle(document.documentElement).getPropertyValue('--tarik-ambang');
		threshold = Number.parseFloat(value) || threshold;

		const onTouchStart = (e: TouchEvent) => {
			if (e.touches.length === 1) start(e.touches[0].clientY);
		};
		const onTouchMove = (e: TouchEvent) => {
			if (e.touches.length === 1) move(e.touches[0].clientY);
		};
		const onTouchEnd = () => void end();
		const onPointerDown = (e: PointerEvent) => {
			if (e.pointerType === 'mouse') start(e.clientY);
		};
		const onPointerMove = (e: PointerEvent) => {
			if (e.pointerType === 'mouse' && e.buttons === 1) move(e.clientY);
		};
		const onPointerUp = (e: PointerEvent) => {
			if (e.pointerType === 'mouse') void end();
		};

		window.addEventListener('touchstart', onTouchStart, { passive: true });
		window.addEventListener('touchmove', onTouchMove, { passive: true });
		window.addEventListener('touchend', onTouchEnd);
		window.addEventListener('pointerdown', onPointerDown);
		window.addEventListener('pointermove', onPointerMove);
		window.addEventListener('pointerup', onPointerUp);
		return () => {
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchmove', onTouchMove);
			window.removeEventListener('touchend', onTouchEnd);
			window.removeEventListener('pointerdown', onPointerDown);
			window.removeEventListener('pointermove', onPointerMove);
			window.removeEventListener('pointerup', onPointerUp);
		};
	});
</script>

{#if progress > 0}
	<div
		class="indikator"
		style:--tarik-maju={progress}
		role="status"
		aria-label={refreshing ? 'Memuat ulang' : undefined}
	>
		<span class="pemutar" class:putar={refreshing}></span>
	</div>
{/if}

<style>
	/* Lingkaran putih bergaris di bawah bilah atas; turun dan makin jelas mengikuti tarikan */
	.indikator {
		position: fixed;
		top: var(--tinggi-bilah-atas);
		left: 50%;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--tarik-indikator);
		height: var(--tarik-indikator);
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-penuh);
		background: var(--latar-permukaan);
		box-shadow: var(--elevasi-1);
		opacity: var(--tarik-maju);
		transform: translate(-50%, calc(var(--tarik-maju) * var(--ruang-4)))
			rotate(calc(var(--tarik-maju) * 270deg));
		pointer-events: none;
	}

	.pemutar {
		width: var(--pemutar-ukuran);
		height: var(--pemutar-ukuran);
		box-sizing: border-box;
		border: var(--tebal-garis-fokus) solid var(--brand-lembut);
		border-top-color: var(--brand-primer);
		border-radius: var(--sudut-penuh);
	}

	.pemutar.putar {
		animation: putar var(--pemutar-durasi) linear infinite;
	}

	@keyframes putar {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pemutar.putar {
			animation-duration: calc(var(--pemutar-durasi) * 3);
		}
	}
</style>
