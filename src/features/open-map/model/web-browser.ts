/**
 * WebBrowser «boundary» — class-UC-08 (robustness "Peramban"; alur 5a; design D-6).
 * Cadangan bila tidak ada aplikasi peta: peta web Google Maps di peramban pada koordinat yang sama,
 * lewat @capacitor/app-launcher (constitution 1.3.0; research R-01). `false` bila tidak dapat dibuka.
 */
import { AppLauncher } from '@capacitor/app-launcher';
import type { GeoLocation } from '#entities/report';

const WEB_MAP_URL = 'https://www.google.com/maps/search/?api=1&query=';

export class WebBrowser {
	/** IDS -> WB : openMap(location); WB --> IDS : opened */
	async openMap(location: GeoLocation): Promise<boolean> {
		const point = `${String(location.latitude)},${String(location.longitude)}`;
		try {
			const { completed } = await AppLauncher.openUrl({ url: `${WEB_MAP_URL}${point}` });
			return completed;
		} catch {
			return false;
		}
	}
}

export const webBrowser = new WebBrowser();
