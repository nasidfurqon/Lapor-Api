/**
 * DraftSavePages «utility» — class-UC-04 (penyelarasan P-1); pola P-1 UC-02 / D-10 UC-03.
 * features tidak boleh mengimpor pages, jadi halaman disuntikkan lapisan app sebagai
 * interface struktural dengan metode yang sama dengan class diagram.
 */

/** ReportFormPage «boundary» (S4) — hanya metode yang dipakai UC-04. */
export interface ReportFormPageView {
	showDraftSaveFailed(): void;
}

/** DraftSavedPage «boundary» (S6). */
export interface DraftSavedPageView {
	open(): void;
}

export interface DraftSavePages {
	readonly reportFormPage: ReportFormPageView;
	readonly draftSavedPage: DraftSavedPageView;
}
