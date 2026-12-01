---
description: "Daftar tugas implementasi UC-05 Memantau status dan riwayat laporan"
---

# Tasks: UC-05 · Memantau status dan riwayat laporan

**Input**: `specs/005-uc05-riwayat-status/`:
- plan.md (FIX, CDR-UC-05), spec.md (Clarifications sesi 1–4);
- research.md (R-01 – R-13), data-model.md, quickstart.md;
- contracts/ (get-reports-mine.md, get-report-detail.md);
- sequence-UC-05.puml, class-UC-05.puml, design-notes.md (FIX).

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya adalah `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, menurut prioritas: US1 (P1) → US2 (P1) → US3 (P2) → US4 (P2) → US5 (P2) → US6 (P3) → US7 (P3) → US8 (P3). US7 UC-04 (draf di Riwayat Laporan) diuji di US1.

**Catatan proses**:
- `docs/02-review/CDR-UC-05.md` berkeputusan **Lolos**. Keputusan yang mengikat:
  - **D-1:** `Report` UC-03 diperluas: `photo: Photo | null`, `photoUrls`, `fromSummary/fromDetail`, `status/isRejected/isDuplicate`.
  - **D-4:** kerangka kartu saat memuat.
  - **D-5:** konstruktor `Incident` diberi parameter opsional dan `timeline()`.
  - **P-1:** `Incident` → `entities/incident`.
  - **P-2:** `StatusBadge` → `entities/incident/ui`.
  - **P-3:** helper waktu bersama, termasuk `DraftCard`.
  - **P-4:** saringan di aplikasi.
  - **P-5:** Laporan Terakhir dimuat ulang saat kembali ke Beranda.
  - **Nama slice:** tetap `features/filter-reports`.
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-05.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-05.puml` (plan.md "Urutan panggilan"). Setiap metode diberi komentar JSDoc pesan asalnya, mis. `/** RHS -> RH : showLoading() */`, seperti kode UC-04.
- Teks antarmuka diambil **apa adanya** dari spec.md. Jangan menulis log nomor HP, token, koordinat, atau isi respons. Jangan menulis warna/ukuran langsung; pakai token `src/app/styles/tokens.css`.
- **Butir tertunda constitution (analyze K1):** BBT UC-01 – UC-04 sudah diuji peneliti, tetapi catatannya belum ada di `docs/04-testing/`. Peneliti akan menambahkan `BBT-UC-01.md` – `BBT-UC-04.md` (keputusan 2026-12-01). Implementasi UC-05 berjalan atas dasar itu.
- **Analyze 2026-12-01:** U1, U2 (clarify sesi 5; design-notes §8), C1, I1, A1, A2, C2, dan U3 sudah diterapkan di berkas ini, spec, kontrak, dan quickstart.
- **Jangan mengubah perilaku UC-03/UC-04.** Perubahan pada berkas mereka hanya pindah impor (P-1, P-2), penjaga `null` (D-1), dan helper waktu (P-3).

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US8 sesuai spec.md
- **[SHARED]**: membuat atau mengubah komponen/infrastruktur bersama yang dipakai UC lain (`shared/*`, `entities/*`, `features/submit-report`, `features/save-draft`, `pages/draf`, `pages/lapor*`, `app/providers`, `package.json`)
- **[UC03/04]**: menyentuh berkas UC-03/UC-04 yang sudah selesai (regresi diuji di BBT, CDR butir tertunda 4)

---

## Phase 1: Setup

**Purpose**: subpath impor `@x` dan token gaya.

- [X] T001 [SHARED] Di `package.json` bagian `"imports"`, tambahkan `"#entities/incident/@x/*": "./src/entities/incident/@x/*.ts"` dan `"#entities/user/@x/*": "./src/entities/user/@x/*.ts"` **sebelum** `"#entities/*"`, di sebelah `"#entities/report/@x/*"` (research R-08). Kunci lama tidak diubah. Tanpa dependensi baru (plan).
- [X] T002 [P] [SHARED] Tambahkan token di `src/app/styles/tokens.css`, diturunkan dari `docs/design.md`:
  - Chip Filter §7.15 (tinggi 36, sudut penuh, aktif `latar/gelap` + teks putih, bawaan permukaan + garis `garis/kuat`);
  - Kerangka Kartu §7.13 (balok `latar/nonaktif` sudut 6);
  - Status Kosong §7.13 (padding 32/24, ikon 32);
  - Linimasa Status §7.11 (titik 16, garis 2, warna selesai `status/selesai-teks`, aktif `brand/primer` + cincin `brand/lembut`, menunggu garis `garis/kuat`);
  - Navigasi Bawah (bayangan `Shadow/Navbar`);
  - `--tarik-ambang` (ambang tarik-untuk-segarkan, R-10);
  - tinggi peta detail.

  Pakai variabel primitif yang sudah ada; jangan menambah warna heksadesimal baru kecuali bila design.md menyebut warna yang belum ada sebagai token.

**Checkpoint**: `npm run check` lolos.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**:
- slice `entities/incident` (pindah `Incident` dan `StatusBadge`);
- `PoliceOfficer`;
- perluasan `Report`;
- tipe, endpoint, dan mock API;
- helper waktu;
- komponen `shared/ui` baru;
- kerangka `features/filter-reports`, halaman, dan provider.

**⚠️ CRITICAL**: tidak ada pekerjaan *story* sebelum fase ini selesai.

### shared/api: tipe (research R-07, R-08; contracts/)

- [X] T003 [SHARED] Di `src/shared/api/types.ts`, tambahkan:
  - `export enum RejectionReason { wasteBurningOrControlled = 'wasteBurningOrControlled', locationMismatch = 'locationMismatch', unclearOrNotFire = 'unclearOrNotFire', prank = 'prank', other = 'other' }`;
  - `REJECTION_REASON_VALUES: Readonly<Record<string, RejectionReason>>` untuk kode API `pembakaran_terkendali`, `lokasi_tidak_sesuai`, `foto_tidak_jelas`, `laporan_iseng`, `lainnya` (contracts/get-report-detail.md);
  - interface `ReportSummaryData { readonly reportNumber: string; readonly photoUrl: string; readonly reportedAt: Date; readonly status: IncidentStatus; readonly mainReportNumber: string }`;
  - interface `StatusHistoryData { readonly status: IncidentStatus; readonly changedAt: Date }`;
  - interface `ReportDetailData` dengan field persis class-UC-05: `reportNumber`, `photoUrls: string[]`, `reportedAt: Date`, `latitude`, `longitude`, `accuracyM: number`, `description: string`, `status: IncidentStatus`, `mainReportNumber: string`, `rejectionReason: RejectionReason | null`, `adminNote: string | null`, `policeOfficerName: string | null`, `statusHistory: StatusHistoryData[]`.

  Beri komentar «utility» class-UC-05. Ekspor dari `src/shared/api/index.ts` (`RejectionReason` sebagai nilai, ketiga interface sebagai `export type`).

### shared/api: endpoint (contracts/get-reports-mine.md, get-report-detail.md)

- [X] T004 [SHARED] Di `src/shared/api/client.ts`, tambahkan `const REPORTS_MINE_PATH = '/reports/mine'` dan metode `getMyReports(): Promise<ReportSummaryData[]>` (`/** RHS -> API : getMyReports() */`):
  - `this.request('GET', REPORTS_MINE_PATH)` tanpa parameter `status` (P-4);
  - body harus `{ data: [...] }` berupa larik; bila tidak → `throw new ApiError(status)` (respons tak terduga);
  - tiap item: `report_no` string tak kosong, `status` ada di `INCIDENT_STATUS_VALUES`, `foto_url` string, `waktu` ISO → `new Date()`. Item yang tidak memenuhi **dilewati**;
  - `main_report_no` `null` atau kosong → `report_no` sendiri (pola `postReport`).

  Perbarui komentar kepala berkas (UC-05: GET /reports/mine, GET /reports/{no}). Jangan menulis log isi respons.
