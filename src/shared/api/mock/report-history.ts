/**
 * Peniru GET /reports/mine dan GET /reports/{no} untuk pengembangan dan Black Box Testing UC-05
 * (specs/005-uc05-riwayat-status/contracts/get-reports-mine.md, get-report-detail.md, "Aturan mock";
 * research R-07; tasks T007).
 *
 * Skenario dipilih lewat localStorage["mock-riwayat"]:
 *   normal (bawaan) | kosong | gagal | lambat | 401 | detail-gagal |
 *   tujuh-status | dua-tolak | tiga | empat | satu   (data batas, analyze C1)
 * Data hanya di memori; tanpa log. Nama petugas tanpa posisi (BR-14); riwayat tanpa nama pengubah (T-07).
 *
 * UC-10 (specs/010-uc10-nyatakan-selesai/research.md R-12; contracts/post-incident-close.md,
 * get-report-detail-uc10.md "Aturan mock"): `incident_id` = "K-" + (main_report_no ?? report_no),
 * `konfirmasi_selesai` pada data Ditutup, data contoh LA-0115 – LA-0123, peniru POST /incidents/{id}/close.
 * Skenario penutupan lewat localStorage["mock-selesai"]:
 *   normal (bawaan) | 409 | 409-gagal | muat-ulang-gagal | 403 | gagal | batas-waktu | lambat | 401
 * Jumlah permintaan penutupan: localStorage["mock-selesai-hitung"] (hanya angka).
 */
import { listSessionReports } from './report';
import type { MockResponse } from './types';

type Scenario =
	| 'normal'
	| 'kosong'
	| 'gagal'
	| 'lambat'
	| '401'
	| 'detail-gagal'
	| 'tujuh-status'
	| 'dua-tolak'
	| 'tiga'
	| 'empat'
	| 'satu';

const SCENARIOS: readonly Scenario[] = [
	'normal',
	'kosong',
	'gagal',
	'lambat',
	'401',
	'detail-gagal',
	'tujuh-status',
	'dua-tolak',
	'tiga',
	'empat',
	'satu'
];

const STEPS = ['received', 'verified', 'assigned', 'in_progress', 'resolved', 'closed'] as const;
const WITH_OFFICER = new Set(['assigned', 'in_progress', 'resolved', 'closed']);
const HOUR_MS = 3600000;
const DAY_MS = 24 * HOUR_MS;

interface Fixture {
	readonly no: string;
	readonly status: string;
	readonly main?: string;
	readonly daysAgo: number;
	readonly photos: number;
	readonly description: string;
	readonly reason?: string;
	readonly note?: string;
	/** UC-10: Ditutup tanpa Konfirmasi Selesai (konfirmasi_selesai: false) */
	readonly autoClosed?: boolean;
	/** UC-10: waktu entri `resolved` — jam lalu (angka) atau ISO tetap; tahap lain dihitung darinya */
	readonly resolvedAt?: number | string;
	/** UC-10: tanpa `incident_id` (FR-014) */
	readonly noIncidentId?: boolean;
	/** UC-10: Ditutup tanpa `konfirmasi_selesai` (FR-014) */
	readonly noCloseConfirmation?: boolean;
}

const LONG_DESCRIPTION = (
	'Asap tebal terlihat dari arah kebun sawit di belakang rumah warga, api mulai merambat ke semak ' +
	'kering di tepi parit. Angin cukup kencang ke arah permukiman. Warga sekitar sudah berusaha ' +
	'memadamkan dengan ember tetapi api terus membesar. Mohon segera dikirim petugas ke lokasi ini.'
)
	.padEnd(300, '.')
	.slice(0, 300);

