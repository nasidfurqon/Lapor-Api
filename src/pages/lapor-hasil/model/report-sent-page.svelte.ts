import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { Report } from '#entities/report';

/** Keadaan tampilan ReportSentPage (S5) (research R-09). */
export const reportSentView = $state<{ report: Report | null }>({ report: null });

/** ReportSentPage «boundary» — class-UC-03 (langkah 11). replaceState: keputusan CDR P-6. */
export const reportSentPage = {
	/** RS -> SP : open(report) */
	open(report: Report): void {
		reportSentView.report = report;
		void goto(resolve('/(warga)/lapor/terkirim'), { replaceState: true });
	}
};
