<!--
	ReportMapView — tampilan ReportMap «boundary» (class-UC-05): peta lokasi laporan di Data Laporan.
	Membungkus shared/ui/LocationMap (ubin OpenStreetMap, research R-05) dan meneruskan
	onTileError / onTilesLoaded ke reportMap. Peta gagal → "Peta tidak dapat dimuat." (FR-007a).
	Hanya lokasi laporan yang ditandai (BR-14).
-->
<script lang="ts">
	import { LocationMap } from '#shared/ui';
	import { MAP_UNAVAILABLE } from '../config/messages';
	import { mapView, reportMap } from '../model/report-map.svelte';

	interface Props {
		unavailable: boolean;
	}

	let { unavailable }: Props = $props();
</script>

{#if unavailable}
	<p class="peta-gagal" role="status">{MAP_UNAVAILABLE}</p>
{:else if mapView.location}
	<div class="peta">
		<LocationMap
			latitude={mapView.location.latitude}
			longitude={mapView.location.longitude}
			accuracyM={mapView.location.accuracyM}
			onTileError={() => reportMap.tileError()}
			onTilesLoaded={() => reportMap.tilesLoaded()}
		/>
	</div>
{/if}

<style>
	.peta {
		overflow: hidden;
		border-radius: var(--sudut-m);
	}

	.peta :global(.peta) {
		height: var(--peta-detail-tinggi);
	}

	.peta-gagal {
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		height: var(--peta-detail-tinggi);
		margin: 0;
		border-radius: var(--sudut-m);
		background: var(--latar-nonaktif);
		color: var(--teks-sekunder);
		font-family: var(--huruf-isi);
		font-size: var(--isi-m-ukuran);
		line-height: var(--isi-m-tinggi);
	}
</style>