- [X] T005 [SHARED] Di `src/shared/api/client.ts`, tambahkan `getReportDetail(reportNumber: string): Promise<ReportDetailData>` (`/** RHS -> API : getReportDetail(reportNumber) */`):
  - `this.request('GET', `${REPORTS_PATH}/${encodeURIComponent(reportNumber)}`)`;
  - validasi: `report_no` string tak kosong, `status` dikenal, `lat`/`lng` angka → bila tidak, `ApiError(status)`;
  - `foto_urls` larik string (kosong → `ApiError`);
  - `akurasi` angka (bawaan 0), `keterangan` string (bawaan `''`);
  - `main_report_no` null → `report_no`;
  - `alasan_tolak` dipetakan lewat `REJECTION_REASON_VALUES` (kode tak dikenal → `RejectionReason.other`; `null` → `null`);
  - `catatan_admin` `''` atau bukan string → `null` (T-08);
  - `petugas_polres?.nama` string → `policeOfficerName`, selain itu `null`;
  - `riwayat` larik `{status, waktu}` → `StatusHistoryData[]` (entri dengan status tak dikenal dilewati; larik kosong → `ApiError`).

  Abaikan field lain; jangan mengambil posisi petugas (BR-14).

### shared/api: mock (research R-07)

- [X] T006 [P] [SHARED] Di `src/shared/api/mock/report.ts`, ekspor fungsi baca `listSessionReports()` yang mengembalikan laporan yang dibuat mock `POST /reports` di sesi ini: nomor, status kejadian, nomor utama, waktu, `lat`/`lng`/akurasi, keterangan, serta `Blob` foto (simpan referensi foto dari `FormData` saat POST). Perilaku `POST /reports` tidak berubah.
- [X] T007 [SHARED] Buat `src/shared/api/mock/report-history.ts` dengan `mockMyReports(signal)` dan `mockReportDetail(no, signal)` sesuai tabel "Aturan mock" di kedua kontrak:
  - skenario dari `localStorage.getItem('mock-riwayat')` dalam `try/catch` (bawaan `normal`): `kosong`, `gagal` (500), `lambat` (tunggu `signal` abort), `401`, `detail-gagal` (500 untuk permintaan detail **pertama** per nomor, lalu 200).
  - Skenario data batas (analyze C1), **tanpa** laporan sesi dan tanpa data contoh tambahan:
    - `tujuh-status`: tepat 7 laporan, satu per status, tanpa laporan ganda (US3-1);
    - `dua-tolak`: 2 `rejected` + 1 `received`, tanpa `closed` (US3-2, US3-3);
    - `tiga`: tepat 3 laporan (US1-1, US8-2);
    - `empat`: 4 laporan dengan waktu berbeda (US8-1);
    - `satu`: tepat 1 laporan (US1-6, US8-3).
  - **Data contoh** (contracts/get-report-detail.md "Data contoh"):
    - tujuh laporan, satu per status;
    - dua laporan Ditolak tambahan, sehingga kelima alasan ada, termasuk "laporan_iseng" dan "lainnya" tanpa `catatan_admin`;
    - laporan ganda `LA-0102` → `LA-0100` (status `assigned`);
    - ganda yang `rejected` dan ganda yang `resolved`;
    - laporan dengan 1 foto dan 3 foto;
    - keterangan kosong dan tepat 300 karakter;
    - petugas `{ nama: 'Bripka Andi' }` pada `assigned` sampai `closed`;
    - laporan `closed` dengan riwayat enam tahap;
    - waktu berbeda-beda.
  - Foto contoh berupa data URI SVG sederhana (tanpa berkas eksternal).
  - Laporan sesi dari `listSessionReports()` digabung di depan; fotonya lewat `URL.createObjectURL`; riwayat `[received]`; tanpa petugas.
  - Nomor tak dikenal → 404. Tanpa log.
- [X] T008 [SHARED] Di `src/shared/api/mock/index.ts`, arahkan `GET /reports/mine` → `mockMyReports` dan `GET /reports/{no}` (path diawali `/reports/` selain `/reports/mine`) → `mockReportDetail` dengan `decodeURIComponent`. Rute lama tidak berubah.

### shared/lib dan shared/ui

- [X] T009 [P] [SHARED] Buat `src/shared/lib/format-date-time.ts` berisi `formatReportDateTime(date: Date): string` → `17 Nov 2026 · 10.02 WIB` (design.md §9). Pindahkan logika `Intl.DateTimeFormat('id-ID', …)` dari `src/pages/draf/ui/DraftCard.svelte` apa adanya. Ekspor dari `src/shared/lib/index.ts` (P-3).
- [X] T010 [UC03/04] Ubah `src/pages/draf/ui/DraftCard.svelte` agar memakai `formatReportDateTime` dari `#shared/lib`, menggantikan formatter lokalnya. Tampilan harus tetap sama persis (P-3).
- [X] T011 [P] [SHARED] Di `src/shared/ui/LocationMap/LocationMap.svelte`, tambahkan prop opsional `onTileError?: () => void` (dipanggil sekali saat `<img>` ubin pertama gagal, lewat `onerror`) dan `onTilesLoaded?: () => void` (dipanggil saat semua ubin yang punya `src` selesai dimuat). Pemakaian UC-03 tanpa prop tidak berubah (R-04).
- [X] T012 [P] [SHARED] Buat `src/shared/ui/FilterChip/FilterChip.svelte` (design.md §7.15): props `label: string`, `active: boolean`, `onclick`; `<button aria-pressed={active}>`; area sentuh ≥ 44 dp.
- [X] T013 [P] [SHARED] Buat `src/shared/ui/SkeletonCard/SkeletonCard.svelte` (design.md §7.13 Kerangka Kartu; `aria-hidden`, dibungkus elemen `aria-busy` oleh pemakai).
- [X] T014 [P] [SHARED] Buat `src/shared/ui/EmptyState/EmptyState.svelte` (design.md §7.13): props `message: string`, `actionLabel?: string`, `onAction?`; tombol Sekunder hanya bila `actionLabel` ada.
- [X] T015 [P] [SHARED] Buat `src/shared/ui/BottomNav/BottomNav.svelte` ("DS Mobile/Navigasi Bawah" Warga): props `active: 'home' | 'reports'`, `onHome`, `onReports`.
  - **Tepat dua** tab dengan ikon `beranda` dan `laporan` serta label **"Beranda"** dan **"Laporan"** (FR-001; tanpa Notifikasi dan Akun);
  - `aria-current="page"` pada tab aktif;
  - area sentuh tiap tab ≥ 44 dp (constitution VII).
- [X] T016 [SHARED] Daftarkan `FilterChip`, `SkeletonCard`, `EmptyState`, dan `BottomNav` di `src/shared/ui/index.ts` (tanpa `export *`).

### entities/user (D-6, R-08)

- [X] T017 [P] [SHARED] Buat `src/entities/user/model/police-officer.ts`: `export class PoliceOfficer extends User { constructor(readonly name: string) }`, dengan komentar «entity» class-UC-05 (domain: Petugas Polres) dan `/** SR -> PO : new PoliceOfficer(name) */`. Ikuti cara `Citizen` mewarisi `User`. Ekspor dari `src/entities/user/index.ts`, dan buat `src/entities/user/@x/incident.ts` yang mengekspor `PoliceOfficer`.

### entities/incident (P-1, P-2, D-5; data-model.md)

