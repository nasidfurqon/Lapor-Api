# Data Model · UC-03 Mengirim laporan karhutla

> Fase 1 `/speckit-plan`. Nama kelas, atribut, dan metode = `class-UC-03.puml`. Penyesuaian lapisan yang menunggu CDR ditandai **(P-1)**.

## Entity (`entities/report`)

### `Report` «entity» — `entities/report/model/report.ts`

| Anggota | Tipe | Aturan |
|---|---|---|
| `deviceReportId` (`readonly`) | `string` | `crypto.randomUUID()` di konstruktor; tidak pernah berubah (R-15, FR-13) |
| `photo` (`readonly`) | `Photo` | tepat satu (clarify Q2) |
| `reportedAt` (`readonly`) | `Date` | = `photo.takenAt` (clarify Q3) |
| `location` (privat) | `GeoLocation \| null` | `null` sampai `setLocation()` |
| `description` (privat) | `string` | awal `''`; disimpan apa adanya, tanpa `trim()` |
| `reportNumber` (privat) | `string \| null` | diisi `markSent()` |
| `incident` (privat) | `Incident \| null` | diisi `markSent()` |
| `Report(photo)` | konstruktor | — |
| `setLocation(location)` | `void` | mengganti lokasi (Coba Lagi) |
| `setDescription(text)` | `void` | — |
| `descriptionLength()` | `number` | `Array.from(description).length` (R-16) |
| `validate()` | `ReportFieldError[]` | urutan: `photo` (blob kosong → "Foto belum ada."), `location` (`null`), `description` (> 300 → "Keterangan paling banyak 300 karakter.") |
| `toSubmissionData(compressedPhoto)` | `ReportSubmissionData` | hanya dipanggil bila `validate()` kosong; `latitude`/`longitude`/`accuracyM` dari `location` |
| `markSent(reportNumber, incident)` | `void` | — |

Pengambil baca (*getter* TypeScript `get location()`, dst.) untuk `location`, `description`, `reportNumber`, `incident` dipakai halaman untuk menampilkan data. Getter adalah akses atribut yang sudah ada di class diagram, bukan operasi baru, jadi tidak butuh pesan sequence (analyze I2).

### `Photo` «entity» — `entities/report/model/photo.ts`

`readonly blob: Blob`, `readonly takenAt: Date`; `constructor(blob, takenAt)`. `implements CapturedImage` (R-07, **P-1**).

### `GeoLocation` «entity» — `entities/report/model/geo-location.ts`

`readonly latitude: number`, `readonly longitude: number`, `readonly accuracyM: number` (meter, apa adanya). Dibuat oleh `ReportService.locate()` dari `LocationReading` (R-06, **P-1**).

### `Incident` «entity» — `entities/report/model/incident.ts`

`readonly status: IncidentStatus`, `readonly mainReportNumber: string`. Untuk laporan baru `mainReportNumber` = nomor laporan itu sendiri (R-13).

## Enum

| Enum | Berkas | Nilai |
|---|---|---|
| `IncidentStatus` | `shared/api/types.ts` | `received`, `verified`, `assigned`, `in_progress`, `resolved`, `closed`, `rejected` (§0.4) |
| `ReportField` | `entities/report/model/report-field-error.ts` | `photo`, `location`, `description` |
| `PermissionState` | `shared/lib/device-permissions.ts` | `granted`, `prompt`, `denied`, `permanentlyDenied` (R-03) |
| `SubmitOutcomeKind` | `features/submit-report/model/submit-outcome.ts` | `sent`, `duplicate`, `invalid`, `offline`, `outOfArea`, `sessionExpired`, `failed` |

## Utility

| Kelas / interface | Berkas | Isi |
|---|---|---|
| `ReportFieldError` | `entities/report/model/report-field-error.ts` | `readonly field: ReportField`, `readonly message: string` (D-1) |
| `SubmitOutcome` | `features/submit-report/model/submit-outcome.ts` | `kind`, `fieldErrors: ReportFieldError[]` (awal `[]`), `report: Report \| null` |
| `ReportPages` (+ `*View`) | `features/submit-report/model/report-pages.ts` | R-08 |
| `CapturedImage` | `shared/lib/device-camera.ts` | `blob: Blob`, `takenAt: Date` |
| `LocationReading` **(P-1)** | `shared/lib/location-provider.ts` | `latitude`, `longitude`, `accuracyM` |
| `LocationUnavailableError` | `shared/lib/location-provider.ts` | `extends Error` |
| `ReportSubmissionData` | `shared/api/types.ts` | `deviceReportId`, `photo: Blob`, `latitude`, `longitude`, `accuracyM`, `reportedAt: Date`, `description` |
| `ReportResult` | `shared/api/types.ts` | `reportNumber`, `status: IncidentStatus`, `isDuplicate`, `mainReportNumber` |
| `OutOfAreaError` | `shared/api/errors.ts` | `extends Error` |