/** Data contoh (contracts/get-report-detail.md "Data contoh"). Nomor tetap agar mudah dirujuk BBT. */
const FIXTURES: readonly Fixture[] = [
	{ no: 'LA-0101', status: 'received', daysAgo: 1, photos: 1, description: '' },
	{
		no: 'LA-0102',
		status: 'assigned',
		main: 'LA-0100',
		daysAgo: 2,
		photos: 1,
		description: 'Api di dekat jembatan desa.'
	},
	{
		no: 'LA-0103',
		status: 'verified',
		daysAgo: 3,
		photos: 1,
		description: 'Asap putih dari lahan gambut.'
	},
	{ no: 'LA-0104', status: 'in_progress', daysAgo: 4, photos: 3, description: LONG_DESCRIPTION },
	{
		no: 'LA-0105',
		status: 'resolved',
		daysAgo: 5,
		photos: 2,
		description: 'Api di ladang dekat sungai.'
	},
	{
		no: 'LA-0106',
		status: 'closed',
		daysAgo: 6,
		photos: 1,
		description: 'Kebakaran semak di tepi jalan.'
	},
	{
		no: 'LA-0107',
		status: 'rejected',
		daysAgo: 7,
		photos: 1,
		description: 'Asap dari belakang rumah.',
		reason: 'foto_tidak_jelas',
		note: 'Foto hanya menampilkan asap dapur'
	},
	{
		no: 'LA-0108',
		status: 'rejected',
		daysAgo: 8,
		photos: 1,
		description: 'Ada api.',
		reason: 'laporan_iseng'
	},
	{
		no: 'LA-0109',
		status: 'rejected',
		daysAgo: 9,
		photos: 1,
		description: 'Asap di kejauhan.',
		reason: 'lainnya'
	},
	{
		no: 'LA-0110',
		status: 'rejected',
		daysAgo: 10,
		photos: 1,
		description: 'Pembakaran sisa panen.',
		reason: 'pembakaran_terkendali',
		note: 'Pembakaran terkendali oleh pemilik lahan'
	},
	{
		no: 'LA-0111',
		status: 'rejected',
		daysAgo: 11,
		photos: 1,
		description: 'Api di luar desa.',
		reason: 'lokasi_tidak_sesuai',
		note: 'Titik lokasi tidak sesuai dengan foto'
	},
	{
		no: 'LA-0112',
		status: 'rejected',
		main: 'LA-0111',
		daysAgo: 12,
		photos: 1,
		description: 'Api di luar desa juga.',
		reason: 'lokasi_tidak_sesuai',
		note: 'Titik lokasi tidak sesuai dengan foto'
	},
	{
		no: 'LA-0113',
		status: 'resolved',
		main: 'LA-0105',
		daysAgo: 13,
		photos: 1,
		description: 'Api di ladang yang sama.'
	},
	{
		no: 'LA-0114',
		status: 'assigned',
		daysAgo: 14,
		photos: 1,
		description: 'Lahan terbakar di pinggir kampung.'
	},
	// UC-10 (research R-12; quickstart.md tabel pemetaan nomor)
	{
		no: 'LA-0115',
		status: 'resolved',
		daysAgo: 0,
		resolvedAt: 2,
		photos: 1,
		description: 'Api di kebun karet dekat sekolah.'
	},
	{
		no: 'LA-0116',
		status: 'resolved',
		main: 'LA-0115',
		daysAgo: 0,
		resolvedAt: 2,
		photos: 1,
		description: 'Api di kebun karet yang sama.'
	},
	{
		no: 'LA-0117',
		status: 'closed',
		daysAgo: 15,
		photos: 1,
		description: 'Api di lahan gambut sudah padam.'
	},
	{
		no: 'LA-0118',
		status: 'closed',
		daysAgo: 16,
		autoClosed: true,
		photos: 1,
		description: 'Kebakaran ilalang di tepi ladang.'
	},
	{
		no: 'LA-0119',
		status: 'resolved',
		daysAgo: 0,
		resolvedAt: '2026-11-30T23:30:00+07:00',
		photos: 1,
		description: 'Api di semak dekat jalan desa.'
	},
	{
		no: 'LA-0120',
		status: 'resolved',
		daysAgo: 0,
		resolvedAt: 73,
		photos: 1,
		description: 'Api di bekas tebangan.'
	},
	{
		no: 'LA-0121',
		status: 'resolved',
		daysAgo: 0,
		resolvedAt: 71,
		photos: 1,
		description: 'Api di pinggir hutan desa.'
	},
	{
		no: 'LA-0122',
		status: 'resolved',
		daysAgo: 0,
		resolvedAt: 5,
		noIncidentId: true,
		photos: 1,
		description: 'Asap dari ladang berpindah.'
	},
	{
		no: 'LA-0123',
		status: 'closed',
		daysAgo: 17,
		noCloseConfirmation: true,
		photos: 1,
		description: 'Api kecil di kebun sawit.'
	}
];

