/**
 * HomeLocationService «control» — class-UC-03 revisi (robustness: Tampilkan penjelasan izin lokasi,
 * Ambil lokasi beranda, Periksa wilayah; clarify 2026-12-02; design D-11 s.d. D-16).
 * Urutan = sequence-UC-03 langkah 1–2 (lokasi dan wilayah di Beranda Warga) dan langkah 3 (checkBeforeReport).
 * Wilayah hanya dari API (FR-016). Lokasi hanya di memori; koordinat tidak ditulis ke log (constitution VI).
 */
import { GeoLocation } from '#entities/report';
import type { ApiClient } from '#shared/api';
import {
	PermissionState,
	type DevicePermissions,
	type LocationProvider,
	type PermissionPromptStore
} from '#shared/lib';
import type { HomeLocationPages } from './home-location-pages';
import { ReportReadiness } from './report-readiness';

/** Batas waktu pencarian lokasi Beranda, sama dengan 5a (30 detik). */
const LOCATION_TIMEOUT_MS = 30000;

export class HomeLocationService {
	private location: GeoLocation | null = null;
	private outsideArea = false;
	private permissionDenied = false;
	private pending: Promise<void> | null = null;
	/** penyelesai Promise promptIfFirstTime() saat Lanjutkan ditekan (design D-12) */
	private finishPrompt: (() => void) | null = null;

	constructor(
		private readonly pages: HomeLocationPages,
		private readonly permissions: DevicePermissions,
		private readonly locationProvider: LocationProvider,
		private readonly api: Pick<ApiClient, 'checkArea'>,
		private readonly store: PermissionPromptStore
	) {}

	/**
	 * CH -> HLS : promptIfFirstTime() — FR-019. Selesai setelah Warga menekan Lanjutkan dan dialog sistem
	 * tertutup, sehingga rute dapat menampilkan penjelasan izin notifikasi sesudahnya (D-12).
	 */
	async promptIfFirstTime(): Promise<void> {
		// HLS -> PPL : wasAsked()
		if (await this.store.wasAsked()) return;
		// HLS -> CH : showLocationPrompt()
		this.pages.citizenHomePage.showLocationPrompt();
		await new Promise<void>((resolve) => {
			this.finishPrompt = resolve;
		});
	}

	/** CH -> HLS : continueRequest() — tombol Lanjutkan */
	async continueRequest(): Promise<void> {
		try {
			// HLS -> PPL : markAsked(); HLS -> PM : requestLocation()
			await this.store.markAsked();
			await this.permissions.requestLocation();
		} finally {
			// HLS -> CH : hideLocationPrompt()
			this.pages.citizenHomePage.hideLocationPrompt();
			this.finishPrompt?.();
			this.finishPrompt = null;
		}
	}

	/** CH -> HLS : loadLocation() — Beranda dibuka atau ditarik (FR-019, FR-020) */
	loadLocation(): Promise<void> {
		this.pending ??= this.locate().finally(() => {
			this.pending = null;
		});
		return this.pending;
	}

	/** RS -> HLS : checkBeforeReport() — LAPOR ditekan (FR-021, D-14) */
	async checkBeforeReport(): Promise<ReportReadiness> {
		// menunggu pencarian yang sedang berjalan
		if (this.pending) await this.pending;
		if (this.permissionDenied) return ReportReadiness.permissionDenied;
		// lokasi belum didapat → coba sekali lagi
		if (this.location === null) await this.loadLocation();
		if (this.permissionDenied) return ReportReadiness.permissionDenied;
		if (this.location === null) return ReportReadiness.locationUnavailable;
		if (this.outsideArea) return ReportReadiness.outsideArea;
		return ReportReadiness.ready;
	}

	private async locate(): Promise<void> {
		this.outsideArea = false;
		// HLS -> PM : checkLocation()
		const state = await this.permissions.checkLocation();
		if (state !== PermissionState.granted) {
			this.permissionDenied = true;
			this.location = null;
			// HLS -> CH : showLocationDenied() — "Izin lokasi belum diberikan."
			this.pages.citizenHomePage.showLocationDenied();
			return;
		}
		this.permissionDenied = false;
		// HLS -> CH : showLocating() — "Mencari lokasi…"
		this.pages.citizenHomePage.showLocating();
		try {
			// HLS -> LOC : getCurrentLocation(30000)
			const reading = await this.locationProvider.getCurrentLocation(LOCATION_TIMEOUT_MS);
			// HLS -> G : new GeoLocation(...)
			this.location = new GeoLocation(reading.latitude, reading.longitude, reading.accuracyM);
		} catch {
			// LocationUnavailableError: GPS mati / 30 detik
			this.location = null;
			this.pages.citizenHomePage.showLocationUnavailable();
			return;
		}
		// HLS -> CH : showLocation(location)
		this.pages.citizenHomePage.showLocation(this.location);
		try {
			// HLS -> API : checkArea(location) — wilayah ditentukan API (FR-016)
			const area = await this.api.checkArea(this.location);
			if (!area.inside) {
				this.outsideArea = true;
				// HLS -> CH : showOutsideArea() — lencana "Di luar wilayah Sekadau"
				this.pages.citizenHomePage.showOutsideArea();
			}
		} catch {
			// jaringan / galat API / 401 (sudah ditangani handler *a): tanpa lencana (FR-020)
			this.outsideArea = false;
		}
	}
}
