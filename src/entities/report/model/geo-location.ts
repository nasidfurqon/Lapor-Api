/** GeoLocation «entity» — class-UC-03 (domain: Lokasi). Akurasi dalam meter, apa adanya. */
export class GeoLocation {
	constructor(
		readonly latitude: number,
		readonly longitude: number,
		readonly accuracyM: number
	) {}
}
