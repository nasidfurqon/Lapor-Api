import { mockLogin, mockProfileOf, mockRoleOf } from './login';
import { mockRegister } from './register';
import { mockAreaCheck, mockReport } from './report';
import { mockIncidentClose, mockMyReports, mockReportDetail } from './report-history';
import { mockNotifications, mockRegisterDevice } from './notifications';
import { mockAssignments, mockIncidentDetail, mockPatchIncidentStatus } from './assignments';
import type { MockResponse } from './types';

export type { MockResponse } from './types';

/**
 * Pemilih handler API tiruan (VITE_API_MODE=mock, research R-08).
 *
 * Rute dan format mengikuti API tim web (`/api/...`, docs/03-api/kesesuaian-api-web.md). Handler
 * per UC di berkas lain tetap memakai bentuk kontrak lama (specs/00x/contracts) beserta skenario
 * BBT-nya; berkas ini menerjemahkan permintaan web → bentuk lama dan balikan lama → bentuk web.
 * `token` = token sesi (null untuk masuk/daftar), agar mock tahu peran akun.
 */
export async function handleMockRequest(
	method: string,
	path: string,
	body: unknown,
	signal: AbortSignal,
	token: string | null = null
): Promise<MockResponse> {
	if (method === 'POST' && path === '/api/auth/register') return register(body, signal);
	if (method === 'POST' && path === '/api/auth/login') return login(body, signal);
	if (method === 'GET' && path.startsWith('/api/areas/check')) {
		const query = new URLSearchParams(path.slice(path.indexOf('?') + 1));
		const res = await mockAreaCheck(Number(query.get('lat')), Number(query.get('lng')), signal);
		return res.status === 200 ? res : fail(res.status, res.body);
	}
	if (method === 'GET' && path === '/api/auth/me') {
		const res = await mockProfileOf(token, signal);
		return res.status === 200 ? res : fail(res.status, res.body);
	}
	if (method === 'POST' && path === '/api/reports') return submitReport(body, signal);
	if (method === 'GET' && path === '/api/reports/mine') return myReports(signal);
	if (method === 'POST' && path === '/api/devices') return mockRegisterDevice(signal);
	if (method === 'GET' && path === '/api/notifications') return notifications(token, signal);
	if (method === 'GET' && path === '/api/assignments') return assignments(token, signal);

	const action = /^\/api\/reports\/([^/]+)(?:\/(status|close))?$/.exec(path);
	if (action) {
		const id = decodeURIComponent(action[1]);
		if (method === 'POST' && action[2] === 'close') return closeReport(id, signal);
		if (method === 'POST' && action[2] === 'status') return changeStatus(id, body, token, signal);
		if (method === 'GET' && action[2] === undefined) return reportDetail(id, token, signal);
	}
	return fail(404, {});
}

// ---------- bentuk galat web ----------

const ERROR_CODES: Readonly<Record<number, string>> = {
	401: 'UNAUTHENTICATED',
	403: 'FORBIDDEN',
	404: 'NOT_FOUND',
	409: 'CONFLICT',
	422: 'VALIDATION_ERROR',
	500: 'INTERNAL_ERROR'
};

/** Kunci isian kontrak lama → kunci `fields` API web. */
const FIELD_NAMES: Readonly<Record<string, string>> = {
	nama: 'name',
	no_hp: 'phoneNumber',
	alamat: 'address',
	kata_sandi: 'password',
	foto: 'photo',
	keterangan: 'description'
};

function fail(status: number, oldBody: unknown, code?: string): MockResponse {
	const old = (oldBody ?? {}) as { message?: unknown; errors?: Record<string, unknown> };
	let fields: Record<string, string> | undefined;
	if (old.errors && typeof old.errors === 'object') {
		fields = {};
		for (const [key, value] of Object.entries(old.errors)) {
			const first = Array.isArray(value) ? value[0] : value;
			if (typeof first === 'string') fields[FIELD_NAMES[key] ?? key] = first;
		}
	}
	return {
		status,
		body: {
			error: {
				code: code ?? ERROR_CODES[status] ?? 'INTERNAL_ERROR',
				message: typeof old.message === 'string' ? old.message : '',
				...(fields ? { fields } : {})
			}
		}
	};
}

