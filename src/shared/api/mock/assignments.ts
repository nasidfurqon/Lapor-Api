/**
 * Peniru GET /assignments dan GET /incidents/{id} untuk pengembangan dan Black Box Testing UC-08
 * (specs/008-uc08-tugas-petugas/contracts/get-assignments.md, get-incident-detail.md, "Aturan mock";
 * research R-07; tasks T007).
 *
 * Peran dari token tiruan `mock-token-<hp>` (mock/login.ts). Id kejadian K-0100 dan K-0112 sama dengan
 * notifikasi tiruan UC-07, sehingga ketukan notifikasi membuka detail yang benar (FR-011).
 * Skenario lewat localStorage["mock-tugas"]: normal (bawaan) | kosong | gagal | detail-gagal | 401.
 * Data hanya di memori; tanpa log. Tanpa nomor HP pelapor (NFR-09); riwayat tanpa nama pengubah (T-11).
 */
import type { MockResponse } from './types';

type Scenario = 'normal' | 'kosong' | 'gagal' | 'detail-gagal' | '401';
const SCENARIOS: readonly Scenario[] = ['normal', 'kosong', 'gagal', 'detail-gagal', '401'];

type Status =
	'received' | 'verified' | 'assigned' | 'in_progress' | 'resolved' | 'closed' | 'rejected';

/** Urutan tetap tahap linimasa untuk membangun riwayat contoh. */
const FLOW: readonly Status[] = [
	'received',
	'verified',
	'assigned',
	'in_progress',
	'resolved',
	'closed'
];

interface Fixture {
	readonly id: string;
	readonly mainReportNo: string;
	readonly status: Status;
	readonly priority: 'darurat' | 'tidak_darurat' | null;
	/** waktu ditugaskan paling awal (T-13) */
	readonly assignedAt: string;
	readonly photos: number;
	readonly description: string;
	readonly reportedAt: string;
	readonly lat: number;
	readonly lng: number;
	readonly accuracy: number;
	readonly withdrawn: boolean;
}

/** Keterangan tepat 300 karakter (batas UC-03 BR-01; US2-6). */
const DESCRIPTION_300 = (
	'Asap tebal terlihat dari arah kebun sawit di belakang permukiman warga. Api merambat ke lahan gambut ' +
	'dan angin cukup kencang ke arah timur. Warga sudah mencoba memadamkan dengan ember tetapi api terus ' +
	'membesar. Akses jalan tanah dari simpang tiga desa dapat dilalui motor dan mobil bak terbuka saja....'
).slice(0, 300);

const BASE = { photos: 1, accuracy: 8, withdrawn: false } as const;

/** Petugas Polres (081200000102). */
const POLICE: readonly Fixture[] = [
	{
		...BASE,
		id: 'K-0100',
		mainReportNo: 'LA-0102',
		status: 'in_progress',
		priority: 'darurat',
		assignedAt: '2026-11-17T10:02:00+07:00',
		photos: 3,
		description: DESCRIPTION_300,
		reportedAt: '2026-11-17T08:40:00+07:00',
		lat: 0.0412,
		lng: 110.9874
	},
	{
		...BASE,
		id: 'K-0105',
		mainReportNo: 'LA-0012',
		status: 'assigned',
		priority: 'tidak_darurat',
		assignedAt: '2026-11-17T09:15:00+07:00',
		description: 'Asap tebal',
		reportedAt: '2026-11-17T07:55:00+07:00',
		lat: 0.0521,
		lng: 110.9612
	},
	{
		...BASE,
		id: 'K-0106',
		mainReportNo: 'LA-0106',
		status: 'resolved',
		priority: 'tidak_darurat',
		assignedAt: '2026-11-16T13:20:00+07:00',
		description: 'Lahan terbakar di tepi jalan desa',
		reportedAt: '2026-11-16T11:05:00+07:00',
		lat: 0.0123,
		lng: 111.0102
	},
	{
		...BASE,
		id: 'K-0103',
		mainReportNo: 'LA-0103',
		status: 'closed',
		priority: 'darurat',
		assignedAt: '2026-11-16T08:00:00+07:00',
		description: 'Api di semak dekat sekolah',
		reportedAt: '2026-11-16T07:10:00+07:00',
		lat: 0.0333,
		lng: 110.9455
	}
];

/** Petugas Instansi, Damkar (081200000103): kejadian yang didisposisikan. */
const AGENCY: readonly Fixture[] = [
	{ ...POLICE[0], assignedAt: '2026-11-17T09:50:00+07:00' },
	{
		...BASE,
		id: 'K-0104',
		mainReportNo: 'LA-0031',
		status: 'assigned',
		priority: null,
		assignedAt: '2026-11-18T07:30:00+07:00',
		description: '',
		reportedAt: '2026-11-18T06:45:00+07:00',
		lat: 0.0789,
		lng: 110.9333
	}
];

