/**
 * MapApp «boundary» — class-UC-08 (robustness "Aplikasi Peta"; design D-6).
 * Membuka aplikasi peta di perangkat pada koordinat laporan utama lewat tautan `geo:` memakai
 * @capacitor/app-launcher (constitution 1.3.0; research R-01). Tanpa plugin/SDK peta, tanpa pelacakan
 * lokasi (NFR-04). Pola PhoneDialer UC-06: `false` bila tidak ada aplikasi yang menangani atau plugin galat.
 */
import { AppLauncher } from '@capacitor/app-launcher';
import type { GeoLocation } from '#entities/report';

export class MapApp {
	/** IDS -> MA : open(location); MA --> IDS : opened */
	async open(location: GeoLocation): Promise<boolean> {
		// String(number): titik desimal, tanda minus lintang selatan dipertahankan (US3-3)
		const point = `${String(location.latitude)},${String(location.longitude)}`;
		try {
			const { completed } = await AppLauncher.openUrl({ url: `geo:${point}?q=${point}` });
			return completed;
		} catch {
			return false;
		}
	}
}

export const mapApp = new MapApp();