const ok = (status: number) => status >= 200 && status < 300;
const upper = (value: unknown) => (typeof value === 'string' ? value.toUpperCase() : value);
const record = (value: unknown) => (value ?? {}) as Record<string, unknown>;

// ---------- UC-01, UC-02 ----------

async function register(body: unknown, signal: AbortSignal): Promise<MockResponse> {
	const b = record(body);
	const res = await mockRegister(
		{ nama: b.name, no_hp: b.phoneNumber, alamat: b.address, kata_sandi: b.password },
		signal
	);
	if (ok(res.status)) {
		return {
			status: res.status,
			body: { user: { id: `mock-user-${String(b.phoneNumber)}`, role: 'CITIZEN' } }
		};
	}
	return fail(res.status, res.body, res.status === 409 ? 'ALREADY_REGISTERED' : undefined);
}

const ROLES: Readonly<Record<string, string>> = {
	warga: 'CITIZEN',
	petugas_polres: 'POLICE_OFFICER',
	petugas_instansi: 'AGENCY_OFFICER',
	admin: 'ADMIN',
	admin_polres: 'ADMIN',
	admin_polsek: 'SECTOR_ADMIN'
};

async function login(body: unknown, signal: AbortSignal): Promise<MockResponse> {
	const b = record(body);
	const res = await mockLogin({ no_hp: b.phoneNumber, kata_sandi: b.password }, signal);
	if (ok(res.status)) {
		const old = record(res.body);
		const peran = typeof old.peran === 'string' ? old.peran : '';
		return {
			status: 200,
			body: {
				token: old.token,
				expiresAt: new Date(Date.now() + 12 * 3600_000).toISOString(),
				user: { id: old.user_id, name: '', role: ROLES[peran] ?? peran }
			}
		};
	}
	if (res.status === 401) {
		return fail(401, { message: 'Nomor HP atau kata sandi salah' }, 'INVALID_CREDENTIALS');
	}
	if (res.status === 423) return fail(403, {}, 'ACCOUNT_INACTIVE');
	if (res.status === 403) return fail(403, {}, 'CHANNEL_NOT_ALLOWED');
	return fail(res.status, res.body);
}

// ---------- UC-03, UC-04 ----------

const REPORT_FIELDS: Readonly<Record<string, string>> = {
	photo: 'foto',
	deviceLat: 'lat',
	deviceLng: 'lng',
	gpsAccuracy: 'akurasi',
	reportedAt: 'waktu',
	description: 'keterangan',
	clientId: 'device_report_id'
};

async function submitReport(body: unknown, signal: AbortSignal): Promise<MockResponse> {
	const form = new FormData();
	if (body instanceof FormData) {
		for (const [key, value] of body.entries()) form.append(REPORT_FIELDS[key] ?? key, value);
	}
	const res = await mockReport(form, signal);
	if (ok(res.status)) {
		const old = record(res.body);
		const main = typeof old.main_report_no === 'string' ? old.main_report_no : null;
		return {
			status: res.status,
			body: {
				message: '',
				report: {
					id: old.report_no,
					reportNumber: old.report_no,
					status: upper(old.status),
					incidentId: `K-${main ?? String(old.report_no)}`,
					isDuplicate: old.is_duplicate === true,
					primaryReportNumber: main
				}
			}
		};
	}
	if (res.status === 422 && record(res.body).code === 'out_of_area') {
		return fail(422, res.body, 'OUTSIDE_SERVICE_AREA');
	}
	return fail(res.status, res.body);
}

// ---------- UC-05, UC-10 (Warga) ----------