/** Daftar nomor per skenario; skenario data batas tidak memuat laporan sesi (analyze C1). */
const SUBSETS: Readonly<Partial<Record<Scenario, readonly string[]>>> = {
	'tujuh-status': ['LA-0101', 'LA-0103', 'LA-0114', 'LA-0104', 'LA-0105', 'LA-0106', 'LA-0107'],
	'dua-tolak': ['LA-0107', 'LA-0108', 'LA-0101'],
	tiga: ['LA-0101', 'LA-0103', 'LA-0104'],
	empat: ['LA-0101', 'LA-0103', 'LA-0104', 'LA-0105'],
	satu: ['LA-0104']
};

const baseTime = Date.now();
/** detail-gagal: nomor yang sudah pernah digagalkan sekali. */
const failedDetailOnce = new Set<string>();
/** URL objek foto laporan sesi, dibuat sekali per nomor. */
const sessionPhotoUrls = new Map<string, string>();
/** UC-10: kejadian yang ditutup lewat mock (per incident_id); berlaku untuk daftar dan detail (BR-09). */
const closedIncidents = new Map<string, { closedAt: number; confirmed: boolean }>();
/** UC-10: skenario muat-ulang-gagal / 409-gagal — GET detail berikutnya gagal sekali. */
let failNextDetail = false;

type CloseScenario =
	| 'normal'
	| '409'
	| '409-gagal'
	| 'muat-ulang-gagal'
	| '403'
	| 'gagal'
	| 'batas-waktu'
	| 'lambat'
	| '401';

const CLOSE_SCENARIOS: readonly CloseScenario[] = [
	'normal',
	'409',
	'409-gagal',
	'muat-ulang-gagal',
	'403',
	'gagal',
	'batas-waktu',
	'lambat',
	'401'
];
const CLOSE_COUNT_KEY = 'mock-selesai-hitung';
const AUTO_CLOSE_MS = 72 * HOUR_MS;
const SLOW_CLOSE_MS = 5000;

function closeScenario(): CloseScenario {
	try {
		const value = localStorage.getItem('mock-selesai');
		return CLOSE_SCENARIOS.find((s) => s === value) ?? 'normal';
	} catch {
		return 'normal';
	}
}

/** Tambah penghitung permintaan penutupan (angka saja; quickstart SC-004). */
function countCloseRequest(): void {
	try {
		const count = Number(localStorage.getItem(CLOSE_COUNT_KEY)) || 0;
		localStorage.setItem(CLOSE_COUNT_KEY, String(count + 1));
	} catch {
		// penyimpanan tidak tersedia: penghitung dilewati
	}
}

function scenario(): Scenario {
	try {
		const value = localStorage.getItem('mock-riwayat');
		return SCENARIOS.find((s) => s === value) ?? 'normal';
	} catch {
		return 'normal';
	}
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(resolve, ms);
		signal.addEventListener('abort', () => {
			clearTimeout(timer);
			reject(signal.reason);
		});
	});
}

function never(signal: AbortSignal): Promise<never> {
	return new Promise((_, reject) => {
		signal.addEventListener('abort', () => reject(signal.reason));
	});
}

