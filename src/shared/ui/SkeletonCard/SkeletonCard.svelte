<!--
	SkeletonCard — design.md §7.13 ("DS Mobile/Kerangka Kartu"; UC-05 tasks T013, design D-4).
	Balok latar/nonaktif sudut 6 dengan efek kilau (shimmer) selama daftar atau detail dimuat dari server. Dekoratif (aria-hidden);
	pemakai membungkusnya dengan elemen aria-busy="true".
-->
<div class="kerangka" aria-hidden="true">
	<span class="balok foto"></span>
	<span class="isi">
		<span class="balok pendek"></span>
		<span class="balok"></span>
		<span class="balok sedang"></span>
	</span>
</div>

<style>
	.kerangka {
		display: flex;
		gap: var(--ruang-3);
		box-sizing: border-box;
		min-height: var(--kerangka-tinggi);
		padding: var(--ruang-4);
		border: var(--tebal-garis) solid var(--garis-default);
		border-radius: var(--sudut-xl);
		background: var(--latar-permukaan);
	}

	.isi {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--ruang-2);
	}

	/* Efek kilau (skeleton shimmer, 2026-12-02): pita terang bergerak dari kiri ke kanan */
	.balok {
		position: relative;
		display: block;
		overflow: hidden;
		height: var(--kerangka-baris);
		border-radius: var(--sudut-s);
		background: var(--latar-nonaktif);
	}

	.balok::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--kerangka-kilau);
		transform: translateX(-100%);
		animation: kilau var(--kerangka-kilau-durasi) ease-in-out infinite;
	}

	@keyframes kilau {
		to {
			transform: translateX(100%);
		}
	}

	/* "Kurangi animasi": kerangka diam, tanpa kilau */
	@media (prefers-reduced-motion: reduce) {
		.balok::after {
			animation: none;
			opacity: 0;
		}
	}

	.balok.foto {
		width: var(--kartu-foto-mini);
		height: var(--kartu-foto-mini);
		flex: none;
	}

	.balok.pendek {
		width: 40%;
	}

	.balok.sedang {
		width: 65%;
	}
</style>
