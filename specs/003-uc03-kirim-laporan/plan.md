# Implementation Plan: UC-03 · Mengirim laporan karhutla

**Branch**: `nasidfurqon/send-report` (folder fitur `specs/003-uc03-kirim-laporan`) | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: `specs/003-uc03-kirim-laporan/spec.md` (dengan Clarifications 2026-11-30), dengan batasan teknis `sequence-UC-03.puml` dan `class-UC-03.puml` (DRAF, menunggu CDR) serta keputusan desain D-1 – D-11 (`design-notes.md`) dan batasan peneliti di pesan `/speckit-plan`.

**Status**: Lolos CDR (CDR-UC-03, 2026-11-30). Temuan P-1 sampai P-10 diputuskan peneliti sesuai usulan (lihat Temuan plan).

## Summary

Warga menekan LAPOR. Aplikasi memeriksa izin kamera dan lokasi (2a), membuka kamera (2b bila dibatalkan), menampilkan pratinjau Ulangi/Lanjutkan, membuat `Report` dengan UUID perangkat dan waktu foto, lalu membuka layar Isi Laporan dan mengambil lokasi sekali dengan batas 30 detik (3a + Coba Lagi). Warga dapat menulis keterangan dengan penghitung "n/300". Saat Kirim Laporan ditekan, `ReportSubmissionService` memeriksa foto, lokasi, dan panjang keterangan (6a), memeriksa jaringan, memperkecil foto lewat `canvas` dan menyalin ulang EXIF asli dengan `piexifjs` (NFR-05), lalu mengirim `POST /reports` multipart. Balikan dipetakan ke Laporan Terkirim (9), Di Luar Wilayah (8a, 422 `out_of_area`), Laporan Ganda (8b, `is_duplicate`), gagal mengirim (8c), sesi berakhir (\*a, lewat *handler* UC-02), atau titik sambung UC-04 (7a).

Susunan FSD mengikuti `class-UC-03.puml`, urutan `sequence-UC-03.puml`, dan lokasi dari peneliti:
- `pages/beranda-warga` (`CitizenHomePage`, dipindah dari `pages/beranda` UC-02, ditambah tombol LAPOR);
- `pages/lapor` (`PermissionPage`, `PhotoPreviewPage`, `ReportFormPage`, `CancelReportDialog`);
- `pages/lapor-hasil` (`ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage`);
- `features/submit-report` (`ReportService`, `ReportSubmissionService`, `ReportPages`, `SubmitOutcome`);
- `entities/report` (`Report`, `Photo`, `GeoLocation`, `Incident`, `ReportFieldError`);
- `shared/lib` (`DeviceCamera`, `DevicePermissions`, `DeviceSettings`, `LocationProvider`, `PhotoCompressor`);
- `shared/api` (`ApiClient.postReport`, `ReportSubmissionData`, `ReportResult`, `IncidentStatus`, `OutOfAreaError`, mock);
- `shared/ui` (`StatusBadge` baru);
- `app/providers/report.ts` (instans `reportService` yang dirangkai dengan navigasi halaman).

## Technical Context

**Language/Version**: TypeScript 6 (strict), Svelte 5 (runes), SvelteKit 3

**Primary Dependencies**:
- Sudah ada: `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `ssr = false`), `@capacitor/core`/`android` 8.6, `@capacitor/camera` 8.2 (API `takePhoto`, R-01), `@capacitor/geolocation` 8.2 (R-05), `@aparajita/capacitor-secure-storage` (UC-02).
- **Ditambah:** `piexifjs@^1.0.6` dan `@types/piexifjs` (dev) untuk menyalin ulang EXIF setelah kompresi (R-04). Bukan framework UI.
- **Kode native lokal:** plugin `AppSettings` (Java, satu metode) untuk tombol Buka Pengaturan (R-18, P-8).

**Storage**: tidak ada penyimpanan baru. `Report` hanya di memori `ReportService`; draf disk milik UC-04.

**Testing**: tanpa uji otomatis (constitution). Gerbang: `npm run check`, `npm run build`, dan `grep` di `quickstart.md`. BBT oleh peneliti di perangkat Android fisik.

**Target Platform**: Android (Capacitor 8, WebView); pengembangan di peramban (`vite dev`) dengan kamera lewat input berkas dan lokasi dari DevTools.

**Project Type**: aplikasi mobile (SPA SvelteKit di Capacitor) yang memakai REST API tim web.

**Performance Goals**: tidak ada target di spec. Batas lokasi 30 detik (clarify). Unggah foto: batas 60 detik (R-13). Foto diperkecil ke sisi terpanjang ≤ 1600 px, JPEG 0,8 (R-04, usulan T-10).

**Constraints**: FSD (impor ke bawah, lewat `index.ts`, tanpa `export *`); token CSS; area sentuh ≥ 44; teks UI Indonesia, kode Inggris; HTTPS di mode `live`; tanpa pelacakan lokasi latar belakang (NFR-04); EXIF lokasi tidak dihapus (NFR-05); tanpa log koordinat atau token.

**Scale/Scope**: 7 layar baru (S3a, S3b, S4/S4b, S4c, S5, S5b, S5c), 1 layar diperluas (S3), 1 *endpoint*, 1 pustaka, 1 plugin native lokal.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Prinsip / batasan | Status | Bukti di plan |
|---|---|---|
| I. Satu UC satu spesifikasi | ✓ | Satu folder `specs/003-uc03-kirim-laporan`. |
| II. Spec dulu, kode kemudian | ✓ dengan catatan | Setiap perilaku ditelusuri ke FR-001 – FR-018 dan Clarifications. Hal yang tidak diatur spec (galat kamera selain batal, kembali dari layar hasil, teks "foto belum ada", 7a sementara) dijadikan temuan P-5, P-6, P-9, P-7, tanpa perilaku baru. |
| III. Rancangan ICONIX | ✓ dengan catatan | Robustness FIX (PDR-UC-03). Sequence dan class DRAF; tiga penyesuaian lapisan (R-06, R-07, R-17) diusulkan sebagai **P-1** untuk diselaraskan saat CDR. Nama kelas/metode di kode = class diagram (tabel pemetaan). |
| IV. Peran dan kewenangan | ✓ | Hanya Warga (rute grup `(warga)`). Tidak ada tindakan status. |
| V. Andal di jaringan lemah | ✓ dengan catatan | Nomor unik perangkat (UUID) dibuat sekali per laporan (R-15); foto diperkecil (R-04); batas waktu unggah 60 detik; 7a menyediakan titik sambung UC-04 (R-17). Penyimpanan draf milik UC-04. Lokasi hanya diambil saat laporan dibuat, tanpa `watchPosition` (R-05). |
| VI. Privasi dan keamanan | ✓ | Token lewat mekanisme UC-02; HTTPS di `live`; tanpa log (R-21); tanpa izin lokasi latar belakang (R-03). |
| VII. Antarmuka konsisten | ✓ | `Button`, `TextField`, `AppBar` dipakai ulang; `StatusBadge` baru sesuai design.md §11; token CSS. |
| Stack: tanpa framework UI tambahan | ✓ | Hanya `piexifjs` (utilitas EXIF). |
| Backend: logika API tidak diduplikasi | ✓ | Wilayah Sekadau dan 50 m hanya di API; aplikasi memetakan balikan (FR-016). Kotak batas dan Haversine hanya ada di **mock** (R-14). |
| Kode HTTP 200/201, 401, 403, 409, 422 | ✓ dengan catatan | 201/200 → hasil; 422 `out_of_area` → 8a; 422 lain → "tampilkan galat" (8c); 401 → kembali ke layar Masuk (\*a). **403** pada `POST /reports` hanya mungkin bila akun bukan Warga, padahal tombol LAPOR hanya ada di Beranda Warga (tindakan sudah tersembunyi bagi peran lain), sehingga diperlakukan sebagai respons tak terduga (8c), tanpa perilaku baru (temuan analyze K1). 409 tidak berlaku untuk UC-03. |
| Plugin Capacitor hanya bila dibutuhkan | ✓ | Kamera (langkah 2) dan geolokasi (langkah 3) sudah ada di `package.json`; `AppSettings` lokal untuk 2a (P-8), diizinkan constitution **1.1.0** ("pengaturan aplikasi", plugin native lokal tanpa dependensi pihak ketiga; amandemen 2026-11-30, temuan analyze C1). |
| FSD dan rute tipis | ✓ | Lihat Pernyataan aturan lapisan. Rute hanya merangkai halaman dan meneruskan callback ke `reportService`. |
| Mock API | ✓ | `shared/api/mock/report.ts` meniru `contracts/post-reports.md`. |

**Hasil gerbang:** lolos. Tidak ada pelanggaran yang perlu dibenarkan di Complexity Tracking. Butir untuk CDR: P-1 sampai P-9.

**Cek ulang setelah Fase 1:** `data-model.md`, `contracts/post-reports.md`, dan `quickstart.md` tidak menambah perilaku di luar spec. Kata kunci uji (`#401`, `#500`, dll.) hanya berlaku di mock. Tetap lolos.

