import type { GeoLocation } from '#entities/report';

/** MapLoadError «utility» — class-UC-05. Ubin peta gagal dimuat (FR-007a; research R-05). */
export class MapLoadError extends Error {
	constructor() {
		super('Peta tidak dapat dimuat');
		this.name = 'MapLoadError';
	}
}

/** Keadaan peta yang digambar ReportMapView (pembungkus shared/ui/LocationMap). */
export const mapView = $state<{ location: GeoLocation | null }>({ location: null });

let pending: { resolve: () => void; reject: (error: MapLoadError) => void } | null = null;

/**
 * ReportMap «boundary» — class-UC-05; peta lokasi laporan di bagian Data Laporan (komponen dalam S9).
 * Hanya menandai lokasi laporan, tidak pernah posisi petugas (BR-14).
 */
export const reportMap = {
	/**
	 * RD -> MAP : render(location). Reject MapLoadError saat ubin gagal (wajib); resolve saat ubin selesai.
	 * Pemanggil tidak menunggu promise ini sebelum menampilkan bagian lain (analyze A2).
	 */
	render(location: GeoLocation): Promise<void> {
		mapView.location = location;
		return new Promise<void>((resolve, reject) => {
			pending = { resolve, reject };
		});
	},
	/** dipanggil ReportMapView saat LocationMap.onTilesLoaded */
	tilesLoaded(): void {
		pending?.resolve();
		pending = null;
	},
	/** dipanggil ReportMapView saat LocationMap.onTileError */
	tileError(): void {
		pending?.reject(new MapLoadError());
		pending = null;
	}
};
