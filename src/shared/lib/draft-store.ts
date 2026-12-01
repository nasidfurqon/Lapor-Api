/**
 * DraftStore «utility» — class-UC-04. Penyimpanan draf laporan di perangkat yang bertahan setelah
 * aplikasi ditutup dan perangkat dinyalakan ulang (NFR-03). Kontrak: contracts/draft-storage.md.
 * - Metadata semua draf: @capacitor/preferences kunci `drafts` (research R-01)
 * - Foto per draf: @capacitor/filesystem Directory.Data `drafts/<deviceReportId>.jpg` (research R-02)
 * Urutan tulis/hapus: research R-03. Tanpa log (R-15).
 */
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { API_MODE } from '../config';

/** ReportDraftData «utility» — class-UC-04. Bentuk data draf antara entities/draft dan DraftStore. */
export interface ReportDraftData {
	readonly deviceReportId: string;
	readonly ownerId: string;
	readonly photo: Blob;
	readonly takenAt: Date;
	readonly latitude: number;
	readonly longitude: number;
	readonly accuracyM: number;
	readonly description: string;
}

/** DraftStorageError «utility» — class-UC-04. Draf gagal disimpan (2a). */
export class DraftStorageError extends Error {
	constructor() {
		super('');
		this.name = 'DraftStorageError';
	}
}

/** Butir metadata di Preferences (research R-14; takenAt ISO 8601). */
interface StoredDraft {
	readonly deviceReportId: string;
	readonly ownerId: string;
	readonly takenAt: string;
	readonly latitude: number;
	readonly longitude: number;
	readonly accuracyM: number;
	readonly description: string;
	readonly photoPath: string;
}

const DRAFTS_KEY = 'drafts';
const PHOTO_DIR = 'drafts';
/** Kata kunci uji 2a, hanya di mode mock (research R-04, keputusan CDR P-4). */
const STORAGE_FULL_KEYWORD = '#penuh';

function photoPath(deviceReportId: string): string {
	return `${PHOTO_DIR}/${deviceReportId}.jpg`;
}

function isStoredDraft(value: unknown): value is StoredDraft {
	if (typeof value !== 'object' || value === null) return false;
	const item = value as Record<string, unknown>;
	return (
		typeof item.deviceReportId === 'string' &&
		item.deviceReportId !== '' &&
		typeof item.ownerId === 'string' &&
		typeof item.takenAt === 'string' &&
		!Number.isNaN(new Date(item.takenAt).getTime()) &&
		typeof item.latitude === 'number' &&
		typeof item.longitude === 'number' &&
		typeof item.accuracyM === 'number' &&
		typeof item.description === 'string' &&
		typeof item.photoPath === 'string'
	);
}

/** Nilai rusak atau bukan larik → [] (contracts/draft-storage.md). */
async function readStored(): Promise<unknown[]> {
	try {
		const { value } = await Preferences.get({ key: DRAFTS_KEY });
		if (value === null) return [];
		const parsed: unknown = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

async function writeStored(items: readonly unknown[]): Promise<void> {
	await Preferences.set({ key: DRAFTS_KEY, value: JSON.stringify(items) });
}

function blobToBase64(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			const result = String(reader.result);
			resolve(result.slice(result.indexOf(',') + 1));
		};
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}

function base64ToBlob(base64: string): Blob {
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
	return new Blob([bytes], { type: 'image/jpeg' });
}

async function readPhoto(path: string): Promise<Blob> {
	const { data } = await Filesystem.readFile({ path, directory: Directory.Data });
	return data instanceof Blob ? data : base64ToBlob(data);
}

export class DraftStore {
	/** DR -> ST : save(data). Foto lalu metadata; ID sama diganti; keterangan tanpa trim. */
	async save(data: ReportDraftData): Promise<void> {
		if (API_MODE === 'mock' && data.description.startsWith(STORAGE_FULL_KEYWORD)) {
			throw new DraftStorageError();
		}

		const path = photoPath(data.deviceReportId);
		try {
			await Filesystem.writeFile({
				path,
				data: await blobToBase64(data.photo),
				directory: Directory.Data,
				recursive: true
			});
		} catch {
			throw new DraftStorageError();
		}

		try {
			const items = (await readStored()).filter(
				(item) => !isStoredDraft(item) || item.deviceReportId !== data.deviceReportId
			);
			const stored: StoredDraft = {
				deviceReportId: data.deviceReportId,
				ownerId: data.ownerId,
				takenAt: data.takenAt.toISOString(),
				latitude: data.latitude,
				longitude: data.longitude,
				accuracyM: data.accuracyM,
				description: data.description,
				photoPath: path
			};
			await writeStored([...items, stored]);
		} catch {
			try {
				await Filesystem.deleteFile({ path, directory: Directory.Data });
			} catch {
				// foto yatim tidak terlihat Warga (R-03)
			}
			throw new DraftStorageError();
		}
	}

	/** DR -> ST : listByOwner(ownerId). Hanya milik ownerId, terbaru di atas; tidak pernah melempar. */
	async listByOwner(ownerId: string): Promise<ReportDraftData[]> {
		const owned = (await readStored()).filter(
			(item): item is StoredDraft => isStoredDraft(item) && item.ownerId === ownerId
		);
		const drafts: ReportDraftData[] = [];
		for (const item of owned) {
			try {
				drafts.push({
					deviceReportId: item.deviceReportId,
					ownerId: item.ownerId,
					photo: await readPhoto(item.photoPath),
					takenAt: new Date(item.takenAt),
					latitude: item.latitude,
					longitude: item.longitude,
					accuracyM: item.accuracyM,
					description: item.description
				});
			} catch {
				// butir tanpa foto dilewati (R-03)
			}
		}
		return drafts.sort((a, b) => b.takenAt.getTime() - a.takenAt.getTime());
	}

	/** DR -> ST : remove(deviceReportId). Metadata lalu foto; galat penghapusan foto diabaikan. */
	async remove(deviceReportId: string): Promise<void> {
		const items = (await readStored()).filter(
			(item) => !isStoredDraft(item) || item.deviceReportId !== deviceReportId
		);
		await writeStored(items);
		try {
			await Filesystem.deleteFile({ path: photoPath(deviceReportId), directory: Directory.Data });
		} catch {
			// D-6
		}
	}
}

export const draftStore = new DraftStore();