## Project Structure

### Documentation (this feature)

```text
specs/003-uc03-kirim-laporan/
├── spec.md
├── robustness.puml            # FIX (PDR-UC-03)
├── robustness-notes.md
├── sequence-UC-03.puml        # FIX (CDR-UC-03)
├── class-UC-03.puml           # FIX (CDR-UC-03)
├── design-notes.md
├── plan.md                    # berkas ini
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/post-reports.md
├── checklists/requirements.md
└── tasks.md                   # dibuat /speckit-tasks
```

### Source Code (repository root)

```text
package.json                                       # UBAH  + piexifjs, @types/piexifjs (dev)
android/app/src/main/AndroidManifest.xml           # UBAH  + CAMERA, ACCESS_COARSE/FINE_LOCATION, uses-feature gps (required=false)
android/app/src/main/java/com/lapor_api/app/
├── AppSettingsPlugin.java                         # BARU  openAppPermissionSettings() (R-18)
└── MainActivity.java                              # UBAH  registerPlugin(AppSettingsPlugin.class)
src/
├── app/
│   ├── providers/
│   │   ├── auth.ts                                # UBAH  impor #pages/beranda → #pages/beranda-warga
│   │   └── report.ts                              # BARU  reportSubmissionService, reportService
│   └── routes/
│       ├── beranda/+page.svelte                   # HAPUS (pindah ke (warga)/beranda)
│       └── (warga)/
│           ├── beranda/+page.svelte               # BARU  <CitizenHomePage onReport={() => reportService.startReport()} />
│           └── lapor/
│               ├── +page.svelte                   # BARU  <ReportFormPage …callbacks /> (S4, S4b, S4c)
│               ├── izin/+page.svelte              # BARU  <PermissionPage …callbacks /> (S3a)
│               ├── pratinjau/+page.svelte         # BARU  <PhotoPreviewPage …callbacks /> (S3b)
│               ├── terkirim/+page.svelte          # BARU  <ReportSentPage /> (S5)
│               ├── di-luar-wilayah/+page.svelte   # BARU  <OutOfAreaPage /> (S5b)
│               └── ganda/+page.svelte             # BARU  <DuplicateReportPage /> (S5c)
├── pages/
│   ├── beranda-warga/                             # PINDAH dari pages/beranda (UC-02)
│   │   ├── ui/CitizenHomePage.svelte              # UBAH  + tombol LAPOR (design.md §7.9), prop onReport
│   │   ├── model/navigation.ts                    # TETAP open() → /beranda
│   │   └── index.ts                               # TETAP
│   ├── lapor/
│   │   ├── ui/PermissionPage.svelte               # BARU
│   │   ├── ui/PhotoPreviewPage.svelte             # BARU
│   │   ├── ui/ReportFormPage.svelte               # BARU  (memuat CancelReportDialog, beforeNavigate R-11)
│   │   ├── ui/CancelReportDialog.svelte           # BARU
│   │   ├── model/permission-page.svelte.ts        # BARU  permissionPage { showExplanation, showDenied }
│   │   ├── model/photo-preview-page.svelte.ts     # BARU  photoPreviewPage { show }
│   │   ├── model/report-form-page.svelte.ts       # BARU  reportFormPage { open, showLocating, … resumeEditing }
│   │   ├── model/cancel-report-dialog.svelte.ts   # BARU  cancelReportDialog { open }
│   │   ├── config/messages.ts                     # BARU  teks S3a, S3b, S4, S4c, 3a, 8c
│   │   └── index.ts                               # BARU  public API
│   └── lapor-hasil/
│       ├── ui/ReportSentPage.svelte               # BARU
│       ├── ui/OutOfAreaPage.svelte                # BARU  (tautan tel:110, R-19)
│       ├── ui/DuplicateReportPage.svelte          # BARU
│       ├── model/report-sent-page.svelte.ts       # BARU  reportSentPage { open }
│       ├── model/out-of-area-page.ts              # BARU  outOfAreaPage { open }
│       ├── model/duplicate-report-page.svelte.ts  # BARU  duplicateReportPage { open }
│       ├── config/messages.ts                     # BARU  teks S5, S5b, S5c
│       └── index.ts                               # BARU
├── features/
│   └── submit-report/
│       ├── model/report-service.ts                # BARU  ReportService
│       ├── model/report-submission-service.ts     # BARU  ReportSubmissionService
│       ├── model/report-pages.ts                  # BARU  ReportPages + interface *View
│       ├── model/submit-outcome.ts                # BARU  SubmitOutcome, SubmitOutcomeKind
│       └── index.ts                               # BARU
├── entities/
│   └── report/
│       ├── model/report.ts                        # BARU  Report
│       ├── model/photo.ts                         # BARU  Photo
│       ├── model/geo-location.ts                  # BARU  GeoLocation
│       ├── model/incident.ts                      # BARU  Incident
│       ├── model/report-field-error.ts            # BARU  ReportFieldError, ReportField
│       ├── config/messages.ts                     # BARU  teks 6a
│       └── index.ts                               # BARU
└── shared/
    ├── api/
    │   ├── client.ts                              # UBAH  + postReport(); request() menerima FormData + batas waktu per permintaan
    │   ├── types.ts                               # UBAH  + IncidentStatus, ReportSubmissionData, ReportResult, pemetaan status
    │   ├── errors.ts                              # UBAH  + OutOfAreaError
    │   ├── mock/report.ts                         # BARU  peniru POST /reports (R-14)
    │   ├── mock/index.ts                          # UBAH  + rute mock /reports
    │   └── index.ts                               # UBAH  + ekspor baru
    ├── config/api.ts                              # UBAH  + REPORT_UPLOAD_TIMEOUT_MS = 60000
    ├── lib/
    │   ├── device-camera.ts                       # BARU  DeviceCamera, deviceCamera, CapturedImage
    │   ├── device-permissions.ts                  # BARU  DevicePermissions, devicePermissions, PermissionState
    │   ├── device-settings.ts                     # BARU  DeviceSettings, deviceSettings
    │   ├── location-provider.ts                   # BARU  LocationProvider, locationProvider, LocationReading, LocationUnavailableError
    │   ├── photo-compressor.ts                    # BARU  PhotoCompressor, photoCompressor (canvas + piexifjs)
    │   └── index.ts                               # UBAH  + ekspor baru
    └── ui/
        ├── StatusBadge/StatusBadge.svelte         # BARU  label + warna status (design.md §2.3, §7.4)
        └── index.ts                               # UBAH  + StatusBadge
```

