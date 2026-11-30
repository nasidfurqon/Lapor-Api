/**
 * PhotoCompressor «utility» — class-UC-03 (robustness C7 "Perkecil foto"; research R-04, R-07).
 * NFR-05: canvas membuang semua metadata, jadi blok EXIF asli disalin ulang dengan piexifjs.
 * IFD GPS disalin utuh; Orientation diset 1 karena piksel sudah ditegakkan; thumbnail dibuang.
 * Koordinat perangkat TIDAK ditulis ke EXIF (EXIF hanya berasal dari kamera).
 * Ukuran: sisi terpanjang ≤ 1600 px, JPEG 0,8 (usulan T-10, keputusan CDR P-3).
 */
import piexif from 'piexifjs';
import type { CapturedImage } from './device-camera';

const MAX_SIDE_PX = 1600;
const JPEG_QUALITY = 0.8;

function blobToDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
	return (await fetch(dataUrl)).blob();
}

function readExif(dataUrl: string): piexif.ExifDict | null {
	try {
		return piexif.load(dataUrl);
	} catch {
		return null;
	}
}

export class PhotoCompressor {
	async compress(photo: CapturedImage): Promise<Blob> {
		const original = await blobToDataUrl(photo.blob);
		const exif = readExif(original);

		const bitmap = await createImageBitmap(photo.blob, { imageOrientation: 'from-image' });
		const scale = Math.min(1, MAX_SIDE_PX / Math.max(bitmap.width, bitmap.height));
		const canvas = document.createElement('canvas');
		canvas.width = Math.round(bitmap.width * scale);
		canvas.height = Math.round(bitmap.height * scale);
		canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		bitmap.close();

		let jpeg = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
		if (exif) {
			try {
				const copy: piexif.ExifDict = {
					'0th': { ...(exif['0th'] ?? {}), [piexif.ImageIFD.Orientation]: 1 },
					Exif: exif.Exif ?? {},
					GPS: exif.GPS ?? {},
					Interop: exif.Interop ?? {},
					'1st': {},
					thumbnail: undefined
				};
				jpeg = piexif.insert(piexif.dump(copy), jpeg);
			} catch {
				// EXIF rusak: kirim tanpa EXIF (perilaku perangkat, bukan penghapusan sengaja)
			}
		}
		return dataUrlToBlob(jpeg);
	}
}

export const photoCompressor = new PhotoCompressor();