- [X] T018 [SHARED] [UC03/04] Pindahkan `src/entities/report/model/incident.ts` ke `src/entities/incident/model/incident.ts` dengan `git mv`. Perluas kelasnya menjadi `constructor(readonly status: IncidentStatus, readonly mainReportNumber: string, readonly rejectionReason: RejectionReason | null = null, readonly adminNote: string | null = null, readonly policeOfficer: PoliceOfficer | null = null, readonly statusHistory: StatusHistory[] = [])`. `PoliceOfficer` diimpor dari `#entities/user/@x/incident`.
- [X] T019 [P] [SHARED] Buat `src/entities/incident/model/status-history.ts`: `export class StatusHistory { constructor(readonly status: IncidentStatus, readonly changedAt: Date) }`, dengan komentar «entity» (domain: Riwayat Status) dan "tanpa nama pengubah (T-07)".
- [X] T020 [P] [SHARED] Buat `src/entities/incident/model/timeline-step.ts`: `export enum TimelineStepState { done = 'done', active = 'active', pending = 'pending' }` dan `export class TimelineStep { constructor(readonly status: IncidentStatus, readonly changedAt: Date | null, readonly state: TimelineStepState) }`.
- [X] T021 [SHARED] Di `src/entities/incident/model/incident.ts`, tambahkan `timeline(): TimelineStep[]` (`/** RD -> I : timeline() */`) sesuai data-model.md "`timeline()`" dan research R-12:
  - entri `statusHistory` menjadi `done` dengan `changedAt`, dan entri terakhir menjadi `active`;
  - lalu tahap urutan tetap `received, verified, assigned, in_progress, resolved, closed` yang belum muncul di riwayat dan berada setelah status sekarang menjadi `pending` (`changedAt = null`);
  - bila `status` `closed` atau `rejected`, **tidak ada** tahap `pending`.

  Contoh yang harus terpenuhi: [received] → 1 active + 5 pending; empat tahap sampai `in_progress` → 3 done + active + 2 pending; [received, rejected] → done + active, 0 pending; enam tahap sampai `closed` → 5 done + active, 0 pending. Tanpa logika transisi status (NFR-02).
- [X] T022 [P] [SHARED] Buat `src/entities/incident/config/messages.ts` berisi label `RejectionReason` (BR-13) persis:
  - `wasteBurningOrControlled` → "Pembakaran sampah atau terkendali";
  - `locationMismatch` → "Lokasi tidak sesuai";
  - `unclearOrNotFire` → "Foto tidak jelas atau bukan kebakaran";
  - `prank` → "Laporan iseng";
  - `other` → "Lainnya".
- [X] T023 [SHARED] [UC03/04] Pindahkan `src/shared/ui/StatusBadge/StatusBadge.svelte` ke `src/entities/incident/ui/StatusBadge.svelte` dengan `git mv`. Isi tetap; impor `IncidentStatus` dari `#shared/api`. Hapus ekspor `StatusBadge` dari `src/shared/ui/index.ts` (P-2).
- [X] T024 [SHARED] Buat `src/entities/incident/index.ts` (tanpa `export *`) yang mengekspor `Incident`, `StatusHistory`, `TimelineStep`, `TimelineStepState`, `StatusBadge`, label alasan tolak, dan `RejectionReason` (ekspor ulang dari `#shared/api`). Buat juga `src/entities/incident/@x/report.ts` yang mengekspor `Incident`, `StatusHistory`, `StatusBadge`, dan `RejectionReason` untuk `entities/report`.
- [X] T025 [UC03/04] Perbarui impor yang terdampak pemindahan (P-1, P-2) di `src/entities/report/`, `src/features/submit-report/`, `src/pages/draf/`, dan `src/pages/lapor-hasil/`, tanpa perubahan lain:
  - `src/entities/report/model/report.ts` (`Incident` dari `#entities/incident/@x/report`);
  - `src/entities/report/index.ts` (hapus ekspor `Incident`);
  - `src/features/submit-report/model/report-submission-service.ts` (`Incident` dari `#entities/incident`);
  - `src/pages/draf/ui/DraftCard.svelte`, `src/pages/lapor-hasil/ui/ReportSentPage.svelte`, `src/pages/lapor-hasil/ui/DuplicateReportPage.svelte` (`StatusBadge` dari `#entities/incident`).

### entities/report: perluasan `Report` (D-1, research R-13)

- [X] T026 [SHARED] [UC03/04] Di `src/entities/report/model/report.ts`, ubah `readonly photo: Photo` menjadi `readonly photo: Photo | null` dan tambahkan `readonly photoUrls: string[]` (`[]` untuk laporan lokal). Konstruktor `Report(photo: Photo)`, `restore()`, dan `markSent()` tetap. Di `validate()`, `this.photo === null || this.photo.blob.size === 0` dianggap foto belum ada.
- [X] T027 [UC03/04] Tambahkan penjaga `null` di `src/features/submit-report/`, `src/features/save-draft/`, dan `src/pages/lapor/` tanpa mengubah perilaku (laporan lokal selalu punya foto):
  - `src/features/submit-report/model/report-submission-service.ts` (`report.photo` null → hasil `failed` seperti respons tak terduga, sebelum `compress`);
  - `src/features/save-draft/model/draft-save-service.ts` (null → perlakuan sama dengan gagal simpan 2a UC-04);
  - `src/pages/lapor/model/report-form-page.svelte.ts` (`photoUrl` hanya dibuat bila `report.photo` ada).
- [X] T028 [SHARED] Di `src/entities/report/model/report.ts`, tambahkan (komentar pesan asal sequence pada setiap metode):
  - `static fromSummary(data: ReportSummaryData): Report`;
  - `static fromDetail(data: ReportDetailData): Report`;
  - `status(): IncidentStatus`;
  - `isRejected(): boolean`;
  - `isDuplicate(): boolean`.

  Ketentuan:
  - Kedua pabrik membuat `Report` **tanpa** `crypto.randomUUID()` dan dengan `deviceReportId = ''`, `photo = null`, `reportedAt = data.reportedAt`. Pakai pola bendera statis privat seperti `restore()`; jangan menambah parameter publik pada konstruktor.
  - `fromSummary`: `photoUrls = [data.photoUrl]`, `reportNumber = data.reportNumber`, `incident = new Incident(data.status, data.mainReportNumber)`.
  - `fromDetail`: membuat `new StatusHistory(…)` per entri, `new PoliceOfficer(name)` bila `policeOfficerName` ada, `new Incident(status, mainReportNumber, rejectionReason, adminNote, policeOfficer, statusHistory)`, `location = new GeoLocation(lat, lng, accuracyM)`, `description`, `photoUrls`.
  - `status()` = `incident.status` (lempar `Error` bila `incident` null; hanya dipanggil untuk laporan dari API).
  - `isRejected()` = `status() === IncidentStatus.rejected`.
  - `isDuplicate()` = `incident.mainReportNumber !== reportNumber`.
- [X] T029 [SHARED] Biarkan `src/entities/report/@x/draft.ts` tanpa perubahan (tetap mengekspor `Photo`, `GeoLocation`, `Report` untuk `entities/draft`). Lalu jalankan `npm run check` dan perbaiki galat tipe akibat `photo: Photo | null` hanya dengan penjaga `null` (pola T027), tanpa mengubah perilaku.

### entities/report/ui

- [X] T030 [SHARED] Buat `src/entities/report/ui/ReportCard.svelte` (Kartu Laporan Warga, DS Mobile v0.7; clarify T-14). Props: `report: Report`, `onOpen: () => void`. Isi:
  - foto mini `photoUrls[0]` (`alt=""`);
  - `StatusBadge` `status={report.status()}` dari `#entities/incident/@x/report`;
  - nomor `report.reportNumber` (Mono/S);
  - "Dikirim {formatReportDateTime(report.reportedAt)}".

  **Tanpa judul.** Seluruh kartu berupa `<button>` (≥ 44 dp). Ekspor dari `src/entities/report/index.ts`.

### features/filter-reports: kerangka (research R-01; data-model.md "Utility")

