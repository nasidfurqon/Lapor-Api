/**
 * Format waktu laporan "17 Nov 2026 · 10.02 WIB" (design.md §9). Dipindah dari pages/draf/ui/DraftCard.svelte
 * (UC-04 R-11) agar dipakai bersama kartu, detail, dan linimasa UC-05 (plan P-3, tasks T009).
 */
const DATE_FORMAT = new Intl.DateTimeFormat('id-ID', {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
	timeZone: 'Asia/Jakarta'
});
const TIME_FORMAT = new Intl.DateTimeFormat('id-ID', {
	hour: '2-digit',
	minute: '2-digit',
	hour12: false,
	timeZone: 'Asia/Jakarta'
});

export function formatReportDateTime(date: Date): string {
	const time = TIME_FORMAT.format(date).replace(':', '.');
	return `${DATE_FORMAT.format(date)} · ${time} WIB`;
}
