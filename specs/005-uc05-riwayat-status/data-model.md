# Data Model · UC-05 Memantau status dan riwayat laporan

> Fase 1 `/speckit-plan`. Nama kelas, atribut, dan metode **sama persis** dengan `class-UC-05.puml`. Letak berkas ada di `plan.md` "Tabel pemetaan". Konsep domain mengikuti `docs/01-requirements/domain-model.puml` dan peta `docs/aturan-diagram.md` §0.4.

## Entity

### `Report` — `entities/report` (domain: Laporan; kelas UC-03 diperluas, D-1 / R-13)

Anggota UC-03 (`deviceReportId`, `photo`, `reportedAt`, getter `location`, `description`, `reportNumber`, `incident`) tetap ada. `photo` kini `Photo | null`. Untuk laporan yang dibaca dari API:

| Atribut | Tipe | Sumber | Aturan |
|---|---|---|---|
| `reportNumber` | `string` | `report_no` | `LA-xxxx`; tidak kosong |
| `photoUrls` | `string[]` | `foto_url` (ringkasan, 1 item) / `foto_urls` (detail) | ≥ 1; kartu memakai `photoUrls[0]` (FR-002). Laporan lokal: `[]` |
| `photo` | `Photo \| null` | — | `null` (tidak ada `Blob`) |
| `deviceReportId` | `string` | — | `''` (API tidak mengirim) |
| `reportedAt` | `Date` | `waktu` | waktu lapor = waktu foto; tampil `17 Nov 2026 · 10.02 WIB` |
| `location` | `GeoLocation \| null` | `lat`, `lng`, `akurasi` | `null` pada ringkasan; terisi pada detail |
| `description` | `string` | `keterangan` | 0–300 karakter, tampil utuh (US2-4, US2-5) |
| `incident` | `Incident` | dibuat dari `status`, `main_report_no`, … | status melekat di kejadian (BR-09) |

| Metode | Aturan |
|---|---|
| `{static} fromSummary(data: ReportSummaryData)` | `Incident(status, mainReportNumber)` tanpa riwayat |
| `{static} fromDetail(data: ReportDetailData)` | membuat `StatusHistory[]`, `PoliceOfficer` (bila `policeOfficerName` ada), dan `Incident` lengkap |
| `status(): IncidentStatus` | `incident.status` |
| `isRejected(): boolean` | `incident.status === rejected` (5a) |
| `isDuplicate(): boolean` | `incident.mainReportNumber !== reportNumber` (5b; pola UC-03: laporan baru → nomor utama = nomor sendiri) |

### `Incident` — `entities/incident` (dipindah dari `entities/report`, R-02; diperluas D-5)

| Atribut | Tipe | Keterangan |
|---|---|---|
| `status` | `IncidentStatus` | dari UC-03 |
| `mainReportNumber` | `string` | dari UC-03; atribut domain "nomor laporan utama" |
| `rejectionReason` | `RejectionReason \| null` | UC-05; terisi bila `rejected` |
| `adminNote` | `string \| null` | UC-05; `""` → `null`; ditampilkan "Tidak ada catatan dari admin." bila `null` (T-08) |
| `policeOfficer` | `PoliceOfficer \| null` | UC-05; `null` pada Diterima, Terverifikasi, Ditolak → bagian petugas disembunyikan (T-06) |
| `statusHistory` | `StatusHistory[]` | UC-05; kosong pada ringkasan |

- **Konstruktor:** `Incident(status, mainReportNumber, rejectionReason?, adminNote?, policeOfficer?, statusHistory?)`. Parameter UC-05 opsional (bawaan `null` / `[]`), sehingga panggilan UC-03 tetap sah.
- **`timeline(): TimelineStep[]`** (research R-12):
  - urutan tetap `received, verified, assigned, in_progress, resolved, closed`;
  - entri `statusHistory` menjadi `done` dengan `changedAt`, dan entri terakhir menjadi `active`;
  - tahap urutan tetap yang belum terjadi menjadi `pending` (`changedAt = null`);
  - bila status `closed` atau `rejected`, tidak ada `pending`.

  | Contoh `statusHistory` | Hasil |
  |---|---|
  | [Diterima] | Diterima (active) + 5 pending (US2-3) |
  | [Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung] | 3 done + Pemadaman Berlangsung (active) + 2 pending (US2-2) |
  | [Diterima, Ditolak] | Diterima (done) + Ditolak (active), 0 pending (US4-3) |
  | 6 tahap sampai Ditutup | 5 done + Ditutup (active), 0 pending (US2-10) |

### `StatusHistory` — `entities/incident` (domain: Riwayat Status)

| Atribut | Tipe | Keterangan |
|---|---|---|
| `status` | `IncidentStatus` | — |
| `changedAt` | `Date` | atribut domain "waktu perubahan"; **tanpa** nama pengubah (T-07) |