/** Foto contoh berupa SVG sederhana (tanpa berkas eksternal). Warna hanya isi gambar contoh, bukan gaya UI. */
function samplePhoto(no: string, index: number): string {
	const hues = [18, 32, 8];
	const hue = hues[index % hues.length];
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">` +
		`<rect width="640" height="480" fill="hsl(${hue},55%,35%)"/>` +
		`<circle cx="320" cy="300" r="120" fill="hsl(${hue + 10},90%,55%)"/>` +
		`<text x="24" y="56" font-family="sans-serif" font-size="36" fill="white">${no} · foto ${index + 1}</text>` +
		`</svg>`;
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function iso(ms: number): string {
	return new Date(ms).toISOString();
}

interface MockDetail {
	readonly report_no: string;
	readonly foto_urls: string[];
	readonly waktu: string;
	readonly lat: number;
	readonly lng: number;
	readonly akurasi: number;
	readonly keterangan: string;
	readonly status: string;
	readonly main_report_no: string | null;
	readonly alasan_tolak: string | null;
	readonly catatan_admin: string | null;
	readonly petugas_polres: { nama: string } | null;
	readonly riwayat: { status: string; waktu: string }[];
	/** UC-10 */
	readonly incident_id?: string;
	readonly konfirmasi_selesai?: boolean;
}

function statusPath(status: string): string[] {
	return status === 'rejected'
		? ['received', 'rejected']
		: [...STEPS.slice(0, STEPS.indexOf(status as never) + 1)];
}

/** Waktu entri `resolved` data contoh UC-10, atau null. */
function resolvedMsOf(f: Fixture): number | null {
	if (f.resolvedAt === undefined) return null;
	return typeof f.resolvedAt === 'number'
		? baseTime - f.resolvedAt * HOUR_MS
		: Date.parse(f.resolvedAt);
}

/**
 * Riwayat tahap berjarak 2 jam dari waktu lapor. UC-10: bila `resolvedMs` diisi, tahap dihitung dari
 * waktu `resolved`; ditutup otomatis → entri `closed` = `resolved` + 72 jam.
 */
function history(
	status: string,
	reportedMs: number,
	resolvedMs: number | null = null,
	autoClosed = false
): { status: string; waktu: string }[] {
	const path = statusPath(status);
	const resolvedIndex = path.indexOf('resolved');
	const at = (i: number): number =>
		resolvedMs !== null && resolvedIndex >= 0
			? resolvedMs + (i - resolvedIndex) * 2 * HOUR_MS
			: reportedMs + i * 2 * HOUR_MS;
	return path.map((step, i) => ({
		status: step,
		waktu: iso(
			step === 'closed' && autoClosed && resolvedIndex >= 0
				? at(resolvedIndex) + AUTO_CLOSE_MS
				: at(i)
		)
	}));
}

function fixtureDetail(f: Fixture, index: number): MockDetail {
	const resolvedMs = resolvedMsOf(f);
	const resolvedIndex = statusPath(f.status).indexOf('resolved');
	const reportedMs =
		resolvedMs !== null && resolvedIndex >= 0
			? resolvedMs - resolvedIndex * 2 * HOUR_MS
			: baseTime - f.daysAgo * DAY_MS - (f.autoClosed ? AUTO_CLOSE_MS : 0);
	return {
		report_no: f.no,
		foto_urls: Array.from({ length: f.photos }, (_, i) => samplePhoto(f.no, i)),
		waktu: iso(reportedMs),
		lat: -0.0312 + index * 0.004,
		lng: 110.9876 + index * 0.003,
		akurasi: 8 + index,
		keterangan: f.description,
		status: f.status,
		main_report_no: f.main ?? null,
		alasan_tolak: f.reason ?? null,
		catatan_admin: f.note ?? null,
		petugas_polres: WITH_OFFICER.has(f.status) ? { nama: 'Bripka Andi' } : null,
		riwayat: history(f.status, reportedMs, resolvedMs, f.autoClosed ?? false),
		...(f.noIncidentId ? {} : { incident_id: `K-${f.main ?? f.no}` }),
		...(f.status === 'closed' && !f.noCloseConfirmation
			? { konfirmasi_selesai: !f.autoClosed }
			: {})
	};
}

function sessionDetails(): MockDetail[] {
	return listSessionReports().map((r) => {
		let url = sessionPhotoUrls.get(r.reportNumber);
		if (!url && r.photo) {
			url = URL.createObjectURL(r.photo);
			sessionPhotoUrls.set(r.reportNumber, url);
		}
		const reportedMs = Date.parse(r.reportedAt) || baseTime;
		return {
			report_no: r.reportNumber,
			foto_urls: [url ?? samplePhoto(r.reportNumber, 0)],
			waktu: iso(reportedMs),
			lat: r.latitude,
			lng: r.longitude,
			akurasi: r.accuracyM,
			keterangan: r.description,
			status: r.status,
			main_report_no: r.mainReportNumber === r.reportNumber ? null : r.mainReportNumber,
			alasan_tolak: null,
			catatan_admin: null,
			petugas_polres: null,
			riwayat: [{ status: 'received', waktu: iso(reportedMs) }],
			incident_id: `K-${r.mainReportNumber}`
		};
	});
}

/** UC-10: kejadian yang sudah ditutup lewat mock → status Ditutup untuk semua laporannya (BR-09). */
function withClosure(detail: MockDetail): MockDetail {
	const closed = detail.incident_id ? closedIncidents.get(detail.incident_id) : undefined;
	if (!closed || detail.status === 'closed') return detail;
	return {
		...detail,
		status: 'closed',
		riwayat: [...detail.riwayat, { status: 'closed', waktu: iso(closed.closedAt) }],
		konfirmasi_selesai: closed.confirmed
	};
}

function allDetails(): MockDetail[] {
	return [...sessionDetails(), ...FIXTURES.map(fixtureDetail)].map(withClosure);
}

function detailsFor(current: Scenario): MockDetail[] {
	if (current === 'kosong') return [];
	const subset = SUBSETS[current];
	if (subset)
		return FIXTURES.map(fixtureDetail)
			.filter((d) => subset.includes(d.report_no))
			.map(withClosure);
	return allDetails();
}

/** GET /reports/mine (contracts/get-reports-mine.md "Aturan mock"). */
export async function mockMyReports(signal: AbortSignal): Promise<MockResponse> {
	const current = scenario();
	if (current === 'lambat') return never(signal);
	await delay(500, signal);
	if (current === '401') return { status: 401, body: {} };
	if (current === 'gagal') return { status: 500, body: {} };
	return {
		status: 200,
		body: {
			data: detailsFor(current).map((d) => ({
				report_no: d.report_no,
				foto_url: d.foto_urls[0],
				waktu: d.waktu,
				status: d.status,
				main_report_no: d.main_report_no
			}))
		}
	};
}

/** GET /reports/{no} (contracts/get-report-detail.md "Aturan mock"). */
export async function mockReportDetail(no: string, signal: AbortSignal): Promise<MockResponse> {
	// UC-10: muat ulang sesudah penutupan gagal sekali (muat-ulang-gagal, 409-gagal)
	if (failNextDetail) {
		failNextDetail = false;
		await delay(500, signal);
		return { status: 500, body: {} };
	}
	const current = scenario();
	if (current === 'lambat') return never(signal);
	await delay(500, signal);
	if (current === '401') return { status: 401, body: {} };
	if (current === 'detail-gagal' && !failedDetailOnce.has(no)) {
		failedDetailOnce.add(no);
		return { status: 500, body: {} };
	}
	const detail = allDetails().find((d) => d.report_no === no);
	return detail
		? { status: 200, body: detail }
		: { status: 404, body: { message: 'Tidak ditemukan' } };
}

/**
 * POST /incidents/{id}/close (specs/010-uc10-nyatakan-selesai/contracts/post-incident-close.md "Aturan mock").
 * Kejadian berstatus Pemadaman Selesai → Ditutup dengan Konfirmasi Selesai, 200; sudah Ditutup → 409;
 * id tak dikenal → 404. Skenario `mock-selesai` mengganti jawaban (research R-12). Tanpa log.
 */
export async function mockIncidentClose(id: string, signal: AbortSignal): Promise<MockResponse> {
	countCloseRequest();
	const current = closeScenario();
	if (current === 'batas-waktu') return never(signal);
	await delay(current === 'lambat' ? SLOW_CLOSE_MS : 500, signal);
	if (current === '401') return { status: 401, body: {} };
	if (current === '403') return { status: 403, body: { message: 'Tidak berwenang' } };
	if (current === 'gagal') return { status: 500, body: {} };

	const detail = allDetails().find((d) => d.incident_id === id);
	if (!detail) return { status: 404, body: { message: 'Tidak ditemukan' } };

	if (current === '409' || current === '409-gagal') {
		// 6a: kejadian sudah ditutup otomatis oleh API sebelum permintaan tiba
		if (!closedIncidents.has(id)) {
			closedIncidents.set(id, { closedAt: Date.now(), confirmed: false });
		}
		if (current === '409-gagal') failNextDetail = true;
		return { status: 409, body: { message: 'Kejadian sudah ditutup' } };
	}
	if (detail.status !== 'resolved') {
		return { status: 409, body: { message: 'Kejadian sudah ditutup' } };
	}

	closedIncidents.set(id, { closedAt: Date.now(), confirmed: true });
	if (current === 'muat-ulang-gagal') failNextDetail = true;
	return { status: 200, body: {} };
}