**Structure Decision**: tetap satu proyek SPA SvelteKit dengan FSD di `src/`. `widgets` belum diperlukan. Halaman yang dipanggil control punya model tampilan `.svelte.ts` (R-09). Instans `reportService` dibuat di `app/providers`, karena hanya lapisan app yang boleh mengimpor `pages` dan `features` sekaligus (R-08).

### Berkas per slice dan isinya

| Lapisan / slice | Berkas | Isi singkat |
|---|---|---|
| **app** | `providers/report.ts` | `reportSubmissionService = new ReportSubmissionService(apiClient, networkStatus, photoCompressor)`; `reportService = new ReportService({ citizenHomePage: { open: openCitizenHome }, permissionPage, photoPreviewPage, reportFormPage, reportSentPage, outOfAreaPage, duplicateReportPage }, reportSubmissionService, devicePermissions, deviceCamera, locationProvider)`. |
| app | `providers/auth.ts` | Hanya impor `open` dari `#pages/beranda-warga` (P-2). |
| app | `routes/(warga)/beranda/+page.svelte` | `<CitizenHomePage onReport={() => reportService.startReport()} />` |
| app | `routes/(warga)/lapor/izin/+page.svelte` | `<PermissionPage onContinue={() => reportService.requestPermissions()} onOpenSettings={() => deviceSettings.openAppPermissionSettings()} onBack={openCitizenHome} />` |
| app | `routes/(warga)/lapor/pratinjau/+page.svelte` | `<PhotoPreviewPage onRetake={() => reportService.retakePhoto()} onAccept={() => reportService.acceptPhoto()} />` |
| app | `routes/(warga)/lapor/+page.svelte` | `<ReportFormPage onDescriptionInput={(t) => reportService.updateDescription(t)} onRetryLocation={() => reportService.locate()} onSubmit={() => reportService.submit()} onDiscard={() => reportService.discardReport()} onHome={openCitizenHome} />`; `CancelReportDialog` (Ya) memanggil `onDiscard()` lalu `onHome()` (P-1d). |
| app | `routes/(warga)/lapor/{terkirim,di-luar-wilayah,ganda}/+page.svelte` | `<ReportSentPage onHome={openCitizenHome} />`, dst. |
| **pages/beranda-warga** | `ui/CitizenHomePage.svelte` | Tambah Tombol LAPOR (design.md §7.9) yang memanggil `onReport`. |
| **pages/lapor** | `model/*.svelte.ts` | Objek modul berisi metode class diagram yang mengubah `$state` dan memanggil `goto` (R-09). `reportFormPage.open(report)` → `goto('/lapor')`; `permissionPage.showExplanation()`/`showDenied()` → `goto('/lapor/izin')` dengan mode tampilan; `photoPreviewPage.show(photo)` → `goto('/lapor/pratinjau')`. |
| pages/lapor | `ui/ReportFormPage.svelte` | AppBar "Isi Laporan" (`onBack` → dialog), Foto laporan (§7.5), blok lokasi (mencari / koordinat ±m / Kotak info 3a + Coba Lagi), `TextField` multibaris keterangan tanpa `maxlength` + "n/300", Kotak info 8c, `Button` primer "Kirim Laporan", `<CancelReportDialog>`. `beforeNavigate` (R-11). |
| pages/lapor | `ui/CancelReportDialog.svelte` | Dialog (§7.12) "Batalkan laporan?" Ya → `onDiscard()` lalu Beranda lewat control; Tidak → `reportFormPage.resumeEditing()`. |
| **pages/lapor-hasil** | `ui/*.svelte`, `model/*` | Layar hasil (§7.10) dengan `StatusBadge`; `open(...)` = simpan data lalu `goto(…, { replaceState: true })` (R-12). |
| **features/submit-report** | `model/report-service.ts`, `model/report-submission-service.ts` | Lihat Urutan panggilan. |
| **entities/report** | `model/*.ts` | Lihat `data-model.md`. |
| **shared/lib** | `device-*.ts`, `location-provider.ts`, `photo-compressor.ts` | R-01 – R-05, R-18. |
| **shared/api** | `client.ts`, `types.ts`, `errors.ts`, `mock/report.ts` | R-13, R-14, kontrak. |
| **shared/ui** | `StatusBadge/StatusBadge.svelte` | Prop `status: IncidentStatus`; label dan token `--st-<status>-bg/fg` (R-20). |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

