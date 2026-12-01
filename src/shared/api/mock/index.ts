import { mockLogin } from './login';
import { mockRegister } from './register';
import { mockReport } from './report';
import { mockMyReports, mockReportDetail } from './report-history';
import type { MockResponse } from './types';

export type { MockResponse } from './types';

/** Pemilih handler API tiruan (VITE_API_MODE=mock, research R-08). */
export function handleMockRequest(
	method: string,
	path: string,
	body: unknown,
	signal: AbortSignal
): Promise<MockResponse> {
	if (method === 'POST' && path === '/auth/register') return mockRegister(body, signal);
	if (method === 'POST' && path === '/auth/login') return mockLogin(body, signal);
	if (method === 'POST' && path === '/reports') return mockReport(body, signal);
	// UC-05 (contracts/get-reports-mine.md, get-report-detail.md)
	if (method === 'GET' && path === '/reports/mine') return mockMyReports(signal);
	if (method === 'GET' && path.startsWith('/reports/')) {
		return mockReportDetail(decodeURIComponent(path.slice('/reports/'.length)), signal);
	}
	return Promise.resolve({ status: 404, body: { message: 'Tidak ditemukan' } });
}
