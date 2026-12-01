/**
 * Peniru POST /devices dan GET /notifications untuk pengembangan dan Black Box Testing UC-07
 * (specs/007-uc07-notifikasi/contracts/post-devices.md, get-notifications.md, "Aturan mock"; tasks T008).
 *
 * Skenario daftar lewat localStorage["mock-notifikasi"]: normal (bawaan) | kosong | galat | lambat | 401.
 * Skenario pendaftaran lewat localStorage["mock-perangkat"]: (kosong) | galat.
 * Peran ditentukan dari token sesi tiruan `mock-token-<hp>` (tabel mock/login.ts).
 * Token perangkat tidak pernah ditulis ke log (FR-012); log hanya mencatat bahwa permintaan terjadi.
 */
import type { MockResponse } from './types';

type ListScenario = 'normal' | 'kosong' | 'galat' | 'lambat' | '401';
const LIST_SCENARIOS: readonly ListScenario[] = ['normal', 'kosong', 'galat', 'lambat', '401'];

const HOUR_MS = 3600000;

/** Nomor HP akun tiruan → peran (sama dengan mock/login.ts). */
const ROLES: Readonly<Record<string, 'warga' | 'petugas_polres' | 'petugas_instansi'>> = {
	'081200000101': 'warga',
	'081200000105': 'warga',
	'081200000102': 'petugas_polres',
	'081200000103': 'petugas_instansi',
	'081200000104': 'petugas_instansi'
};

interface Fixture {
	readonly id: string;
	readonly judul: string;
	readonly isi: string;
	readonly hoursAgo: number;
	readonly jenis: string;
	readonly incident: string;
	readonly report: string | null;
}

/** Warga: laporan contoh mock riwayat (LA-0102 assigned, LA-0105 resolved, LA-0107 rejected). */
const CITIZEN: readonly Fixture[] = [
	{
		id: 'n-w-1',
		judul: 'Status laporan berubah',
		isi: 'Laporan LA-0102 kini Petugas Ditugaskan.',
		hoursAgo: 2,
		jenis: 'status_berubah',
		incident: 'K-0100',
		report: 'LA-0102'
	},
	{
		id: 'n-w-2',
		judul: 'Pemadaman selesai',
		isi: 'Laporan LA-0105 kini Pemadaman Selesai. Mohon konfirmasi bila api sudah padam.',
		hoursAgo: 5,
		jenis: 'status_berubah',
		incident: 'K-0105',
		report: 'LA-0105'
	},
	{
		id: 'n-w-3',
		judul: 'Status laporan berubah',
		isi: 'Laporan LA-0107 kini Ditolak.',
		hoursAgo: 30,
		jenis: 'status_berubah',
		incident: 'K-0107',
		report: 'LA-0107'
	}
];

const POLICE: readonly Fixture[] = [
	{
		id: 'n-p-1',
		judul: 'Penugasan baru',
		isi: 'Anda ditugaskan pada kejadian K-0100.',
		hoursAgo: 1,
		jenis: 'penugasan_polres',
		incident: 'K-0100',
		report: null
	}
];

const AGENCY: readonly Fixture[] = [
	{
		id: 'n-i-1',
		judul: 'Disposisi kejadian',
		isi: 'Kejadian K-0100 didisposisikan kepada instansi Anda.',
		hoursAgo: 1,
		jenis: 'disposisi',
		incident: 'K-0100',
		report: null
	},
	{
		id: 'n-i-2',
		judul: 'Penugasan personel Polsek',
		isi: 'Personel Polsek ditugaskan ke kejadian darurat K-0112.',
		hoursAgo: 6,
		jenis: 'penugasan_polsek',
		incident: 'K-0112',
		report: null
	},
	{
		id: 'n-i-3',
		judul: 'Penugasan ditarik',
		isi: 'Penugasan pada kejadian K-0112 ditarik karena laporan ditolak.',
		hoursAgo: 4,
		jenis: 'penarikan',
		incident: 'K-0112',
		report: null
	}
];

function storage(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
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

/** Waktu ISO 8601 dengan zona +07:00 (WIB). */
function isoWib(date: Date): string {
	const wib = new Date(date.getTime() + 7 * HOUR_MS);
	return wib
		.toISOString()
		.replace('Z', '+07:00')
		.replace(/\.\d{3}/, '');
}

let registrations = 0;

/** POST /devices → 204; mock-perangkat=galat → 500 (US7-5). */
export async function mockRegisterDevice(signal: AbortSignal): Promise<MockResponse> {
	await delay(300, signal);
	if (storage('mock-perangkat') === 'galat') return { status: 500, body: {} };
	registrations += 1;
	// Untuk US7-1 – US7-3 ("log API tiruan"); tanpa token perangkat (FR-012)
	console.info(`[mock] POST /devices tercatat (${registrations})`);
	return { status: 204, body: {} };
}

/** GET /notifications sesuai peran akun tiruan dan skenario mock-notifikasi. */
export async function mockNotifications(
	token: string | null,
	signal: AbortSignal
): Promise<MockResponse> {
	const value = storage('mock-notifikasi');
	const scenario = LIST_SCENARIOS.find((s) => s === value) ?? 'normal';

	if (scenario === 'lambat') return never(signal);
	await delay(500, signal);
	if (scenario === 'galat') return { status: 500, body: {} };
	if (scenario === '401') return { status: 401, body: {} };
	if (scenario === 'kosong') return { status: 200, body: { data: [] } };

	const phone = (token ?? '').replace('mock-token-', '');
	const role = Object.hasOwn(ROLES, phone) ? ROLES[phone] : null;
	const fixtures =
		role === 'warga' ? CITIZEN : role === 'petugas_polres' ? POLICE : role ? AGENCY : [];
	const now = Date.now();

	return {
		status: 200,
		body: {
			data: fixtures.map((f) => ({
				id: f.id,
				judul: f.judul,
				isi: f.isi,
				waktu: isoWib(new Date(now - f.hoursAgo * HOUR_MS)),
				jenis: f.jenis,
				incident_id: f.incident,
				report_no: f.report,
				recipient_id: `mock-user-${phone}`
			}))
		}
	};
}