Nama di kode **sama persis** dengan `class-UC-03.puml`. Kolom terakhir menunjukkan pesan asal di `sequence-UC-03.puml`. Tanda **(P-1)** = penyesuaian lapisan yang diusulkan untuk diselaraskan ke diagram saat CDR.

| Kelas (stereotip) | Anggota di class diagram | Lapisan / slice / segmen | Berkas | Wujud di kode | Pesan sequence |
|---|---|---|---|---|---|
| `CitizenHomePage` «boundary» | (kelas) | pages / beranda-warga / ui | `src/pages/beranda-warga/ui/CitizenHomePage.svelte` | komponen; tombol LAPOR → prop `onReport` | peserta `CH`; `A -> CH : tekan "LAPOR"`, `CH -> RS : startReport()` |
| | `+ open(): void` (UC-02) | pages / beranda-warga / model | `src/pages/beranda-warga/model/navigation.ts` | fungsi `open()` (tetap) | `RS/PP/SP/OA/DP -> CH : open()` |
| `PermissionPage` «boundary» | (kelas) | pages / lapor / ui | `src/pages/lapor/ui/PermissionPage.svelte` | komponen | peserta `PP` |
| | `+ showExplanation(): void` | pages / lapor / model | `src/pages/lapor/model/permission-page.svelte.ts` | metode objek `permissionPage` | `RS -> PP : showExplanation()` |
| | `+ showDenied(): void` | 〃 | 〃 | 〃 | `RS -> PP : showDenied()` |
| `DeviceSettings` «boundary» | `+ openAppPermissionSettings(): void` | shared / lib | `src/shared/lib/device-settings.ts` | metode kelas; instans `deviceSettings`; plugin lokal `AppSettings` (R-18) | `PP -> DS : openAppPermissionSettings()` |
| `DeviceCamera` «boundary» | `+ takePhoto(): Promise<CapturedImage \| null>` | shared / lib | `src/shared/lib/device-camera.ts` | metode kelas; instans `deviceCamera` (R-01, R-02) | `RS -> CAM : takePhoto()` |
| `PhotoPreviewPage` «boundary» | (kelas) | pages / lapor / ui | `src/pages/lapor/ui/PhotoPreviewPage.svelte` | komponen; Ulangi → `onRetake`, Lanjutkan → `onAccept` | peserta `PV` |
| | `+ show(photo: Photo): void` | pages / lapor / model | `src/pages/lapor/model/photo-preview-page.svelte.ts` | metode objek `photoPreviewPage` | `RS -> PV : show(photo)` |
| `ReportFormPage` «boundary» | (kelas) | pages / lapor / ui | `src/pages/lapor/ui/ReportFormPage.svelte` | komponen | peserta `RF` |
| | `+ open(report: Report): void` | pages / lapor / model | `src/pages/lapor/model/report-form-page.svelte.ts` | metode objek `reportFormPage` | `RS -> RF : open(report)` |
| | `+ showLocating(): void` | 〃 | 〃 | 〃 | `RS -> RF : showLocating()` |
| | `+ showLocation(location: GeoLocation): void` | 〃 | 〃 | 〃 | `RS -> RF : showLocation(location)` |
| | `+ showLocationError(): void` | 〃 | 〃 | 〃 | `RS -> RF : showLocationError()` |
| | `+ showCharCount(length: number): void` | 〃 | 〃 | 〃; dipanggil komponen dengan balikan `onDescriptionInput` | `RF -> RF : showCharCount(length)` |
| | `+ showFieldErrors(fieldErrors: ReportFieldError[]): void` | 〃 | 〃 | 〃 | `RS -> RF : showFieldErrors(fieldErrors)` |
| | `+ showSendFailed(): void` | 〃 | 〃 | 〃 | `RS -> RF : showSendFailed()` |
| | `+ resumeEditing(): void` | 〃 | 〃 | 〃; dipanggil `CancelReportDialog` (Tidak) | `CD -> RF : resumeEditing()` |
| `CancelReportDialog` «boundary» | (kelas) | pages / lapor / ui | `src/pages/lapor/ui/CancelReportDialog.svelte` | komponen di dalam `ReportFormPage.svelte`; Ya → `onDiscard` lalu `onHome` | peserta `CD`; `CD -> RS : discardReport()`; `RS -> CH : open()` → usulan `CD -> CH : open()` **(P-1d)** |
| | `+ open(): void` | pages / lapor / model | `src/pages/lapor/model/cancel-report-dialog.svelte.ts` | metode objek `cancelReportDialog` | `RF -> CD : open()` |
| `ReportSentPage` «boundary» | (kelas) / `+ open(report: Report): void` | pages / lapor-hasil / ui, model | `ui/ReportSentPage.svelte`, `model/report-sent-page.svelte.ts` | komponen; objek `reportSentPage` | `RS -> SP : open(report)`; `SP -> CH : open()` |
| `OutOfAreaPage` «boundary» | (kelas) / `+ open(): void` | pages / lapor-hasil / ui, model | `ui/OutOfAreaPage.svelte`, `model/out-of-area-page.ts` | komponen (tautan `tel:110`, R-19); objek `outOfAreaPage` | `RS -> OA : open()`; `OA -> CH : open()` |
| `DuplicateReportPage` «boundary» | (kelas) / `+ open(report: Report): void` | pages / lapor-hasil / ui, model | `ui/DuplicateReportPage.svelte`, `model/duplicate-report-page.svelte.ts` | komponen; objek `duplicateReportPage` | `RS -> DP : open(report)`; `DP -> CH : open()` |
| `ApiClient` «boundary» | `+ postReport(data: ReportSubmissionData): Promise<ReportResult>` | shared / api | `src/shared/api/client.ts` | metode kelas; instans `apiClient` (R-13) | `SS -> API : postReport(data)` |
| | `postRegistration`, `postLogin`, `setTokenProvider`, `setUnauthorizedHandler` | (UC-01/UC-02, tetap) | 〃 | tidak berubah; *handler* 401 dipakai \*a | `API -> AS : handleSessionExpired()` |
| `ReportService` «control» | (kelas) | features / submit-report / model | `src/features/submit-report/model/report-service.ts` | `class ReportService`; instans di `src/app/providers/report.ts` | peserta `RS` |
| | `- currentReport: Report \| null`, `- currentPhoto: Photo \| null` | 〃 | 〃 | field privat | catatan sequence |
| | `+ ReportService(pages, submission, permissions, camera, locationProvider)` | 〃 | 〃 | `constructor` | `note over RS, SS` |
| | `+ startReport(): Promise<void>` | 〃 | 〃 | metode | `CH -> RS : startReport()` |
| | `+ requestPermissions(): Promise<void>` | 〃 | 〃 | metode | `PP -> RS : requestPermissions()` |
| | `+ openCamera(): Promise<void>` | 〃 | 〃 | metode | `RS -> RS : openCamera()` |
| | `+ retakePhoto(): Promise<void>` | 〃 | 〃 | metode | `PV -> RS : retakePhoto()` |
| | `+ acceptPhoto(): Promise<void>` | 〃 | 〃 | metode | `PV -> RS : acceptPhoto()` |
| | `+ locate(): Promise<void>` | 〃 | 〃 | metode | `RS -> RS : locate()`, `RF -> RS : locate()` |
| | `+ updateDescription(text: string): number` | 〃 | 〃 | metode | `RF -> RS : updateDescription(text)` |
| | `+ discardReport(): void` | 〃 | 〃 | metode | `CD -> RS : discardReport()`, `RS -> RS : discardReport()` |
| | `+ submit(): Promise<void>` | 〃 | 〃 | metode | `RF -> RS : submit()` |
| | (titik sambung UC-04) **(P-1)** | 〃 | 〃 | field privat `offlineHandler`, kosong di UC-03 (R-17) | `ref over RS : UC-04` |
| `ReportSubmissionService` «control» | `+ ReportSubmissionService(api, network, compressor)` | features / submit-report / model | `src/features/submit-report/model/report-submission-service.ts` | `constructor`; instans di `app/providers/report.ts` | `note over RS, SS` |
| | `+ submit(report: Report): Promise<SubmitOutcome>` | 〃 | 〃 | metode | `RS -> SS : submit(report)` |
| `AuthService` «control» | `+ handleSessionExpired(): Promise<void>` (UC-02) | features / login / model | `src/features/login/model/auth-service.ts` | tidak berubah | `API -> AS : handleSessionExpired()` |
| `Report` «entity» | atribut (data-model.md) | entities / report / model | `src/entities/report/model/report.ts` | `class Report` | — |
| | `+ Report(photo: Photo)` | 〃 | 〃 | `constructor` (UUID, R-15) | `RS -> R : new Report(photo)` |
| | `+ setLocation(location)` | 〃 | 〃 | metode | `RS -> R : setLocation(location)` |
| | `+ setDescription(text)` | 〃 | 〃 | metode | `RS -> R : setDescription(text)` |
| | `+ descriptionLength(): number` | 〃 | 〃 | metode (R-16) | `RS -> R : descriptionLength()` |
| | `+ validate(): ReportFieldError[]` | 〃 | 〃 | metode | `SS -> R : validate()` |
| | `+ toSubmissionData(compressedPhoto: Blob): ReportSubmissionData` | 〃 | 〃 | metode | `SS -> R : toSubmissionData(compressedPhoto)` |
| | `+ markSent(reportNumber, incident)` | 〃 | 〃 | metode | `SS -> R : markSent(reportNumber, incident)` |
| `Photo` «entity» | `blob`, `takenAt`; `+ Photo(blob, takenAt)` | entities / report / model | `src/entities/report/model/photo.ts` | `class Photo implements CapturedImage` **(P-1)** | `RS -> P : new Photo(blob, takenAt)` |
| `GeoLocation` «entity» | `latitude`, `longitude`, `accuracyM`; `+ GeoLocation(…)` | entities / report / model | `src/entities/report/model/geo-location.ts` | `class GeoLocation`; dibuat `ReportService.locate()` **(P-1, R-06)** | sekarang `LOC -> G : new GeoLocation(…)` → usulan `RS -> G` |
| `Incident` «entity» | `status`, `mainReportNumber`; `+ Incident(status, mainReportNumber)` | entities / report / model | `src/entities/report/model/incident.ts` | `class Incident` | `SS -> I : new Incident(status, mainReportNumber)` |
| `IncidentStatus` (enum) | 7 nilai | shared / api | `src/shared/api/types.ts` | `enum IncidentStatus` | — |
| `ReportPages` «utility» (interface) | 7 field halaman | features / submit-report / model | `src/features/submit-report/model/report-pages.ts` | `export interface` + interface `*View` struktural (R-08) | — (tipe parameter) |
| `PageNavigation` «utility» (interface) | `+ open()` (UC-02) | features / submit-report / model | `src/features/submit-report/model/report-pages.ts` | interface yang sama ditulis ulang di slice ini, karena `features/submit-report` tidak boleh mengimpor `features/login` (P-1, catatan) | — |
| `DevicePermissions` «utility» | `+ checkCameraAndLocation()`, `+ requestCameraAndLocation()` | shared / lib | `src/shared/lib/device-permissions.ts` | metode kelas; instans `devicePermissions` (R-03) | `RS -> PM : checkCameraAndLocation()`, `RS -> PM : requestCameraAndLocation()` |
| `PermissionState` (enum) | 4 nilai | 〃 | 〃 | `enum PermissionState` | `PM --> RS : PermissionState` |
| `LocationProvider` «utility» | `+ getCurrentLocation(timeoutMs: number): Promise<GeoLocation>` | shared / lib | `src/shared/lib/location-provider.ts` | metode kelas; instans `locationProvider`; balikan `LocationReading` **(P-1, R-06)** | `RS -> LOC : getCurrentLocation(30000)` |
| `LocationUnavailableError` «utility» | — | 〃 | 〃 | `class … extends Error` | `LOC --> RS : LocationUnavailableError` |
| `PhotoCompressor` «utility» | `+ compress(photo: Photo): Promise<Blob>` | shared / lib | `src/shared/lib/photo-compressor.ts` | metode kelas; instans `photoCompressor`; parameter `CapturedImage` **(P-1, R-07)** | `SS -> PC : compress(photo)` |
| `NetworkStatus` «utility» | `+ isOnline()` (UC-01) | shared / lib | `src/shared/lib/network-status.ts` | tidak berubah | `SS -> N : isOnline()` |
| `CapturedImage` «utility» (interface) | `blob`, `takenAt` | shared / lib | `src/shared/lib/device-camera.ts` | `export interface` | `CAM --> RS : CapturedImage \| null` |
| `ReportSubmissionData` «utility» (interface) | 7 field | shared / api | `src/shared/api/types.ts` | `export interface` | `R --> SS : ReportSubmissionData` |
| `ReportResult` «utility» | 4 field | shared / api | `src/shared/api/types.ts` | `class ReportResult` | `API --> SS : ReportResult(…)` |
| `ReportFieldError` «utility», `ReportField` (enum) | `field`, `message` | entities / report / model | `src/entities/report/model/report-field-error.ts` | `class` + `enum` (D-1) | `R --> SS : ReportFieldError[]` |
| `SubmitOutcome` «utility», `SubmitOutcomeKind` (enum) | `kind`, `fieldErrors`, `report` | features / submit-report / model | `src/features/submit-report/model/submit-outcome.ts` | `class` + `enum` | `SS --> RS : SubmitOutcome(…)` |
| `OutOfAreaError` «utility» | — | shared / api | `src/shared/api/errors.ts` | `class … extends Error` | `API --> SS : OutOfAreaError` |
| `ApiError`, `NetworkError` | (UC-01) | shared / api | `src/shared/api/errors.ts` | tidak berubah | `API --> SS : ApiError(…) / NetworkError` |
| `Citizen` «entity» | (UC-01) | entities / user | — | tidak berubah; asosiasi ke `Report` konseptual (D-8) | — |
| `HomeLocationService` «control» (revisi FR-019–FR-021) | `promptIfFirstTime()`, `continueRequest()`, `loadLocation()`, `checkBeforeReport()` | features / home-location / model | `src/features/home-location/model/home-location-service.ts` | kelas; instans `homeLocationService` di `src/app/providers/home-location.ts` | `CH -> HLS : …`, `RS -> HLS : checkBeforeReport()` |
| `ReportReadiness` (enum) | 4 nilai | features / home-location / model | `src/features/home-location/model/report-readiness.ts` | enum string; dibaca `ReportService` lewat `ReportReadinessValue` (D-10) | `HLS --> RS : ReportReadiness` |
| `HomeLocationPages` «utility» | `citizenHomePage` | features / home-location / model | `src/features/home-location/model/home-location-pages.ts` | interface `CitizenHomeLocationView` | — |
| `ReportService` «control» | konstruktor + `homeLocation?: HomeLocationCheck`; `startReport()` | features / submit-report / model | `report-service.ts`, `report-pages.ts` (`HomeLocationCheck`, `CitizenHomePageView`, `OutOfAreaDialogView`) | **penyelarasan CDR revisi:** parameter konstruktor opsional ke-6 (T076) | `RS -> HLS : checkBeforeReport()` |
| `CitizenHomePage` «boundary» | `showLocationPrompt/hide…`, `showLocating`, `showLocation`, `showOutsideArea`, `showLocationDenied`, `showLocationUnavailable`, `showLocationRequired` | pages / beranda-warga / model, ui | `model/recent-reports.svelte.ts` (objek `citizenHomePage`), `model/home-location.svelte.ts`, `ui/CitizenHomePage.svelte`, `ui/LocationPermissionDialog.svelte` | `$state` `homeLocationView` | `HLS -> CH : …`, `RS -> CH : showLocationRequired()` |
| `OutOfAreaDialog` «boundary» | `open()`, `close()` | pages / beranda-warga / model, ui | `model/home-location.svelte.ts` (`outOfAreaDialog`), `ui/OutOfAreaDialog.svelte` | dialog §7.12 + `Call110Button` | `RS -> OAD : open()` |
| `DevicePermissions` «utility» | `checkLocation()`, `requestLocation()` | shared / lib | `src/shared/lib/device-permissions.ts` | — | `HLS -> PM : …` |
| `PermissionPromptStore` «utility» | `PermissionPromptStore(key)` | shared / lib | `src/shared/lib/permission-prompt-store.ts` (`locationPromptStore`) | kunci `location_permission_asked` | `HLS -> PPL : wasAsked()/markAsked()` |
| `ApiClient` «boundary» | `checkArea(location)` | shared / api | `src/shared/api/client.ts`; mock `mockAreaCheck` di `mock/report.ts` | `GET /api/areas/check` (D-16); tipe `AreaCheckData` | `HLS -> API : checkArea(location)` |

