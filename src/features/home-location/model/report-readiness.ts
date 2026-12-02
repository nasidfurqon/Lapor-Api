/**
 * ReportReadiness (enum) — class-UC-03 revisi (design D-14). Hasil HomeLocationService.checkBeforeReport()
 * saat LAPOR ditekan (FR-021). Nilai string agar dapat dibaca ReportService lewat interface struktural.
 */
export enum ReportReadiness {
	/** di dalam wilayah, atau wilayah tidak dapat diperiksa (jaringan/galat) */
	ready = 'ready',
	/** izin lokasi belum ada → alur 2a meminta lagi */
	permissionDenied = 'permissionDenied',
	/** lokasi tetap tidak didapat setelah dicoba sekali lagi */
	locationUnavailable = 'locationUnavailable',
	/** API menjawab di luar Kabupaten Sekadau */
	outsideArea = 'outsideArea'
}
