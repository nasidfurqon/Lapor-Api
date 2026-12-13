import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { Report } from '#entities/report';

/** Keadaan tampilan DuplicateReportPage (S5c) (research R-09). */
export const duplicateReportView = $state<{ report: Report | null }>({ report: null });

/** DuplicateReportPage «boundary» — class-UC-03 (spec 10b). replaceState: keputusan CDR P-6. */
export const duplicateReportPage = {
	/** RS -> DP : open(report) */
	open(report: Report): void {
		duplicateReportView.report = report;
		void goto(resolve('/(warga)/lapor/ganda'), { replaceState: true });
	}
};