**Bukan kelas diagram, tetapi perlu ada sebagai penghubung** (bukan perilaku baru):
- `src/app/providers/report.ts`: pembuatan instans `reportSubmissionService` dan `reportService`.
- Prop callback komponen halaman (`onReport`, `onContinue`, `onOpenSettings`, `onBack`, `onRetake`, `onAccept`, `onDescriptionInput`, `onRetryLocation`, `onSubmit`, `onDiscard`, `onHome`), dirangkai di rute. Mewujudkan pesan `CH -> RS`, `PP -> RS`, `PP -> DS`, `PV -> RS`, `RF -> RS`, `CD -> RS`.
- `src/shared/api/types.ts`: pemetaan nilai status mentah ↔ `IncidentStatus`.
- `src/shared/api/client.ts`: `request()` internal diperluas untuk `FormData` dan batas waktu per permintaan.
- `getter` baca di `Report` (`location`, `description`, `reportNumber`, `incident`) untuk tampilan (data-model.md). Getter adalah **akses atribut yang sudah ada di class diagram** (atribut privat dengan getter TypeScript `get location()`), bukan operasi baru, sehingga tidak membutuhkan pesan sequence (aturan-diagram §4.3 butir 2; temuan analyze I2). Converge tidak menandainya sebagai metode tanpa pesan asal.

