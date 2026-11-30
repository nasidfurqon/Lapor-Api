import type { CapturedImage } from '#shared/lib';

/** Photo «entity» — class-UC-03 (domain: Foto). Satu foto per laporan (clarify Q2). */
export class Photo implements CapturedImage {
	constructor(
		readonly blob: Blob,
		readonly takenAt: Date
	) {}
}
