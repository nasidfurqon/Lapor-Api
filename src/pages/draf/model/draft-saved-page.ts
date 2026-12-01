import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';

/**
 * DraftSavedPage «boundary» — class-UC-04 (S6); DSS -> DSP : open().
 * Masih di dalam alur /lapor sehingga entri diganti (pola R-12 UC-03); pemeriksaan alur
 * ditulis ulang di sini karena impor antar-page dilarang (research R-09).
 */
export const draftSavedPage = {
	open(): void {
		void goto(resolve('/(warga)/lapor/draf-tersimpan'), {
			replaceState: page.url.pathname.startsWith('/lapor')
		});
	}
};
