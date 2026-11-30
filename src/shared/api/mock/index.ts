import { mockLogin } from './login';
import { mockRegister } from './register';
import { mockReport } from './report';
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
	return Promise.resolve({ status: 404, body: { message: 'Tidak ditemukan' } });
}
