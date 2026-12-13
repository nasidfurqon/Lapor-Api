/**
 * Peniru POST /reports untuk pengembangan dan Black Box Testing
 * (specs/003-uc03-kirim-laporan/contracts/post-reports.md, "Aturan mock"; research R-14).
 *
 * Kotak batas Sekadau dan jarak Haversine HANYA ada di mock ini. Aplikasi tidak menghitung
 * wilayah atau jarak 50 m sendiri; logika sebenarnya ada di API tim web (FR-016, NFR-02).
 * Data hanya di memori; tanpa log.
 * UC-04 (contracts/post-reports-resend.md): `#hilang` (tersimpan, jawaban tidak dikirim) dan
 * `#gagal-sekali` (500 sekali per device_report_id).
 * UC-05: laporan yang tersimpan di sesi ini dapat dibaca mock riwayat lewat listSessionReports().
 */
import type { MockResponse } from './types';

/** Perkiraan kotak batas Kabupaten Sekadau (hanya untuk mock). */
const SEKADAU_BOUNDS = { minLat: -0.6, maxLat: 0.45, minLng: 110.55, maxLng: 111.45 } as const;

const DUPLICATE_RADIUS_M = 50;
const EARTH_RADIUS_M = 6371000;

interface MockIncident {
	readonly mainReportNumber: string;
	readonly latitude: number;
	readonly longitude: number;
	readonly status: string;
}

const incidents: MockIncident[] = [];

/** UC-05: laporan yang dibuat mock POST /reports di sesi ini (hanya di memori, tanpa log). */
export interface MockSessionReport {
	readonly reportNumber: string;
	readonly status: string;
	readonly mainReportNumber: string;
	readonly reportedAt: string;
	readonly latitude: number;
	readonly longitude: number;
	readonly accuracyM: number;
	readonly description: string;
	readonly photo: Blob | null;
}

const sessionReports: MockSessionReport[] = [];

/** UC-05 (tasks T006): dibaca shared/api/mock/report-history.ts; perilaku POST /reports tidak berubah. */
export function listSessionReports(): readonly MockSessionReport[] {
	return sessionReports;
}
const responsesByDeviceId = new Map<string, MockResponse>();
/** UC-04 `#gagal-sekali`: device_report_id yang sudah pernah digagalkan sekali (R-13). */
const failedOnce = new Set<string>();
let lastNumber = 0;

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

function haversineM(lat1: number, lng1: number, lat2: number, lng2: number): number {
	const toRad = (deg: number) => (deg * Math.PI) / 180;
	const dLat = toRad(lat2 - lat1);
	const dLng = toRad(lng2 - lng1);
	const a =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
	return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

function nextReportNumber(): string {
	lastNumber += 1;
	return `LA-${String(lastNumber).padStart(4, '0')}`;
}

function field(form: FormData | null, name: string): string {
	const value = form?.get(name);
	return typeof value === 'string' ? value : '';
}

export async function mockReport(body: unknown, signal: AbortSignal): Promise<MockResponse> {
	const form = body instanceof FormData ? body : null;
	const description = field(form, 'keterangan');
	const deviceReportId = field(form, 'device_report_id');
	const latitude = Number(field(form, 'lat'));
	const longitude = Number(field(form, 'lng'));

	await delay(600, signal);

	if (description.startsWith('#401')) return { status: 401, body: {} };
	if (description.startsWith('#500')) return { status: 500, body: {} };
	if (description.startsWith('#422')) {
		return {
			status: 422,
			body: { message: 'Data laporan tidak valid.', errors: { foto: ['Berkas bukan gambar.'] } }
		};
	}
	if (description.startsWith('#lambat')) return never(signal);

	// Kiriman ulang dengan device_report_id sama → 200 isi lama (FR-13); diperiksa sebelum kata kunci UC-04
	const previous = responsesByDeviceId.get(deviceReportId);
	if (previous) return { status: 200, body: previous.body };

	// UC-04 US6b-3: kiriman pertama per device_report_id gagal 500, berikutnya diproses normal
	if (description.startsWith('#gagal-sekali') && !failedOnce.has(deviceReportId)) {
		failedOnce.add(deviceReportId);
		return { status: 500, body: {} };
	}

	const inside =
		latitude >= SEKADAU_BOUNDS.minLat &&
		latitude <= SEKADAU_BOUNDS.maxLat &&
		longitude >= SEKADAU_BOUNDS.minLng &&
		longitude <= SEKADAU_BOUNDS.maxLng;
	if (!inside) {
		return {
			status: 422,
			body: { code: 'out_of_area', message: 'Lokasi di luar Kabupaten Sekadau.' }
		};
	}

	const reportNumber = nextReportNumber();
	const open = incidents.find(
		(incident) =>
			haversineM(latitude, longitude, incident.latitude, incident.longitude) <= DUPLICATE_RADIUS_M
	);

	let response: MockResponse;
	if (open) {
		response = {
			status: 201,
			body: {
				report_no: reportNumber,
				status: open.status,
				is_duplicate: true,
				main_report_no: open.mainReportNumber
			}
		};
	} else {
		const status = description.startsWith('#verified') ? 'verified' : 'received';
		incidents.push({ mainReportNumber: reportNumber, latitude, longitude, status });
		response = {
			status: 201,
			body: { report_no: reportNumber, status, is_duplicate: false, main_report_no: null }
		};
	}

	responsesByDeviceId.set(deviceReportId, response);
	const created = response.body as {
		report_no: string;
		status: string;
		main_report_no: string | null;
	};
	const photo = form?.get('foto');
	sessionReports.push({
		reportNumber: created.report_no,
		status: created.status,
		mainReportNumber: created.main_report_no ?? created.report_no,
		reportedAt: field(form, 'waktu'),
		latitude,
		longitude,
		accuracyM: Number(field(form, 'akurasi')) || 0,
		description,
		photo: photo instanceof Blob ? photo : null
	});
	// UC-04 US4: laporan tersimpan tetapi jawaban hilang → batas waktu → draf (R-13)
	if (description.startsWith('#hilang')) return never(signal);
	return response;
}

function storage(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

/**
 * GET /api/areas/check tiruan (UC-03 revisi, tasks T073). Memakai SEKADAU_BOUNDS yang sama dengan
 * mock POST /reports, sehingga lencana Beranda konsisten dengan 10a mock.
 * Skenario localStorage["mock-wilayah"]: (kosong) normal | gagal → 500 | lambat → tidak menjawab.
 */
export async function mockAreaCheck(
	latitude: number,
	longitude: number,
	signal: AbortSignal
): Promise<MockResponse> {
	const scenario = storage('mock-wilayah');
	await delay(300, signal);
	if (scenario === 'lambat') return never(signal);
	if (scenario === 'gagal') return { status: 500, body: {} };
	if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return { status: 422, body: {} };
	const inside =
		latitude >= SEKADAU_BOUNDS.minLat &&
		latitude <= SEKADAU_BOUNDS.maxLat &&
		longitude >= SEKADAU_BOUNDS.minLng &&
		longitude <= SEKADAU_BOUNDS.maxLng;
	return {
		status: 200,
		body: { inside, district: inside ? { name: 'Sekadau Hilir' } : null }
	};
}
