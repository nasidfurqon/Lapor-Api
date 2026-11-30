/**
 * LocationProvider «utility» — class-UC-03 (robustness C3 "Ambil lokasi GPS"; research R-05, R-06).
 * Lokasi diambil SEKALI saat laporan dibuat; tanpa pemantauan posisi terus-menerus dan tanpa izin latar belakang
 * (NFR-04). Kegagalan apa pun (batas waktu, layanan lokasi mati, izin dicabut) → 3a.
 * Mengembalikan data polos; entity GeoLocation dibuat ReportService (P-1a).
 */
import { Geolocation } from '@capacitor/geolocation';

/** LocationReading «utility» — class-UC-03 (P-1a). */
export interface LocationReading {
	readonly latitude: number;
	readonly longitude: number;
	readonly accuracyM: number;
}

/** LocationUnavailableError «utility» — class-UC-03 (spec 3a). */
export class LocationUnavailableError extends Error {
	constructor() {
		super('');
		this.name = 'LocationUnavailableError';
	}
}

export class LocationProvider {
	async getCurrentLocation(timeoutMs: number): Promise<LocationReading> {
		try {
			const position = await Geolocation.getCurrentPosition({
				enableHighAccuracy: true,
				timeout: timeoutMs,
				maximumAge: 0
			});
			return {
				latitude: position.coords.latitude,
				longitude: position.coords.longitude,
				accuracyM: position.coords.accuracy
			};
		} catch {
			throw new LocationUnavailableError();
		}
	}
}

export const locationProvider = new LocationProvider();
