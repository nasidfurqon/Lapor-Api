/**
 * DeviceCamera «boundary» — class-UC-03 (robustness "Kamera Perangkat").
 * Kamera saja, tanpa galeri (FR-05): memakai Camera.takePhoto (plugin 8.1+), bukan API lama yang juga membuka galeri.
 * Berkas asli tidak di-encode ulang oleh plugin agar EXIF asli tetap utuh (research R-01).
 * Promise yang ditolak (dibatalkan atau galat kamera apa pun) → null = 2b (research R-02, P-5).
 */
import { Camera } from '@capacitor/camera';

/** CapturedImage «utility» — class-UC-03. Dipenuhi entity Photo (P-1b). */
export interface CapturedImage {
	readonly blob: Blob;
	readonly takenAt: Date;
}

export class DeviceCamera {
	async takePhoto(): Promise<CapturedImage | null> {
		try {
			const result = await Camera.takePhoto({
				quality: 100,
				correctOrientation: false,
				saveToGallery: false,
				includeMetadata: true
			});
			if (!result.webPath) return null;

			const blob = await fetch(result.webPath).then((response) => response.blob());
			const created = result.metadata?.creationDate ? new Date(result.metadata.creationDate) : null;
			const takenAt = created && !Number.isNaN(created.getTime()) ? created : new Date();
			return { blob, takenAt };
		} catch {
			return null;
		}
	}
}

export const deviceCamera = new DeviceCamera();
