<!--
	LocationMap — peta mini statis untuk Kartu Lokasi (design.md §7.6a).
	Menyusun 3×3 ubin OpenStreetMap di sekitar koordinat, titik tepat di tengah,
	dengan lingkaran akurasi dan penanda. Tidak bisa digeser (UC-03 tanpa penggeseran titik).
	Bila ubin gagal dimuat (luring), latar dan penanda tetap tampil.
	UC-05 (FR-007a, research R-04): prop opsional onTileError (ubin pertama gagal) dan onTilesLoaded
	(semua ubin ber-src selesai dimuat) untuk ReportMap. Tanpa prop, perilaku UC-03 tidak berubah.
-->
<script lang="ts">
	import Icon from '../Icon/Icon.svelte';

	interface Props {
		latitude: number;
		longitude: number;
		/** radius akurasi GPS dalam meter */
		accuracyM?: number;
		zoom?: number;
		/** UC-05: dipanggil sekali saat ubin pertama gagal dimuat */
		onTileError?: () => void;
		/** UC-05: dipanggil saat semua ubin yang punya src selesai dimuat */
		onTilesLoaded?: () => void;
	}

	let {
		latitude,
		longitude,
		accuracyM = 0,
		zoom = 16,
		onTileError,
		onTilesLoaded
	}: Props = $props();

	let tileErrorReported = false;
	let tilesLoaded = 0;

	function handleTileError(): void {
		if (tileErrorReported) return;
		tileErrorReported = true;
		onTileError?.();
	}

	function handleTileLoad(): void {
		tilesLoaded += 1;
		if (tilesLoaded === tiles.filter((tile) => tile.src).length) onTilesLoaded?.();
	}

	const TILE_URL = 'https://tile.openstreetmap.org';
	/** ukuran ubin OSM dalam piksel (sama dengan --peta-ubin) */
	const TILE_PX = 256;
	const EARTH_M_PER_PX_Z0 = 156543.03392;

	/** posisi titik dalam satuan ubin (Web Mercator) */
	const point = $derived.by(() => {
		const n = 2 ** zoom;
		const latRad = (latitude * Math.PI) / 180;
		return {
			x: ((longitude + 180) / 360) * n,
			y: ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
		};
	});

	const tiles = $derived.by(() => {
		const n = 2 ** zoom;
		const cx = Math.floor(point.x);
		const cy = Math.floor(point.y);
		const list: { key: string; src: string }[] = [];
		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				const x = (((cx + dx) % n) + n) % n;
				const y = cy + dy;
				list.push({
					key: `${dx},${dy}`,
					src: y >= 0 && y < n ? `${TILE_URL}/${zoom}/${x}/${y}.png` : ''
				});
			}
		}
		return list;
	});

	// Koordinat/zoom berganti pada komponen yang sama (Detail Laporan UC-05) → hitung ulang dari awal,
	// agar status gagal/selesai peta sebelumnya tidak terbawa (FR-007a; converge T080).
	$effect(() => {
		void tiles;
		tileErrorReported = false;
		tilesLoaded = 0;
	});

	/** diameter lingkaran akurasi dalam satuan ubin */
	const accuracyTiles = $derived(
		(2 * accuracyM) /
			((EARTH_M_PER_PX_Z0 * Math.cos((latitude * Math.PI) / 180)) / 2 ** zoom) /
			TILE_PX
	);
</script>

<div
	class="peta"
	role="img"
	aria-label="Peta lokasi {latitude.toFixed(5)}, {longitude.toFixed(5)}"
	style:--geser-x={(point.x % 1) + 1}
	style:--geser-y={(point.y % 1) + 1}
	style:--akurasi={accuracyTiles}
>
	<div class="ubin">
		{#each tiles as tile (tile.key)}
			{#if tile.src}
				<img
					src={tile.src}
					alt=""
					draggable="false"
					loading="lazy"
					onerror={handleTileError}
					onload={handleTileLoad}
				/>
			{:else}
				<span></span>
			{/if}
		{/each}
	</div>
	{#if accuracyM > 0}
		<span class="akurasi"></span>
	{/if}
	<span class="penanda"><Icon name="lokasi" size="var(--peta-penanda)" /></span>
	<span class="atribusi">© OpenStreetMap</span>
</div>

<style>
	.peta {
		position: relative;
		overflow: hidden;
		height: var(--peta-mini-tinggi);
		background: var(--umpan-info-latar);
	}

	/* kisi 3×3 digeser agar koordinat jatuh tepat di tengah wadah */
	.ubin {
		position: absolute;
		top: 50%;
		left: 50%;
		display: grid;
		grid-template-columns: repeat(3, var(--peta-ubin));
		grid-auto-rows: var(--peta-ubin);
		transform: translate(
			calc(var(--geser-x) * var(--peta-ubin) * -1),
			calc(var(--geser-y) * var(--peta-ubin) * -1)
		);
	}

	.ubin img {
		display: block;
		width: var(--peta-ubin);
		height: var(--peta-ubin);
		user-select: none;
	}

	.akurasi {
		position: absolute;
		top: 50%;
		left: 50%;
		width: calc(var(--akurasi) * var(--peta-ubin));
		height: calc(var(--akurasi) * var(--peta-ubin));
		border: var(--tebal-garis) solid var(--peta-akurasi-garis);
		border-radius: var(--sudut-penuh);
		background: var(--peta-akurasi-warna);
		transform: translate(-50%, -50%);
	}

	/* ujung bawah ikon lokasi berada di titik koordinat */
	.penanda {
		position: absolute;
		top: 50%;
		left: 50%;
		display: flex;
		color: var(--brand-primer);
		transform: translate(-50%, -100%);
		filter: var(--peta-penanda-bayangan);
	}

	.atribusi {
		position: absolute;
		right: 0;
		bottom: 0;
		padding: 0 var(--ruang-1);
		background: var(--peta-atribusi-latar);
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--peta-atribusi-ukuran);
		line-height: var(--label-s-tinggi);
	}
</style>
