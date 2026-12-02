/**
 * Peniru POST /auth/login untuk pengembangan dan Black Box Testing
 * (specs/002-uc02-masuk/contracts/post-auth-login.md, "Aturan mock").
 * Tidak menulis log dan tidak menyimpan kata sandi.
 */
import type { MockResponse } from './types';

const CORRECT_PASSWORD = 'sandi1234';

/** Nomor HP → respons bila kata sandi benar. */
const ACCOUNTS: Readonly<Record<string, MockResponse>> = {
	'081200000101': ok('081200000101', 'warga'),
	// Akun Warga kedua untuk uji draf per akun (UC-04 US2-6, US2-7)
	'081200000105': ok('081200000105', 'warga'),
	'081200000102': ok('081200000102', 'petugas_polres'),
	'081200000103': ok('081200000103', 'petugas_instansi'),
	'081200000104': ok('081200000104', 'petugas_instansi'),
	'081200000423': { status: 423, body: {} },
	'081200000403': { status: 403, body: {} },
	'081200000413': { status: 403, body: {} },
	'081200000201': ok('081200000201', 'admin_polres'),
	'081200000202': ok('081200000202', ''),
	'081200000203': ok('081200000203', 'operator')
};

function ok(phone: string, role: string): MockResponse {
	return {
		status: 200,
		body: { token: `mock-token-${phone}`, peran: role, user_id: `mock-user-${phone}` }
	};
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

export async function mockLogin(body: unknown, signal: AbortSignal): Promise<MockResponse> {
	const data = (body as Record<string, unknown> | null) ?? {};
	const phone = String(data.no_hp ?? '');
	const password = String(data.kata_sandi ?? '');

	await delay(400, signal);

	if (phone === '081200000408') return never(signal);
	if (phone === '081200000500') return { status: 500, body: {} };

	const account = Object.hasOwn(ACCOUNTS, phone) ? ACCOUNTS[phone] : undefined;
	if (account && password === CORRECT_PASSWORD) return account;
	return { status: 401, body: {} };
}

/** Peran (`peran` lama) dari token tiruan `mock-token-<hp>`; nomor di luar daftar = Warga hasil pendaftaran mock. */
export function mockRoleOf(token: string | null): string {
	const phone = (token ?? '').replace('mock-token-', '');
	const account = Object.hasOwn(ACCOUNTS, phone) ? ACCOUNTS[phone] : undefined;
	const peran = (account?.body as { peran?: unknown } | undefined)?.peran;
	return typeof peran === 'string' ? peran : 'warga';
}
