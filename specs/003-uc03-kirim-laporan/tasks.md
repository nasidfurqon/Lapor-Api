---
description: "Daftar tugas implementasi UC-03 Mengirim laporan karhutla"
---

# Tasks: UC-03 · Mengirim laporan karhutla

**Input**: `specs/003-uc03-kirim-laporan/`: plan.md (lolos CDR), spec.md, research.md, data-model.md, contracts/post-reports.md, quickstart.md, sequence-UC-03.puml (FIX), class-UC-03.puml (FIX), design-notes.md (FIX)

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, diurutkan menurut prioritas dan ketergantungan: US1 (P1) → US2 (P1) → US3 (P1) → US2b (P2) → US4 (P2) → US5 (P2) → US6 (P3) → US8 (P3) → US7 (P3).

**Catatan proses**:
- `docs/02-review/CDR-UC-03.md` berkeputusan **Lolos**. Tugas mengikuti plan.md, termasuk penyelarasan **P-1** (a) `LocationReading` dan `GeoLocation` dibuat `ReportService`, (b) `compress(photo: CapturedImage)`, (c) `offlineHandler`, (d) 4a `CancelReportDialog` membuka Beranda. Semuanya sudah ada di `class-UC-03.puml`/`sequence-UC-03.puml`.
- Keputusan CDR yang mengikat: P-2 (`pages/beranda` → `pages/beranda-warga`, URL tetap), P-3 (foto ≤ 1600 px, JPEG 0,8), P-5 (galat kamera = 2b), P-6 (`replaceState` di layar hasil), P-7 (7a hanya titik sambung, tanpa pesan), P-8 (plugin lokal `AppSettings`), P-9 ("Foto belum ada.").
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-03.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-03.puml` (plan.md "Urutan panggilan").
- Teks pesan diambil apa adanya dari spec.md (Clarifications) dan `data-model.md` "Teks antarmuka". Jangan menulis log koordinat, foto, nomor HP, atau token. Jangan menulis warna/ukuran langsung; pakai token `src/app/styles/tokens.css`.

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US8 dan US2b sesuai spec.md
- **[SHARED]**: membuat atau mengubah komponen/infrastruktur bersama yang dipakai ulang UC lain (`shared/*`, `app/providers`, `package.json`, proyek Android)
- **[DEP]**: memasang dependensi npm
- **[PLUGIN]**: memasang, mendaftarkan, atau menyinkronkan plugin Capacitor (termasuk plugin native lokal)

---

## Phase 1: Setup

**Purpose**: dependensi, izin Android, plugin lokal, dan pemindahan slice beranda.

- [X] T001 [DEP] [SHARED] Pasang pustaka EXIF: `npm install piexifjs@^1.0.6` dan `npm install -D @types/piexifjs` (research R-04), sehingga `package.json` dan *lockfile* berubah. Jangan memasang paket lain. `@capacitor/camera` dan `@capacitor/geolocation` sudah ada.
- [X] T002 [P] [PLUGIN] [SHARED] Di `android/app/src/main/AndroidManifest.xml`, tambahkan `<uses-permission android:name="android.permission.CAMERA" />`, `<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />`, `<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />`, dan `<uses-feature android:name="android.hardware.location.gps" android:required="false" />` (research R-03). **Jangan** menambah `ACCESS_BACKGROUND_LOCATION` (NFR-04).
- [X] T003 [P] [PLUGIN] [SHARED] Buat plugin native lokal `android/app/src/main/java/com/lapor_api/app/AppSettingsPlugin.java` (research R-18, keputusan P-8): `@CapacitorPlugin(name = "AppSettings")`, satu `@PluginMethod public void openAppPermissionSettings(PluginCall call)` yang memulai `Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getContext().getPackageName(), null))` dengan `FLAG_ACTIVITY_NEW_TASK`, lalu `call.resolve()`.
- [X] T004 [PLUGIN] [SHARED] Di `android/app/src/main/java/com/lapor_api/app/MainActivity.java`, daftarkan plugin lokal: override `onCreate(Bundle)` dan panggil `registerPlugin(AppSettingsPlugin.class)` **sebelum** `super.onCreate(savedInstanceState)`. Bergantung pada T003.
- [X] T005 [SHARED] Pindahkan slice `src/pages/beranda/` menjadi `src/pages/beranda-warga/` (isi `ui/CitizenHomePage.svelte`, `model/navigation.ts`, `index.ts` tetap). Pindahkan `src/app/routes/beranda/+page.svelte` ke `src/app/routes/(warga)/beranda/+page.svelte` dengan impor `#pages/beranda-warga`. Ubah impor di `src/app/providers/auth.ts` dari `#pages/beranda` menjadi `#pages/beranda-warga` (keputusan P-2). URL `/beranda` dan `open()` tidak berubah.

**Checkpoint**: `npm run check` dan `npm run build` lolos; masuk sebagai Warga (UC-02) tetap membuka Beranda Warga.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**: tipe dan klien API, mock, pembungkus perangkat di `shared/lib`, komponen UI bersama, entity `entities/report`, kerangka `features/submit-report`, dan pemasangan instans di lapisan app.

**⚠️ CRITICAL**: tidak ada pekerjaan *story* sebelum fase ini selesai.

### shared/config dan shared/api

- [X] T006 [P] [SHARED] Di `src/shared/config/api.ts`, tambahkan `export const REPORT_UPLOAD_TIMEOUT_MS = 60000;` dengan komentar "batas waktu unggah POST /reports (research R-13)", dan ekspor lewat `src/shared/config/index.ts`.
- [X] T007 [P] [SHARED] Di `src/shared/api/types.ts`, tambahkan tanpa mengubah isi UC-01/UC-02:
  - `export enum IncidentStatus { received = 'received', verified = 'verified', assigned = 'assigned', in_progress = 'in_progress', resolved = 'resolved', closed = 'closed', rejected = 'rejected' }` (§0.4);
  - `export const INCIDENT_STATUS_VALUES: Readonly<Record<string, IncidentStatus>>` yang memetakan nilai mentah API yang sama ke enum; nilai lain tidak dikenal;
  - `export interface ReportSubmissionData { readonly deviceReportId: string; readonly photo: Blob; readonly latitude: number; readonly longitude: number; readonly accuracyM: number; readonly reportedAt: Date; readonly description: string }`;
  - `export class ReportResult { constructor(readonly reportNumber: string, readonly status: IncidentStatus, readonly isDuplicate: boolean, readonly mainReportNumber: string) {} }`.
- [X] T008 [P] [SHARED] Di `src/shared/api/errors.ts`, tambahkan `export class OutOfAreaError extends Error` (nama `'OutOfAreaError'`, pesan kosong), dengan komentar "422 code out_of_area (8a)".
- [X] T009 [SHARED] Ubah `src/shared/api/client.ts` (research R-13; contracts/post-reports.md):
  - `request()` menerima badan `FormData` selain JSON, dan parameter opsional `timeoutMs` (bawaan `REQUEST_TIMEOUT_MS`). Untuk `FormData`, header `Content-Type` **tidak** diisi dan badan dikirim apa adanya. Token dan 401 tetap seperti UC-02;
  - tambah `postReport(data: ReportSubmissionData): Promise<ReportResult>`: susun `FormData` dengan `foto` (`data.photo`, nama `report.jpg`), `lat`, `lng`, `akurasi` (string angka), `waktu` (`data.reportedAt` ISO 8601 dengan zona waktu), `keterangan`, `device_report_id`; panggil `request('POST', '/reports', formData, REPORT_UPLOAD_TIMEOUT_MS)`;
  - balikan 2xx: `report_no` harus string tak kosong dan `status` harus ada di `INCIDENT_STATUS_VALUES`; bila tidak → lempar `ApiError(status)` (8c, respons tak terduga). Selain itu → `new ReportResult(report_no, status, is_duplicate === true, main_report_no ?? report_no)`;
  - respons `422` dengan `code === 'out_of_area'` → lempar `new OutOfAreaError()` **sebelum** `toApiError`; status non-2xx lain (termasuk `403`, analyze K1) tetap `ApiError`; gagal terhubung/batas waktu tetap `NetworkError`.
  Bergantung pada T006, T007, T008.
- [X] T010 [P] [SHARED] Buat `src/shared/api/mock/report.ts` sesuai contracts/post-reports.md "Aturan mock" (research R-14): fungsi `mockReport(body: unknown, signal: AbortSignal): Promise<MockResponse>` yang membaca `FormData`, lalu memeriksa **berurutan** `#401` → 401, `#500` → 500, `#422` → 422 `{ message, errors: { foto: ['Berkas bukan gambar.'] } }`, `#lambat` → tidak menjawab sampai `signal` dibatalkan, `device_report_id` pernah dikirim → 200 isi yang sama, lokasi di luar kotak lat −0,60…0,45 / lng 110,55…111,45 → 422 `{ code: 'out_of_area' }`, ≤ 50 m (Haversine) dari laporan utama mock → 201 ganda (`status` kejadian itu, `main_report_no` utama), lainnya → 201 baru `LA-` + 4 digit berurutan mulai `LA-0001`, `status: 'received'` (atau `'verified'` bila keterangan diawali `#verified`). Data hanya di memori; tanpa log. Tambahkan jeda singkat seperti `mock/login.ts`.
- [X] T011 [SHARED] Di `src/shared/api/mock/index.ts`, tambahkan rute `POST /reports` → `mockReport`. Di `src/shared/api/index.ts`, ekspor `IncidentStatus`, `ReportResult`, `OutOfAreaError`, dan `type ReportSubmissionData` (tanpa `export *`). Bergantung pada T007, T008, T010.

### shared/lib (pembungkus perangkat)

- [X] T012 [P] [SHARED] [PLUGIN] Buat `src/shared/lib/device-camera.ts` (research R-01, R-02; keputusan P-5): `export interface CapturedImage { readonly blob: Blob; readonly takenAt: Date }`; `export class DeviceCamera { takePhoto(): Promise<CapturedImage | null> }` yang memanggil `Camera.takePhoto({ quality: 100, correctOrientation: false, saveToGallery: false, includeMetadata: true })`, mengambil `Blob` dari `webPath` lewat `fetch`, mengisi `takenAt` dari `metadata.creationDate` bila ada (selain itu `new Date()`), dan mengembalikan `null` bila promise ditolak (dibatalkan atau galat kamera apa pun). **Jangan** memakai `getPhoto` atau `chooseFromGallery` (FR-05). Ekspor instans `deviceCamera`.
- [X] T013 [P] [SHARED] [PLUGIN] Buat `src/shared/lib/device-permissions.ts` (research R-03): `export enum PermissionState { granted = 'granted', prompt = 'prompt', denied = 'denied', permanentlyDenied = 'permanentlyDenied' }`; `export class DevicePermissions` dengan `checkCameraAndLocation(): Promise<PermissionState>` (`Camera.checkPermissions().camera` dan `Geolocation.checkPermissions().location`; keduanya `granted` → `granted`; salah satu `denied` → `permanentlyDenied`; lainnya → `prompt`) dan `requestCameraAndLocation(): Promise<PermissionState>` (minta **berurutan**: `Camera.requestPermissions({ permissions: ['camera'] })`, lalu `Geolocation.requestPermissions({ permissions: ['location'] })`; keduanya `granted` → `granted`, selain itu → `denied`). Di web, bila `checkPermissions` tidak didukung, kembalikan `granted`. Ekspor instans `devicePermissions`.
- [X] T014 [P] [SHARED] [PLUGIN] Buat `src/shared/lib/device-settings.ts` (research R-18): `registerPlugin<{ openAppPermissionSettings(): Promise<void> }>('AppSettings')`; `export class DeviceSettings { openAppPermissionSettings(): void }` yang memanggil plugin di Android dan tidak melakukan apa pun di web (`Capacitor.isNativePlatform()`). Ekspor instans `deviceSettings`.
- [X] T015 [P] [SHARED] [PLUGIN] Buat `src/shared/lib/location-provider.ts` (research R-05, R-06; P-1a): `export interface LocationReading { readonly latitude: number; readonly longitude: number; readonly accuracyM: number }`; `export class LocationUnavailableError extends Error`; `export class LocationProvider { getCurrentLocation(timeoutMs: number): Promise<LocationReading> }` yang memanggil `Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 })` **sekali** dan mengubah kegagalan apa pun menjadi `LocationUnavailableError`. `accuracyM` = `coords.accuracy` apa adanya. **Tanpa** `watchPosition` (NFR-04). Ekspor instans `locationProvider`.
- [X] T016 [P] [SHARED] Buat `src/shared/lib/photo-compressor.ts` (research R-04, R-07; P-1b, P-3): `export class PhotoCompressor { compress(photo: CapturedImage): Promise<Blob> }`:
  1. baca `photo.blob` sebagai *data URL*, lalu `piexif.load()` (galat atau tanpa EXIF → lanjut tanpa EXIF);
  2. `createImageBitmap(blob, { imageOrientation: 'from-image' })`; skala agar **sisi terpanjang ≤ 1600 px** (tidak memperbesar); gambar ke `canvas`; `toDataURL('image/jpeg', 0.8)`;
  3. bila ada EXIF: set `0th[piexif.ImageIFD.Orientation] = 1`, kosongkan `thumbnail` dan `1st`, **salin IFD `GPS` utuh**, lalu `piexif.insert(piexif.dump(exif), dataUrl)`;
  4. kembalikan `Blob` `image/jpeg`.
  Jangan menulis koordinat perangkat ke EXIF. Ekspor instans `photoCompressor`. Bergantung pada T001 dan T012 (tipe `CapturedImage`).
- [X] T017 [SHARED] Di `src/shared/lib/index.ts`, ekspor `DeviceCamera`, `deviceCamera`, `type CapturedImage`, `DevicePermissions`, `devicePermissions`, `PermissionState`, `DeviceSettings`, `deviceSettings`, `LocationProvider`, `locationProvider`, `LocationUnavailableError`, `type LocationReading`, `PhotoCompressor`, `photoCompressor` (tanpa `export *`). Bergantung pada T012–T016.

### shared/ui (komponen bersama)

- [X] T018 [P] [SHARED] Buat `src/shared/ui/StatusBadge/StatusBadge.svelte` (research R-20; design.md §2.3, §7.4, §11): prop `status: IncidentStatus`; peta nilai → label Indonesia dari design.md §2.3 (`received` → "Diterima", dst. untuk ketujuh status); bentuk pil (titik 6 + label) dengan warna dari token `--st-<status>-bg` / `--st-<status>-fg` dan ukuran dari token. Ekspor di `src/shared/ui/index.ts`. Bergantung pada T007.
- [X] T019 [P] [SHARED] Di `src/shared/ui/TextField/TextField.svelte`, tambahkan prop opsional `multiline?: boolean` (merender `<textarea>` dengan gaya Kolom Isian yang sama, **tanpa** `maxlength`) dan `oninput?: (value: string) => void` yang dipanggil setiap ketikan. Perilaku dan tampilan yang lama tidak berubah (UC-01, UC-02).

### entities/report

- [X] T020 [P] Buat `src/entities/report/model/report-field-error.ts` (D-1): `export enum ReportField { photo = 'photo', location = 'location', description = 'description' }`; `export class ReportFieldError { constructor(readonly field: ReportField, readonly message: string) {} }`.
- [X] T021 [P] Buat `src/entities/report/config/messages.ts`: `PHOTO_MISSING_MESSAGE = 'Foto belum ada.'` (keputusan P-9), `LOCATION_MISSING_MESSAGE = 'Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi.'`, `DESCRIPTION_TOO_LONG_MESSAGE = 'Keterangan paling banyak 300 karakter.'`, `DESCRIPTION_MAX_LENGTH = 300`.
- [X] T022 [P] Buat `src/entities/report/model/photo.ts`: `export class Photo implements CapturedImage { constructor(readonly blob: Blob, readonly takenAt: Date) {} }` (P-1b; `CapturedImage` dari `#shared/lib`).
- [X] T023 [P] Buat `src/entities/report/model/geo-location.ts`: `export class GeoLocation { constructor(readonly latitude: number, readonly longitude: number, readonly accuracyM: number) {} }`.
- [X] T024 [P] Buat `src/entities/report/model/incident.ts`: `export class Incident { constructor(readonly status: IncidentStatus, readonly mainReportNumber: string) {} }` (`IncidentStatus` dari `#shared/api`).
- [X] T025 Buat `src/entities/report/model/report.ts` sesuai data-model.md `Report`:
  - `readonly deviceReportId: string` = `crypto.randomUUID()` di konstruktor (R-15), `readonly photo: Photo`, `readonly reportedAt: Date` = `photo.takenAt`;
  - privat `#location: GeoLocation | null = null`, `#description = ''`, `#reportNumber: string | null = null`, `#incident: Incident | null = null`, masing-masing dengan getter TypeScript `get location()`, `get description()`, `get reportNumber()`, `get incident()` (akses atribut class diagram, bukan operasi baru; analyze I2). Jangan menambah metode `getX()`;
  - `constructor(photo: Photo)`, `setLocation(location: GeoLocation): void`, `setDescription(text: string): void` (apa adanya, tanpa `trim()`);
  - `descriptionLength(): number` = `Array.from(this.description).length` (R-16);
  - `validate(): ReportFieldError[]` dengan urutan: `photo` bila `photo.blob.size === 0` → `PHOTO_MISSING_MESSAGE`; `location` bila `null` → `LOCATION_MISSING_MESSAGE`; `description` bila `descriptionLength() > 300` → "Keterangan paling banyak 300 karakter.";
  - `toSubmissionData(compressedPhoto: Blob): ReportSubmissionData` (koordinat dan akurasi dari `location`);
  - `markSent(reportNumber: string, incident: Incident): void`.
  Bergantung pada T020–T024.
- [X] T026 Buat `src/entities/report/index.ts`: ekspor `Report`, `Photo`, `GeoLocation`, `Incident`, `ReportField`, `ReportFieldError`, dan pesan yang dipakai halaman (tanpa `export *`). Bergantung pada T025.

### features/submit-report (kerangka)

- [X] T027 [P] Buat `src/features/submit-report/model/submit-outcome.ts`: `export enum SubmitOutcomeKind { sent = 'sent', duplicate = 'duplicate', invalid = 'invalid', offline = 'offline', outOfArea = 'outOfArea', sessionExpired = 'sessionExpired', failed = 'failed' }`; `export class SubmitOutcome { constructor(readonly kind: SubmitOutcomeKind, readonly fieldErrors: ReportFieldError[] = [], readonly report: Report | null = null) {} }`.
- [X] T028 [P] Buat `src/features/submit-report/model/report-pages.ts` (research R-08): `PageNavigation { open(): void }`, `PermissionPageView { showExplanation(): void; showDenied(): void }`, `PhotoPreviewPageView { show(photo: Photo): void }`, `ReportFormPageView { open(report: Report): void; showLocating(): void; showLocation(location: GeoLocation): void; showLocationError(): void; showCharCount(length: number): void; showFieldErrors(fieldErrors: ReportFieldError[]): void; showSendFailed(): void; resumeEditing(): void }`, `ReportResultPageView { open(report: Report): void }`, `OutOfAreaPageView { open(): void }`, dan `export interface ReportPages { readonly citizenHomePage: PageNavigation; readonly permissionPage: PermissionPageView; readonly photoPreviewPage: PhotoPreviewPageView; readonly reportFormPage: ReportFormPageView; readonly reportSentPage: ReportResultPageView; readonly outOfAreaPage: OutOfAreaPageView; readonly duplicateReportPage: ReportResultPageView }`.
- [X] T029 Buat `src/features/submit-report/model/report-submission-service.ts` dengan kerangka `export class ReportSubmissionService { constructor(private readonly api: ApiClient, private readonly network: NetworkStatus, private readonly compressor: PhotoCompressor) {} submit(report: Report): Promise<SubmitOutcome> }`. Isi `submit()` ditulis bertahap di fase *story* (T037, T042, T043, T057, T059). Bergantung pada T026, T027.
- [X] T030 Buat `src/features/submit-report/model/report-service.ts` dengan kerangka `export class ReportService`: konstruktor `(pages: ReportPages, submission: ReportSubmissionService, permissions: DevicePermissions, camera: DeviceCamera, locationProvider: LocationProvider)`; field privat `currentReport: Report | null = null`, `currentPhoto: Photo | null = null`, `offlineHandler: ((report: Report) => void) | null = null` (P-1c); metode `startReport`, `requestPermissions`, `openCamera`, `retakePhoto`, `acceptPhoto`, `locate`, `updateDescription`, `discardReport`, `submit` dengan tanda tangan sesuai `class-UC-03.puml`. Isi ditulis bertahap di fase *story*. Bergantung pada T028, T029.
- [X] T031 Buat `src/features/submit-report/index.ts`: ekspor `ReportService`, `ReportSubmissionService`, `SubmitOutcome`, `SubmitOutcomeKind`, `type ReportPages` dan tipe `*View` (tanpa `export *`). Bergantung pada T030.

### pages (kerangka) dan app/providers

- [X] T032 Buat kerangka slice `src/pages/lapor/` dan `src/pages/lapor-hasil/` (research R-09, R-10):
  - `config/messages.ts` berisi teks dari data-model.md "Teks antarmuka";
  - model tampilan `model/permission-page.svelte.ts` (`permissionPage`), `model/photo-preview-page.svelte.ts` (`photoPreviewPage`), `model/report-form-page.svelte.ts` (`reportFormPage`), `model/cancel-report-dialog.svelte.ts` (`cancelReportDialog`), `model/report-sent-page.svelte.ts` (`reportSentPage`), `model/out-of-area-page.ts` (`outOfAreaPage`), `model/duplicate-report-page.svelte.ts` (`duplicateReportPage`): objek modul dengan metode sesuai `ReportPages`, sementara kosong (diisi di fase *story*);
  - `index.ts` per slice yang mengekspor objek-objek itu dan komponen halaman (tanpa `export *`).
  Bergantung pada T026.
- [X] T033 [SHARED] Buat `src/app/providers/report.ts` (plan "Berkas per slice"): `export const reportSubmissionService = new ReportSubmissionService(apiClient, networkStatus, photoCompressor)` dan `export const reportService = new ReportService({ citizenHomePage: { open: openCitizenHome }, permissionPage, photoPreviewPage, reportFormPage, reportSentPage, outOfAreaPage, duplicateReportPage }, reportSubmissionService, devicePermissions, deviceCamera, locationProvider)`, dengan impor dari `#features/submit-report`, `#pages/lapor`, `#pages/lapor-hasil`, `#pages/beranda-warga`, `#shared/api`, `#shared/lib`. Bergantung pada T011, T017, T031, T032.

**Checkpoint**: `npm run check` lolos; `grep` aturan lapisan di quickstart.md tanpa hasil.

---

## Phase 3: User Story 1 - Warga mengirim laporan lengkap dan mendapat nomor laporan (Priority: P1) 🎯 MVP

**Goal**: LAPOR → kamera → pratinjau (Ulangi/Lanjutkan) → Isi Laporan dengan lokasi otomatis dan keterangan opsional tanpa kategori → Kirim → Laporan Terkirim dengan nomor dan status Diterima.

**Independent Test**: quickstart skenario 1–3 (US1-1 – US1-10). Dengan izin sudah diberikan, GPS aktif, dan lokasi dalam Sekadau.

- [X] T034 [US1] Di `src/pages/beranda-warga/ui/CitizenHomePage.svelte`, tambahkan Tombol LAPOR (design.md §7.9, token `--cahaya-lapor`, area sentuh ≥ `--tinggi-sentuh`) dengan prop `onReport: () => void`. Di `src/app/routes/(warga)/beranda/+page.svelte`: `<CitizenHomePage onReport={() => reportService.startReport()} />`.
- [X] T035 [US1] Di `src/features/submit-report/model/report-service.ts`, isi jalur utama (sequence langkah 1–4):
  - `startReport()`: kosongkan `currentReport`/`currentPhoto`, `permissions.checkCameraAndLocation()`, dan bila `granted` → `openCamera()` (cabang 2a di T052);
  - `openCamera()`: `camera.takePhoto()` → bila tidak `null`: `new Photo(blob, takenAt)`, `currentPhoto = photo`, `pages.photoPreviewPage.show(photo)` (cabang 2b di T048);
  - `retakePhoto()`: `openCamera()`;
  - `acceptPhoto()`: `new Report(currentPhoto)`, `currentReport = report`, `pages.reportFormPage.open(report)`, `locate()`;
  - `locate()`: `pages.reportFormPage.showLocating()`, `locationProvider.getCurrentLocation(30000)` → `new GeoLocation(latitude, longitude, accuracyM)` (P-1a) → `currentReport.setLocation(location)` → `pages.reportFormPage.showLocation(location)` (cabang 3a di T055);
  - `updateDescription(text)`: `currentReport.setDescription(text)` lalu `return currentReport.descriptionLength()`.
- [X] T036 [US1] Di `report-service.ts`, isi `submit()`: panggil `submission.submit(currentReport)`, lalu untuk `sent` → `pages.reportSentPage.open(outcome.report)`. Cabang lain diisi di fase *story* berikutnya.
- [X] T037 [US1] Di `src/features/submit-report/model/report-submission-service.ts`, isi jalur utama: `report.validate()` (bila tidak kosong → `SubmitOutcome(invalid, errors)`), `network.isOnline()`, `compressor.compress(report.photo)`, `report.toSubmissionData(blob)`, `api.postReport(data)` → `new Incident(result.status, result.mainReportNumber)` → `report.markSent(result.reportNumber, incident)` → `SubmitOutcome(result.isDuplicate ? duplicate : sent, [], report)`. Untuk sementara, galat dilempar ulang; pemetaan galat di T042, T046, T057, T060, T062.
- [X] T038 [P] [US1] Isi `src/pages/lapor/model/photo-preview-page.svelte.ts`: `show(photo)` menyimpan foto ke `$state` (URL objek dari `photo.blob`) lalu `goto('/lapor/pratinjau')`. Buat `src/pages/lapor/ui/PhotoPreviewPage.svelte` (AppBar, foto §7.5, `Button` garis "Ulangi" → `onRetake`, `Button` primer "Lanjutkan" → `onAccept`) dan rute `src/app/routes/(warga)/lapor/pratinjau/+page.svelte` yang meneruskan `reportService.retakePhoto()` / `reportService.acceptPhoto()`.
- [X] T039 [US1] Isi `src/pages/lapor/model/report-form-page.svelte.ts` (data-model.md "Keadaan tampilan"): `open(report)` (simpan, kosongkan keadaan lain, `goto('/lapor')`), `showLocating()`, `showLocation(location)`, `showCharCount(length)`. Buat `src/pages/lapor/ui/ReportFormPage.svelte`: AppBar "Isi Laporan", foto (§7.5), blok lokasi ("Mencari lokasi…" / koordinat + "±n m"), `TextField multiline` keterangan tanpa `maxlength` dengan penghitung "n/300" (`oninput` → `onDescriptionInput(text)` → balikan diteruskan ke `reportFormPage.showCharCount(length)`), **tanpa** pilihan kategori, `Button` primer "Kirim Laporan" → `onSubmit`. Rute `src/app/routes/(warga)/lapor/+page.svelte` meneruskan callback ke `reportService` (plan "Berkas per slice"). Bergantung pada T019.
- [X] T040 [P] [US1] Isi `src/pages/lapor-hasil/model/report-sent-page.svelte.ts`: `open(report)` menyimpan `report` lalu `goto('/lapor/terkirim', { replaceState: true })` (P-6). Buat `src/pages/lapor-hasil/ui/ReportSentPage.svelte` (Layar hasil §7.10): "Laporan terkirim", `report.reportNumber`, `<StatusBadge status={report.incident.status} />`, `Button` "Kembali ke Beranda" → `onHome`. Rute `src/app/routes/(warga)/lapor/terkirim/+page.svelte` dengan `onHome={openCitizenHome}`. Bergantung pada T018.

**Checkpoint**: quickstart skenario 1–3 berjalan di mode mock (US1 lengkap).

---

## Phase 4: User Story 2 - Isian diperiksa sebelum dikirim (Priority: P1)

**Goal**: keterangan > 300 ditolak dengan pesan pada isian; batas 300/301; penghitung "n/300"; tidak ada kiriman.

**Independent Test**: quickstart skenario 4–6 (US2-1 – US2-8).

- [X] T041 [US2] Di `report-form-page.svelte.ts`, isi `showFieldErrors(fieldErrors)`: simpan galat per `ReportField`. Di `ReportFormPage.svelte`, tampilkan galat `description` di `TextField` (keadaan Galat) dan galat `photo` di bawah foto; kosongkan galat saat Kirim ditekan.
- [X] T042 [US2] Di `report-service.ts` `submit()`, cabang `invalid` → `pages.reportFormPage.showFieldErrors(outcome.fieldErrors)`; bila ada galat `ReportField.location` → juga `pages.reportFormPage.showLocationError()` (sequence 6a). Pastikan di `report-submission-service.ts` cabang `invalid` kembali **sebelum** `isOnline()` sehingga tidak ada kiriman.

**Checkpoint**: 300 karakter terkirim, 301 ditolak, "301/300" tampil, spasi dihitung.

---

## Phase 5: User Story 3 - Laporan di luar Kabupaten Sekadau (Priority: P1)

**Goal**: 422 `out_of_area` → isian dibuang → S5b dengan pesan, Telepon 110, Kembali ke Beranda.

**Independent Test**: quickstart skenario 9 (US3-1 – US3-5).

- [X] T043 [US3] Di `report-submission-service.ts`, tangkap `OutOfAreaError` → `SubmitOutcome(outOfArea)`.
- [X] T044 [US3] Di `report-service.ts` `submit()`, cabang `outOfArea` → `discardReport()` lalu `pages.outOfAreaPage.open()`. Isi `discardReport()`: `currentReport = null`, `currentPhoto = null` (tanpa navigasi, P-1d).
- [X] T045 [P] [US3] Isi `src/pages/lapor-hasil/model/out-of-area-page.ts`: `open()` = `goto('/lapor/di-luar-wilayah', { replaceState: true })`. Buat `src/pages/lapor-hasil/ui/OutOfAreaPage.svelte` (Layar hasil §7.10): "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110.", tautan `<a href="tel:110">` bergaya tombol primer "Telepon 110" (R-19), `Button` "Kembali ke Beranda" → `onHome`. Rute `src/app/routes/(warga)/lapor/di-luar-wilayah/+page.svelte`.

**Checkpoint**: S5b tampil tanpa nomor laporan; LAPOR berikutnya tidak memuat isian lama.

---

## Phase 6: User Story 2b - Membatalkan kamera atau keluar dari layar Isi Laporan (Priority: P2)

**Goal**: kamera dibatalkan → Beranda (2b); keluar dari Isi Laporan → "Batalkan laporan?" (4a).

**Independent Test**: quickstart skenario 7–8 (US2b-1 – US2b-4).

- [X] T046 [US2b] Di `report-service.ts` `openCamera()`, bila `camera.takePhoto()` mengembalikan `null` → `pages.citizenHomePage.open()` (2b; juga galat kamera apa pun, P-5).
- [X] T047 [US2b] Isi `src/pages/lapor/model/cancel-report-dialog.svelte.ts` (`open()` → `dialogOpen = true`) dan `report-form-page.svelte.ts` `resumeEditing()` (`dialogOpen = false`). Buat `src/pages/lapor/ui/CancelReportDialog.svelte` (Dialog §7.12): "Batalkan laporan?", `Button` "Tidak" → `reportFormPage.resumeEditing()`, `Button` bahaya "Ya" → `onDiscard()` lalu `onHome()` (P-1d).
- [X] T048 [US2b] Di `ReportFormPage.svelte`, pasang `<CancelReportDialog>`, AppBar `onBack` → `cancelReportDialog.open()`, dan `beforeNavigate` (R-11): bila `navigation.type` adalah `popstate` atau `link` dan dialog belum disetujui → `navigation.cancel()` lalu `cancelReportDialog.open()`. Navigasi `goto` tidak dicegat. Rute `src/app/routes/(warga)/lapor/+page.svelte` meneruskan `onDiscard={() => reportService.discardReport()}` dan `onHome={openCitizenHome}`.

**Checkpoint**: tombol kembali Android dan ← AppBar sama-sama memunculkan dialog; Ya → Beranda, tanpa kiriman dan tanpa draf.

---

## Phase 7: User Story 4 - Laporan ganda (Priority: P2)

**Goal**: `is_duplicate` → S5c dengan pesan, nomor laporan Warga, nomor laporan utama, status yang diikuti.

**Independent Test**: quickstart skenario 10–12 (US4-1 – US4-5).

- [X] T049 [US4] Di `report-service.ts` `submit()`, cabang `duplicate` → `pages.duplicateReportPage.open(outcome.report)`.
- [X] T050 [P] [US4] Isi `src/pages/lapor-hasil/model/duplicate-report-page.svelte.ts`: `open(report)` menyimpan `report` lalu `goto('/lapor/ganda', { replaceState: true })`. Buat `src/pages/lapor-hasil/ui/DuplicateReportPage.svelte` (Layar hasil §7.10): "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama.", nomor laporan Warga (`report.reportNumber`), nomor laporan utama (`report.incident.mainReportNumber`), `<StatusBadge status={report.incident.status} />`, `Button` "Kembali ke Beranda" → `onHome`. Rute `src/app/routes/(warga)/lapor/ganda/+page.svelte`. Bergantung pada T018.

**Checkpoint**: kiriman kedua di titik sama → S5c dengan dua nomor berbeda; dengan `#verified` → label Diverifikasi.

---

## Phase 8: User Story 5 - Izin kamera dan lokasi (Priority: P2)

**Goal**: penjelasan + Lanjutkan → izin diminta berurutan; ditolak/permanen → pesan + Buka Pengaturan / Kembali.

**Independent Test**: quickstart skenario 13 (US5-1 – US5-8), di Android.

- [X] T051 [P] [US5] Isi `src/pages/lapor/model/permission-page.svelte.ts`: `showExplanation()` (mode `explanation`, `goto('/lapor/izin')`) dan `showDenied()` (mode `denied`; `goto` bila belum di `/lapor/izin`). Buat `src/pages/lapor/ui/PermissionPage.svelte`: mode `explanation` → "Lapor Api memerlukan kamera untuk memotret titik api dan lokasi untuk menandai tempat kejadian." + `Button` primer "Lanjutkan" → `onContinue`; mode `denied` → "Izin kamera dan lokasi diperlukan untuk membuat laporan. Aktifkan lewat Pengaturan > Aplikasi > Lapor Api > Izin." + `Button` "Buka Pengaturan" → `onOpenSettings` dan `Button` teks "Kembali" → `onBack`. Rute `src/app/routes/(warga)/lapor/izin/+page.svelte`: `onContinue={() => reportService.requestPermissions()}`, `onOpenSettings={() => deviceSettings.openAppPermissionSettings()}`, `onBack={openCitizenHome}`.
- [X] T052 [US5] Di `report-service.ts`: `startReport()` cabang `prompt` → `pages.permissionPage.showExplanation()`, cabang `permanentlyDenied` → `pages.permissionPage.showDenied()`; `requestPermissions()` → `permissions.requestCameraAndLocation()` → `granted` → `openCamera()`, lainnya → `pages.permissionPage.showDenied()`.
- [ ] T053 [US5] [PLUGIN] Jalankan `npm run build && npx cap sync android`. Pastikan keluaran mencantumkan `@capacitor/camera` dan `@capacitor/geolocation`, lalu uji di perangkat bahwa `AppSettings` terdaftar (Buka Pengaturan membuka info aplikasi). Catat hasilnya di "Catatan implementasi". Bergantung pada T002–T004, T051.

**Checkpoint**: izin pertama kali, tolak kamera, tolak lokasi, "jangan tanya lagi", dan izin yang sudah ada sesuai US5.

---

## Phase 9: User Story 6 - GPS gagal didapat (Priority: P3)

**Goal**: 30 detik / layanan mati → pesan 3a + Coba Lagi; Kirim tanpa lokasi ditolak.

**Independent Test**: quickstart skenario 14 (US6-1 – US6-6).

- [X] T054 [US6] Di `report-form-page.svelte.ts`, isi `showLocationError()` (`locationStatus = 'error'`). Di `ReportFormPage.svelte`, tampilkan Kotak info (§7.7) "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." dengan `Button` "Coba Lagi" → `onRetryLocation`.
- [X] T055 [US6] Di `report-service.ts` `locate()`, tangkap `LocationUnavailableError` → `pages.reportFormPage.showLocationError()`. Batas waktu tetap `30000` ms.

**Checkpoint**: pesan muncul tepat setelah 30 detik; Coba Lagi mengisi lokasi; akurasi besar tetap terkirim tanpa peringatan.

---

## Phase 10: User Story 8 - Kiriman ditolak API atau sesi berakhir (Priority: P3)

**Goal**: 8c "Gagal mengirim laporan, coba lagi" dengan isian tetap; \*a lewat *handler* UC-02.

**Independent Test**: quickstart skenario 15–16 (US8-1 – US8-4).

- [X] T056 [US8] Di `report-form-page.svelte.ts`, isi `showSendFailed()` (`sendFailed = true`; dikosongkan saat Kirim ditekan). Di `ReportFormPage.svelte`, tampilkan Kotak info "Gagal mengirim laporan, coba lagi"; foto, lokasi, dan keterangan tetap.
- [X] T057 [US8] Di `report-submission-service.ts`, tangkap `ApiError`: `status === 401` → `SubmitOutcome(sessionExpired)`; selain itu → `SubmitOutcome(failed)`. Galat tak terduga lain (bukan `NetworkError`/`OutOfAreaError`) → `failed`.
- [X] T058 [US8] Di `report-service.ts` `submit()`, cabang `failed` → `pages.reportFormPage.showSendFailed()`; cabang `sessionExpired` → tidak melakukan apa pun (layar Masuk sudah dibuka `AuthService.handleSessionExpired()` lewat *handler* `ApiClient`, UC-02).

**Checkpoint**: `#422` dan `#500` → pesan 8c dan isian tetap; `#401` → layar Masuk dengan pesan sesi berakhir.

---

## Phase 11: User Story 7 - Jaringan tidak tersedia (Priority: P3) · titik sambung UC-04

**Goal**: 7a dikenali (tidak terhubung, gagal terhubung, batas waktu) dan diserahkan ke titik sambung UC-04. **Belum menyimpan draf** (P-7).

**Independent Test**: tinjauan kode. BBT US7 ditunda ke BBT UC-04 (quickstart skenario 17).

- [X] T059 [US7] Di `report-submission-service.ts`: `network.isOnline() === false` → `SubmitOutcome(offline)` tanpa memanggil `compress` atau `postReport`; tangkap `NetworkError` dari `postReport` (termasuk batas waktu 60 detik) → `SubmitOutcome(offline)`.
- [X] T060 [US7] Di `report-service.ts` `submit()`, cabang `offline` → `this.offlineHandler?.(report)` dengan komentar "titik sambung UC-04 (P-1c, research R-17); kosong di UC-03". Tidak ada pesan dan tidak ada navigasi; Warga tetap di Isi Laporan dengan isian utuh.

**Checkpoint**: mode pesawat → tidak ada kiriman, tidak ada pesan, isian utuh.

---

## Phase 12: Polish & pemeriksaan lintas-*story*

- [X] T061 Jalankan `npm run check`, `npm run build`, `npm run lint`, lalu semua `grep` di `specs/003-uc03-kirim-laporan/quickstart.md` ("Gerbang kualitas" dan "Pemeriksaan nama"). Tambahan FR-016 (analyze U2): `grep -rnE "haversine|Haversine|110\.55|111\.45|out_of_area" src --include=*.ts --include=*.svelte` hanya boleh menghasilkan baris di `src/shared/api/mock/` dan pemetaan `out_of_area` di `src/shared/api/client.ts`; aplikasi tidak menghitung wilayah atau jarak 50 m sendiri. Perbaiki temuan.
- [X] T062 Periksa ulang urutan panggilan di `report-service.ts` dan `report-submission-service.ts` terhadap `sequence-UC-03.puml` dan tabel `data-model.md` "Pemetaan SubmitOutcome → tindakan", termasuk `discardReport()` di 8a sebelum `outOfAreaPage.open()`.
- [X] T063 [P] Periksa privasi (research R-21): tidak ada `console.*` di `src/shared`, `src/features/submit-report`, `src/entities/report`, `src/pages/lapor`, `src/pages/lapor-hasil`; tidak ada koordinat/foto yang disimpan di luar memori.
- [ ] T064 [P] Periksa tampilan di Android: area sentuh ≥ 44, teks Indonesia, token CSS, layar hasil dibuka dengan `replaceState` (tombol kembali dari S5/S5b/S5c tidak membuka formulir lama).
- [ ] T065 Jalankan quickstart skenario 1–16 di perangkat Android fisik (mode mock) sebagai uji asap sebelum BBT peneliti; catat hasil di "Catatan implementasi". Saat menyusun `docs/04-testing/BBT-UC-03.md`, tulis bahwa US7 dikecualikan dari SC-001 dan diuji di BBT UC-04 (plan P-7, analyze I1).

---

## Dependencies & Execution Order

### Ketergantungan fase

- **Phase 1 Setup**: tanpa prasyarat. T004 → T003. T005 bebas.
- **Phase 2 Foundational**: bergantung pada Phase 1 (T001 untuk T016). Urutan internal: T006–T008 → T009 → T011; T010 → T011; T012 → T016; T012–T016 → T017; T007 → T018; T020–T024 → T025 → T026; T026, T027 → T029; T028, T029 → T030 → T031; T026 → T032; T011, T017, T031, T032 → T033.
- **Phase 3 US1**: bergantung pada Phase 2. T035 → T036; T037 bebas dari T035; T038, T040 [P]; T039 bergantung pada T019.
- **Phase 4–11**: masing-masing bergantung pada Phase 3 (US1 membentuk jalur `submit()` dan layar Isi Laporan).
- **Phase 12 Polish**: setelah semua *story* yang diinginkan selesai.

### Ketergantungan antar-*story*

- **US1** adalah dasar semua *story* lain.
- **US2, US3, US4, US6, US8, US7** hanya menambah cabang ke `submit()`/`locate()` dan dapat dikerjakan berurutan setelah US1; cabang di berkas yang sama tidak boleh dikerjakan paralel.
- **US2b** butuh layar Isi Laporan (US1).
- **US5** dapat dikerjakan setelah US1; uji di perangkat butuh T053.

### Penanda khusus

| Penanda | Tugas |
|---|---|
| **[DEP]** pasang dependensi npm | T001 |
| **[PLUGIN]** plugin Capacitor / native | T002, T003, T004, T012, T013, T014, T015, T053 |
| **[SHARED]** komponen/infrastruktur bersama | T001–T019, T033 |
| Komponen UI bersama baru/diubah | T018 (`StatusBadge` baru), T019 (`TextField` multibaris) |

### Peluang paralel

- Phase 1: T002, T003, T005 paralel.
- Phase 2: T006, T007, T008, T010 paralel; T012–T016 paralel (berkas berbeda, T016 setelah T012); T018, T019 paralel; T020–T024 paralel; T027, T028 paralel.
- Phase 3: T038 dan T040 paralel dengan T039.
- Phase 5, 7, 8: halaman hasil/izin (T045, T050, T051) paralel dengan cabang service.
- Phase 12: T063, T064 paralel.

## Parallel Example: Phase 2

```text
T006 REPORT_UPLOAD_TIMEOUT_MS         (src/shared/config/api.ts)
T007 IncidentStatus, ReportResult …   (src/shared/api/types.ts)
T008 OutOfAreaError                   (src/shared/api/errors.ts)
T010 mockReport                       (src/shared/api/mock/report.ts)
T012 DeviceCamera                     (src/shared/lib/device-camera.ts)
T013 DevicePermissions                (src/shared/lib/device-permissions.ts)
T014 DeviceSettings                   (src/shared/lib/device-settings.ts)
T015 LocationProvider                 (src/shared/lib/location-provider.ts)
T020–T024 entities/report/model/*
```

## Parallel Example: User Story 1

```text
T038 PhotoPreviewPage + model + rute   (src/pages/lapor/…pratinjau)
T040 ReportSentPage + model + rute     (src/pages/lapor-hasil/…terkirim)
— sementara T035–T037 mengisi report-service.ts dan report-submission-service.ts
```

## Implementation Strategy

### MVP (US1 saja)

1. Phase 1 dan Phase 2.
2. Phase 3 (US1).
3. **Berhenti dan validasi:** quickstart skenario 1–3 di mode mock (izin sudah diberikan, lokasi dalam Sekadau).

### Bertahap

1. US1 → US2 → US3 (ketiganya P1, kriteria penerimaan UC-03 yang eksplisit).
2. US2b → US4 → US5 (P2).
3. US6 → US8 → US7 (P3; US7 hanya titik sambung).
4. Phase 12, lalu `/speckit-converge` dan BBT peneliti.

## Notes

- Tidak ada tugas uji otomatis; validasi lewat quickstart.md dan BBT.
- Komit kecil per fase dengan pesan jelas; tag `BBT-UC-03` setelah BBT.
- Jangan mengubah diagram FIX. Bila implementasi menemukan ketidakcocokan, catat di "Catatan implementasi" dan bawa ke clarify/design (penanda `PERLU TINJAU ULANG`).

## Catatan implementasi (`/speckit-implement`, 2026-11-30)

- **Gerbang:** `npm run check` (0 galat, 0 peringatan), `npm run build`, `npx eslint src` bersih; `prettier --check` lolos untuk semua berkas yang dibuat/diubah UC-03. Peringatan prettier pada berkas lama (mis. `network-status.ts`) hanya akibat CRLF dari `core.autocrlf=true` di salinan kerja, bukan isi.
- **Gerbang `grep` quickstart** (lapisan FSD, `export *`, tanpa pemantauan posisi, tanpa galeri, tanpa log, tanpa batas panjang isian, tanpa warna/ukuran mentah): tanpa hasil. **FR-016 (analyze U2):** Haversine dan kotak batas hanya di `src/shared/api/mock/report.ts`; di luar mock hanya pemetaan kode `out_of_area` di `client.ts`/`errors.ts`.
- **Pemeriksaan nama:** semua kelas di tabel pemetaan plan.md ada di kode dengan nama yang sama.
- **T001 dependensi:** `npm install` gagal karena `.npmrc` `engine-strict=true` sementara Node lokal 22.13 dan `@sveltejs/kit` 3.2 (sudah terpasang sebelum UC-03) meminta ≥ 22.17. `piexifjs` dan `@types/piexifjs` dipasang dengan `--engine-strict=false` untuk perintah itu saja; `.npmrc` tidak diubah. **Disarankan memperbarui Node ke ≥ 22.17.**
- **T005 rute:** di SvelteKit 3, `resolve()` memakai id rute dengan grup, jadi `CitizenHomePage.open()` sekarang `goto(resolve('/(warga)/beranda'))`. URL tetap `/beranda`.
- **Token baru** di `src/app/styles/tokens.css` (diturunkan dari design.md §3, §7.4, §7.5, §7.9, §7.10, §7.12): `--display-l-*`, `--mono-s-*`, `--lencana-*`, `--foto-pratinjau-tinggi`, `--tombol-lapor-diameter`, `--tombol-lapor-gradasi` (bara/500 → bara/600), `--hasil-ikon-ukuran`, `--latar-redup` (arang/900 50%).
- **Navigasi alur LAPOR (penjabaran P-6):** halaman izin, pratinjau, dan Isi Laporan memakai `replaceState` bila sudah berada di dalam alur (`inReportFlow()`), dan layar hasil selalu `replaceState`. Riwayat hanya berisi Beranda + satu entri alur, sehingga tombol kembali dari layar hasil menuju Beranda Warga (P-6). Di Isi Laporan, tombol kembali tetap memunculkan dialog 4a.
- **Penjelas di Beranda (T068):** kalimat penjelas dari design.md §7.9 **dihapus** atas keputusan peneliti (2026-11-30), karena tidak ada di spec/data-model. Beranda hanya berisi tombol LAPOR.
- **Kerangka layar hasil** `pages/lapor-hasil/ui/ResultLayout.svelte` (design.md §7.10) dipakai bersama tiga layar hasil di slice yang sama; bukan kelas di diagram (komponen tampilan internal).
- **`ReportService.offlineHandler`** belum pernah diisi (titik sambung UC-04, P-7). Mode pesawat → tetap di Isi Laporan, tanpa pesan.
- **Kompilasi Android:** `./gradlew compileDebugJavaWithJavac` berhasil tanpa galat (hanya catatan "unchecked operations" bawaan Gradle), termasuk `AppSettingsPlugin.java` dan `MainActivity.java`.
- **T053 (sebagian):** `npx cap sync android` mendaftarkan `@capacitor/camera@8.2.6`, `@capacitor/geolocation@8.2.4`, `@capacitor/preferences@8.0.1`, `@aparajita/capacitor-secure-storage@8.0.1`. Plugin lokal `AppSettings` ada di modul `app` (tidak tercantum di daftar `cap sync`, memang begitu). Uji "Buka Pengaturan membuka info aplikasi" **belum dilakukan**, karena butuh perangkat Android.
- **Belum dikerjakan (butuh perangkat Android fisik):** T053 (uji `AppSettings`), T064 (tampilan di Android), T065 (uji asap skenario 1–16). Harus dikerjakan peneliti sebelum BBT.

## Phase 13: Convergence

- [X] T066 Di `src/pages/beranda-warga/model/navigation.ts`, buat `open()` memakai `goto(resolve('/(warga)/beranda'), { replaceState: true })` bila halaman saat ini berada di alur `/lapor` (selain itu tetap `push` seperti UC-02), agar Beranda yang dibuka dari 2b, 2a Kembali, 4a Ya, dan Kembali ke Beranda mengganti entri alur. Saat ini, setelah Ulangi → kamera dibatalkan (2b), tombol kembali dari Beranda membuka lagi Pratinjau dengan foto lama, dan Lanjutkan di sana membuat laporan dari foto lama karena `currentPhoto` masih terisi. Nama metode dan pesan sequence (`RS/PP/CD/SP/OA/DP -> CH : open()`) tidak berubah per FR-002b, plan P-6 / research R-12 (partial)
- [X] T067 Perbarui `specs/003-uc03-kirim-laporan/quickstart.md` skenario 12: label status `verified` adalah "Terverifikasi" (design.md §2.3, `StatusBadge`), bukan "Diverifikasi" per FR-018 (partial)
- [X] T068 Tinjau bersama peneliti kalimat penjelas di Beranda Warga "Tekan LAPOR untuk memotret titik api dan mengirim laporan." (`src/pages/beranda-warga/ui/CitizenHomePage.svelte`), yang diturunkan dari design.md §7.9 tetapi tidak ada di spec.md/data-model.md "Teks antarmuka". Pertahankan dan catat di data-model.md, atau hapus per FR-018 / Constitution II (unrequested)

## Phase 14: Convergence

- [X] T069 Di `specs/003-uc03-kirim-laporan/quickstart.md` "Gerbang kualitas", tambahkan `--exclude-dir=assets` pada `grep` NFR-04 (`watchPosition|ACCESS_BACKGROUND_LOCATION`) yang menyapu `android/app/src/main`, karena `android/app/src/main/assets/public/` adalah keluaran `cap sync` (diabaikan `android/.gitignore`) yang memuat nama metode pustaka plugin dan membuat gerbang gagal palsu per T061, NFR-04 (partial)

## Phase 15: User Story 9 · Lokasi dan wilayah di Beranda Warga (clarify 2026-12-02, CDR revisi 2026-12-02)

**Goal:**
- Izin lokasi diminta saat Warga pertama tiba di Beranda (sebelum izin notifikasi).
- Beranda menampilkan koordinat 5 desimal + akurasi di atas LAPOR, dan lencana "Di luar wilayah Sekadau" bila API menjawab di luar wilayah.
- LAPOR:
  - meminta izin lagi bila ditolak;
  - menolak membuka kamera bila GPS tetap gagal;
  - menampilkan popup teks 8a + Hubungi 110 / Tutup bila di luar wilayah;
  - tetap berjalan bila wilayah tidak dapat diperiksa (FR-004, FR-016, FR-019–FR-021).

**Sumber:**
- `spec.md` US9;
- `sequence-UC-03.puml` bagian "Lokasi dan wilayah di Beranda Warga" dan langkah 1;
- `class-UC-03.puml`;
- `design-notes.md` §8 (D-11 s.d. D-16);
- `docs/03-api/permintaan-ke-tim-web.md` butir 7.

**Independent Test (mode mock, emulator):**
- Pasang ulang, masuk `081200000101`: penjelasan izin lokasi, lalu dialog sistem, lalu penjelasan izin notifikasi.
- Lokasi emulator di Sekadau (`0.03, 110.95`) → koordinat tanpa lencana.
- Lokasi `-0.03, 109.33` → lencana; LAPOR → popup, kamera tidak dibuka.
- Izin lokasi ditolak → "Izin lokasi belum diberikan."; LAPOR → layar Izin.
- GPS mati → pesan; LAPOR → "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi."
- `localStorage["mock-wilayah"]="gagal"` di luar wilayah → tanpa lencana, LAPOR berjalan.

### Utilitas dan API

- [X] T070 [P] [US9] Tambahkan `checkLocation(): Promise<PermissionState>` dan `requestLocation(): Promise<PermissionState>` di `src/shared/lib/device-permissions.ts`.
  - Hanya izin lokasi (`Geolocation.checkPermissions()` / `requestPermissions({ permissions: ['location'] })`).
  - `'granted'` → granted; `'denied'` → permanentlyDenied pada check, denied pada request; lainnya → prompt.
  - Galat → pola yang sama dengan `checkCameraAndLocation()` (granted di peramban pengembangan) / denied.
- [X] T071 [P] [US9] Ubah `src/shared/lib/permission-prompt-store.ts` menjadi `PermissionPromptStore(key: string)`.
  - Instans `permissionPromptStore` yang ada tetap memakai `'notification_permission_asked'` (UC-07 tidak berubah).
  - Tambahkan ekspor `locationPromptStore = new PermissionPromptStore('location_permission_asked')`.
  - Ekspor lewat `src/shared/lib/index.ts`.
- [X] T072 [P] [US9] Tambahkan `AreaCheckData { readonly inside: boolean; readonly districtName: string | null }` di `src/shared/api/types.ts` (ekspor tipe lewat `index.ts`) dan `checkArea(location: { latitude: number; longitude: number }): Promise<AreaCheckData>` di `src/shared/api/client.ts`.
  - Permintaan: `GET /api/areas/check?lat=&lng=` (path `/api/areas/check`, query bilangan desimal, bertoken).
  - `inside` bukan boolean → `ApiError(status)`. `district.name` → `districtName`.
  - Koordinat tidak ditulis ke log.
- [X] T073 [US9] Tambahkan rute mock `GET /api/areas/check` di `src/shared/api/mock/index.ts` (dengan pengurai query dari path) dan fungsi `mockAreaCheck(lat, lng, signal)` di `src/shared/api/mock/report.ts`.
  - `inside` = kotak `SEKADAU_BOUNDS` yang sama dengan mock `POST /reports`, sehingga hasilnya konsisten dengan 8a mock.
  - Di dalam → `{ inside: true, district: { name: "Sekadau Hilir" } }`; di luar → `{ inside: false, district: null }`.
  - Skenario `localStorage["mock-wilayah"]`: `gagal` → 500, `lambat` → tidak menjawab sampai batas waktu.
  - Bergantung pada T072.

### Control (D-11, D-14)

- [X] T074 [US9] Buat slice `src/features/home-location/`.
  - `model/home-location-pages.ts`:
    - `CitizenHomeLocationView` dengan `showLocationPrompt()`, `hideLocationPrompt()`, `showLocating()`, `showLocation(location: GeoLocation)`, `showOutsideArea()`, `showLocationDenied()`, `showLocationUnavailable()`;
    - `HomeLocationPages { readonly citizenHomePage: CitizenHomeLocationView }`.
  - `model/report-readiness.ts`: enum `ReportReadiness { ready, permissionDenied, locationUnavailable, outsideArea }`.
  - `index.ts`: ekspor tanpa `export *`.
  - Bergantung pada T070–T072.
- [X] T075 [US9] Buat `src/features/home-location/model/home-location-service.ts`: kelas `HomeLocationService(pages, permissions, locationProvider, api: Pick<ApiClient, 'checkArea'>, store: PermissionPromptStore)` dengan field privat `location`, `outsideArea`, `permissionDenied`, dan `pending: Promise<void> | null`.
  - `promptIfFirstTime()`: `store.wasAsked()` → bila belum, `showLocationPrompt()` dan kembalikan Promise yang selesai setelah `continueRequest()` selesai (D-12).
  - `continueRequest()`: `markAsked()` → `requestLocation()` → `hideLocationPrompt()` → selesaikan Promise prompt.
  - `loadLocation()`:
    - `checkLocation()`; bukan granted → `permissionDenied = true`, `showLocationDenied()`;
    - selain itu `showLocating()` → `getCurrentLocation(30000)` → `new GeoLocation(...)` → `showLocation()` → `api.checkArea()` → `inside === false` ? `showOutsideArea()` : (tanpa lencana);
    - `LocationUnavailableError` → `showLocationUnavailable()`;
    - galat `checkArea` (termasuk 401, sudah ditangani handler \*a) → `outsideArea = false`, tanpa pesan;
    - simpan `pending` selama berjalan.
  - `checkBeforeReport()`: tunggu `pending`; bila izin ditolak → `permissionDenied`; bila `location` null → `loadLocation()` sekali lagi, tetap null → `locationUnavailable`; `outsideArea` → `outsideArea`; selain itu `ready`.
  - Koordinat tidak ditulis ke log (constitution VI).
  - Bergantung pada T074.
- [X] T076 [US9] Perluas `src/features/submit-report/model/report-pages.ts` dan `report-service.ts`.
  - Interface struktural `HomeLocationCheck { checkBeforeReport(): Promise<ReportReadinessValue> }`. Nilai string disamakan dengan enum `ReportReadiness`; feature tidak mengimpor feature lain (pola D-10).
  - `citizenHomePage` di `ReportPages` diperluas dengan `showLocationRequired(): void`; tambahkan `outOfAreaDialog: { open(): void }`.
  - Konstruktor `ReportService` mendapat parameter terakhir opsional `homeLocation?: HomeLocationCheck`.
  - `startReport()`: bila `homeLocation` ada → `checkBeforeReport()`:
    - `locationUnavailable` → `pages.citizenHomePage.showLocationRequired()` lalu selesai;
    - `outsideArea` → `pages.outOfAreaDialog.open()` lalu selesai;
    - lainnya → lanjut ke pemeriksaan izin 2a yang sudah ada.
  - Catat penambahan parameter konstruktor sebagai penyelarasan class-UC-03 di "Catatan implementasi".

### Boundary Beranda

- [X] T077 [US9] Buat keadaan lokasi Beranda di `src/pages/beranda-warga/model/home-location.svelte.ts`.
  - `homeLocationView = $state<{ prompt: boolean; status: 'idle' | 'searching' | 'found' | 'denied' | 'unavailable'; location: GeoLocation | null; outsideArea: boolean; required: boolean }>`.
  - Tambahkan ke objek `citizenHomePage` di `src/pages/beranda-warga/model/recent-reports.svelte.ts` metode: `showLocationPrompt`, `hideLocationPrompt`, `showLocating` (reset `outsideArea`, `required`), `showLocation`, `showOutsideArea`, `showLocationDenied`, `showLocationUnavailable`, `showLocationRequired` (`required = true`).
- [X] T078 [P] [US9] Buat `src/pages/beranda-warga/ui/OutOfAreaDialog.svelte` dan `model/out-of-area-dialog.svelte.ts` (`outOfAreaDialog.open()/close()`, pola `CancelReportDialog`/Dialog §7.12).
  - Isi: teks 8a "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110."; tombol `Call110Button` (UC-06, label "Hubungi 110"); tombol Teks "Tutup" → `close()`.
  - Teks di `config/messages.ts`.
- [X] T079 [US9] Perbarui `src/pages/beranda-warga/ui/CitizenHomePage.svelte`. Di atas tombol LAPOR (di dalam `.tengah`, sebelum gelombang) tampilkan baris lokasi:
  - `searching` → "Mencari lokasi…";
  - `found` → ikon `lokasi` + teks `Mono/S` `lat.toFixed(5), lng.toFixed(5) · ±{Math.round(accuracyM)} m`, plus lencana `brand/lembut` + teks `brand/teks` "Di luar wilayah Sekadau" bila `outsideArea`;
  - `denied` → "Izin lokasi belum diberikan.";
  - `unavailable` → "Lokasi tidak ditemukan. Aktifkan GPS.";
  - `required` → `InfoBox kind="peringatan"` "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi."
  - Tambahkan dialog penjelasan izin lokasi (pola `NotificationPermissionDialog`): teks "Izinkan lokasi agar Lapor Api dapat menandai tempat kejadian dan memastikan Anda berada di wilayah Sekadau." + tombol Lanjutkan → prop baru `onContinueLocation`.
  - Pasang `<OutOfAreaDialog />`.
  - Hanya token CSS (token baru bila perlu di `tokens.css`).
  - Teks di `config/messages.ts`.
  - Bergantung pada T077, T078.

### Perangkaian app

- [X] T080 [US9] Buat `src/app/providers/home-location.ts`: `homeLocationService = new HomeLocationService({ citizenHomePage }, devicePermissions, locationProvider, apiClient, locationPromptStore)`.
  - Di `src/app/providers/report.ts`:
    - perluas `citizenHomePage` dengan `showLocationRequired` (dari `#pages/beranda-warga`);
    - tambahkan `outOfAreaDialog`;
    - teruskan `homeLocationService` sebagai argumen terakhir `ReportService`.
  - Perhatikan urutan impor agar tidak terjadi impor melingkar (`home-location.ts` tidak mengimpor `report.ts`).
  - Bergantung pada T075, T076, T077, T078.
- [X] T081 [US9] Perbarui rute `src/app/routes/(warga)/beranda/+page.svelte`.
  - `onMount`: `await homeLocationService.promptIfFirstTime()`, lalu `void homeLocationService.loadLocation()`, lalu `notificationPermissionService.promptIfFirstTime()`. Penjelasan notifikasi sesudah penjelasan lokasi (D-12).
  - `onContinueLocation={() => homeLocationService.continueRequest()}`.
  - `onRefresh` ditambah `homeLocationService.loadLocation()` di dalam `Promise.all`.
  - Bergantung pada T079, T080.

### Dokumen dan pemeriksaan

- [X] T082 [P] [US9] Perbarui dokumen pendukung.
  - `specs/003-uc03-kirim-laporan/plan.md`: tabel pemetaan kelas → berkas untuk `HomeLocationService`, `ReportReadiness`, `HomeLocationPages`, `AreaCheckData`, `OutOfAreaDialog`, metode `CitizenHomePage`, `DevicePermissions.checkLocation/requestLocation`, `PermissionPromptStore(key)`, `ApiClient.checkArea`.
  - `quickstart.md` UC-03: skenario US9-1 s.d. US9-10 (lokasi emulator, `mock-wilayah`).
  - `docs/design.md` §8 Beranda: baris lokasi di atas LAPOR, lencana, dialog izin lokasi, popup luar wilayah (S3d).
- [X] T083 Jalankan gerbang constitution.
  - `bun run check` 0 galat; `bun run build`; ESLint dan Prettier berkas terkait.
  - `grep -rn "SEKADAU\|inside" src/features src/pages` hanya membaca hasil API (tidak ada batas wilayah di luar mock, FR-016).
  - `grep -rn "console\." src/features/home-location` kosong.
  - Bergantung pada T070–T082.
- [ ] T084 Uji asap di perangkat/emulator Android oleh peneliti: US9-1 s.d. US9-10, regresi US1 (LAPOR → kamera di dalam wilayah), US5 (layar Izin), UC-04 draf saat mode pesawat (US9-8), dan urutan izin notifikasi UC-07.

**Ketergantungan Phase 15:**
- T070, T071, T072 paralel → T073.
- T070–T072 → T074 → T075.
- T076 paralel dengan T075.
- T077 dan T078 → T079.
- T075, T076, T077, T078 → T080 → T081.
- T082 paralel.
- T083 → T084.

### Catatan implementasi Phase 15 (`/speckit-implement`, 2026-12-02)

- **T073:** rute mock `GET /api/areas/check` mengurai query dari path; diuji dengan skrip Bun: `0.03,110.95` → `inside: true`, `-0.03,109.33` → `inside: false`.
- **T075:** `promptIfFirstTime()` menunggu Promise yang diselesaikan `continueRequest()` (D-12); `loadLocation()` menggabungkan panggilan bersamaan lewat `pending`.
- **T076 (penyelarasan class-UC-03):** `ReportService` mendapat parameter konstruktor opsional ke-6 `homeLocation?: HomeLocationCheck`; `ReportPages.citizenHomePage` menjadi `CitizenHomePageView` (+ `showLocationRequired()`), ditambah `outOfAreaDialog`. Dicatat di `plan.md`; class diagram konstruktor diselaraskan saat converge.
- **T079:** tombol LAPOR nonaktif selama `startReport()` menunggu `checkBeforeReport()` (gaya Memuat, warna tetap). Dialog penjelasan izin lokasi = `ui/LocationPermissionDialog.svelte` (pola `NotificationPermissionDialog`).
- **T081:** rute Beranda: `await promptIfFirstTime()` → `loadLocation()` → `notificationPermissionService.promptIfFirstTime()`; tarik-untuk-segarkan memuat ulang lokasi.
- **T083:** `bun run check` 0/0; `bun run build` lolos; ESLint tanpa galat; Prettier diformat; `grep` batas wilayah di luar mock kosong; `console.` di home-location kosong.
- **T084:** menunggu uji peneliti (quickstart L1–L8 + regresi US1, US5, UC-04 draf, UC-07 urutan izin).

## Phase 16: Convergence

- [X] T085 Selaraskan class diagram dengan penyelarasan T076: di `specs/003-uc03-kirim-laporan/class-UC-03.puml` dan `docs/model/class-model.puml` ubah konstruktor `ReportService` menjadi `ReportService(pages: ReportPages, submission: ReportSubmissionService, permissions: DevicePermissions, camera: DeviceCamera, locationProvider: LocationProvider, homeLocation?: HomeLocationCheck)`, ubah `ReportPages.citizenHomePage` menjadi `CitizenHomePage` (dengan `showLocationRequired()`), tambahkan field `outOfAreaDialog: OutOfAreaDialog`, dan interface utilitas `HomeLocationCheck { + checkBeforeReport(): Promise<ReportReadiness> }` beserta hubungan `ReportService ..> HomeLocationCheck`; catat di `design-notes.md` §8 sebagai penyelarasan setelah CDR revisi per plan: penyelarasan T076 / design D-11 (partial)
- [X] T086 Kosongkan `homeLocationView.required` di `showLocationDenied()` pada `src/pages/beranda-warga/model/recent-reports.svelte.ts`, agar pesan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi." tidak tampil bersama "Izin lokasi belum diberikan." per FR-019, FR-021 (US9-6) (partial)

## Phase 17: Convergence

- [X] T087 Pulihkan blok `interface ReportPages <<utility>>` di `docs/model/class-model.puml` (sekitar baris 463) yang terpotong oleh suntingan T085: tulis ulang sebagai satu blok utuh berisi `+ {readOnly} citizenHomePage: CitizenHomePage`, `permissionPage: PermissionPage`, `photoPreviewPage: PhotoPreviewPage`, `reportFormPage: ReportFormPage`, `reportSentPage: ReportSentPage`, `outOfAreaPage: OutOfAreaPage`, `duplicateReportPage: DuplicateReportPage`, dan `outOfAreaDialog: OutOfAreaDialog` (sama dengan `class-UC-03.puml` baris 169–178), hapus sisa `} citizenHomePage: PageNavigation` yang tertinggal, lalu pastikan tidak ada baris anggota `ReportPages` yang terlepas di luar blok per plan: penyelarasan T076 / converge T085 (contradicts)