- [X] T031 [P] Buat `src/features/filter-reports/model/history-filter.ts` berisi `export enum HistoryFilterKind { all = 'all', draft = 'draft', status = 'status' }` dan `export class HistoryFilter { constructor(readonly kind: HistoryFilterKind, readonly status: IncidentStatus | null = null) }`. `status` hanya terisi bila `kind = status`.
- [X] T032 [P] Buat `src/features/filter-reports/model/history-item.ts` berisi `export enum HistoryItemKind { report = 'report', draft = 'draft' }` dan `export class HistoryItem`, dengan atribut `kind`, `report: Report | null`, `draft: ReportDraft | null`, `time: Date` serta `static ofReport(report)` dan `static ofDraft(draft)` (`/** RHS -> HI : HistoryItem.ofReport/ofDraft(…) */`). `time` = `report.reportedAt` atau `draft.photo.takenAt` (D-9).
- [X] T033 Buat `src/features/filter-reports/model/report-history-pages.ts` dengan interface struktural (pola `draft-resend-pages.ts`):
  - `ReportHistoryPageView` (`open`, `showLoading`, `showHistory(items)`, `showEmpty`, `showNoDrafts`, `showFilterEmpty(status)`, `showLoadFailed`, `showDraftCards(drafts)`);
  - `ReportDetailPageView` (`open`, `showLoading`, `showLoadFailed`, `showDetail(report)`, `showRejection(reason, adminNote)`, `showMainReport(mainReportNumber)`);
  - `RecentReportsView` (`showRecentReports(reports)`, `hideRecentReports`);
  - `ReportHistoryPages { readonly citizenHomePage: RecentReportsView; readonly reportHistoryPage: ReportHistoryPageView; readonly reportDetailPage: ReportDetailPageView }`.

  Features tidak mengimpor pages.
- [X] T034 Buat `src/features/filter-reports/model/report-history-service.ts`: kelas `ReportHistoryService` dengan field privat `reports: Report[] = []`, `drafts: ReportDraft[] = []`, `filter: HistoryFilter = new HistoryFilter(HistoryFilterKind.all)` dan konstruktor `(pages: ReportHistoryPages, api: ApiClient, drafts: DraftRepository, ownerProvider: () => string | null)`. Metode diisi per *story*. Buat `src/features/filter-reports/index.ts` (tanpa `export *`).

### pages, provider, rute (kerangka)

- [X] T035 [P] Buat kerangka `src/pages/riwayat/` (`index.ts`, `config/messages.ts`, `model/report-history-page.svelte.ts` berisi `historyView` `$state` sesuai data-model.md "Keadaan tampilan" dan objek `reportHistoryPage` kosong, `ui/ReportHistoryPage.svelte` berisi AppBar "Riwayat Laporan" + `BottomNav active="reports"`).
- [X] T036 [P] Buat kerangka `src/pages/laporan-detail/` (`index.ts`, `config/messages.ts`, `model/report-detail-page.svelte.ts` berisi `detailView` `$state` dan objek `reportDetailPage` kosong, `ui/ReportDetailPage.svelte` berisi AppBar "Detail Laporan" dengan tombol Kembali).
- [X] T037 Buat `src/app/providers/history.ts` sesuai `note over RHS`: `new ReportHistoryService({ citizenHomePage, reportHistoryPage, reportDetailPage }, apiClient, draftRepository, () => authService.currentUserId())`. Impor `draftRepository` dari `./draft` dan `authService` dari `./auth`.
- [X] T038 Buat rute `src/app/routes/(warga)/riwayat/+page.svelte` dan `src/app/routes/(warga)/riwayat/detail/+page.svelte` yang hanya merangkai halaman dari `#pages/riwayat` dan `#pages/laporan-detail` dengan prop ke provider (plan.md "Berkas per slice"). Rute `/riwayat` **tidak** memuat data di `onMount` (FR-002a, R-09).

**Checkpoint**: `npm run check` dan `npm run build` lolos. Alur UC-03 (kirim laporan) dan UC-04 (draf) masih berjalan seperti sebelumnya.

---

## Phase 3: User Story 1 - Melihat daftar laporan dan draf (Priority: P1) 🎯 MVP

**Goal**: tab Laporan membuka Riwayat Laporan berisi laporan milik Warga dan draf lokal, bercampur dan terbaru di atas; keadaan kosong 2a; tarik-untuk-segarkan; tab Beranda. Ini juga menutup US7 UC-04.

**Independent Test**: mock `normal` + 1 draf → tekan tab Laporan (quickstart skenario 2, 4, 9–11). Lalu mock `kosong` tanpa dan dengan draf.

- [X] T039 [US1] Di `ReportHistoryService` (`src/features/filter-reports/model/report-history-service.ts`), implementasikan `openHistory()` (`/** CH -> RHS : openHistory() */`):
  - `filter = new HistoryFilter(HistoryFilterKind.all)`;
  - `pages.reportHistoryPage.open()`, lalu `showLoading()`, lalu `await this.loadHistory()`.
- [X] T040 [US1] Implementasikan (di `src/features/filter-reports/model/report-history-service.ts`) `private async loadHistory()` sesuai urutan sequence langkah 2:
  - `ownerId = ownerProvider()`; bila kosong, `drafts = []`, selain itu `drafts = await drafts.listDrafts(ownerId)`;
  - `getMyReports()`.
  - **Gagal** (`NetworkError` atau `ApiError` dengan status ≠ 401): `reports = []`, `loadFailed = true` (field privat, design-notes §8), lalu `render()`, yang memanggil `showLoadFailed()` dan, untuk chip Semua/Draf, `showDraftCards(this.drafts)` (draf diurutkan terbaru di atas).
  - **`ApiError(401)`:** tidak menampilkan apa pun (handler UC-02 sudah membuka layar Masuk).
  - **Berhasil:** `loadFailed = false`, `reports = data.map(Report.fromSummary)`, lalu `render()`.
- [X] T041 [US1] Implementasikan (di `src/features/filter-reports/model/report-history-service.ts`) `private render()`. **Cabang pertama** (clarify sesi 5, U2): bila `loadFailed`, `showLoadFailed()` lalu, bila `filter.kind` `all` atau `draft`, `showDraftCards(drafts terbaru di atas)`, lalu selesai. Selanjutnya untuk `HistoryFilterKind.all` (data-model.md "Aturan render"):
  - 0 laporan **dan** 0 draf → `showEmpty()`;
  - selain itu `showHistory(this.sortNewestFirst([...reports.map(HistoryItem.ofReport), ...drafts.map(HistoryItem.ofDraft)]))`.

  Implementasikan juga `private sortNewestFirst(items)` (urut `time` menurun).
- [X] T042 [US1] Implementasikan (di `src/features/filter-reports/model/report-history-service.ts`) `refresh()` (`/** RH -> RHS : refresh() */`): `showLoading()` lalu `loadHistory()`, **tanpa** mengubah `filter` (FR-002a).
- [X] T043 [P] [US1] Buat `src/widgets/report-list/ui/DraftHistoryCard.svelte`: foto mini dari `draft.photo.blob` (URL objek dicabut saat dilepas, pola `DraftCard`), `StatusBadge status="draft"`, dan waktu `formatReportDateTime(draft.photo.takenAt)`. **Tanpa** nomor laporan, status, dan tombol. Seluruh kartu berupa `<button>` (≥ 44 dp) → `onOpenDrafts()` (UC-04 FR-012).
- [X] T044 [US1] Buat `src/widgets/report-list/ui/ReportList.svelte`: prop `items: HistoryItem[]`, `onOpenReport(reportNumber)`, `onOpenDrafts()`; `ReportCard` untuk `kind = report`, `DraftHistoryCard` untuk `kind = draft`; urutan apa adanya. Buat `src/widgets/report-list/index.ts`.
- [X] T045 [US1] Di `src/pages/riwayat/model/report-history-page.svelte.ts`, isi metode «boundary» dengan komentar pesan asal:
  - `open()` (set `activeFilter` = Semua; `goto(resolve('/(warga)/riwayat'))` hanya bila belum di `/riwayat`);
  - `showLoading()`;
  - `showHistory(items)`;
  - `showEmpty()`;
  - `showDraftCards(drafts)`: bila mode sekarang `failed`, hanya mengisi `historyView.drafts` **tanpa** mengganti mode; selain itu memasang mode `drafts` (analyze U1; design-notes §8);
  - `showLoadFailed()`: memasang mode `failed` dan mengosongkan `historyView.drafts` (kartu draf diisi oleh `showDraftCards()` berikutnya).
