/**
 * HomeLocationPages «utility» — class-UC-03 revisi (clarify 2026-12-02; design D-11, pola P-1).
 * CitizenHomePage disuntikkan lapisan app sebagai interface struktural (features tidak mengimpor pages).
 */
import type { GeoLocation } from '#entities/report';

/** CitizenHomePage «boundary» (S3) — tampilan lokasi dan wilayah di atas tombol LAPOR (FR-019, FR-020). */
export interface CitizenHomeLocationView {
	showLocationPrompt(): void;
	hideLocationPrompt(): void;
	showLocating(): void;
	showLocation(location: GeoLocation): void;
	showOutsideArea(): void;
	showLocationDenied(): void;
	showLocationUnavailable(): void;
}

export interface HomeLocationPages {
	readonly citizenHomePage: CitizenHomeLocationView;
}
