/**
 * DevicePermissions «utility» — class-UC-03 (robustness CI dan 2a; research R-03, NFR-07).
 * Izin kamera dan lokasi diperiksa saat LAPOR ditekan dan diminta berurutan (kamera, lalu lokasi).
 * Capacitor Android mengembalikan 'denied' hanya bila sistem tidak akan menampilkan dialog lagi,
 * sehingga 'denied' saat pemeriksaan = ditolak permanen.
 */
import { Camera } from '@capacitor/camera';
import type { PermissionState as CapacitorPermissionState } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

export enum PermissionState {
	granted = 'granted',
	prompt = 'prompt',
	denied = 'denied',
	permanentlyDenied = 'permanentlyDenied'
}

type RawState = CapacitorPermissionState | 'limited';

export class DevicePermissions {
	async checkCameraAndLocation(): Promise<PermissionState> {
		let camera: RawState;
		let location: RawState;
		try {
			camera = (await Camera.checkPermissions()).camera;
			location = (await Geolocation.checkPermissions()).location;
		} catch {
			// Peramban tanpa dukungan pemeriksaan izin (pengembangan saja)
			return PermissionState.granted;
		}

		if (camera === 'granted' && location === 'granted') return PermissionState.granted;
		if (camera === 'denied' || location === 'denied') return PermissionState.permanentlyDenied;
		return PermissionState.prompt;
	}

	async requestCameraAndLocation(): Promise<PermissionState> {
		try {
			const camera = (await Camera.requestPermissions({ permissions: ['camera'] })).camera;
			if (camera !== 'granted') return PermissionState.denied;
			const location = (await Geolocation.requestPermissions({ permissions: ['location'] }))
				.location;
			return location === 'granted' ? PermissionState.granted : PermissionState.denied;
		} catch {
			return PermissionState.denied;
		}
	}

	/**
	 * UC-03 revisi (FR-019, clarify 2026-12-02): izin lokasi saja, untuk Beranda Warga.
	 * HLS -> PM : checkLocation() — 'denied' saat pemeriksaan = ditolak permanen (pola checkCameraAndLocation).
	 */
	async checkLocation(): Promise<PermissionState> {
		let location: RawState;
		try {
			location = (await Geolocation.checkPermissions()).location;
		} catch {
			// Peramban tanpa dukungan pemeriksaan izin (pengembangan saja)
			return PermissionState.granted;
		}
		if (location === 'granted') return PermissionState.granted;
		if (location === 'denied') return PermissionState.permanentlyDenied;
		return PermissionState.prompt;
	}

	/** HLS -> PM : requestLocation() — dialog izin lokasi sistem (FR-019). */
	async requestLocation(): Promise<PermissionState> {
		try {
			const location = (await Geolocation.requestPermissions({ permissions: ['location'] }))
				.location;
			return location === 'granted' ? PermissionState.granted : PermissionState.denied;
		} catch {
			return PermissionState.denied;
		}
	}
}

export const devicePermissions = new DevicePermissions();