- [X] T046 [US1] Di `src/pages/riwayat/config/messages.ts`, tulis teks persis:
  - `EMPTY_MESSAGE = 'Belum ada riwayat laporan.'`;
  - `CREATE_REPORT_LABEL = 'Buat Laporan'`;
  - `LOAD_FAILED_MESSAGE = 'Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi.'`;
  - `RETRY_LABEL = 'Coba Lagi'`;
  - `TITLE = 'Riwayat Laporan'`.
- [X] T047 [US1] Lengkapi `src/pages/riwayat/ui/ReportHistoryPage.svelte`. Props: `onRefresh`, `onOpenReport`, `onOpenDrafts`, `onCreateReport`, `onHome`.
  - Mode `loading` → 3 `SkeletonCard` dalam wadah `aria-busy="true"`.
  - `list` → `ReportList`.
  - `empty` → `EmptyState` + **Buat Laporan** → `onCreateReport`.
  - `failed` → `InfoBox kind="peringatan"` berisi pesan 2b + `Button` **Coba Lagi** → `onRefresh`, lalu kartu draf (`DraftHistoryCard`) dari `historyView.drafts` di bawahnya (kosong untuk chip status).
  - Tarik-untuk-segarkan dengan *pointer events* (hanya bila daftar di posisi paling atas dan tarikan > `--tarik-ambang`) → `onRefresh`.
  - `BottomNav active="reports"` (`onHome`).
- [X] T048 [US1] Di `src/app/routes/(warga)/riwayat/+page.svelte`, rangkai prop:
  - `onRefresh={() => reportHistoryService.refresh()}`;
  - `onOpenReport={(no) => reportHistoryService.openDetail(no)}`;
  - `onOpenDrafts={() => draftResendService.openDraftList()}`;
  - `onCreateReport={() => reportService.startReport()}`;
  - `onHome={openCitizenHome}`.
- [X] T049 [US1] [UC03/04] Di `src/pages/beranda-warga/ui/CitizenHomePage.svelte` dan `config/messages.ts`, tambahkan `BottomNav active="home"` dengan prop baru `onTabReports`. Perbarui komentar kepala (navigasi bawah UC-05). Di `src/app/routes/(warga)/beranda/+page.svelte`, rangkai `onTabReports={() => reportHistoryService.openHistory()}`. Tombol LAPOR, Draf, dan Keluar tidak berubah.

**Checkpoint**: US1-1 sampai US1-19 dan US7 UC-04 dapat diuji (quickstart 1, 2, 4, 9–11). Tanpa chip saringan dan tanpa detail.

---

## Phase 4: User Story 2 - Melihat detail laporan dan riwayat status (Priority: P1)

**Goal**: satu layar Detail Laporan dengan lencana + nomor (tanpa judul), Data Laporan (foto "1 / N", koordinat + akurasi + peta, keterangan, tanggal), nama Petugas Polres (sejak Petugas Ditugaskan), dan linimasa; tanpa posisi petugas.

**Independent Test**: mock `normal` → ketuk laporan Pemadaman Berlangsung, Diterima, Ditutup, dan laporan dengan 3 foto (quickstart 5, 6).

- [X] T050 [US2] Di `ReportHistoryService` (`src/features/filter-reports/model/report-history-service.ts`), implementasikan `openDetail(reportNumber)` (`/** RH/CH/RD -> RHS : openDetail(reportNumber) */`), sesuai urutan sequence langkah 4–5:
  - `pages.reportDetailPage.open()`, `showLoading()`, `api.getReportDetail(reportNumber)`;
  - berhasil → `Report.fromDetail(data)`, lalu `showDetail(report)`;
  - lalu `isRejected()` → `showRejection(incident.rejectionReason, incident.adminNote)` (diisi US4);
  - lalu `isDuplicate()` → `showMainReport(incident.mainReportNumber)` (diisi US5);
  - lalu `status()` (US6).

  Cabang galat diisi US7.
- [X] T051 [P] [US2] Buat `src/widgets/status-timeline/ui/StatusTimeline.svelte` (design.md §7.11): prop `steps: TimelineStep[]`; tiap tahap berisi label status (dari `StatusBadge`/label yang sama, tanpa menulis ulang teks label) dan `formatReportDateTime(changedAt)` bila ada. `done`, `active`, dan `pending` memakai gaya Selesai/Aktif/Menunggu; `pending` redup dan tanpa tanggal. **Tanpa nama pengubah** (T-07). Buat `src/widgets/status-timeline/index.ts`.
- [X] T052 [P] [US2] Buat `src/pages/laporan-detail/model/report-map.svelte.ts`: `export class MapLoadError extends Error` dan objek `reportMap` dengan `render(location: GeoLocation): Promise<void>` (`/** RD -> MAP : render(location) */`), yang menyimpan lokasi di `$state`, reject `MapLoadError` saat `onTileError` (wajib), dan resolve saat `onTilesLoaded`. `showDetail()` **tidak** menunggu promise ini sebelum menampilkan bagian lain; cukup `.catch(MapLoadError → showMapUnavailable())` (R-05; analyze A2). Buat juga `ui/ReportMapView.svelte` yang membungkus `LocationMap` (`latitude`, `longitude`, `accuracyM`) dan meneruskan kedua callback ke `reportMap`.
- [X] T053 [P] [US2] Buat `src/pages/laporan-detail/ui/PhotoCarousel.svelte`: prop `urls: string[]`; foto berurutan dengan CSS *scroll-snap* horizontal; penanda `{indeks + 1} / {jumlah}` diperbarui saat digeser; `alt` berisi "Foto laporan {i} dari {n}".
- [X] T054 [US2] Di `src/pages/laporan-detail/model/report-detail-page.svelte.ts`, isi metode «boundary»:
  - `open()` → `goto(resolve('/(warga)/riwayat/detail'))`;
  - `showLoading()`;
  - `showDetail(report)`: set `detailView.report`, `detailView.timeline = report.incident.timeline()` (`RD -> I : timeline()`), lalu `reportMap.render(location)`; `catch MapLoadError` → `this.showMapUnavailable()`;
  - `showMapUnavailable()`.

  Simpan `reportNumber` untuk Coba Lagi.
- [X] T055 [US2] Di `src/pages/laporan-detail/config/messages.ts`, tulis `TITLE = 'Detail Laporan'`, `MAP_UNAVAILABLE = 'Peta tidak dapat dimuat.'`, serta label bagian (Data Laporan, Petugas yang menangani, Riwayat Status) sesuai Figma "Detail Laporan (Warga)".
- [X] T056 [US2] Lengkapi `src/pages/laporan-detail/ui/ReportDetailPage.svelte` sesuai rincian langkah 5 spec:
  - lencana `StatusBadge` + nomor (tanpa judul);
  - bagian **Data Laporan**: `PhotoCarousel`, koordinat 6 desimal + "Akurasi ±N m" (design.md §9), `ReportMapView` atau teks `MAP_UNAVAILABLE` bila `mapUnavailable`, keterangan utuh bila tidak kosong, dan tanggal `formatReportDateTime(reportedAt)`;
  - nama Petugas Polres **hanya bila** `incident.policeOfficer` ada (T-06);
  - `StatusTimeline`;
  - mode `loading` → `SkeletonCard`.

  Jangan menampilkan posisi, koordinat, atau jarak petugas (BR-14). Tombol Kembali → `onBack`.
