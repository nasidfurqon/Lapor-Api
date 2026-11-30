/**
 * Peniru POST /reports untuk pengembangan dan Black Box Testing
 * (specs/003-uc03-kirim-laporan/contracts/post-reports.md, "Aturan mock"; research R-14).
 *
 * Kotak batas Sekadau dan jarak Haversine HANYA ada di mock ini. Aplikasi tidak menghitung
 * wilayah atau jarak 50 m sendiri; logika sebenarnya ada di API tim web (FR-016, NFR-02).
 * Data hanya di memori; tanpa log.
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
const responsesByDeviceId = new Map<string, MockResponse>();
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

	const previous = responsesByDeviceId.get(deviceReportId);
	if (previous) return { status: 200, body: previous.body };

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
	return response;
}
