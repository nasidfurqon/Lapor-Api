/**
 * NetworkStatus «utility» — class-UC-01.
 * Memeriksa apakah perangkat terhubung ke jaringan sebelum mengirim (UC-01 5a, UC-02 3a, UC-03 7a, UC-04 5a).
 * UC-04 research R-05 (keputusan CDR P-7): di Android memakai @capacitor/network (ConnectivityManager),
 * karena navigator.onLine di WebView dapat tertinggal; di peramban tetap navigator.onLine.
 * Tanpa listener perubahan jaringan: tidak ada kirim otomatis (UC-04 FR-005a).
 */
import { Capacitor } from '@capacitor/core';
import { Network } from '@capacitor/network';

export class NetworkStatus {
	async isOnline(): Promise<boolean> {
		if (!Capacitor.isNativePlatform()) return navigator.onLine;
		try {
			return (await Network.getStatus()).connected;
		} catch {
			return navigator.onLine;
		}
	}
}

export const networkStatus = new NetworkStatus();
