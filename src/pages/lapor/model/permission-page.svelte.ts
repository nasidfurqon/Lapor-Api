import { resolve } from '$app/paths';
import { page } from '$app/state';
import { goto } from '$app/navigation';
import { inReportFlow } from './flow-navigation';

export type PermissionMode = 'explanation' | 'denied';

/** Keadaan tampilan PermissionPage (S3a), dibaca PermissionPage.svelte (research R-09). */
export const permissionView = $state<{ mode: PermissionMode }>({ mode: 'explanation' });

/** PermissionPage «boundary» — class-UC-03; metode dipanggil ReportService (sequence 2a). */
export const permissionPage = {
	/** RS -> PP : showExplanation() */
	showExplanation(): void {
		permissionView.mode = 'explanation';
		void goto(resolve('/(warga)/lapor/izin'), { replaceState: inReportFlow() });
	},
	/** RS -> PP : showDenied() */
	showDenied(): void {
		permissionView.mode = 'denied';
		if (page.url.pathname !== resolve('/(warga)/lapor/izin'))
			void goto(resolve('/(warga)/lapor/izin'), { replaceState: inReportFlow() });
	}
};