### Urutan panggilan (sama dengan `sequence-UC-03.puml`)

- **1 / 2a:** `CitizenHomePage` (LAPOR) → `reportService.startReport()` → `devicePermissions.checkCameraAndLocation()` → [`granted`: `openCamera()`] / [`prompt`: `permissionPage.showExplanation()` … `PermissionPage` (Lanjutkan) → `reportService.requestPermissions()` → `devicePermissions.requestCameraAndLocation()` → `granted`: `openCamera()` / lainnya: `permissionPage.showDenied()`] / [`permanentlyDenied`: `permissionPage.showDenied()`]. Buka Pengaturan → `deviceSettings.openAppPermissionSettings()`; Kembali → `CitizenHomePage.open()`.
- **2 / 2b:** `openCamera()` → `deviceCamera.takePhoto()` → [`null`: `pages.citizenHomePage.open()`] / [`new Photo(blob, takenAt)` → `currentPhoto = photo` → `photoPreviewPage.show(photo)`]. Ulangi → `retakePhoto()` → `openCamera()`. Lanjutkan → `acceptPhoto()` → `new Report(photo)` → `currentReport = report` → `reportFormPage.open(report)` → `locate()`.
- **3 / 3a:** `locate()` → `reportFormPage.showLocating()` → `locationProvider.getCurrentLocation(30000)` → [`LocationUnavailableError`: `reportFormPage.showLocationError()`] / [`new GeoLocation(…)` → `report.setLocation(location)` → `reportFormPage.showLocation(location)`]. Coba Lagi → `locate()`.
- **4:** ketik → `reportService.updateDescription(text)` → `report.setDescription(text)` → `report.descriptionLength()` → balikan → `reportFormPage.showCharCount(length)`.
- **4a:** kembali → `cancelReportDialog.open()` → [Ya: `reportService.discardReport()` → `CitizenHomePage.open()` dari dialog (P-1d)] / [Tidak: `reportFormPage.resumeEditing()`].
- **5–9, 6a, 7a, 8a–8c, \*a:** Kirim Laporan → `reportService.submit()` → `reportSubmissionService.submit(report)` → `report.validate()` → [6a] → `networkStatus.isOnline()` → [7a] → `photoCompressor.compress(photo)` → `report.toSubmissionData(blob)` → `apiClient.postReport(data)` → [7a `NetworkError` | 8a `OutOfAreaError` | \*a `ApiError(401)` | 8c `ApiError` lain] / [`ReportResult` → `new Incident(status, mainReportNumber)` → `report.markSent(reportNumber, incident)` → `duplicate` / `sent`] → `ReportService` menjalankan tindakan sesuai tabel `data-model.md`.
- **Kembali ke Beranda:** `ReportSentPage` / `OutOfAreaPage` / `DuplicateReportPage` → `CitizenHomePage.open()`.

