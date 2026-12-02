---
description: "Daftar tugas implementasi UC-04 Menyimpan dan mengirim ulang draf laporan"
---

# Tasks: UC-04 · Menyimpan dan mengirim ulang draf laporan

**Input**: `specs/004-uc04-draf-laporan/`: plan.md (lolos CDR), spec.md, research.md, data-model.md, contracts/ (draft-storage.md, post-auth-login-user-id.md, post-reports-resend.md), quickstart.md, sequence-UC-04.puml (FIX), class-UC-04.puml (FIX), design-notes.md (FIX)

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya adalah `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, diurutkan menurut prioritas dan ketergantungan: US1 (P1) → US3 (P1) → US2 (P1) → US4 (P1) → US5 (P2) → US6 (P2) → US6b (P3). US2 dan US4 diuji lewat Daftar Draf, jadi dikerjakan setelah US3. **US7 ditunda ke UC-05** (CDR P-3), jadi tidak ada fase US7.

**Catatan proses**:
- `docs/02-review/CDR-UC-04.md` berkeputusan **Lolos**, termasuk CDR revisi 2026-12-01 (tombol Keluar FR-004b → T052–T055; analyze G1, I1, O1, A1, G2, I2, I3). Keputusan yang mengikat:
  - **P-1:** `DraftSaveService`, `DraftResendService`, `DraftRepository`, `DraftSavePages`, `DraftResendPages`.
  - **P-2:** `userId` dari `user_id` balikan login; diagram UC-02 sudah diselaraskan.
  - **P-3:** `ReportHistoryPage` ditunda.
  - **P-4:** `#penuh` hanya di mode mock.
  - **P-5:** layar hasil memakai rute UC-03.
  - **P-6:** `SubmitOutcome` pindah ke `entities/report`.
  - **P-7:** `@capacitor/network`.
  - **P-8:** `ownerProvider()` kosong → 2a atau daftar kosong.
  - **P-9:** kartu Draf tanpa angka.
  - **P-10:** `#hilang` dan `#gagal-sekali`.
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-04.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-04.puml` (plan.md "Urutan panggilan").
- Teks pesan diambil apa adanya dari `data-model.md` "Teks antarmuka". Jangan menulis log koordinat, foto, ID pengguna, nomor HP, atau token. Jangan menulis warna/ukuran langsung; pakai token `src/app/styles/tokens.css`.
- **Jangan mengubah** `ReportSubmissionService.submit()` maupun urutan UC-03. Kirim ulang memakainya apa adanya.

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US6b sesuai spec.md
- **[SHARED]**: membuat atau mengubah komponen/infrastruktur bersama yang dipakai ulang UC lain (`shared/*`, `entities/report`, `entities/user`, `features/login`, `features/submit-report`, `app/providers`, `package.json`)
- **[DEP]**: memasang dependensi npm
- **[PLUGIN]**: memasang atau menyinkronkan plugin Capacitor

---

## Phase 1: Setup

**Purpose**: dependensi plugin dan subpath impor `@x`.

- [X] T001 [DEP] [PLUGIN] [SHARED] Pasang plugin resmi: `npm install @capacitor/filesystem@^8 @capacitor/network@^8` (research R-02, R-05). `package.json` dan *lockfile* berubah. Jangan memasang paket lain; `@capacitor/preferences` sudah ada (R-01).
- [X] T002 [SHARED] Di `package.json` bagian `"imports"`, tambahkan `"#entities/report/@x/*": "./src/entities/report/@x/*.ts"` **sebelum** `"#entities/*"` (research R-07). Kunci lama tidak diubah.

**Checkpoint**: `npm run check` lolos.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**:
- `userId` sesi (D-1/P-2);
- `NetworkStatus` dengan `@capacitor/network`;
- `DraftStore`;
- perluasan `entities/report` dan pemindahan `SubmitOutcome`;
- entity `entities/draft`;
- titik sambung `ReportService`;
- kerangka `pages/draf`.

**⚠️ CRITICAL**: tidak ada pekerjaan *story* sebelum fase ini selesai.

### userId sesi (D-1, P-2; contracts/post-auth-login-user-id.md)

- [X] T003 [P] [SHARED] Di `src/shared/api/types.ts`, ubah `LoginResult` menjadi `constructor(readonly token: string, readonly role: UserRole | null, readonly userId: string)`. Perbarui komentar: "role = null bila peran kosong/tidak dikenal, token tidak sah, atau user_id tidak ada (4d)".
- [X] T004 [SHARED] Di `src/shared/api/client.ts` `postLogin()`, baca `loginBody.user_id`: string tak kosong dipakai apa adanya, angka hingga → `String(value)`, selain itu `''`. Bila `token === ''` atau `userId === ''` → `role = null`. Kembalikan `new LoginResult(token, role, userId)`. Tambahkan `user_id?: unknown` ke tipe `LoginBody`. Bergantung pada T003.
- [X] T005 [P] [SHARED] Di `src/shared/api/mock/login.ts`, tambahkan `user_id: \`mock-user-${phone}\`` pada badan respons 200 di fungsi `ok()`, dan tambahkan akun Warga kedua `'081200000105': ok('081200000105', 'warga')` ke `ACCOUNTS` untuk uji per akun (analyze G1).
- [X] T006 [P] [SHARED] Di `src/shared/lib/secure-storage.ts`:
  - tambahkan `readonly userId: string` ke `SessionData`;
  - `toSessionData()` mensyaratkan `userId` string tak kosong (selain itu `null`, sehingga sesi lama tanpa `userId` = tidak ada token, R-06);
  - `saveSession()` menyimpan `{ token, role, userId }` di memori dan plugin.
- [X] T007 [P] [SHARED] Di `src/entities/user/model/session.ts`, tambahkan `readonly userId: string` sebagai parameter konstruktor ketiga: `Session(token, role, userId)` (class-UC-02 revisi CDR-UC-04).
- [X] T008 [SHARED] Di `src/features/login/model/auth-service.ts`:
  - `login()`: `new Session(result.token, result.role, result.userId)`;
  - `restoreSession()`: `new Session(data.token, data.role, data.userId)`;
  - tambahkan metode `currentUserId(): string | null { return this.currentSession?.userId ?? null; }` dengan komentar "UC-04 D-1: pemilik draf (DSS/DRS -> AS : currentUserId())".

  Bergantung pada T003, T006, T007.

### Status jaringan (P-7, research R-05)

- [X] T009 [P] [SHARED] [PLUGIN] Ubah `src/shared/lib/network-status.ts`: `isOnline()` → bila `Capacitor.isNativePlatform()`: `(await Network.getStatus()).connected`; bila tidak: `navigator.onLine`. Galat plugin → `navigator.onLine`. Nama kelas dan tanda tangan **tidak berubah**. **Tanpa** `addListener` (FR-005a). Perbarui komentar (rujuk research R-05 UC-04).

### DraftStore (`shared/lib`; contracts/draft-storage.md, data-model.md, research R-01 – R-04, R-14)

- [X] T010 [SHARED] [PLUGIN] Buat `src/shared/lib/draft-store.ts`:
  - **Tipe:**
    - `export interface ReportDraftData { readonly deviceReportId: string; readonly ownerId: string; readonly photo: Blob; readonly takenAt: Date; readonly latitude: number; readonly longitude: number; readonly accuracyM: number; readonly description: string }`;
    - `export class DraftStorageError extends Error` (nama `'DraftStorageError'`).
  - **`export class DraftStore`** dengan:
    - **`save(data)`:**
      1. bila `API_MODE === 'mock'` dan `data.description.startsWith('#penuh')` → lempar `DraftStorageError` tanpa menulis apa pun (R-04);
      2. tulis foto base64 ke `Directory.Data`, path `drafts/<deviceReportId>.jpg`, `recursive: true`;
      3. baca larik Preferences kunci `drafts`, buang butir ber-`deviceReportId` sama, tambahkan butir `{ deviceReportId, ownerId, takenAt: takenAt.toISOString(), latitude, longitude, accuracyM, description, photoPath }`, lalu `Preferences.set`.

      Galat di langkah 2 → `DraftStorageError`. Galat di langkah 3 → hapus foto (galat diabaikan), lalu `DraftStorageError`. Keterangan disimpan **tanpa `trim()`**.
    - **`listByOwner(ownerId)`:** baca larik (nilai rusak/bukan larik → `[]`), saring `ownerId`, untuk setiap butir baca foto → `Blob` `image/jpeg` (butir yang fotonya tidak terbaca atau field-nya tidak lengkap **dilewati**), `takenAt = new Date(iso)`, urutkan `takenAt` **menurun**. Tidak pernah melempar.
    - **`remove(deviceReportId)`:** hapus butir dari larik lalu `Preferences.set`, lalu `Filesystem.deleteFile` (galat penghapusan berkas diabaikan).
  - Instans `export const draftStore = new DraftStore()`.
  - **Tanpa `console.*`.**

  Komentar kepala: "DraftStore «utility» — class-UC-04". Bergantung pada T001.
- [X] T011 [SHARED] Di `src/shared/lib/index.ts`, tambahkan `export { DraftStore, draftStore, DraftStorageError } from './draft-store';` dan `export type { ReportDraftData } from './draft-store';`. Bergantung pada T010.

### entities/report (P-6, `Report.restore`, `@x`)

- [X] T012 [SHARED] Pindahkan `src/features/submit-report/model/submit-outcome.ts` ke `src/entities/report/model/submit-outcome.ts`. Isi **tidak berubah**, dan impor `Report`/`ReportFieldError` menjadi relatif (`./report`, `./report-field-error`). Di `src/entities/report/index.ts`, tambahkan `export { SubmitOutcome, SubmitOutcomeKind } from './model/submit-outcome';`. Hapus berkas lama. Di `src/features/submit-report/model/report-service.ts` dan `report-submission-service.ts`, ubah impor ke `#entities/report`. Di `src/features/submit-report/index.ts`, hapus baris ekspor `SubmitOutcome, SubmitOutcomeKind`.
- [X] T013 [P] [SHARED] Di `src/entities/report/model/report.ts`, tambahkan `static restore(deviceReportId: string, photo: Photo, location: GeoLocation, description: string): Report` (data-model.md):
  - hasilnya punya `deviceReportId` = argumen (**bukan** `crypto.randomUUID()`), `photo`, dan `reportedAt = photo.takenAt`, lalu `setLocation(location)` dan `setDescription(description)`;
  - konstruktor publik `Report(photo)` dan anggota lain **tidak berubah**. Caranya (analyze A1): field statis privat `static #restoreId: string | null = null`; `restore()` mengisi `Report.#restoreId = deviceReportId`, memanggil `new Report(photo)`, lalu mengosongkannya di `finally`; konstruktor memakai `Report.#restoreId ?? crypto.randomUUID()`;
  - komentar: "UC-04 D-2: D -> R : Report.restore(…); nomor unik perangkat tidak dibuat ulang (FR-13)".
- [X] T014 [P] [SHARED] Buat `src/entities/report/@x/draft.ts` berisi tepat `export { Photo } from '../model/photo'; export { GeoLocation } from '../model/geo-location'; export { Report } from '../model/report';` dengan komentar "Public API khusus untuk entities/draft (notasi @x, research R-07)".

### entities/draft

- [X] T015 [P] Buat `src/entities/draft/model/report-draft.ts` (data-model.md):
  - `export class ReportDraft` dengan `readonly deviceReportId: string`, `readonly ownerId: string`, `readonly photo: Photo`, `readonly location: GeoLocation`, `readonly description: string`, konstruktor dengan urutan parameter yang sama;
  - `toData(): ReportDraftData` → `{ deviceReportId, ownerId, photo: photo.blob, takenAt: photo.takenAt, latitude: location.latitude, longitude: location.longitude, accuracyM: location.accuracyM, description }`;
  - `toReport(): Report` → `Report.restore(deviceReportId, photo, location, description)`;
  - impor dari `#entities/report/@x/draft` dan `#shared/lib`. Bergantung pada T011, T013, T014.
- [X] T016 Buat `src/entities/draft/model/draft-repository.ts`:
  - `export class DraftRepository` dengan `constructor(private readonly store: DraftStore)`;
  - `save(draft)` → `this.store.save(draft.toData())` (`DraftStorageError` diteruskan);
  - `listDrafts(ownerId)` → `store.listByOwner(ownerId)`, lalu untuk setiap data `new Photo(data.photo, data.takenAt)`, `new GeoLocation(data.latitude, data.longitude, data.accuracyM)`, `new ReportDraft(data.deviceReportId, data.ownerId, photo, location, data.description)`; urutan dipertahankan;
  - `remove(deviceReportId)` → `store.remove(...)` dengan galat diabaikan (D-6);
  - komentar: "fungsi baca daftar draf untuk Riwayat UC-05 (CDR P-3)". Bergantung pada T015.
- [X] T017 Buat `src/entities/draft/index.ts`: `export { ReportDraft } from './model/report-draft';` dan `export { DraftRepository } from './model/draft-repository';` (tanpa `export *`). Bergantung pada T016.

### features/submit-report (titik sambung)

- [X] T018 [SHARED] Di `src/features/submit-report/model/report-service.ts`, tambahkan `setOfflineHandler(handler: (report: Report) => void): void { this.offlineHandler = handler; }` dengan komentar "UC-04: titik sambung 7a diisi lapisan app (note over RS, DRS)". Cabang `offline` di `submit()` **tidak berubah**, dan `currentReport` tidak dibuang (R-08). Bergantung pada T012.

### pages/draf (kerangka) dan app/providers

- [X] T019 [P] Buat `src/pages/draf/config/messages.ts` berisi teks persis `data-model.md` "Teks antarmuka":
  - S6: `DRAFT_SAVED_TITLE = 'Disimpan sebagai Draf'`, `DRAFT_SAVED_MESSAGE = 'Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia.'`, `VIEW_DRAFTS_LABEL = 'Lihat Daftar Draf'`, `BACK_HOME_LABEL = 'Kembali ke Beranda'`;
  - S7: `DRAFT_LIST_TITLE = 'Daftar Draf'`, `EMPTY_DRAFTS_MESSAGE = 'Tidak ada draf laporan.'`, `RESEND_LABEL = 'Kirim ulang'`, `SENDING_LABEL = 'Mengirim…'`;
  - pesan: `OFFLINE_MESSAGE = 'Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti.'`, `SEND_FAILED_MESSAGE = 'Gagal mengirim laporan, coba lagi'`.
- [X] T020 Buat `src/app/providers/draft.ts`:
  - `export const draftRepository = new DraftRepository(draftStore)`;
  - `const ownerProvider = () => authService.currentUserId()` dari `./auth`.

  Instans service ditambahkan di US1 (T026) dan US3 (T033). Bergantung pada T008, T017.
- [X] T021 Di `src/app/routes/+layout.svelte`, tambahkan impor efek samping `import '../providers/draft';` agar titik sambung terpasang sejak aplikasi dibuka (plan.md struktur). Bergantung pada T020.

**Checkpoint**:
- `npm run check` dan `npm run build` lolos;
- masuk ulang sebagai Warga mock berhasil (sesi lama ditolak sekali, R-06);
- kirim laporan UC-03 tetap berjalan (US1 UC-03).

---

## Phase 3: User Story 1 - Laporan disimpan sebagai draf saat jaringan tidak tersedia (Priority: P1) 🎯 MVP

**Goal**: 7a UC-03 → draf tersimpan (foto, lokasi, waktu, keterangan, nomor unik, pemilik) → S6 dengan Lihat Daftar Draf / Kembali ke Beranda; gagal simpan → pesan 2a di Isi Laporan.

**Independent Test**: quickstart skenario 1–5 (mode pesawat; `#lambat`; `#penuh`; kegagalan selain jaringan tidak membuat draf).

- [X] T022 [P] [US1] Buat `src/features/save-draft/model/draft-save-pages.ts`:
  - `export interface ReportFormPageView { showDraftSaveFailed(): void }`;
  - `export interface DraftSavedPageView { open(): void }`;
  - `export interface DraftSavePages { readonly reportFormPage: ReportFormPageView; readonly draftSavedPage: DraftSavedPageView }`;
  - komentar: pola P-1 UC-02 / D-10 UC-03.
- [X] T023 [US1] Buat `src/features/save-draft/model/draft-save-service.ts`:
  - `export class DraftSaveService` dengan `constructor(private readonly pages: DraftSavePages, private readonly repository: DraftRepository, private readonly ownerProvider: () => string | null)`;
  - **`async saveDraft(report: Report): Promise<void>`** dengan urutan **persis** sequence langkah 2–3:
    1. `const userId = this.ownerProvider()`; bila `null` → `pages.reportFormPage.showDraftSaveFailed()` lalu kembali (P-8);
    2. bila `report.location === null` → perlakukan sama (pengaman; draf tidak pernah tanpa lokasi);
    3. `const draft = new ReportDraft(report.deviceReportId, userId, report.photo, report.location, report.description)`;
    4. `try { await this.repository.save(draft) } catch (e) { if (e instanceof DraftStorageError) { pages.reportFormPage.showDraftSaveFailed(); return } throw e }`;
    5. `pages.draftSavedPage.open()`.
  - Impor dari `#entities/draft`, `#entities/report`, `#shared/lib`. Bergantung pada T017, T022.
- [X] T024 [US1] Buat `src/features/save-draft/index.ts`: `export { DraftSaveService } from './model/draft-save-service';` dan `export type { DraftSavePages, DraftSavedPageView, ReportFormPageView } from './model/draft-save-pages';`. Bergantung pada T023.
- [X] T025 [P] [US1] Perluas `pages/lapor` (2a):
  1. `src/pages/lapor/config/messages.ts`: `DRAFT_SAVE_FAILED_MESSAGE = 'Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi.'`;
  2. `src/pages/lapor/model/report-form-page.svelte.ts`: field `draftSaveFailed: boolean` di `ReportFormView` (awal `false`, disetel `false` di `open()`), dan metode `showDraftSaveFailed(): void { reportFormView.draftSaveFailed = true; }` dengan komentar `DSS -> RF : showDraftSaveFailed()`;
  3. `src/pages/lapor/ui/ReportFormPage.svelte`: kotak info `role="alert"` dengan pesan itu saat `reportFormView.draftSaveFailed`, memakai kelas `kotak-info` yang sudah ada, dan `draftSaveFailed = false` saat Kirim Laporan ditekan (bersama `sendFailed`).

  Isian tidak diubah.
- [X] T026 [US1] Di `src/app/providers/draft.ts`:
  - tambahkan `export const draftSaveService = new DraftSaveService({ reportFormPage, draftSavedPage }, draftRepository, ownerProvider)`, dengan `reportFormPage` dari `#pages/lapor` dan `draftSavedPage` dari `#pages/draf` (T028);
  - panggil `reportService.setOfflineHandler((report) => void draftSaveService.saveDraft(report));` dengan `reportService` dari `./report`.

  Bergantung pada T018, T024, T025, T028.
- [X] T027 [P] [US1] Buat `src/pages/draf/model/draft-saved-page.ts`: `export const draftSavedPage = { open(): void { void goto(resolve('/(warga)/lapor/draf-tersimpan'), { replaceState: page.url.pathname.startsWith('/lapor') }); } }` dengan komentar "DraftSavedPage «boundary» — class-UC-04 (S6); DSS -> DSP : open(); pola R-12 UC-03 ditulis ulang karena impor antar-page dilarang (R-09)".
- [X] T028 [US1] Buat `src/pages/draf/ui/DraftSavedPage.svelte` (pola Layar hasil §7.10):
  - wadah ikon bulat `brand/lembut` dengan `Icon` dari `#shared/ui`, judul `DRAFT_SAVED_TITLE`, isi `DRAFT_SAVED_MESSAGE`;
  - `Button` Primer `VIEW_DRAFTS_LABEL` (`onclick={onOpenDrafts}`) dan `Button` Garis `BACK_HOME_LABEL` (`onclick={onHome}`);
  - props `{ onOpenDrafts: () => void; onHome: () => void }`.

  Lalu buat `src/pages/draf/index.ts`: ekspor `DraftSavedPage` (komponen) dan `draftSavedPage` (model); `DraftListPage`/`draftListPage` ditambah di T031. Hanya token CSS; area sentuh ≥ 44. Tidak mengimpor `pages/lapor-hasil` (R-16). Bergantung pada T019, T027.
- [X] T029 [US1] Buat rute `src/app/routes/(warga)/lapor/draf-tersimpan/+page.svelte`: `<DraftSavedPage onOpenDrafts={() => draftResendService.openDraftList()} onHome={openCitizenHome} />`. Karena `draftResendService` baru ada di US3, sementara `onOpenDrafts` memanggil `goto(resolve('/(warga)/draf'))`, lalu diganti di T035. Bergantung pada T028.

**Checkpoint**: quickstart skenario 1, 2, 4, 5 lolos (tombol Lihat Daftar Draf membuka `/draf` yang belum berisi sampai US3).

---

## Phase 4: User Story 3 - Mengirim ulang draf saat jaringan tersedia (Priority: P1)

**Goal**: Daftar Draf (S7) dari S6 dan Beranda: kartu (foto mini, waktu lapor, potongan keterangan, Kirim ulang), terbaru di atas, kosong "Tidak ada draf laporan.", "Mengirim…" + semua tombol nonaktif, berhasil → draf dihapus + S5.

**Independent Test**: quickstart skenario 9–12.

- [X] T030 [P] [US3] Buat `src/features/resend-draft/model/draft-resend-pages.ts`:
  - `export interface DraftListPageView { show(drafts: ReportDraft[]): void; showSending(deviceReportId: string): void; showOffline(): void; showSendFailed(): void }`;
  - `export interface ReportResultPageView { open(report: Report): void }`;
  - `export interface OutOfAreaPageView { open(): void }`;
  - `export interface DraftResendPages { readonly draftListPage: DraftListPageView; readonly reportSentPage: ReportResultPageView; readonly outOfAreaPage: OutOfAreaPageView; readonly duplicateReportPage: ReportResultPageView }`;
  - `export interface ReportSubmitter { submit(report: Report): Promise<SubmitOutcome> }` dengan komentar "tipe struktural untuk ReportSubmissionService (pola D-10; impor antar-feature dilarang, R-07)".
- [X] T031 [P] [US3] Buat `src/pages/draf/model/draft-list-page.svelte.ts`:
  - `export const draftListView = $state<{ drafts: ReportDraft[]; sendingId: string | null; message: 'offline' | 'sendFailed' | null }>(...)`;
  - `export const draftListPage` dengan:
    - `show(drafts)`: set `drafts`, `sendingId = null`, `message = null`; lalu `goto(resolve('/(warga)/draf'), { replaceState: page.url.pathname.startsWith('/lapor') })` **hanya bila** `page.url.pathname !== '/draf'`;
    - `showSending(id)`: `sendingId = id`, `message = null`;
    - `showOffline()`: `sendingId = null`, `message = 'offline'`;
    - `showSendFailed()`: `sendingId = null`, `message = 'sendFailed'`.
  - Setiap metode diberi komentar pesan sequence (`DRS -> DL : …`).

  Tambahkan ekspor `draftListPage` ke `src/pages/draf/index.ts`.
- [X] T032 [US3] Buat `src/pages/draf/ui/DraftCard.svelte` (internal, tidak diekspor):
  - foto mini dari `URL.createObjectURL(draft.photo.blob)`, dicabut di `onDestroy`;
  - waktu lapor `draft.photo.takenAt` dalam format design.md §9 `17 Nov 2026 · 10.02 WIB` (`Intl.DateTimeFormat('id-ID', …)`, pemisah jam titik, akhiran "WIB");
  - potongan keterangan **hanya bila tidak kosong**, satu baris dengan `text-overflow: ellipsis` (data tidak dipotong);
  - `Button` `RESEND_LABEL` atau `SENDING_LABEL` bila `sending`, `disabled={disabled}`;
  - props `{ draft: ReportDraft; sending: boolean; disabled: boolean; onResend: () => void }`.

  **Tanpa** tombol hapus/ubah (FR-005a).

  Lalu buat `src/pages/draf/ui/DraftListPage.svelte` (pola Daftar §8):
  - `AppBar` `DRAFT_LIST_TITLE`;
  - daftar `DraftCard` dari `draftListView.drafts` (`disabled = draftListView.sendingId !== null`);
  - kotak info `role="alert"` untuk `message` (`OFFLINE_MESSAGE` / `SEND_FAILED_MESSAGE`);
  - keadaan kosong `EMPTY_DRAFTS_MESSAGE` (pola Kosong §8);
  - props `{ onResend: (deviceReportId: string) => void; onBack: () => void }`.

  Ekspor `DraftListPage` di `src/pages/draf/index.ts`. Bergantung pada T019, T031.
- [X] T033 [US3] Buat `src/features/resend-draft/model/draft-resend-service.ts`:
  - `export class DraftResendService` dengan `private sending = false` dan `constructor(private readonly pages: DraftResendPages, private readonly repository: DraftRepository, private readonly submission: ReportSubmitter, private readonly ownerProvider: () => string | null)`, serta field privat `lastDrafts: ReportDraft[] = []`;
  - **`async openDraftList()`**: `userId = ownerProvider()`; `drafts = userId === null ? [] : await repository.listDrafts(userId)` (P-8); `lastDrafts = drafts`; `pages.draftListPage.show(drafts)`;
  - **`async resend(deviceReportId)`** dengan urutan **persis** sequence langkah 5–7:
    1. `if (this.sending) return`;
    2. cari `draft` di `lastDrafts` (tidak ada → kembali);
    3. `sending = true`;
    4. `pages.draftListPage.showSending(deviceReportId)`;
    5. `try`: `const report = draft.toReport()`, lalu `const outcome = await submission.submit(report)`, lalu `switch (outcome.kind)` dengan cabang US3 saja: `sent` → `await repository.remove(deviceReportId)` **lalu** `pages.reportSentPage.open(outcome.report ?? report)`;
    6. `finally sending = false`.

    Sementara, cabang lain → `pages.draftListPage.showSendFailed()` (diganti di US5/US6/US6b).

  Lalu buat `src/features/resend-draft/index.ts`: `export { DraftResendService }` dan `export type { DraftResendPages, DraftListPageView, ReportSubmitter, … }`. Impor hanya dari `#entities/draft`, `#entities/report`. Bergantung pada T017, T030.
- [X] T034 [US3] Di `src/app/providers/draft.ts`, tambahkan `export const draftResendService = new DraftResendService({ draftListPage, reportSentPage, outOfAreaPage, duplicateReportPage }, draftRepository, reportSubmissionService, ownerProvider)` (`draftListPage` dari `#pages/draf`; halaman hasil dari `#pages/lapor-hasil`; `reportSubmissionService` dari `./report`). Bergantung pada T031, T033.
- [X] T035 [US3] Rute:
  - **Buat** `src/app/routes/(warga)/draf/+page.svelte`:
    ```svelte
    <DraftListPage onResend={(id) => draftResendService.resend(id)} onBack={openCitizenHome} />
    ```
    dengan `onMount(() => { void draftResendService.openDraftList(); })` agar daftar selalu segar saat rute dibuka langsung atau dimuat ulang. `show()` tidak menavigasi bila sudah di `/draf`.
  - **Ubah** `src/app/routes/(warga)/lapor/draf-tersimpan/+page.svelte`: `onOpenDrafts={() => draftResendService.openDraftList()}` (mengganti sementara dari T029).

  Bergantung pada T032, T034.
- [X] T036 [US3] Kartu Draf di Beranda (P-9):
  1. `src/pages/beranda-warga/config/messages.ts`: `DRAFTS_LABEL = 'Draf'`;
  2. `src/pages/beranda-warga/ui/CitizenHomePage.svelte`: prop baru `onDrafts: () => void`, tombol/kartu `Button` Garis berlabel `DRAFTS_LABEL` di bawah blok LAPOR, **tanpa angka jumlah draf**, token CSS saja, area sentuh ≥ 44;
  3. `src/app/routes/(warga)/beranda/+page.svelte`: `onDrafts={() => draftResendService.openDraftList()}`.

  Komentar: `CH -> DRS : openDraftList()`. Bergantung pada T034.

**Checkpoint**: quickstart skenario 1, 9–12 lolos.

---

## Phase 5: User Story 2 - Draf bertahan setelah aplikasi ditutup dan perangkat dinyalakan ulang (Priority: P1)

**Goal**: draf utuh setelah tutup paksa dan restart; nomor unik sama; draf per akun; tombol Keluar + dialog S3c (FR-004b, CDR revisi 2026-12-01).

**Independent Test**: quickstart skenario 6–8, 8a, 20.

- [X] T037 [US2] Tinjau `src/shared/lib/draft-store.ts` terhadap `contracts/draft-storage.md`:
  - `takenAt` pulih persis dari ISO 8601;
  - `accuracyM`/koordinat dipulihkan sebagai `number`;
  - keterangan 0 dan 300 karakter tersimpan apa adanya (US1-5, US1-6);
  - nilai Preferences rusak → `[]`;
  - butir tanpa foto dilewati.

  Perbaiki bila belum. Tidak ada perilaku baru.
- [X] T038 [US2] Verifikasi FR-004a di kode:
  - `DraftStore.listByOwner` menyaring `ownerId` sebelum membaca foto;
  - `AuthService.handleSessionExpired()` dan `AuthService.logout()` **tidak** memanggil `DraftStore`/`DraftRepository` (`grep -rn "draftStore\|draftRepository\|DraftStore" src/features/login src/entities/user` tanpa hasil).

  Catat hasilnya di "Catatan implementasi".

- [X] T052 [US2] [SHARED] Di `src/features/login/model/auth-service.ts`, tambahkan `async logout(): Promise<void>` (FR-004b, CDR revisi 2026-12-01): `try { await secureStorage.clearSession(); } finally { this.currentSession = null; this.pages.loginPage.open(); }`. Komentar: "UC-04 FR-004b: LD -> AS : logout(); layar Masuk tanpa pesan; draf tidak dihapus". **Jangan** memanggil `DraftStore`/`DraftRepository`. Bergantung pada T008.
- [X] T053 [P] [US2] Buat `src/pages/beranda-warga/model/logout-dialog.svelte.ts`: `export const logoutDialogView = $state<{ open: boolean }>({ open: false })` dan `export const logoutDialog = { open(): void { logoutDialogView.open = true; }, close(): void { logoutDialogView.open = false; } }`, dengan komentar `CH -> LD : open()` dan `LD -> LD : close()` ("LogoutDialog «boundary» — class-UC-04, S3c").
- [X] T054 [US2] Dialog Keluar di Beranda (FR-004b):
  1. `src/pages/beranda-warga/config/messages.ts`: `LOGOUT_LABEL = 'Keluar'`, `LOGOUT_TITLE = 'Keluar dari akun?'`, `YES_LABEL = 'Ya'`, `NO_LABEL = 'Tidak'`;
  2. buat `src/pages/beranda-warga/ui/LogoutDialog.svelte` (pola Dialog §7.12): kanvas diredupkan dengan token, judul `LOGOUT_TITLE`, `Button` Primer `YES_LABEL` → `onConfirm()` lalu `logoutDialog.close()`, `Button` Garis `NO_LABEL` → `logoutDialog.close()`; tampil bila `logoutDialogView.open`; props `{ onConfirm: () => void }`;
  3. `src/pages/beranda-warga/ui/CitizenHomePage.svelte`: prop baru `onLogout: () => void`; tombol `Button` varian Garis `LOGOUT_LABEL` (sama dengan kartu Draf; ditempatkan di bawah kartu Draf) (`onclick={() => logoutDialog.open()}`) dan `<LogoutDialog onConfirm={onLogout} />`;
  4. ekspor `logoutDialog` dari `src/pages/beranda-warga/index.ts`.

  Hanya token CSS; area sentuh ≥ 44; teks persis. Bergantung pada T053.
- [X] T055 [US2] Di `src/app/routes/(warga)/beranda/+page.svelte`, teruskan `onLogout={() => authService.logout()}` (impor `authService` dari `../../../providers/auth`). Rute tanpa logika lain. Bergantung pada T052, T054.

**Checkpoint**: quickstart skenario 6–8, 8a, dan 20 lolos di perangkat Android fisik.

---

## Phase 6: User Story 4 - Draf tidak tersimpan dua kali (Priority: P1)

**Goal**: kiriman awal tersimpan tetapi jawabannya hilang; kirim ulang mengembalikan laporan lama dengan satu laporan per nomor unik.

**Independent Test**: quickstart skenario 13.

- [X] T039 [P] [US4] [SHARED] Di `src/shared/api/mock/report.ts`, tambahkan kata kunci `#hilang` (R-13; contracts/post-reports-resend.md): setelah pemeriksaan `responsesByDeviceId` dan wilayah, laporan diproses dan **disimpan** seperti biasa (`responsesByDeviceId.set`), lalu bila `description.startsWith('#hilang')` → `return never(signal)`. Pemeriksaan `previous` (ID sama → 200 isi lama) **harus tetap sebelum** kata kunci ini, sehingga kirim ulang berhasil. Kata kunci UC-03 tidak berubah.
- [X] T040 [US4] Pastikan di `src/features/resend-draft/model/draft-resend-service.ts` bahwa balikan 200 "laporan lama" (dipetakan `ReportSubmissionService` ke `sent` atau `duplicate`) mengikuti jalur langkah 7, yaitu `remove` lalu layar hasil, dan tidak ada pembuatan nomor baru di mana pun (`grep -n "randomUUID" src/entities/draft src/features/resend-draft` tanpa hasil). Bergantung pada T033.

**Checkpoint**: quickstart skenario 13 lolos (nomor laporan sama; laporan baru berikutnya `LA-(n+1)`).

---

## Phase 7: User Story 5 - Jaringan masih belum tersedia saat kirim ulang (Priority: P2)

**Goal**: 5a → pesan di S7, draf tetap, tombol aktif kembali.

**Independent Test**: quickstart skenario 14–15.

- [X] T041 [US5] Di `src/features/resend-draft/model/draft-resend-service.ts` `resend()`, tambahkan cabang `SubmitOutcomeKind.offline` → `pages.draftListPage.showOffline()`. Draf **tidak** diubah atau dihapus. Komentar `5a`. Bergantung pada T033.

**Checkpoint**: quickstart skenario 14–15 lolos; pesan persis "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti."

---

## Phase 8: User Story 6 - Hasil kirim ulang di luar wilayah atau laporan ganda (Priority: P2)

**Goal**: 6a → draf dihapus lalu S5b/S5c seperti UC-03 8a/8b.

**Independent Test**: quickstart skenario 16–17.

- [X] T042 [US6] Di `src/features/resend-draft/model/draft-resend-service.ts` `resend()`, tambahkan:
  - `SubmitOutcomeKind.outOfArea` → `await repository.remove(deviceReportId)` lalu `pages.outOfAreaPage.open()`;
  - `SubmitOutcomeKind.duplicate` → `await repository.remove(deviceReportId)` lalu `pages.duplicateReportPage.open(outcome.report ?? report)`.

  Urutan **hapus sebelum tampil** (sequence 6a). Komentar `6a (8a)` / `6a (8b)`. Bergantung pada T033.

**Checkpoint**: quickstart skenario 16–17 lolos; draf lain tidak berubah.

---

## Phase 9: User Story 6b - Kirim ulang ditolak API atau sesi berakhir (Priority: P3)

**Goal**: 6b → pesan umum di S7, draf tetap; \*a → layar Masuk, draf tetap.

**Independent Test**: quickstart skenario 18–19.

- [X] T043 [P] [US6b] [SHARED] Di `src/shared/api/mock/report.ts`, tambahkan kata kunci `#gagal-sekali` (R-13): `const failedOnce = new Set<string>()`; bila `description.startsWith('#gagal-sekali')` dan `!failedOnce.has(deviceReportId)` → `failedOnce.add(deviceReportId)`, `return { status: 500, body: {} }`; selain itu diproses normal. Letakkan setelah pemeriksaan `previous`.
- [X] T044 [US6b] Di `src/features/resend-draft/model/draft-resend-service.ts` `resend()`, lengkapi `switch` (D-5, FR-010a, FR-010b):
  - `failed` dan `invalid` → `pages.draftListPage.showSendFailed()` (draf tetap);
  - `sessionExpired` → tidak ada tindakan (layar Masuk sudah dibuka `AuthService.handleSessionExpired()` lewat handler 401 UC-02; draf tetap).

  Hapus cabang sementara dari T033. `switch` harus menangani ketujuh nilai `SubmitOutcomeKind` secara eksplisit. Bergantung pada T041, T042.

**Checkpoint**: quickstart skenario 18–19 lolos.

---

## Phase 10: Polish & pemeriksaan lintas-*story*

- [X] T045 [PLUGIN] Jalankan `npm run build && npx cap sync android`; pastikan keluaran sync mencantumkan `@capacitor/filesystem`, `@capacitor/network`, `@capacitor/preferences`. `AndroidManifest.xml` tidak butuh izin penyimpanan tambahan (`Directory.Data`).
- [X] T046 Jalankan `npm run check`, `npm run build`, `npm run lint`, lalu semua `grep` di `specs/004-uc04-draf-laporan/quickstart.md` ("Gerbang kualitas": harus tanpa hasil; "Harus ada hasil": harus ada). Perbaiki temuan.
- [X] T047 Periksa ulang urutan panggilan di `draft-save-service.ts`, `draft-resend-service.ts`, `draft-repository.ts`, dan `auth-service.ts` (`logout()`) terhadap `sequence-UC-04.puml` dan tabel data-model.md "Pemetaan hasil kirim ulang", termasuk `remove` sebelum `open()` pada 7 dan 6a, serta `showSending` sebelum `toReport()`/`submit`. Pastikan juga **hanya** cabang `SubmitOutcomeKind.offline` di `ReportService.submit()` yang memanggil `offlineHandler` (FR-013, analyze G2).
- [X] T048 [P] Periksa pemetaan nama: setiap kelas/metode di tabel pemetaan plan.md ada di berkas yang disebut dengan nama yang sama, kecuali `ReportHistoryPage.showDraftCards` (ditunda, P-3).
- [X] T049 [P] Perbarui `docs/03-api/kebutuhan-api-mobile.md` no. 2 (balikan login + `user_id`, stabil per akun) dan no. 3 (`device_report_id` idempoten: ID sama → 200 isi lama). Rujuk `contracts/post-auth-login-user-id.md` dan `contracts/post-reports-resend.md`. Butir untuk tim web, bukan perilaku baru.
- [X] T050 [P] Periksa tampilan di Android: area sentuh ≥ 44, teks Indonesia persis, token CSS, foto mini dicabut (`revokeObjectURL`), tombol kembali dari S6 ke Beranda dan dari S5/S5b/S5c setelah kirim ulang ke Beranda (P-5).
- [X] T051 Jalankan quickstart skenario 1–20 di perangkat Android fisik (mode mock) sebagai uji asap sebelum BBT peneliti, termasuk regresi P-7 (3a UC-01/UC-02, 7a UC-03 dengan mode pesawat). Catat hasil di "Catatan implementasi". Saat menyusun `docs/04-testing/BBT-UC-04.md`:
  - tulis bahwa US7 dikecualikan dari SC-001 dan diuji di BBT UC-05 (P-3);
  - tulis bahwa US7 UC-03 (7a) diuji di sini lewat US1.

---

## Dependencies & Execution Order

### Ketergantungan fase

- **Phase 1 Setup**: tanpa prasyarat. T001 dan T002 bebas.
- **Phase 2 Foundational**: bergantung pada Phase 1. Urutan internal:
  - T003 → T004; T003, T006, T007 → T008;
  - T001 → T009 (analyze O1);
  - T001 → T010 → T011;
  - T012 → T018;
  - T011, T013, T014 → T015 → T016 → T017;
  - T008, T017 → T020 → T021.
- **Phase 3 US1**: bergantung pada Phase 2. T022 → T023 → T024; T019, T027 → T028 → T029; T018, T024, T025, T028 → T026.
- **Phase 4 US3**: bergantung pada Phase 3. T030 → T033 → T034; T031 → T032; T031, T033 → T034 → T035, T036.
- **Phase 5 US2, Phase 6 US4**: bergantung pada Phase 4 (pengujian lewat Daftar Draf). Dalam US2: T008 → T052; T053 → T054; T052, T054 → T055 (T052–T055 ditambahkan saat CDR revisi 2026-12-01; ID mengikuti urutan penambahan).
- **Phase 7 US5, Phase 8 US6**: bergantung pada T033. Keduanya mengubah `draft-resend-service.ts`, jadi berurutan.
- **Phase 9 US6b**: bergantung pada T041 dan T042.
- **Phase 10 Polish**: setelah semua *story*.

### Ketergantungan antar-*story*

- **US1** adalah dasar; **US3** butuh draf dari US1.
- **US2, US4, US5, US6, US6b** butuh Daftar Draf (US3).
- Cabang `resend()` (US3, US4, US5, US6, US6b) ada di satu berkas, jadi tidak boleh dikerjakan paralel.
- **US7** (Riwayat) ditunda ke UC-05; tidak ada tugas.

### Penanda khusus

| Penanda | Tugas |
|---|---|
| **[DEP]** pasang dependensi npm | T001 |
| **[PLUGIN]** plugin Capacitor | T001, T009, T010, T045 |
| **[SHARED]** komponen/infrastruktur bersama | T001–T014, T018, T039, T043, T052 |
| Komponen UI bersama baru/diubah | tidak ada (`Button`, `AppBar`, `Icon` dipakai ulang, R-16) |

### Peluang paralel

- Phase 2: T003, T005, T006, T007, T009 paralel; T013, T014 paralel; T019 paralel dengan blok entity.
- Phase 3: T022, T025, T027 paralel.
- Phase 4: T030 dan T031 paralel.
- Phase 6 dan 9: tambahan mock (T039, T043) paralel dengan cabang service.
- Phase 10: T048, T049, T050 paralel.

## Parallel Example: Phase 2

```text
T003 LoginResult.userId            (src/shared/api/types.ts)
T005 mock user_id                  (src/shared/api/mock/login.ts)
T006 SessionData.userId            (src/shared/lib/secure-storage.ts)
T007 Session.userId                (src/entities/user/model/session.ts)
T009 NetworkStatus @capacitor/network (src/shared/lib/network-status.ts)
T013 Report.restore                (src/entities/report/model/report.ts)
T014 @x/draft                      (src/entities/report/@x/draft.ts)
```

## Parallel Example: User Story 1

```text
T022 DraftSavePages                (src/features/save-draft/model/draft-save-pages.ts)
T025 pesan 2a ReportFormPage       (src/pages/lapor/…)
T027 DraftSavedPage.open           (src/pages/draf/model/draft-saved-page.ts)
```

## Implementation Strategy

### MVP (US1 saja)

1. Phase 1 dan Phase 2.
2. Phase 3 (US1): laporan tidak hilang saat offline; S6 dan 2a.
3. **Berhenti dan validasi:** quickstart skenario 1, 2, 4, 5.

### Bertahap

1. US1 → US3 (kirim ulang dasar) → US2 (bertahan restart, per akun) → US4 (tidak tersimpan dua kali). Keempatnya P1.
2. US5 → US6 (P2).
3. US6b (P3).
4. Phase 10, lalu `/speckit-converge` dan BBT peneliti.

## Notes

- Tidak ada tugas uji otomatis; validasi lewat quickstart.md dan BBT.
- Komit kecil per fase dengan pesan jelas; tag `BBT-UC-04` setelah BBT.
- Jangan mengubah diagram FIX. Bila implementasi menemukan ketidakcocokan, catat di "Catatan implementasi" dan bawa ke clarify/design (penanda `PERLU TINJAU ULANG`).

## Catatan implementasi (`/speckit-implement`, 2026-12-01)

- **T001:** `npm install` ditolak karena `.npmrc` `engine-strict=true` dan Node v22.13.0 < 22.17 (syarat `@sveltejs/kit` 3.2.0 yang sudah terpasang). Atas keputusan peneliti dipasang lewat **bun** (`bun add`): `@capacitor/filesystem@8.1.6`, `@capacitor/network@8.0.1`. `package.json` dan `bun.lock` berubah; `package-lock.json` kemudian dihapus (lihat catatan T056).
- **T010/T031/T032:** token baru `--draf-foto-mini` di `src/app/styles/tokens.css` untuk foto mini kartu draf (tanpa ukuran langsung di komponen).
- **T029:** berkas rute `src/app/routes/(warga)/draf/+page.svelte` dibuat lebih awal sebagai kerangka agar `resolve('/(warga)/draf')` lolos tipe; isinya dilengkapi di T035.
- **T033, T041, T042, T044:** semua cabang `resend()` ditulis sekaligus di `draft-resend-service.ts` (berkas sama), lalu diverifikasi per fase; `switch` menangani ketujuh `SubmitOutcomeKind`.
- **T046:** `npm run check` 0 galat/peringatan; `npm run build` lolos; semua `grep` gerbang quickstart sesuai. `eslint src` 0 galat; Prettier untuk semua berkas UC-04 lolos. `npm run lint` utuh masih gagal karena masalah **lama** di luar UC-04: 278 berkas ber-CRLF (`core.autocrlf=true`) dan ESLint memeriksa `android/app/src/main/assets/public` (keluaran `cap sync`, belum ada di `ignores` `eslint.config.js`).
- **T045:** `bunx cap sync android` (npx tidak menemukan *binary* `cap` setelah instalasi bun): 6 plugin Android, termasuk Filesystem, Network, Preferences.
- **T050, T051:** butuh perangkat Android fisik, jadi dikerjakan peneliti (uji asap quickstart skenario 1–20 + 8a, regresi P-7).

## Phase 11: Convergence

- [X] T056 Sinkronkan `package-lock.json` dengan `package.json` (tambahan `@capacitor/filesystem`, `@capacitor/network` yang dipasang lewat bun): jalankan `npm install` dengan Node ≥ 22.17, lalu ulangi `npm run check` dan `npm run build` per plan: Primary Dependencies, T001 (partial)
- [X] T057 Verifikasi koordinat dan akurasi draf saat kirim ulang lewat log jaringan (`lat`, `lng`, `akurasi` di `POST /reports` sama dengan kiriman awal yang gagal), dan catat di "Catatan implementasi" bahwa kartu `src/pages/draf/ui/DraftCard.svelte` mengikuti clarify T-03 sehingga kalimat US1-4 ("koordinat beserta akurasi" di Daftar Draf) perlu diselaraskan peneliti lewat `/speckit-clarify` per US1/AC4 (partial)

- **T056 (2026-12-01):** diganti atas keputusan peneliti. Proyek memakai **bun**: `bun.lock` ada sejak `init sveltekit` dan menjadi lockfile resmi, sedangkan `package-lock.json` hanya sisa satu kali `npm install` di UC-03. `package-lock.json` **dihapus** agar tidak ada lockfile usang. Gerbang constitution dijalankan sebagai `bun run check` / `bun run build` (skrip yang sama).
- **T050, T051, T057 (2026-12-01):** diuji peneliti di perangkat Android fisik (mode mock) dan **lolos semua**: tampilan (area sentuh, teks, token, tombol kembali), quickstart skenario 1–20 dan 8a termasuk regresi 3a UC-01/UC-02 dan 7a UC-03, serta `lat`/`lng`/`akurasi` kiriman ulang sama dengan kiriman awal (log jaringan skenario 7).

## Phase 12: Revisi FR-005b · bagian Draf Laporan di Beranda (clarify 2026-12-02, CDR revisi 2026-12-02)

**Goal:**
- Tombol Draf di Beranda Warga diganti bagian **Draf Laporan** tepat di bawah Laporan Terakhir.
- Isinya maks. 3 kartu draf terbaru dan tautan Lihat Semua. Bila kosong: "Tidak ada draf laporan."
- Mengetuk kartu membuka Daftar Draf. Kirim ulang dari Beranda mengikuti alur yang sama (FR-005b, FR-006a, FR-009, FR-010a).

**Sumber:**
- `spec.md` US3 skenario 15–20;
- `sequence-UC-04.puml` langkah 4–6;
- `class-UC-04.puml`;
- `design-notes.md` §9 (D-12 s.d. D-15).

**Independent Test:**
- Masuk sebagai Warga mock `081200000101` dan buat 5 draf (mode pesawat, kirim laporan 5×). Beranda menampilkan 3 kartu terbaru, Lihat Semua, dan tanpa tombol Draf.
- Kirim ulang salah satu dari Beranda (jaringan aktif) → Laporan Terkirim → Kembali ke Beranda → tersisa 4 draf, Beranda menampilkan 3.
- Dengan mode pesawat, Kirim ulang di Beranda → pesan 5a di bagian Draf Laporan.

### Pemindahan kartu draf (D-14)

- [X] T058 [US3] Pindahkan kartu draf ke lapisan entity agar dapat dipakai Beranda dan Daftar Draf.
  - Pindahkan `src/pages/draf/ui/DraftCard.svelte` ke `src/entities/draft/ui/DraftCard.svelte` (isi dan props `draft`, `sending`, `disabled`, `onResend` tidak berubah).
  - Tambahkan prop opsional `onOpen?: () => void` untuk ketukan kartu di luar tombol Kirim ulang. Area ketuk ≥ 44 dp. Ketukan tombol Kirim ulang tidak ikut memicu `onOpen` (FR-005b).
  - Pindahkan `RESEND_LABEL`, `SENDING_LABEL`, `EMPTY_DRAFTS_MESSAGE` ("Tidak ada draf laporan.") dari `src/pages/draf/config/messages.ts` ke `src/entities/draft/config/messages.ts`.
  - Ekspor `DraftCard` dan `EMPTY_DRAFTS_MESSAGE` lewat `src/entities/draft/index.ts`, tanpa `export *`.
- [X] T059 [P] [US3] Pindahkan pesan kirim ulang ke feature agar dipakai kedua layar.
  - Pindahkan `OFFLINE_MESSAGE` ("Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti.") dan `SEND_FAILED_MESSAGE` ("Gagal mengirim laporan, coba lagi") dari `src/pages/draf/config/messages.ts` ke `src/features/resend-draft/config/messages.ts`.
  - Ekspor keduanya lewat `src/features/resend-draft/index.ts`.
- [X] T060 [US3] Ubah `src/pages/draf/ui/DraftListPage.svelte` agar mengimpor `DraftCard` dan `EMPTY_DRAFTS_MESSAGE` dari `#entities/draft`, serta `OFFLINE_MESSAGE` dan `SEND_FAILED_MESSAGE` dari `#features/resend-draft`.
  - Kartu di S7 tidak memakai `onOpen`.
  - Perilaku S7 tidak berubah (regresi US3-2 s.d. US3-14).
  - Bergantung pada T058 dan T059.

### Control (D-12, D-13)

- [X] T061 [US3] Perluas `src/features/resend-draft/model/draft-resend-pages.ts`.
  - Tambahkan interface `CitizenHomePageView` dengan metode `showDrafts(drafts: ReportDraft[]): void`, `showSending(deviceReportId: string): void`, `showOffline(): void`, dan `showSendFailed(): void` (class-UC-04 `CitizenHomePage`).
  - Tambahkan field `readonly citizenHomePage: CitizenHomePageView` di `DraftResendPages`.
- [X] T062 [US3] Tambahkan `loadHomeDrafts(): Promise<void>` di `src/features/resend-draft/model/draft-resend-service.ts`.
  - Urutan: `DRS -> AS : currentUserId()` (lewat `ownerProvider`; tanpa sesi → daftar kosong), lalu `DRS -> DR : listDrafts(userId)`, lalu `DRS -> CH : showDrafts(drafts.slice(0, 3))`. `listDrafts` sudah terurut terbaru di atas (D-13).
  - Simpan daftar yang dikirim ke Beranda di field privat `homeDrafts` untuk dipakai `resendFromHome()`. Pola sama dengan `lastDrafts`, CDR revisi I3.
  - Bergantung pada T061.
- [X] T063 [US3] Tambahkan `resendFromHome(deviceReportId: string): Promise<void>` di `src/features/resend-draft/model/draft-resend-service.ts` (D-12).
  - Pecah isi `resend()` menjadi satu metode privat yang menerima layar asal (`DraftListPageView | CitizenHomePageView`) dan daftar pencarian (`lastDrafts` / `homeDrafts`).
  - `resend()` memakai `pages.draftListPage` + `lastDrafts`; `resendFromHome()` memakai `pages.citizenHomePage` + `homeDrafts`.
  - `showSending()`, `showOffline()`, dan `showSendFailed()` dipanggil ke layar asal. Cabang sent/duplicate/outOfArea/sessionExpired tidak berubah.
  - Penanda `sending` tetap satu untuk kedua pintu (FR-006a).
  - Bergantung pada T062.

### Boundary Beranda (D-15)

- [X] T064 [US3] Buat keadaan tampilan bagian Draf Laporan di `src/pages/beranda-warga/model/home-drafts.svelte.ts`.
  - `homeDraftsView = $state<{ drafts: ReportDraft[]; sendingId: string | null; message: 'offline' | 'sendFailed' | null }>`.
  - Tambahkan `showDrafts`, `showSending`, `showOffline`, dan `showSendFailed` pada objek `citizenHomePage` di `src/pages/beranda-warga/model/recent-reports.svelte.ts`. Objek yang sama dengan metode UC-05, agar satu boundary `CitizenHomePage`.
  - Aturan setiap metode:
    - `showDrafts` mengganti daftar dan mengosongkan `sendingId` dan `message`;
    - `showSending` mengisi `sendingId` dan mengosongkan pesan;
    - `showOffline` dan `showSendFailed` mengosongkan `sendingId` dan mengisi pesan.
- [X] T065 [US3] Tambahkan bagian Draf Laporan di `src/pages/beranda-warga/ui/CitizenHomePage.svelte`, tepat sesudah bagian Laporan Terakhir.
  - Bagian tetap tampil walaupun Laporan Terakhir tersembunyi.
  - Judul `DRAFTS_SECTION_LABEL` ("Draf Laporan") dengan tautan `VIEW_ALL_DRAFTS_LABEL` ("Lihat Semua"); konstanta baru di `src/pages/beranda-warga/config/messages.ts`.
  - Isi bagian:
    - maks. 3 `DraftCard` dari `homeDraftsView.drafts`;
    - `sending` = id draf sama dengan `homeDraftsView.sendingId`;
    - `disabled` = `homeDraftsView.sendingId !== null`;
    - `onResend` → prop baru `onResendDraft(deviceReportId)`, `onOpen` → prop baru `onOpenDrafts()`.
  - Kosong: `EMPTY_DRAFTS_MESSAGE`.
  - Pesan 5a/6b: `InfoBox kind="galat"` berisi `OFFLINE_MESSAGE` / `SEND_FAILED_MESSAGE`.
  - **Hapus** tombol Draf (`DRAFTS_LABEL`, prop `onDrafts`). Gaya judul bagian sama dengan bagian Laporan Terakhir; hanya token CSS.
  - Bergantung pada T058, T059, T064.

### Perangkaian app

- [X] T066 [US3] Rangkai `citizenHomePage` ke `DraftResendService` di `src/app/providers/draft.ts` (`{ draftListPage, citizenHomePage, reportSentPage, outOfAreaPage, duplicateReportPage }`, impor dari `#pages/beranda-warga`).
  - Pastikan `src/pages/beranda-warga/index.ts` mengekspor `citizenHomePage` beserta metode barunya.
  - Bergantung pada T061, T064.
- [X] T067 [US3] Perbarui rute `src/app/routes/(warga)/beranda/+page.svelte`.
  - Di `onMount` tambahkan `void draftResendService.loadHomeDrafts()`, di samping `loadRecentReports()`. Ini memuat ulang setiap Beranda dibuka (FR-005b, US3-19).
  - Ganti prop `onDrafts` dengan `onOpenDrafts={() => draftResendService.openDraftList()}` dan `onResendDraft={(id) => draftResendService.resendFromHome(id)}`.
  - Bergantung pada T063, T065, T066.

### Dokumen dan pemeriksaan

- [X] T068 [P] [US3] Perbarui dokumen pendukung.
  - `specs/004-uc04-draf-laporan/plan.md`: tabel pemetaan kelas → berkas. `DraftCard` → `src/entities/draft/ui/DraftCard.svelte` (D-14); `CitizenHomePage` metode UC-04 → `src/pages/beranda-warga/model/recent-reports.svelte.ts` + `home-drafts.svelte.ts`; `DraftResendService.loadHomeDrafts()` / `resendFromHome()`.
  - `specs/004-uc04-draf-laporan/quickstart.md`: skenario US3-15 s.d. US3-20.
  - `docs/design.md` §8 Beranda: bagian Draf Laporan di bawah Laporan Terakhir, maks. 3 kartu varian Draf, Lihat Semua, keadaan kosong.
- [X] T069 Jalankan gerbang constitution.
  - `bun run check` (0 galat) dan `bun run build` (lolos).
  - `bunx eslint src/entities/draft src/features/resend-draft src/pages/beranda-warga src/pages/draf src/app` tanpa galat.
  - `grep -rn "DRAFTS_LABEL\|onDrafts" src` tidak menemukan sisa.
  - `grep -rn "pages/draf" src/pages/beranda-warga` kosong (tanpa impor antar-halaman).
  - Bergantung pada T058–T068.
- [ ] T070 Uji asap di perangkat Android fisik (mode mock) oleh peneliti: US3-15 s.d. US3-20, plus regresi US3-1 s.d. US3-14 di Daftar Draf, kartu draf di Riwayat Laporan (FR-012), dan Laporan Terakhir UC-05.

**Ketergantungan Phase 12:**
- T058 dan T059 paralel → T060.
- T061 → T062 → T063.
- T064 → T065.
- T066 → T067.
- T068 paralel kapan saja.
- T069 → T070.

**Contoh paralel:** T059 dan T068 dapat dikerjakan bersamaan dengan T058; T061–T063 (feature) dapat berjalan bersamaan dengan T064–T065 (halaman) setelah T058/T059.

### Catatan implementasi Phase 12 (`/speckit-implement`, 2026-12-02)

- **T058:** `DraftCard` dipindah dengan `git mv`; lencana memakai `#entities/incident/@x/draft` (berkas baru, notasi `@x` seperti `ReportCard`). Area ketuk `onOpen` dibuat sebagai `<button>` terpisah dari tombol Kirim ulang (tanpa tombol bersarang); tanpa `onOpen` (S7) dirender `<div>`. Isi kartu memakai *snippet* agar tidak ganda.
- **T063:** `resend()` dan `resendFromHome()` mendelegasikan ke metode privat `resendFrom(origin, drafts, id)`; penanda `sending` satu untuk keduanya.
- **T065:** bagian Draf Laporan selalu tampil (juga saat Laporan Terakhir tersembunyi); tautan Lihat Semua bergaya tombol Teks dengan area sentuh `--tinggi-sentuh`.
- **T069:** `bun run check` 0 galat 0 peringatan; `bun run build` lolos; ESLint berkas terkait tanpa galat; Prettier lolos dengan `--end-of-line auto` (peringatan tanpa opsi itu hanya CRLF, masalah lama repo, lihat T046); `grep -rnw "DRAFTS_LABEL\|onDrafts" src` kosong; `grep -rn "pages/draf" src/pages/beranda-warga` kosong.
- **T070:** menunggu uji peneliti di perangkat Android fisik (quickstart skenario 21–25 + regresi 1–20).
