import { mockLogin } from './login';
import { mockRegister } from './register';
import { mockReport } from './report';
import { mockIncidentClose, mockMyReports, mockReportDetail } from './report-history';
import { mockNotifications, mockRegisterDevice } from './notifications';
import { mockAssignments, mockIncidentDetail, mockPatchIncidentStatus } from './assignments';
import type { MockResponse } from './types';

export type { MockResponse } from './types';

/**
 * Pemilih handler API tiruan (VITE_API_MODE=mock, research R-08).
 * UC-07 (T007): `token` = token sesi (null untuk masuk/daftar), agar mock tahu peran akun.
 */
export function handleMockRequest(
	method: string,
	path: string,
	body: unknown,
	signal: AbortSignal,
	token: string | null = null
): Promise<MockResponse> {
	if (method === 'POST' && path === '/auth/register') return mockRegister(body, signal);
	if (method === 'POST' && path === '/auth/login') return mockLogin(body, signal);
	if (method === 'POST' && path === '/reports') return mockReport(body, signal);
	// UC-05 (contracts/get-reports-mine.md, get-report-detail.md)
	if (method === 'GET' && path === '/reports/mine') return mockMyReports(signal);
	if (method === 'GET' && path.startsWith('/reports/')) {
		return mockReportDetail(decodeURIComponent(path.slice('/reports/'.length)), signal);
	}
	// UC-07 (contracts/post-devices.md, get-notifications.md)
	if (method === 'POST' && path === '/devices') return mockRegisterDevice(signal);
	if (method === 'GET' && path === '/notifications') return mockNotifications(token, signal);
	// UC-08 (contracts/get-assignments.md, get-incident-detail.md)
	if (method === 'GET' && path === '/assignments') return mockAssignments(token, signal);
	// UC-10 (contracts/post-incident-close.md) — sebelum rute /incidents/ lain
	if (method === 'POST' && path.startsWith('/incidents/') && path.endsWith('/close')) {
		const id = path.slice('/incidents/'.length, -'/close'.length);
		return mockIncidentClose(decodeURIComponent(id), signal);
	}
	// UC-09 (contracts/patch-incident-status.md) — sebelum rute GET /incidents/
	if (method === 'PATCH' && path.startsWith('/incidents/') && path.endsWith('/status')) {
		const id = path.slice('/incidents/'.length, -'/status'.length);
		return mockPatchIncidentStatus(decodeURIComponent(id), body, token, signal);
	}
	if (method === 'GET' && path.startsWith('/incidents/')) {
		return mockIncidentDetail(decodeURIComponent(path.slice('/incidents/'.length)), token, signal);
	}
	return Promise.resolve({ status: 404, body: { message: 'Tidak ditemukan' } });
}