## Komponen

| Komponen | Status | Dipakai di UC-03 |
|---|---|---|
| `shared/ui/Button` | **Dipakai ulang** (UC-01) | LAPOR (gaya khusus §7.9 lewat varian/kelas token), Lanjutkan, Ulangi, Coba Lagi, Kirim Laporan, Ya/Tidak, Buka Pengaturan, Kembali, Kembali ke Beranda, Telepon 110 |
| `shared/ui/TextField` | **Dipakai ulang** (UC-01); bila belum mendukung multibaris, ditambah prop `multiline` tanpa mengubah perilaku lama | keterangan (keadaan Galat untuk 6a) |
| `shared/ui/AppBar` | **Dipakai ulang** (UC-01, `onBack`) | judul layar, tombol ← di Isi Laporan (4a) |
| `shared/ui/StatusBadge` | **Baru** (design.md §11) | S5, S5c |
| `app/styles/tokens.css` | **Dipakai ulang**; token `--st-*` sudah ada | semua layar |
| `shared/lib/NetworkStatus` | **Dipakai ulang** (UC-01) | 7a |
| `shared/api/ApiClient`, `ApiError`, `NetworkError` | **Dipakai ulang**, `ApiClient` diperluas | `POST /reports` |
| `features/login/AuthService` (*handler* 401) | **Dipakai ulang tanpa perubahan** | \*a |
| `pages/beranda-warga` (`CitizenHomePage.open`) | **Dipakai ulang** (UC-02), slice dipindah | 2a Kembali, 2b, 4a, Kembali ke Beranda |
| Kotak info (§7.7), Foto laporan (§7.5), Layar hasil (§7.10), Dialog (§7.12) | ditulis sebagai markup + token di halaman; dipindah ke `shared/ui` bila dipakai UC lain | 3a, 8c, foto, S5/S5b/S5c, 4a |

## Pernyataan aturan lapisan FSD

Tidak ada impor dalam rencana ini yang melanggar aturan lapisan.

| Pengimpor | Yang diimpor | Arah | Lewat |
|---|---|---|---|
| `app/providers/report.ts` | `#features/submit-report`, `#pages/lapor`, `#pages/lapor-hasil`, `#pages/beranda-warga`, `#shared/api`, `#shared/lib` | app → features/pages/shared ✓ | `index.ts` |
| `app/providers/auth.ts` | `#pages/beranda-warga` (ganti dari `#pages/beranda`) | app → pages ✓ | `index.ts` |
| `app/routes/(warga)/*` | `#pages/*`, `#shared/lib` (`deviceSettings`), `../../providers/report` (dalam app) | app → pages/shared ✓ | `index.ts` |
| `pages/beranda-warga` | `#shared/ui` | pages → shared ✓ | `index.ts` |
| `pages/lapor` | `#entities/report` (tipe `Report`, `Photo`, `GeoLocation`, `ReportFieldError`, `ReportField`), `#shared/ui` | pages → entities/shared ✓ | `index.ts` |
| `pages/lapor-hasil` | `#entities/report` (tipe `Report`), `#shared/ui` (`Button`, `AppBar`, `StatusBadge`) | pages → entities/shared ✓ | `index.ts` |
| `features/submit-report` | `#entities/report`, `#shared/api`, `#shared/lib` | features → entities/shared ✓ | `index.ts` |
| `entities/report` | `#shared/api` (`IncidentStatus`, tipe `ReportSubmissionData`), `#shared/lib` (tipe `CapturedImage`) | entities → shared ✓ | `index.ts` |
| `shared/lib/*` | `@capacitor/camera`, `@capacitor/geolocation`, `@capacitor/core`, `piexifjs` | shared → pustaka ✓ | — |
| `shared/api/*` | `shared/config` | shared → shared ✓ | relatif |
| `shared/ui/StatusBadge` | `shared/api` (tipe `IncidentStatus`) | shared → shared ✓ | relatif |

