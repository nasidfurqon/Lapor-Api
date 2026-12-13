/**
 * ReportSubmissionService «control» — class-UC-03 (robustness C6, C6a, C7, C7k, 9a, *a).
 * Mengirim satu Report dan memetakan balikan ke SubmitOutcome, tanpa menyentuh layar,
 * sehingga dapat dipakai ulang UC-04. Urutan = sequence-UC-03 langkah 8–10.
 */
import { Incident } from '#entities/incident';
import { SubmitOutcome, SubmitOutcomeKind, type Report } from '#entities/report';
import { ApiError, NetworkError, OutOfAreaError, type ApiClient } from '#shared/api';
import type { NetworkStatus, PhotoCompressor } from '#shared/lib';

export class ReportSubmissionService {
	constructor(
		private readonly api: ApiClient,
		private readonly network: NetworkStatus,
		private readonly compressor: PhotoCompressor
	) {}

	async submit(report: Report): Promise<SubmitOutcome> {
		// 8 / 8a: diperiksa sebelum apa pun dikirim
		const fieldErrors = report.validate();
		if (fieldErrors.length > 0) return new SubmitOutcome(SubmitOutcomeKind.invalid, fieldErrors);

		// 9a sebelum mengirim
		if (!(await this.network.isOnline())) return new SubmitOutcome(SubmitOutcomeKind.offline);

		// UC-05 D-1: photo null hanya untuk laporan dari API (tidak pernah dikirim) → seperti respons tak terduga
		const photo = report.photo;
		if (photo === null) return new SubmitOutcome(SubmitOutcomeKind.failed);

		try {
			// 7
			const compressedPhoto = await this.compressor.compress(photo);
			const data = report.toSubmissionData(compressedPhoto);
			const result = await this.api.postReport(data);

			// 10 / 10b
			const incident = new Incident(result.status, result.mainReportNumber);
			report.markSent(result.reportNumber, incident);
			const kind = result.isDuplicate ? SubmitOutcomeKind.duplicate : SubmitOutcomeKind.sent;
			return new SubmitOutcome(kind, [], report);
		} catch (error) {
			// 9a saat mengirim: gagal terhubung / batas waktu habis
			if (error instanceof NetworkError) return new SubmitOutcome(SubmitOutcomeKind.offline);
			// 10a
			if (error instanceof OutOfAreaError) return new SubmitOutcome(SubmitOutcomeKind.outOfArea);
			// *a: handler UC-02 sudah dipanggil ApiClient
			if (error instanceof ApiError && error.status === 401) {
				return new SubmitOutcome(SubmitOutcomeKind.sessionExpired);
			}
			// 10c: validasi API, galat server (termasuk 403, analyze K1), respons tak terduga
			return new SubmitOutcome(SubmitOutcomeKind.failed);
		}
	}
}