- [X] T057 [US2] Di `src/app/routes/(warga)/riwayat/detail/+page.svelte`, rangkai `<ReportDetailPage onRetry={(no) => reportHistoryService.openDetail(no)} onBack={() => history.back()} />`. Kembali ke `/riwayat` tidak memicu pemuatan (FR-002a).

**Checkpoint**: US2-1 sampai US2-16 (kecuali peta gagal di perangkat) dapat diuji.

---

## Phase 5: User Story 3 - Menyaring daftar menurut status (Priority: P2)

**Goal**: chip Semua (bawaan), Draf, dan 7 status; pilih satu; saringan di aplikasi (P-4).

**Independent Test**: mock `normal` + draf → pilih setiap chip (quickstart 3, 4).

- [X] T058 [US3] Di `ReportHistoryService` (`src/features/filter-reports/model/report-history-service.ts`), implementasikan `applyFilter(filter)` (`/** RH -> RHS : applyFilter(filter) */`): `this.filter = filter; this.render()`, tanpa API. Lengkapi `render()` (setelah cabang `loadFailed` dari T041, yang tetap didahulukan, U2) untuk:
  - `draft`: 0 draf → `showNoDrafts()`, selain itu `showDraftCards(drafts terbaru di atas)`;
  - `status`: `reports.filter(r => r.status() === filter.status)`; kosong → `showFilterEmpty(filter.status)`, selain itu `showHistory(sortNewestFirst(...ofReport))`, **tanpa draf**.
- [X] T059 [P] [US3] Buat `src/features/filter-reports/ui/FilterChips.svelte`: sembilan `FilterChip` berurutan, yaitu **Semua**, **Draf**, lalu label tujuh status (Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, Ditolak; ambil dari sumber label yang sama dengan `StatusBadge`). Prop `active: HistoryFilter`, `onFilter(HistoryFilter)`; tepat satu aktif; dapat digulir horizontal. Ekspor dari `src/features/filter-reports/index.ts`.
- [X] T060 [US3] Di `src/pages/riwayat/model/report-history-page.svelte.ts`, tambahkan:
  - `showNoDrafts()` (mode `noDrafts`);
  - `showFilterEmpty(status)` (mode `filterEmpty`, `filterStatus = status`);
  - `historyView.activeFilter`, diperbarui oleh UI saat chip dipilih (FR-002a: tetap setelah kembali dari detail).
- [X] T061 [US3] Di `src/pages/riwayat/config/messages.ts` dan `ui/ReportHistoryPage.svelte`:
  - `FILTER_EMPTY = (label) => \`Tidak ada laporan berstatus ${label}.\``;
  - `NO_DRAFTS = 'Tidak ada draf laporan.'` (teks UC-04);
  - pasang `FilterChips` di bawah AppBar, dengan prop `onFilter` → `reportHistoryService.applyFilter`, dirangkai di `src/app/routes/(warga)/riwayat/+page.svelte`;
  - render mode `drafts` (kartu `DraftHistoryCard`), `noDrafts`, dan `filterEmpty`.

**Checkpoint**: US3-1 sampai US3-11 dapat diuji.

---

## Phase 6: User Story 4 - Detail laporan ditolak (Priority: P2)

**Goal**: Kotak Info alasan baku BR-13 + catatan admin; catatan kosong → "Tidak ada catatan dari admin.".

**Independent Test**: mock `normal` → buka kelima laporan Ditolak (quickstart 7).

- [X] T062 [US4] Di `src/pages/laporan-detail/model/report-detail-page.svelte.ts`, tambahkan `showRejection(reason: RejectionReason, adminNote: string | null)` (`/** RHS -> RD : showRejection(rejectionReason, adminNote) */`), dan sambungkan pemanggilannya di `ReportHistoryService.openDetail` (T050).
- [X] T063 [US4] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte`, tampilkan `InfoBox kind="galat"` berisi label alasan dari `entities/incident` (T022) dan catatan admin. Bila `adminNote` null, tulis persis **"Tidak ada catatan dari admin."** (konstanta di `config/messages.ts`), termasuk untuk alasan "Lainnya" (T-08). Bagian lain detail tetap tampil (US4-5).

**Checkpoint**: US4-1 sampai US4-7.

---

## Phase 7: User Story 5 - Detail laporan ganda (Priority: P2)

**Goal**: Kotak Info laporan ganda + nomor laporan utama (teks, tidak dapat diketuk); dapat bersama 5a/5c.

**Independent Test**: mock `normal` → buka `LA-0102` dan laporan ganda yang Ditolak (quickstart 8).

- [X] T064 [US5] Di `src/pages/laporan-detail/model/report-detail-page.svelte.ts`, tambahkan `showMainReport(mainReportNumber: string)` (`/** RHS -> RD : showMainReport(mainReportNumber) */`), dan sambungkan di `ReportHistoryService.openDetail` setelah cabang 5a (T050).
- [X] T065 [US5] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte` dan `config/messages.ts`, tampilkan `InfoBox kind="info"` berisi teks persis **"Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama."** (teks S5c UC-03) dan nomor laporan utama sebagai **teks biasa, bukan tautan atau tombol** (T-11). Bila 5a juga berlaku, kedua Kotak Info tampil.

**Checkpoint**: US5-1 sampai US5-6.

---

## Phase 8: User Story 6 - Laporan berstatus Pemadaman Selesai (Priority: P3)

**Goal**: laporan Pemadaman Selesai dibuka di layar Detail Laporan yang sama; bagian konfirmasi milik UC-10 (belum dibuat).

**Independent Test**: mock `normal` → buka laporan `resolved` (quickstart 16).

- [X] T066 [US6] Di `ReportHistoryService.openDetail` (`src/features/filter-reports/model/report-history-service.ts`), setelah 5b panggil `report.status()`. Bila `IncidentStatus.resolved`, tambahkan komentar `// 5c: bagian konfirmasi UC-10 (ref UC-10; belum ada)`. **Jangan** membuat tombol atau Kotak Info UC-10. Pastikan linimasa menampilkan Pemadaman Selesai aktif dan Ditutup redup (US6-1), serta Kotak Info laporan ganda tetap tampil untuk ganda yang `resolved` (US6-3).

**Checkpoint**: US6-1 sampai US6-3 (bagian UC-10 diuji di BBT UC-10).

---

## Phase 9: User Story 7 - Gagal memuat atau sesi berakhir saat memantau (Priority: P3)

**Goal**: 4a (pesan + Coba Lagi) dan \*a (401) pada detail; 2b untuk tarik-untuk-segarkan; regresi 2b dari US1.

**Independent Test**: mock `gagal`, `detail-gagal`, `401`, dan mode pesawat (quickstart 12–15).

- [X] T067 [US7] Di `ReportHistoryService.openDetail` (`src/features/filter-reports/model/report-history-service.ts`), tangani galat:
  - `NetworkError` atau `ApiError` (status ≠ 401) → `pages.reportDetailPage.showLoadFailed()`;
  - `ApiError(401)` → tanpa pesan (handler UC-02).
- [X] T068 [US7] Di `src/pages/laporan-detail/model/report-detail-page.svelte.ts` dan `ui/ReportDetailPage.svelte`, tambahkan `showLoadFailed()` (mode `failed`) dengan `InfoBox kind="peringatan"` berisi teks persis **"Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi."** + `Button` **Coba Lagi** → `onRetry(reportNumber)` (`RD -> RHS : openDetail(reportNumber)`).
- [X] T069 [US7] Periksa bahwa `refresh()` yang gagal menampilkan 2b dengan kartu draf, dan daftar laporan lama tidak tampil (`reports = []`, US7-3, US1-19); bahwa memilih chip selama 2b tetap menampilkan pesan 2b (US7-9, clarify sesi 5); 401 pada daftar maupun detail tidak menampilkan 2b/4a (US7-7, US7-8). Perbaiki `loadHistory` di `src/features/filter-reports/model/report-history-service.ts` bila perlu.

