/**
 * NetworkStatus «utility» — class-UC-01.
 * Memeriksa apakah perangkat terhubung ke jaringan sebelum mengirim (spec 5a, FR-008).
 * Tanpa plugin Capacitor: WebView Android memperbarui navigator.onLine (research R-06).
 */
export class NetworkStatus {
	isOnline(): Promise<boolean> {
		return Promise.resolve(navigator.onLine);
	}
}

export const networkStatus = new NetworkStatus();
