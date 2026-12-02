import type { ReportDraft } from '#entities/draft';

/** Pesan hasil kirim ulang di bagian Draf Laporan: 5a (offline) atau 6b (sendFailed). */
export type HomeDraftsMessage = 'offline' | 'sendFailed' | null;

/**
 * Keadaan bagian Draf Laporan di Beranda Warga (UC-04 FR-005b, clarify 2026-12-02; design D-15).
 * Diubah lewat metode CitizenHomePage di recent-reports.svelte.ts (dipanggil DraftResendService).
 */
export const homeDraftsView = $state<{
	drafts: ReportDraft[];
	sendingId: string | null;
	message: HomeDraftsMessage;
}>({ drafts: [], sendingId: null, message: null });