### `PoliceOfficer` — `entities/user` (domain: Petugas Polres; `extends User`, D-6)

| Atribut | Tipe | Keterangan |
|---|---|---|
| `name` | `string` | satu-satunya data petugas yang tampil (BR-14) |

### `RejectionReason` (enum) — `shared/api/types.ts`, diekspor ulang `entities/incident` (R-08)

`wasteBurningOrControlled`, `locationMismatch`, `unclearOrNotFire`, `prank`, `other`. Label BR-13 ada di `entities/incident/config/messages.ts`. Kode API → enum di `client.ts` (`contracts/get-report-detail.md`).

### Dipakai ulang tanpa perubahan

- `GeoLocation`, `Photo` (`entities/report`).
- `ReportDraft` (`entities/draft`): `photo.takenAt` = waktu urut draf.
- `IncidentStatus` (`shared/api`).
- `User` (`entities/user`).

## Utility

| Kelas | Slice | Atribut / metode | Aturan |
|---|---|---|---|
| `HistoryItem` | features/filter-reports | `kind`, `report`, `draft`, `time`; `ofReport(report)`, `ofDraft(draft)` | `time` = `report.reportedAt` atau `draft.photo.takenAt` (D-9) |
| `HistoryItemKind` | 〃 | `report`, `draft` | — |
| `HistoryFilter` | 〃 | `kind`, `status` | `status` hanya terisi bila `kind = status` |
| `HistoryFilterKind` | 〃 | `all`, `draft`, `status` | bawaan `all` setiap tab Laporan dibuka (FR-006) |
| `ReportHistoryPages` | 〃 | `citizenHomePage`, `reportHistoryPage`, `reportDetailPage` | interface struktural (pola `DraftResendPages`) |
| `TimelineStep` | entities/incident | `status`, `changedAt`, `state` | lihat `timeline()` |
| `TimelineStepState` | 〃 | `done`, `active`, `pending` | — |
| `ReportSummaryData`, `ReportDetailData`, `StatusHistoryData` | shared/api (`types.ts`) | lihat kontrak | dibuat `ApiClient` |
| `MapLoadError` | pages/laporan-detail (`model/report-map.svelte.ts`) | — | ditolak `ReportMap.render()` bila ubin gagal |

## Aturan render (`ReportHistoryService.render()`)

| `filter.kind` | Kondisi | Pesan ke halaman |
|---|---|---|
| `all` | 0 laporan dan 0 draf | `showEmpty()` (2a) |
| `all` | lainnya | `showHistory(sortNewestFirst(laporan + draf))` |
| `draft` | 0 draf | `showNoDrafts()` |
| `draft` | lainnya | `showDraftCards(drafts)`, terbaru di atas |
| `status` | 0 laporan berstatus S | `showFilterEmpty(S)` |
| `status` | lainnya | `showHistory(sortNewestFirst(laporan berstatus S))`, tanpa draf |

Bila `loadHistory()` gagal (bukan 401): `reports` dikosongkan dan penanda privat `loadFailed = true`; daftar laporan lama tidak dipertahankan (T-05). Selama `loadFailed`, **setiap** `render()` didahului cabang 2b: `showLoadFailed()` lalu, untuk chip Semua/Draf, `showDraftCards(drafts)`. Chip status tanpa kartu (clarify sesi 5, U2; design-notes §8). `ReportHistoryPage.showDraftCards()` tidak mengganti mode `failed` (analyze U1).

## Keadaan tampilan (`$state` di model halaman)

| Halaman | Keadaan | Diubah oleh |
|---|---|---|
| `ReportHistoryPage` (`historyView`) | `mode`: `loading` \| `list` \| `drafts` \| `empty` \| `filterEmpty` \| `noDrafts` \| `failed`; `items`, `drafts`, `filterStatus`, `activeFilter` (untuk chip) | `open()`, `showLoading()`, `showHistory()`, `showDraftCards()`, `showEmpty()`, `showNoDrafts()`, `showFilterEmpty()`, `showLoadFailed()` |
| `ReportDetailPage` (`detailView`) | `mode`: `loading` \| `detail` \| `failed`; `report`, `timeline`, `mapUnavailable`, `rejection`, `mainReportNumber`, `reportNumber` (untuk Coba Lagi) | metode `ReportDetailPage` |
| `CitizenHomePage` (`recentReportsView`) | `reports: Report[]` (maks. 3), `visible` | `showRecentReports()`, `hideRecentReports()` |

Keadaan disimpan di modul (`.svelte.ts`). Karena itu kembali dari detail ke `/riwayat` mempertahankan chip dan daftar tanpa memuat ulang (FR-002a).