**Checkpoint**: US7-1 sampai US7-8.

---

## Phase 10: User Story 8 - Laporan Terakhir di Beranda Warga (Priority: P3)

**Goal**: maksimal 3 laporan terkirim terbaru di Beranda; disembunyikan bila 0 atau gagal; dimuat ulang saat Beranda dibuka, termasuk kembali dari detail (P-5).

**Independent Test**: mock `normal`, `kosong`, `gagal` → buka Beranda; buka detail dari kartu lalu Kembali (quickstart 1, 12, 17).

- [X] T070 [US8] Di `ReportHistoryService` (`src/features/filter-reports/model/report-history-service.ts`), implementasikan `loadRecentReports()` (`/** CH -> RHS : loadRecentReports() */`):
  - `getMyReports()`;
  - galat (termasuk 401) atau 0 item → `pages.citizenHomePage.hideRecentReports()`;
  - selain itu `showRecentReports(data.map(Report.fromSummary)` diurutkan `reportedAt` menurun, lalu `.slice(0, 3))`.

  Draf **tidak** ikut. Tidak mengubah `reports`/`drafts` milik Riwayat.
- [X] T071 [US8] Buat `src/pages/beranda-warga/model/recent-reports.svelte.ts` berisi `recentReportsView` `$state` (`reports: Report[]`, `visible: boolean`) dan objek `citizenHomePage` dengan `showRecentReports(reports)` serta `hideRecentReports()` (komentar pesan asal). Ekspor dari `src/pages/beranda-warga/index.ts`, dan pakai di `src/app/providers/history.ts`.
- [X] T072 [US8] [UC03/04] Di `src/pages/beranda-warga/ui/CitizenHomePage.svelte` dan `config/messages.ts`, tambahkan bagian **"LAPORAN TERAKHIR"** (label Overline sesuai Figma) berisi `ReportCard` untuk setiap laporan di `recentReportsView.reports`, hanya bila `visible`, tanpa pesan galat. Prop baru `onOpenReport(no)`. Letakkan di bawah tombol yang ada, sesuai pola Beranda design.md §8.
- [X] T073 [US8] Di `src/app/routes/(warga)/beranda/+page.svelte`, tambahkan `onMount(() => { void reportHistoryService.loadRecentReports(); })`, sehingga Laporan Terakhir dimuat ulang setiap Beranda dibuka, termasuk kembali dari detail (clarify sesi 4). Rangkai juga `onOpenReport={(no) => reportHistoryService.openDetail(no)}`.

**Checkpoint**: US8-1 sampai US8-9.

---

## Phase 11: Polish & pemeriksaan lintas-*story*

- [X] T074 [P] Jalankan pemeriksaan impor FSD di `quickstart.md` "Gerbang kualitas" (empat perintah `grep` harus kosong), lalu periksa manual bahwa `features/filter-reports` tidak mengimpor `#pages/*` atau `#features/*` lain.
- [X] T075 [P] Cocokkan nama kelas dan metode di kode dengan `specs/005-uc05-riwayat-status/class-UC-05.puml` (46 metode) dan tabel pemetaan `plan.md`. Daftarkan selisih di "Catatan implementasi" di bawah.
- [X] T076 [P] Pastikan tidak ada `console.log`/`console.*` yang menulis isi respons, nomor HP, token, atau koordinat di berkas baru/diubah (FR-015), dan tidak ada nilai warna/ukuran langsung di `.svelte` baru (constitution VII). Periksa juga bahwa semua elemen yang dapat diketuk (chip, kartu, tab, Coba Lagi, Buat Laporan, Kembali) berukuran ≥ 44 dp (constitution VII; analyze C2). Periksa dengan `grep -rnE "#[0-9a-fA-F]{3,6}|[0-9]+px" src/widgets src/pages/riwayat src/pages/laporan-detail src/features/filter-reports src/entities/incident src/shared/ui/{BottomNav,FilterChip,SkeletonCard,EmptyState}`.
- [X] T077 Jalankan `npm run check` dan `npm run build` (skrip `package.json`) sampai tanpa galat. Lalu `npx cap sync android`.
- [ ] T078 Jalankan quickstart.md skenario 1–17 di peramban (mode mock), plus regresi singkat UC-03 (kirim laporan sampai layar Terkirim/Ganda, lencana status) dan UC-04 (simpan draf, Daftar Draf dengan tanggal yang sama, kirim ulang). Catat hasil di "Catatan implementasi"; BBT resmi oleh peneliti di Android (`docs/04-testing/`).

---

## Dependencies & Execution Order

### Ketergantungan fase

- **Phase 1** (T001–T002): tanpa prasyarat.
- **Phase 2** (T003–T038): setelah Phase 1. **Memblokir semua story.** Urutan inti:
  - T003 → T004/T005 → T007 → T008;
  - T017 → T018 → T021;
  - T018/T023 → T024 → T025;
  - T026 → T027 → T028 → T029 → T030;
  - T031/T032/T033 → T034 → T037;
  - T035/T036 → T037 → T038.
- **Phase 3 (US1)**: setelah Phase 2. MVP.
- **Phase 4 (US2)**: setelah Phase 2. Butuh rute detail (T038). Dapat diuji lewat kartu US1, jadi praktisnya setelah US1.
- **Phase 5 (US3)**: setelah US1 (`render()` dan halaman Riwayat).
- **Phase 6–8 (US4, US5, US6)**: setelah US2 (`openDetail`, halaman detail). Ketiganya menyentuh `report-detail-page.svelte.ts`/`ReportDetailPage.svelte`, jadi kerjakan berurutan.
- **Phase 9 (US7)**: setelah US1 dan US2.
- **Phase 10 (US8)**: setelah Phase 2 dan US2 (ketuk kartu → detail).
- **Phase 11**: setelah semua story.

### Ketergantungan antar-*story*

- US1 dan US2 adalah inti. US3 memperluas US1; US4, US5, US6, dan US7 memperluas US2; US8 memakai `Report.fromSummary`, `ReportCard`, dan `openDetail`.
- Semua story memakai `ReportHistoryService` dalam satu berkas. Metode ditambah per story, jadi tugas di berkas itu **tidak** paralel.

### Penanda khusus

| Penanda | Tugas |
|---|---|
| **[SHARED]** | T001–T009, T011–T030 |
| **[UC03/04]** berkas UC-03/UC-04 | T010, T018, T023, T025, T026, T027, T049, T072 |
| Dependensi atau plugin baru | **tidak ada** |
| Komponen `shared/ui` baru / diubah | baru: `FilterChip`, `SkeletonCard`, `EmptyState`, `BottomNav`; diubah: `LocationMap` (prop opsional); dipindah: `StatusBadge` → `entities/incident/ui` |

### Peluang paralel

- Phase 1: T002 paralel dengan T001.
- Phase 2:
  - T006, T009, T011–T015 paralel;
  - T017, T019, T020, T022 paralel;
  - T031, T032 paralel;
  - T035, T036 paralel.
- Phase 3: T043 paralel dengan T039–T042.
- Phase 4: T051, T052, T053 paralel.
- Phase 5: T059 paralel dengan T058.
- Phase 11: T074, T075, T076 paralel.

## Parallel Example: Phase 2

```text
T006 [P] listSessionReports() di shared/api/mock/report.ts
T009 [P] shared/lib/format-date-time.ts
T011 [P] LocationMap onTileError/onTilesLoaded
T012 [P] shared/ui/FilterChip
T013 [P] shared/ui/SkeletonCard
T014 [P] shared/ui/EmptyState
T015 [P] shared/ui/BottomNav
T017 [P] entities/user PoliceOfficer
```

## Parallel Example: User Story 2

```text
T051 [P] widgets/status-timeline/ui/StatusTimeline.svelte
T052 [P] pages/laporan-detail/model/report-map.svelte.ts + ui/ReportMapView.svelte
T053 [P] pages/laporan-detail/ui/PhotoCarousel.svelte
```