/** Personel Polsek (081200000104; peran Petugas Instansi). */
const POLSEK: readonly Fixture[] = [
	{
		...BASE,
		id: 'K-0111',
		mainReportNo: 'LA-0111',
		status: 'received',
		priority: 'darurat',
		assignedAt: '2026-11-19T07:05:00+07:00',
		description: 'Api membesar di lahan kosong',
		reportedAt: '2026-11-19T06:50:00+07:00',
		lat: 0.0654,
		lng: 110.9021
	},
	{
		...BASE,
		id: 'K-0112',
		mainReportNo: 'LA-0044',
		status: 'rejected',
		priority: 'darurat',
		assignedAt: '2026-11-19T08:30:00+07:00',
		description: '',
		reportedAt: '2026-11-19T08:15:00+07:00',
		lat: -0.1205,
		lng: 110.8501,
		accuracy: 12,
		withdrawn: true
	},
	{
		...BASE,
		id: 'K-0113',
		mainReportNo: 'LA-0113',
		status: 'assigned',
		priority: 'darurat',
		// penugasan Admin Polsek 06.10; disposisi 07.30 → satu entri dengan waktu paling awal (T-13)
		assignedAt: '2026-11-18T06:10:00+07:00',
		description: 'Titik api di kebun karet',
		reportedAt: '2026-11-18T05:55:00+07:00',
		lat: 0.0911,
		lng: 110.9177
	}
];

const BY_PHONE: Readonly<Record<string, readonly Fixture[]>> = {
	'081200000102': POLICE,
	'081200000103': AGENCY,
	'081200000104': POLSEK
};

/** Id yang sudah sekali gagal pada skenario detail-gagal (4d → Coba Lagi berhasil). */
const failedOnce = new Set<string>();

/** GET /assignments sesuai akun tiruan dan skenario mock-tugas. */
export async function mockAssignments(
	token: string | null,
	signal: AbortSignal
): Promise<MockResponse> {
	const scenario = currentScenario();
	await delay(500, signal);
	if (scenario === 'gagal') return { status: 500, body: {} };
	if (scenario === '401') return { status: 401, body: {} };
	if (scenario === 'kosong') return { status: 200, body: { data: [] } };

	return {
		status: 200,
		body: {
			data: fixturesFor(token).map((f) => ({
				incident_id: f.id,
				main_report_no: f.mainReportNo,
				status: f.status,
				prioritas: f.priority,
				waktu_ditugaskan: f.assignedAt
			}))
		}
	};
}

/** GET /incidents/{id}: data laporan utama saja (T-09). */
export async function mockIncidentDetail(
	incidentId: string,
	token: string | null,
	signal: AbortSignal
): Promise<MockResponse> {
	const scenario = currentScenario();
	await delay(500, signal);
	if (scenario === '401') return { status: 401, body: {} };
	if (scenario === 'detail-gagal' && !failedOnce.has(incidentId)) {
		failedOnce.add(incidentId);
		return { status: 500, body: {} };
	}

	const fixture = fixturesFor(token).find((f) => f.id === incidentId);
	if (!fixture) return { status: 404, body: { message: 'Tidak ditemukan' } };

	return {
		status: 200,
		body: {
			incident_id: fixture.id,
			main_report_no: fixture.mainReportNo,
			status: fixture.status,
			prioritas: fixture.priority,
			foto_urls: Array.from({ length: fixture.photos }, (_, i) => photoUrl(fixture.id, i)),
			waktu: fixture.reportedAt,
			lat: fixture.lat,
			lng: fixture.lng,
			akurasi: fixture.accuracy,
			keterangan: fixture.description,
			riwayat: historyFor(fixture),
			penugasan_ditarik: fixture.withdrawn
		}
	};
}

function fixturesFor(token: string | null): readonly Fixture[] {
	const phone = (token ?? '').replace('mock-token-', '');
	return Object.hasOwn(BY_PHONE, phone) ? BY_PHONE[phone] : [];
}

/** Riwayat contoh: tahap urutan tetap sampai status sekarang; Ditolak = Diterima → Ditolak. */
function historyFor(fixture: Fixture): { status: Status; waktu: string }[] {
	const start = new Date(fixture.reportedAt).getTime();
	const steps: Status[] =
		fixture.status === 'rejected'
			? ['received', 'rejected']
			: FLOW.slice(0, FLOW.indexOf(fixture.status) + 1);
	return steps.map((status, index) => ({
		status,
		waktu: isoWib(new Date(start + index * 40 * MINUTE_MS))
	}));
}

/** Gambar contoh berwarna polos (data URL SVG), tanpa jaringan. */
function photoUrl(id: string, index: number): string {
	const shades = ['#b8442a', '#7a5a3a', '#4f6b52'];
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400">` +
		`<rect width="640" height="400" fill="${shades[index % shades.length]}"/>` +
		`<text x="24" y="56" font-size="36" fill="#ffffff">${id} · foto ${index + 1}</text></svg>`;
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function currentScenario(): Scenario {
	let value: string | null = null;
	try {
		value = localStorage.getItem('mock-tugas');
	} catch {
		value = null;
	}
	return SCENARIOS.find((s) => s === value) ?? 'normal';
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

function delay(ms: number, signal: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(resolve, ms);
		signal.addEventListener('abort', () => {
			clearTimeout(timer);
			reject(signal.reason);
		});
	});
}

/** Waktu ISO 8601 dengan zona +07:00 (WIB). */
function isoWib(date: Date): string {
	const wib = new Date(date.getTime() + 7 * HOUR_MS);
	return wib
		.toISOString()
		.replace('Z', '+07:00')
		.replace(/\.\d{3}/, '');
}
