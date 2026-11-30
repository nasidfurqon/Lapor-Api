/**
 * Peniru POST /auth/register untuk pengembangan dan Black Box Testing
 * (specs/001-uc01-daftar-akun/contracts/post-auth-register.md, "Aturan mock").
 * Tidak menulis log dan tidak menyimpan kata sandi.
 */
import type { MockResponse } from './types';

const registeredPhones = new Set<string>();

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

export async function mockRegister(body: unknown, signal: AbortSignal): Promise<MockResponse> {
	const phone = String((body as Record<string, unknown> | null)?.no_hp ?? '');

	await delay(400, signal);

	if (phone === '081200000408') return never(signal);
	if (phone === '081200000409' || registeredPhones.has(phone)) return { status: 409, body: {} };
	if (phone === '081200000422') {
		return {
			status: 422,
			body: {
				message: 'Data pendaftaran tidak valid',
				errors: { no_hp: ['Format nomor HP tidak sesuai'] }
			}
		};
	}
	if (phone === '081200000423') {
		return { status: 422, body: { message: 'Data pendaftaran tidak valid' } };
	}
	if (phone === '081200000424') return { status: 422, body: {} };
	if (phone === '081200000500') return { status: 500, body: {} };

	registeredPhones.add(phone);
	return { status: 201, body: {} };
}