- **`features/submit-report` tidak mengimpor `pages`** maupun `features/login`. Navigasi disuntikkan dari app (R-08). \*a berjalan lewat *handler* yang sudah didaftarkan `AuthService` di `ApiClient` (UC-02).
- **Tidak ada impor antar-page.** `pages/lapor` tidak mengimpor `pages/lapor-hasil` atau `pages/beranda-warga`; perpindahan antarhalaman lewat control atau callback dari rute.
- **Tidak ada impor antar-entity.** Semua kelas UC-03 ada di satu slice `entities/report`, dan `entities/user` tidak dirujuk (asosiasi `Citizen–Report` konseptual, D-8), jadi notasi `@x` belum diperlukan.
- **`shared` tidak mengimpor `entities`/`features`.** `LocationProvider` mengembalikan `LocationReading` dan `PhotoCompressor` menerima `CapturedImage` (P-1).
- **Tidak ada `export *`.** Pemeriksaan memakai `grep` di `quickstart.md`.

## Temuan plan (bahan CDR)

| Kode | Temuan | Usulan |
|---|---|---|
| P-1 | Tiga penyesuaian diagram agar sesuai aturan lapisan FSD: (a) `LocationProvider` di `shared` tidak boleh membuat `GeoLocation` (entity): balikan `LocationReading`, konstruktor dipanggil `ReportService` (R-06); (b) `PhotoCompressor.compress()` menerima `CapturedImage`, dan `Photo implements CapturedImage` (R-07); (c) titik sambung UC-04 `offlineHandler` di `ReportService` (R-17); (d) `discardReport()` dipakai di 4a (lalu Beranda) dan 8a (lalu S5b), jadi tidak boleh membuka Beranda sendiri: di 4a, `CitizenHomePage.open()` dipanggil oleh `CancelReportDialog` setelah `discardReport()`. Catatan kecil: `PageNavigation` ditulis ulang di `report-pages.ts` karena impor antar-slice features dilarang; getter baca `Report` untuk tampilan. | Selaraskan `sequence-UC-03.puml` dan `class-UC-03.puml` saat CDR: tambah `interface LocationReading <<utility>>`, pindahkan `new GeoLocation(…)` ke `RS -> G`, ubah tipe parameter `compress(photo: CapturedImage)`, tambah `Photo ..|> CapturedImage`, tambah `- offlineHandler: ((report: Report) => void) \| null` di `ReportService`; di 4a ganti `RS -> CH : open()` menjadi `CD -> CH : open()` dan tambah `CancelReportDialog ..> CitizenHomePage : membuka`. Nama metode lain tetap. **Diputuskan (CDR): diterima dan diselaraskan (design-notes.md §7).** |
| P-2 | Batasan peneliti menyebut `pages/beranda-warga`, sedangkan UC-02 (FIX, sudah diimplementasikan) memakai `pages/beranda`. | Ganti nama slice dan pindahkan rute ke `(warga)/beranda`. URL `/beranda` tetap; perubahan hanya impor di `app/providers/auth.ts` dan rute. Tabel pemetaan `plan.md` UC-02 diberi catatan lokasi baru (tanpa mengubah diagram UC-02). **Diputuskan (CDR): sesuai usulan.** |
| P-3 | T-10: ukuran target foto belum ditetapkan spec maupun tim web (P-06). | Usulan 1600 px sisi terpanjang, JPEG 0,8 (R-04). Sepakati dengan tim web; angka hanya di `photo-compressor.ts`. **Diputuskan (CDR): dipakai sementara.** |
| P-4 | Butir tim web: `code: "out_of_area"`, `report_no` Warga pada laporan ganda, nilai `status`, cara hitung 300 karakter (*code point*), `device_report_id` idempoten, nama isian multipart, batas unggah. Juga: aplikasi kamera yang tidak merekam GPS di EXIF membuat pembandingan EXIF di API tidak bisa dilakukan. | Kirim `contracts/post-reports.md` ke tim web sebelum BBT mode `live`. |
| P-5 | Spec hanya mengatur kamera dibatalkan (2b). Galat kamera lain tidak diatur. | Diperlakukan seperti 2b (kembali ke Beranda, tanpa pesan) (R-02). **Temuan untuk /speckit-clarify** bila perlu pesan. **Diputuskan (CDR): sesuai usulan.** |
| P-6 | Spec tidak mengatur tombol kembali dari layar hasil (S5, S5b, S5c). | `replaceState` agar formulir lama tidak terbuka lagi (R-12); tombol kembali sistem kemudian kembali ke Beranda Warga. **Diputuskan (CDR): disetujui.** |
| P-7 | 7a: UC-04 belum ada. SC-001 ("100% skenario US1–US8") dibaca **tanpa US7** sampai BBT UC-04; pengecualian ini dicatat di `docs/04-testing/BBT-UC-03.md` (temuan analyze I1). Titik sambung disediakan; sampai UC-04, Warga tetap di Isi Laporan tanpa pesan (R-17). | BBT US7 ditunda ke BBT UC-04. Converge UC-03 tidak menandai 7a sebagai kekurangan. **Diputuskan (CDR): sesuai usulan.** |
| P-8 | Tombol Buka Pengaturan (2a) butuh cara membuka pengaturan aplikasi; batasan peneliti hanya menyebut plugin kamera dan geolokasi. | Plugin native lokal `AppSettings` (Java, satu metode), tanpa dependensi pihak ketiga (R-18). Alternatif: `capacitor-native-settings`. **Diputuskan (CDR): plugin lokal disetujui.** |
| P-9 | Teks pesan "foto belum ada" (6a pengaman) tidak ditetapkan spec. Keadaan ini tidak dapat dicapai dari antarmuka (clarify Q2). | Teks sementara "Foto belum ada." di `entities/report/config/messages.ts`. Tidak diuji BBT. **Diputuskan (CDR): sesuai usulan.** |
| P-10 | Plugin kamera di web memakai input berkas, yang di peramban desktop juga dapat memilih berkas dari disk. | Hanya untuk pengembangan; FR-05 berlaku dan diuji di Android (kamera saja). |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.