## Implementation Strategy

### MVP (US1)

Phase 1 → Phase 2 → Phase 3. Hasilnya: tab Laporan, Riwayat Laporan dengan laporan dan draf, keadaan kosong, 2b, dan tarik-untuk-segarkan. Ini sudah menutup US7 UC-04. Validasi dengan quickstart 1, 2, 4, 9–12.

### Bertahap

1. US2: detail dan linimasa. Inilah nilai pemantauan, sehingga UC-05 sudah dapat didemokan.
2. US3: saringan.
3. US4, lalu US5, lalu US6: keadaan Kotak Info pada detail.
4. US7: 4a dan 401.
5. US8: Laporan Terakhir di Beranda.
6. Phase 11 dan BBT.

## Notes

- Komit kecil per fase dengan pesan jelas; tag `BBT-UC-05` setelah BBT peneliti.
- Bila kontrak tim web final berbeda dengan `contracts/`, hanya `shared/api/client.ts`, `shared/api/types.ts`, dan mock yang berubah.
- `/speckit-converge` hanya menambah tugas di akhir berkas ini (append-only).

## Catatan implementasi

### `/speckit-implement` 2026-12-01

**Status:** T001–T077 selesai; **T078 sebagian** (lihat di bawah).

**Gerbang kualitas:**
- `npm run check`: 614 berkas, 0 galat, 0 peringatan.
- `npm run build`: lolos.
- `eslint src` dan `prettier --check` pada berkas yang berubah: lolos.
- Empat pemeriksaan `grep` FSD di quickstart: kosong.
- `cap sync android`: berhasil. Dijalankan lewat `./node_modules/.bin/cap.exe sync android`, karena `npx cap` gagal menemukan *shim* `.exe`.

**T075 (kecocokan nama):** 46/46 metode `class-UC-05.puml` ditemukan dengan nama sama di kode. Kelas «boundary» diwujudkan sebagai komponen Svelte bernama sama (`ReportHistoryPage.svelte`, `ReportDetailPage.svelte`, `CitizenHomePage.svelte`) ditambah objek model (`reportHistoryPage`, `reportDetailPage`, `citizenHomePage`, `reportMap`). Pola ini sama dengan UC-02 – UC-04.

**T076:** tidak ada warna heksadesimal atau `px` di berkas baru UC-05 (selain `tokens.css`) dan tidak ada `console.*`. Elemen yang dapat diketuk memakai `--tinggi-sentuh` (44 dp).

**Uji asap otomatis (Playwright + Chromium lokal, mode mock, viewport 390×844; skrip di luar repo):** 24/24 pemeriksaan fungsional lolos:
- navigasi bawah 2 tab dan Laporan Terakhir 3 kartu;
- daftar 14 laporan contoh, terbaru di atas, kartu tanpa judul;
- 9 chip; chip Ditolak 6 kartu; chip Draf kosong → "Tidak ada draf laporan.";
- kembali dari detail: chip tetap dan tanpa muat ulang;
- detail 5a (alasan + catatan), petugas tersembunyi pada Ditolak;
- detail Pemadaman Berlangsung: Bripka Andi, foto "1 / 3", keterangan 300 karakter utuh, linimasa 6 tahap dengan aktif yang benar;
- 5b laporan ganda + `LA-0100`;
- tarik-untuk-segarkan gagal → 2b; chip status saat 2b tetap 2b (clarify sesi 5);
- 2a + Buat Laporan;
- `tujuh-status` tepat 1 kartu per chip;
- 4a → Coba Lagi;
- tab Beranda.

Satu-satunya galat konsol adalah `favicon.ico` 404. Masalah itu sudah ada sebelum UC-05 dan bukan bagian UC-05.

**T078 belum lengkap:** regresi UC-03 (kirim laporan sampai layar Terkirim/Ganda) dan UC-04 (simpan draf, kirim ulang) membutuhkan kamera dan GPS, jadi belum dijalankan di peramban. Keduanya masuk BBT peneliti di Android (CDR-UC-05 butir tertunda 4). Skenario quickstart 15b (peta gagal) dan 17 (Beranda dimuat ulang setelah kembali dari detail) juga belum diuji otomatis.

**Detail implementasi (bukan anggota class diagram; pola UC-04 analyze I3):**
- `ReportHistoryService.loadFailed` (privat): keadaan 2b, design-notes §8.
- `ReportHistoryService.draftRepository` (privat): menyimpan parameter konstruktor `drafts: DraftRepository`, karena nama `drafts` dipakai field `ReportDraft[]` di class diagram.
- `rememberReportNumber(no)` di `pages/laporan-detail`: dipanggil rute saat kartu diketuk, agar tombol Coba Lagi 4a tahu nomor laporan sebelum detail pernah tampil (pesan `RD -> RHS : openDetail(reportNumber)`).
- `reportMap.tilesLoaded()` / `tileError()`: penghubung `LocationMap` → promise `render()` (research R-05).
- Label status dipindah dari dalam `StatusBadge` ke `entities/incident/config/messages.ts` (`STATUS_LABELS`), agar chip saringan dan linimasa memakai satu sumber label (design.md: "Label hanya ditulis di komponen ini"). Isi label tidak berubah.
- `HistoryItem` memakai konstruktor privat; objek dibuat hanya lewat `ofReport()` / `ofDraft()`.

## Phase 12: Convergence

- [X] T079 Ganti deteksi tarik-untuk-segarkan di `src/pages/riwayat/ui/ReportHistoryPage.svelte` agar bekerja di layar sentuh Android. Pakai `ontouchstart`/`ontouchmove`/`ontouchend` (jarak dari `touches[0].clientY`, hanya bila `window.scrollY <= 0` saat mulai, ambang `--tarik-ambang`), karena *pointer events* dengan `touch-action: pan-y` menerima `pointercancel` begitu WebView mengambil alih gulir, sehingga jarak tarikan tidak pernah melewati ambang. Pertahankan *pointer events* hanya untuk `pointerType === 'mouse'` (peramban pengembangan). Chip aktif tetap dan gagal → 2b, per FR-002a / US1-17, US1-18 (partial)
- [X] T080 Di `src/shared/ui/LocationMap/LocationMap.svelte`, reset `tileErrorReported` dan `tilesLoaded` setiap kali `latitude`/`longitude`/`zoom` berubah (mis. `$effect` yang membaca `tiles`). Tujuannya agar `onTileError`/`onTilesLoaded` dari peta sebelumnya tidak terbawa ke laporan berikutnya saat komponen yang sama dipakai ulang di Detail Laporan; pemakaian UC-03 tanpa prop tetap tidak berubah, per FR-007a / US2-13 (partial)

**Hasil implementasi Phase 12 (2026-12-01):**
- **T079:** tarik-untuk-segarkan memakai touch events untuk sentuhan; pointer events hanya untuk `pointerType === 'mouse'`. Diverifikasi dengan emulasi layar sentuh Chromium (CDP `Input.dispatchTouchEvent`, viewport 390×844):
  - tarikan 40 px (di bawah ambang 64 px) tidak memuat ulang;
  - tarikan 200 px memuat ulang (mock `gagal` → pesan 2b);
  - chip Terverifikasi tetap aktif setelah dimuat ulang.
- **T080:** `LocationMap` mereset `tileErrorReported`/`tilesLoaded` lewat `$effect` setiap daftar ubin berganti. Dengan ubin OpenStreetMap diblokir, detail menampilkan "Peta tidak dapat dimuat." sementara koordinat, foto "1 / 3", dan linimasa tetap tampil (US2-13; sebagian quickstart 15b).
- **Regresi:** `npm run check` 0 galat; eslint dan prettier lolos; uji asap utama tetap 24/24 lolos (selain `favicon.ico` 404 yang sudah ada sebelumnya).

