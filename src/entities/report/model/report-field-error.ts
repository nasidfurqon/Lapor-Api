/** Isian laporan yang diperiksa langkah 8 — class-UC-03 `ReportField` (design D-1). */
export enum ReportField {
	photo = 'photo',
	location = 'location',
	description = 'description'
}

/** ReportFieldError «utility» — class-UC-03. Galat pada satu bagian laporan (spec 8a). */
export class ReportFieldError {
	constructor(
		readonly field: ReportField,
		readonly message: string
	) {}
}