/** id laporan → id kejadian kontrak lama, dicatat saat detail dibaca (untuk tutup laporan) */
const incidentOfReport = new Map<string, string>();

async function myReports(signal: AbortSignal): Promise<MockResponse> {
	const res = await mockMyReports(signal);
	if (!ok(res.status)) return fail(res.status, res.body);
	const data = record(res.body).data;
	if (!Array.isArray(data)) return { status: res.status, body: {} };
	return {
		status: res.status,
		body: {
			reports: data.map((item) => {
				const r = record(item);
				const main = typeof r.main_report_no === 'string' ? r.main_report_no : null;
				return {
					id: r.report_no,
					reportNumber: r.report_no,
					reportedAt: r.waktu,
					photoUrl: r.foto_url,
					status: upper(r.status),
					isDuplicate: main !== null && main !== r.report_no,
					primaryReportNumber: main
				};
			})
		}
	};
}

const REJECTION_CODES: Readonly<Record<string, string>> = {
	pembakaran_terkendali: 'CONTROLLED_BURNING',
	lokasi_tidak_sesuai: 'LOCATION_MISMATCH',
	foto_tidak_jelas: 'UNCLEAR_PHOTO',
	laporan_iseng: 'PRANK',
	lainnya: 'OTHER'
};
const AUTO_CLOSE_NOTE = 'Ditutup otomatis setelah 3 hari tanpa konfirmasi Warga';

function reportDetail(
	id: string,
	token: string | null,
	signal: AbortSignal
): Promise<MockResponse> {
	return mockRoleOf(token) === 'warga'
		? citizenDetail(id, signal)
		: officerDetail(id, token, signal);
}

async function citizenDetail(id: string, signal: AbortSignal): Promise<MockResponse> {
	const res = await mockReportDetail(id, signal);
	if (!ok(res.status)) return fail(res.status, res.body);
	const r = record(res.body);
	if (typeof r.incident_id === 'string') incidentOfReport.set(id, r.incident_id);
	const photos = Array.isArray(r.foto_urls) ? r.foto_urls : [];
	const main = typeof r.main_report_no === 'string' ? r.main_report_no : null;
	const isDuplicate = main !== null && main !== r.report_no;
	const reason = typeof r.alasan_tolak === 'string' ? r.alasan_tolak : null;
	const officer = r.petugas_polres ? record(r.petugas_polres) : null;
	const history = Array.isArray(r.riwayat) ? r.riwayat.map(record) : [];
	return {
		status: res.status,
		body: {
			report: {
				id: r.report_no,
				reportNumber: r.report_no,
				status: upper(r.status),
				// API web: satu foto per laporan
				photoUrl: photos[0],
				latitude: r.lat,
				longitude: r.lng,
				// diminta ke tim web (temuan C2)
				gpsAccuracy: r.akurasi,
				reportedAt: r.waktu,
				description: r.keterangan,
				isDuplicate,
				primaryReportNumber: isDuplicate ? main : null,
				rejection: reason
					? { code: REJECTION_CODES[reason] ?? reason, reason: '', note: r.catatan_admin ?? null }
					: null,
				history: history.map((h) => ({
					status: upper(h.status),
					createdAt: h.waktu,
					actorName: null,
					note: h.status === 'closed' && r.konfirmasi_selesai === false ? AUTO_CLOSE_NOTE : null
				})),
				handlingOfficer: officer ? { name: officer.nama } : null,
				canClose: r.status === 'resolved'
			},
			hotspots: null
		}
	};
}

async function closeReport(id: string, signal: AbortSignal): Promise<MockResponse> {
	const res = await mockIncidentClose(incidentOfReport.get(id) ?? `K-${id}`, signal);
	if (ok(res.status)) {
		return { status: 200, body: { message: '', report: { id, status: 'CLOSED' } } };
	}
	return fail(res.status, res.body, res.status === 409 ? 'ALREADY_CLOSED' : undefined);
}

