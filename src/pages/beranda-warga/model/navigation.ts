import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';

/**
 * CitizenHomePage.open() — class-UC-02 (langkah 6 / PL); dipakai ulang UC-03 (2a, 2b, 4a, layar hasil).
 * UC-03 (T066, plan P-6): bila dibuka dari dalam alur /lapor, entri alur diganti (replaceState)
 * sehingga tombol kembali tidak membuka lagi layar alur yang sudah ditinggalkan.
 */
export function open(): void {
	const fromReportFlow = page.url.pathname.startsWith('/lapor');
	void goto(resolve('/(warga)/beranda'), { replaceState: fromReportFlow });
}
