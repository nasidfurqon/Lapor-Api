import { goto } from '$app/navigation';
import { resolve } from '$app/paths';

/** OutOfAreaPage «boundary» — class-UC-03 (spec 10a). replaceState: keputusan CDR P-6. */
export const outOfAreaPage = {
	/** RS -> OA : open() */
	open(): void {
		void goto(resolve('/(warga)/lapor/di-luar-wilayah'), { replaceState: true });
	}
};