// ---------- UC-07 ----------

async function notifications(token: string | null, signal: AbortSignal): Promise<MockResponse> {
	const res = await mockNotifications(token, signal);
	if (!ok(res.status)) return fail(res.status, res.body);
	const data = record(res.body).data;
	if (!Array.isArray(data)) return { status: res.status, body: {} };
	return {
		status: res.status,
		body: {
			notifications: data.map((item) => {
				const n = record(item);
				return {
					id: n.id,
					// Warga: laporan miliknya; Petugas: laporan utama kejadian (id kejadian mock)
					reportId: n.report_no || n.incident_id,
					title: n.judul,
					body: n.isi,
					isRead: false,
					createdAt: n.waktu
				};
			})
		}
	};
}

// ---------- UC-08, UC-09 (Petugas) ----------

const PRIORITIES: Readonly<Record<string, string>> = {
	darurat: 'EMERGENCY',
	tidak_darurat: 'NON_EMERGENCY'
};

async function assignments(token: string | null, signal: AbortSignal): Promise<MockResponse> {
	const res = await mockAssignments(token, signal);
	if (!ok(res.status)) return fail(res.status, res.body);
	const data = record(res.body).data;
	if (!Array.isArray(data)) return { status: res.status, body: {} };
	return {
		status: res.status,
		body: {
			assignments: data.map((item) => {
				const a = record(item);
				return {
					incidentId: a.incident_id,
					// id kejadian mock dipakai sebagai id laporan utama
					reportId: a.incident_id,
					reportNumber: a.main_report_no,
					status: upper(a.status),
					priority: PRIORITIES[String(a.prioritas)] ?? null,
					assignedAt: a.waktu_ditugaskan
				};
			})
		}
	};
}

function toOfficerDetail(oldBody: unknown, token: string | null): unknown {
	const d = record(oldBody);
	const photos = Array.isArray(d.foto_urls) ? d.foto_urls : [];
	const history = Array.isArray(d.riwayat) ? d.riwayat.map(record) : [];
	const priority = PRIORITIES[String(d.prioritas)];
	const userId = `mock-user-${(token ?? '').replace('mock-token-', '')}`;
	return {
		report: {
			id: d.incident_id,
			reportNumber: d.main_report_no,
			status: upper(d.status),
			photoUrl: photos[0],
			latitude: d.lat,
			longitude: d.lng,
			gpsAccuracy: d.akurasi,
			reportedAt: d.waktu,
			description: d.keterangan,
			incident: { id: d.incident_id },
			isDuplicate: false,
			primaryReport: null,
			history: history.map((h) => ({
				type: 'STATUS',
				status: upper(h.status),
				createdAt: h.waktu
			})),
			priority: priority ? { value: priority } : null,
			sectorPersonnel:
				d.penugasan_ditarik === true ? [{ id: userId, withdrawnAt: new Date().toISOString() }] : []
		},
		hotspots: null
	};
}

async function officerDetail(
	id: string,
	token: string | null,
	signal: AbortSignal
): Promise<MockResponse> {
	const res = await mockIncidentDetail(id, token, signal);
	if (!ok(res.status)) return fail(res.status, res.body);
	return { status: res.status, body: toOfficerDetail(res.body, token) };
}

async function changeStatus(
	id: string,
	body: unknown,
	token: string | null,
	signal: AbortSignal
): Promise<MockResponse> {
	const next = String(record(body).nextStatus ?? '').toLowerCase();
	const res = await mockPatchIncidentStatus(id, { status: next }, token, signal);
	if (ok(res.status)) {
		return { status: 200, body: { message: '', report: { id, status: next.toUpperCase() } } };
	}
	const code =
		res.status === 409 ? 'INVALID_TRANSITION' : res.status === 403 ? 'NOT_ASSIGNED' : undefined;
	return fail(res.status, res.body, code);
}