## Pemetaan `SubmitOutcome` → tindakan `ReportService.submit()`

| Sumber | `kind` | Tindakan (urutan sequence) |
|---|---|---|
| `validate()` tidak kosong | `invalid` | `reportFormPage.showFieldErrors(fieldErrors)`; bila ada `location` → `reportFormPage.showLocationError()` |
| `isOnline()` = `false` / `NetworkError` | `offline` | `offlineHandler?.(report)` (titik sambung UC-04, R-17) |
| `OutOfAreaError` | `outOfArea` | `discardReport()` → `outOfAreaPage.open()` |
| `ApiError(401)` | `sessionExpired` | tidak ada (layar Masuk dibuka *handler* UC-02) |
| `ApiError(lainnya)` / respons tak terduga | `failed` | `reportFormPage.showSendFailed()` |
| `ReportResult`, `isDuplicate = true` | `duplicate` | `duplicateReportPage.open(report)` |
| `ReportResult`, `isDuplicate = false` | `sent` | `reportSentPage.open(report)` |

## Keadaan `ReportService`

| Keadaan | `currentPhoto` | `currentReport` | Masuk dari |
|---|---|---|---|
| Kosong | `null` | `null` | awal, `discardReport()` |
| Pratinjau | `Photo` | `null` | `openCamera()` berhasil |
| Mengisi | `Photo` | `Report` | `acceptPhoto()` |
| Terkirim | — | `Report` (bernomor) | `sent` / `duplicate`; diganti saat LAPOR berikutnya |

`startReport()` selalu mengosongkan keadaan lama terlebih dahulu (LAPOR = laporan baru).

## Keadaan tampilan `ReportFormPage` (`pages/lapor/model/report-form-page.svelte.ts`)

| Keadaan | Diubah oleh | Tampilan |
|---|---|---|
| `report` | `open(report)` | foto (§7.5) |
| `locationStatus`: `searching` / `found` / `error` | `showLocating()`, `showLocation()`, `showLocationError()` | "Mencari lokasi…" / koordinat + "±n m" / Kotak info 3a + tombol Coba Lagi |
| `charCount` | `showCharCount(length)` | "n/300" |
| `fieldErrors` | `showFieldErrors()`; dikosongkan saat Kirim ditekan | galat di bawah isian (Kolom Isian, keadaan Galat) |
| `sendFailed` | `showSendFailed()`; dikosongkan saat Kirim ditekan | Kotak info "Gagal mengirim laporan, coba lagi" |
| `dialogOpen` | `cancelReportDialog.open()`, `resumeEditing()` | Dialog "Batalkan laporan?" |

## Teks antarmuka (spec Clarifications; `pages/*/config/messages.ts`, `entities/report/config/messages.ts`)

| Kunci | Teks |
|---|---|
| izin, penjelasan | "Lapor Api memerlukan kamera untuk memotret titik api dan lokasi untuk menandai tempat kejadian." |
| izin, ditolak | "Izin kamera dan lokasi diperlukan untuk membuat laporan. Aktifkan lewat Pengaturan > Aplikasi > Lapor Api > Izin." |
| lokasi, mencari | "Mencari lokasi…" |
| lokasi, 3a | "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." |
| 6a keterangan | "Keterangan paling banyak 300 karakter." |
| 6a foto (pengaman) | "Foto belum ada." **(P-9: teks tidak ditetapkan spec; tidak dapat dicapai dari antarmuka)** |
| 8c | "Gagal mengirim laporan, coba lagi" |
| 4a | "Batalkan laporan?" |
| S5 | "Laporan terkirim" |
| S5b | "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." |
| S5c | "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama." |
| Tombol | "LAPOR", "Lanjutkan", "Buka Pengaturan", "Kembali", "Ulangi", "Coba Lagi", "Kirim Laporan", "Ya", "Tidak", "Telepon 110", "Kembali ke Beranda" |
