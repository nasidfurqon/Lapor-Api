import { resolve } from '$app/paths';
import type { Photo } from '#entities/report';
import { goto } from '$app/navigation';
import { inReportFlow } from './flow-navigation';

/** Keadaan tampilan PhotoPreviewPage (S3b), dibaca PhotoPreviewPage.svelte (research R-09). */
export const photoPreviewView = $state<{ photoUrl: string | null }>({ photoUrl: null });

/** PhotoPreviewPage «boundary» — class-UC-03; metode dipanggil ReportService (sequence 2). */
export const photoPreviewPage = {
	/** RS -> PV : show(photo); foto lama diganti (Ulangi). */
	show(photo: Photo): void {
		if (photoPreviewView.photoUrl) URL.revokeObjectURL(photoPreviewView.photoUrl);
		photoPreviewView.photoUrl = URL.createObjectURL(photo.blob);
		void goto(resolve('/(warga)/lapor/pratinjau'), { replaceState: inReportFlow() });
	}
};
