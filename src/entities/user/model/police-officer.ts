import { User } from './user';

/**
 * PoliceOfficer «entity» — class-UC-05 (domain: Petugas Polres, §0.4; design D-6: langsung mewarisi User).
 * Satu-satunya data petugas yang ditampilkan kepada Warga adalah nama (BR-14); tanpa posisi atau kontak.
 */
export class PoliceOfficer extends User {
	/** SR -> PO : new PoliceOfficer(name) */
	constructor(readonly name: string) {
		super();
	}
}
