---
description: "Daftar tugas implementasi UC-02 Masuk ke aplikasi"
---

# Tasks: UC-02 · Masuk ke aplikasi

**Input**: `specs/002-uc02-masuk/`: plan.md (lolos CDR), spec.md, research.md, data-model.md, contracts/post-auth-login.md, quickstart.md, sequence-UC-02.puml (FIX), class-UC-02.puml (FIX), design-notes.md (FIX)

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, urut prioritas: US1 (P1), US2 (P1), US3 (P1), US6 (P2), US4 (P2), US5 (P3).

**Catatan proses**:
- `docs/02-review/CDR-UC-02.md` berkeputusan **Lolos**. Tugas mengikuti plan.md, termasuk revisi **P-1** (konstruktor `AuthService(pages: AuthPages)` dan interface `AuthPages`, `PageNavigation`, `LoginPageNavigation`), yang sudah ada di `class-UC-02.puml`.
- Keputusan CDR: P-2 (\*a diuji BBT di UC-03/UC-08), P-3 (`restoreSession()` di `+layout.svelte`; tanpa penjaga rute per peran), P-4 (nama tidak disimpan), P-5 (gagal simpan token → 4d). P-6 (indikator memuat, tekan berulang) **tidak** diimplementasikan.
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-02.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-02.puml` (lihat plan.md "Urutan panggilan").
- Teks pesan diambil apa adanya dari spec.md (Clarifications). Jangan menulis log nomor HP, kata sandi, atau token.

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US6 sesuai spec.md
- **[SHARED]**: membuat atau mengubah komponen/infrastruktur bersama yang dipakai ulang UC lain (`shared/*`, `app/routes/+layout*`, `app/providers`, `app.d.ts`, `package.json`)
- **[DEP]**: memasang dependensi npm
- **[PLUGIN]**: memasang plugin Capacitor

---

## Phase 1: Setup

**Purpose**: plugin penyimpanan aman dan tipe keadaan halaman.

- [X] T001 [DEP] [PLUGIN] [SHARED] Pasang plugin penyimpanan aman: `npm install @aparajita/capacitor-secure-storage@^8.0.1` (research R-01), sehingga `package.json` dan *lockfile* berubah. Jangan memasang paket lain.
- [X] T002 [PLUGIN] [SHARED] Jalankan `npm run build && npx cap sync android`. Pastikan keluaran mencantumkan `@aparajita/capacitor-secure-storage`. Catat di bagian "Catatan implementasi" di akhir berkas ini apakah `@capacitor/app` dan `@capacitor/keyboard` (dependensi plugin) ikut terdaftar sebagai plugin Android (temuan P-8). Bergantung pada T001.
- [X] T003 [P] [SHARED] Di `src/app.d.ts`, tambahkan `sessionExpired?: boolean` ke `App.PageState` (di samping `registered` dari UC-01) (research R-10).

**Checkpoint**: `npm run check` lolos.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**: tipe API, klien API, mock, penyimpanan aman, entity `Session`, dan `AuthService` lengkap sesuai sequence. Semua *story* bergantung pada fase ini.

**⚠️ CRITICAL**: tidak ada pekerjaan *story* sebelum fase ini selesai.

### shared/api

- [X] T004 [P] [SHARED] Di `src/shared/api/types.ts`, tambahkan (tanpa mengubah isi UC-01):
  - `export enum UserRole { citizen = 'citizen', policeOfficer = 'policeOfficer', agencyOfficer = 'agencyOfficer', admin = 'admin' }`;
  - `export interface LoginRequestData { readonly phoneNumber: string; readonly password: string }`;
  - `export class LoginResult { constructor(readonly token: string, readonly role: UserRole | null) {} }`;
  - pemetaan peran API → kode `LOGIN_ROLE_VALUES: Readonly<Record<string, UserRole>>`: `warga` → `citizen`, `petugas_polres` → `policeOfficer`, `petugas_instansi` → `agencyOfficer`, `admin` / `admin_polres` / `admin_polsek` → `admin` (research R-08). Nilai lain, kosong, atau tidak ada → `null` (dipakai di T005).
- [X] T005 [SHARED] Ubah `src/shared/api/client.ts` (research R-07, R-09; contracts/post-auth-login.md):
  - ganti field privat `tokenProvider` menjadi metode publik `setTokenProvider(provider: () => string | null): void` yang menyimpan penyedia ke field privat;
  - tambah `setUnauthorizedHandler(handler: () => void): void` yang menyimpan *handler* ke field privat;
  - tambah `postLogin(credentials: LoginRequestData): Promise<LoginResult>`: `request('POST', '/auth/login', { no_hp: credentials.phoneNumber, kata_sandi: credentials.password })`, lalu baca badan 200: `token` harus string tak kosong dan `peran` dipetakan lewat `LOGIN_ROLE_VALUES`; bila `token` tidak sah atau `peran` tidak dikenal → `new LoginResult(token ?? '', null)` (data-model.md `LoginResult`: "`role = null` juga bila `token` tidak sah");
  - di `request()`: setelah respons diterima, bila `status === 401` **dan** `path !== '/auth/login'` → panggil *handler* yang terdaftar (bila ada), lalu tetap lempar `ApiError` seperti biasa. Header `Authorization: Bearer <token>` dipasang dari `setTokenProvider` (sudah ada polanya di `fetchJson`);
  - tidak ada `console.*`. Bergantung pada T004.
- [X] T006 [P] [SHARED] Buat `src/shared/api/mock/login.ts`: `export async function mockLogin(body: unknown, signal: AbortSignal): Promise<MockResponse>` mengikuti tabel "Aturan mock" di `contracts/post-auth-login.md` **persis** (kata sandi benar `sandi1234`, jeda 400 ms, `081200000408` tidak menjawab sampai dibatalkan, nomor lain → 401, token `mock-token-<nomor HP>`). Pakai pola `delay`/`never` dari `mock/register.ts` (salin fungsi kecilnya; jangan impor silang bila membuat ketergantungan melingkar). Tanpa log, tanpa menyimpan kata sandi.
- [X] T007 [SHARED] Di `src/shared/api/mock/index.ts`, arahkan `POST /auth/login` ke `mockLogin`. Bergantung pada T006.
- [X] T008 [SHARED] Di `src/shared/api/index.ts`, ekspor satu per satu: `UserRole`, `LoginResult` (nilai), dan `type LoginRequestData`. Bergantung pada T004.

### shared/lib

- [X] T009 [P] [SHARED] Buat `src/shared/lib/secure-storage.ts` (research R-01 sampai R-03):
  - `export interface SessionData { readonly token: string; readonly role: UserRole }` (`UserRole` diimpor relatif dari `../api`);
  - `export class SecureStorage` dengan `loadSession(): Promise<SessionData | null>`, `saveSession(session: SessionData): Promise<void>`, `clearSession(): Promise<void>`; kunci tunggal `session` berisi JSON `{ token, role }`;
  - bila `Capacitor.isNativePlatform()` → pakai plugin (`import { SecureStorage as SecureStoragePlugin } from '@aparajita/capacitor-secure-storage'`, metode `get`/`set`/`remove`); selain itu → variabel memori modul. **Jangan** memakai `localStorage`, `sessionStorage`, atau `@capacitor/preferences`;
  - `loadSession()` mengembalikan `null` bila data tidak ada atau tidak sah: "token bukan string kosong, peran bukan nilai `UserRole` selain `admin`" (research R-03);
  - `saveSession()` hanya menyimpan `token` dan `role` (tidak pernah kata sandi); galat plugin dibiarkan dilempar ke pemanggil (dipakai P-5);
  - `export const secureStorage = new SecureStorage()`. Tanpa log.
- [X] T010 [SHARED] Di `src/shared/lib/index.ts`, ekspor `SecureStorage`, `secureStorage`, dan `type SessionData`. Bergantung pada T009.

### entities/user

- [X] T011 [P] Buat `src/entities/user/model/session.ts`: `export class Session implements SessionData { constructor(readonly token: string, readonly role: UserRole) {} }` (`SessionData` dari `#shared/lib`, `UserRole` dari `#shared/api`) (data-model.md `Session`).
- [X] T012 Di `src/entities/user/index.ts`, tambahkan ekspor `Session` dan `REQUIRED_FIELD_MESSAGE` (dari `./config/messages`). Bergantung pada T011.

### features/login

- [X] T013 [P] Buat `src/features/login/model/login-outcome.ts`: `export enum LoginOutcomeKind { success, invalid, offline, invalidCredentials, accountDisabled, adminRejected, failed }` (nilai string sama dengan nama) dan `export class LoginOutcome { constructor(readonly kind: LoginOutcomeKind, readonly fieldErrors: FieldError[] = []) {} }` (data-model.md).
- [X] T014 [P] Buat `src/features/login/model/login-credentials.ts`: `export class LoginCredentials implements LoginRequestData` dengan `constructor(readonly phoneNumber: string, readonly password: string)` dan `validate(): FieldError[]`: "`phoneNumber.trim() === ''` → `FieldError(phoneNumber, "Isian ini wajib diisi")`; `password.length === 0` (tanpa *trim*) → `FieldError(password, "Isian ini wajib diisi")`. Urutan: phoneNumber, password. Tidak ada pemeriksaan format/panjang lain (FR-001a)." Pakai `RegistrationField.phoneNumber` / `.password` (D-1) dan `REQUIRED_FIELD_MESSAGE` dari `#entities/user`. Bergantung pada T012.
- [X] T015 Buat `src/features/login/model/auth-service.ts` sesuai `class-UC-02.puml` dan `sequence-UC-02.puml`. Bergantung pada T005, T010, T012, T013, T014.
  - `export interface PageNavigation { open(): void }`, `export interface LoginPageNavigation extends PageNavigation { openAfterSessionExpired(): void }`, `export interface AuthPages { readonly loginPage: LoginPageNavigation; readonly citizenHomePage: PageNavigation; readonly taskListPage: PageNavigation }`.
  - `export class AuthService` dengan `private currentSession: Session | null = null` dan `constructor(private readonly pages: AuthPages)`.
  - `restoreSession(): Promise<void>`: `apiClient.setTokenProvider(() => this.currentSession?.token ?? null)` → `apiClient.setUnauthorizedHandler(() => { void this.handleSessionExpired(); })` → `const data = await secureStorage.loadSession()` → `null`: `this.pages.loginPage.open()`; ada: `const session = new Session(data.token, data.role)`, `this.currentSession = session`, `this.openHome(session)`.
  - `login(credentials: LoginCredentials): Promise<LoginOutcome>`, berurutan: `credentials.validate()` → bila ada galat `LoginOutcome(invalid, fieldErrors)` (2a) → `await networkStatus.isOnline()` false → `LoginOutcome(offline)` (3a) → `try { result = await apiClient.postLogin(credentials) } catch`: `NetworkError` → `offline` (3a); `ApiError` 401 → `invalidCredentials` (4a); 423 → `accountDisabled` (4b); 403 → `adminRejected` (4c); lainnya → `failed` (4d) → `const kind = this.checkRole(result.role)`; bila bukan `success` kembalikan `LoginOutcome(kind)` **tanpa** menyimpan token (4c/4d) → `const session = new Session(result.token, result.role)` → `try { await secureStorage.saveSession(session) } catch { return LoginOutcome(failed) }` (P-5) → `this.currentSession = session` → `this.openHome(session)` → `return new LoginOutcome(success)`.
  - `checkRole(role: UserRole | null): LoginOutcomeKind`: `admin` → `adminRejected`; `null` → `failed`; lainnya → `success`.
  - `openHome(session: Session): void`: `citizen` → `this.pages.citizenHomePage.open()`; `policeOfficer` / `agencyOfficer` → `this.pages.taskListPage.open()`.
  - `handleSessionExpired(): Promise<void>`: `await secureStorage.clearSession()` → `this.currentSession = null` → `this.pages.loginPage.openAfterSessionExpired()`.
  - Tanpa `console.*`; kata sandi tidak pernah disimpan ke field.
- [X] T016 Buat `src/features/login/index.ts`: ekspor satu per satu `AuthService`, `LoginCredentials`, `LoginOutcome`, `LoginOutcomeKind`, dan `type AuthPages`, `type PageNavigation`, `type LoginPageNavigation`. Bergantung pada T013, T014, T015.

### pages (navigasi) dan app/providers

- [X] T017 [P] Di `src/pages/masuk/model/navigation.ts`, tambahkan `export function open(): void` = `void goto(resolve('/masuk'))` dan `export function openAfterSessionExpired(): void` = `void goto(resolve('/masuk'), { state: { sessionExpired: true } })` (research R-10). `openAfterRegistration()` tetap. Ekspor keduanya di `src/pages/masuk/index.ts`.
- [X] T018 [P] Buat slice `src/pages/beranda/`: `model/navigation.ts` (`export function open(): void` = `void goto(resolve('/beranda'))`), `ui/CitizenHomePage.svelte` (kerangka: `AppBar` dari `#shared/ui` berjudul "Beranda Warga" saja, tanpa isi dan tindakan; research R-11), `index.ts` (ekspor `CitizenHomePage`, `open`).
- [X] T019 [P] Buat slice `src/pages/tugas/`: `model/navigation.ts` (`open()` = `goto(resolve('/tugas'))`), `ui/TaskListPage.svelte` (kerangka: `AppBar` berjudul "Daftar Tugas" saja), `index.ts` (ekspor `TaskListPage`, `open`).
- [X] T020 [SHARED] Buat `src/app/providers/auth.ts`: `export const authService = new AuthService({ loginPage: { open, openAfterSessionExpired }, citizenHomePage: { open: openCitizenHome }, taskListPage: { open: openTaskList } })` dengan `open`/`openAfterSessionExpired` dari `#pages/masuk`, `open as openCitizenHome` dari `#pages/beranda`, `open as openTaskList` dari `#pages/tugas`, dan `AuthService` dari `#features/login` (research R-05, revisi P-1). Bergantung pada T016–T019.

**Checkpoint**: `npm run check` lolos; belum ada perubahan tampilan layar Masuk.

---

## Phase 3: User Story 1 - Warga masuk dan tiba di Beranda Warga (Priority: P1) 🎯 MVP

**Goal**: Warga dengan akun aktif masuk lalu Beranda Warga terbuka; token tersimpan aman, kata sandi tidak.

**Independent Test**: mode mock, `081200000101` + `sandi1234` → Beranda Warga (quickstart no. 1, 2, 21).

- [X] T021 [US1] Di `src/pages/masuk/ui/LoginPage.svelte`, tambahkan formulir masuk di atas tombol "Daftar Akun" yang sudah ada (pola Formulir design.md §8; research R-12):
  - prop baru `onLogin: (credentials: LoginCredentials) => Promise<LoginOutcome>` (tipe dari `#features/login`); prop `onOpenRegister` dan logika pesan berhasil daftar UC-01 **tetap**;
  - `$state` untuk `phoneNumber`, `password`, galat per isian (nomor HP, kata sandi), dan satu `generalMessage`;
  - `TextField` "Nomor HP" (`type="tel"`, `autocomplete="tel"`) dan "Kata sandi" (`type="password"`, `autocomplete="current-password"`), `Button` primer "Masuk";
  - kotak pesan umum `role="alert"` (tampil bila `generalMessage` tidak kosong), gaya sama dengan kotak pesan umum di `src/pages/daftar/ui/RegisterPage.svelte`, hanya `var(--token)`;
  - `handleSubmit()` (pesan aktor `A -> LP : tekan "Masuk"`): kosongkan `generalMessage` dan galat isian → `const credentials = new LoginCredentials(phoneNumber, password)` → `const outcome = await onLogin(credentials)` → `switch (outcome.kind)`; di US1 cukup kasus `LoginOutcomeKind.success` (tidak melakukan apa pun, karena beranda sudah dibuka `AuthService`). Kasus lain ditambahkan US2–US6.
- [X] T022 [US1] Ubah `src/app/routes/masuk/+page.svelte` **dan** `src/app/routes/+page.svelte` (sementara, sampai T031) menjadi `<LoginPage onOpenRegister={openRegister} onLogin={(credentials) => authService.login(credentials)} />` dengan `open as openRegister` dari `#pages/daftar` dan `authService` dari `providers/auth` (jalur relatif sesuai letak rute). Kedua rute harus diubah bersamaan karena prop `onLogin` wajib, agar `npm run check` tetap lolos. Bergantung pada T020, T021.
- [X] T023 [P] [US1] Buat `src/app/routes/beranda/+page.svelte` yang hanya merangkai `<CitizenHomePage />` dari `#pages/beranda`. Bergantung pada T018.

**Checkpoint**: quickstart no. 2 lolos di mode mock (peramban).

---

## Phase 4: User Story 2 - Petugas masuk dan tiba di Daftar Tugas (Priority: P1)

**Goal**: Petugas Polres, Petugas Instansi, dan personel Polsek tiba di Daftar Tugas.

**Independent Test**: `081200000102`, `081200000103`, `081200000104` + `sandi1234` → Daftar Tugas (quickstart no. 3–5).

- [X] T024 [P] [US2] Buat `src/app/routes/tugas/+page.svelte` yang hanya merangkai `<TaskListPage />` dari `#pages/tugas`. Bergantung pada T019.

**Checkpoint**: quickstart no. 3–5 lolos.

---

## Phase 5: User Story 3 - Masuk ditolak (Priority: P1)

**Goal**: 4a, 4b, 4c menampilkan pesan yang tepat; nomor HP tetap, kata sandi dikosongkan; token admin tidak disimpan.

**Independent Test**: quickstart no. 6–11.

- [X] T025 [P] [US3] Di `src/pages/masuk/config/messages.ts`, tambahkan konstanta teks persis dari spec: `INVALID_CREDENTIALS_MESSAGE = 'Nomor HP atau kata sandi salah.'`, `ACCOUNT_DISABLED_MESSAGE = 'Akun Anda dinonaktifkan. Hubungi Admin Polres.'`, `ADMIN_REJECTED_MESSAGE = 'Akun admin masuk melalui aplikasi web.'`, `LOGIN_FAILED_MESSAGE = 'Gagal masuk, coba lagi'`.
- [X] T026 [US3] Di `LoginPage.svelte`, tambahkan fungsi `showInvalidCredentials()`, `showAccountDisabled()`, `showAdminRejected()`, `showLoginFailed()` (masing-masing mengisi `generalMessage` dengan konstanta T025) dan `clearPassword()` (`password = ''`). Tambahkan kasus `switch`: `invalidCredentials` → `showInvalidCredentials(); clearPassword();`; `accountDisabled` → `showAccountDisabled(); clearPassword();`; `adminRejected` → `showAdminRejected(); clearPassword();`; `failed` → `showLoginFailed();` (kedua isian tetap, FR-008a). Bergantung pada T021, T025.

**Checkpoint**: quickstart no. 6–12 lolos.

---

## Phase 6: User Story 6 - Isian kosong ditandai sebelum dikirim (Priority: P2)

**Goal**: 2a menandai isian kosong dengan "Isian ini wajib diisi" dan tidak mengirim data.

**Independent Test**: quickstart no. 15–18.

- [X] T027 [US6] Di `LoginPage.svelte`, tambahkan `showFieldErrors(fieldErrors: FieldError[])` yang mengisi galat isian nomor HP / kata sandi menurut `fieldError.field` (`RegistrationField.phoneNumber` / `.password`) dan menampilkannya lewat prop `error` `TextField`. Tambahkan kasus `invalid` → `showFieldErrors(outcome.fieldErrors)`. Bergantung pada T026.

**Checkpoint**: quickstart no. 15–18 lolos.

---

## Phase 7: User Story 4 - Sesi bertahan dan sesi berakhir (Priority: P2)

**Goal**: aplikasi dibuka dengan token tersimpan → beranda sesuai peran; tanpa token → layar Masuk; 401 pada permintaan bertoken → hapus token, layar Masuk dengan pesan sesi berakhir.

**Independent Test**: quickstart no. 1, 19, 20 (Android). \*a diperiksa lewat tinjauan kode (P-2).

- [X] T028 [P] [US4] Di `src/pages/masuk/config/messages.ts`, tambahkan `SESSION_EXPIRED_MESSAGE = 'Sesi Anda telah berakhir. Silakan masuk kembali.'`.
- [X] T029 [US4] Di `LoginPage.svelte`, tambahkan `showSessionExpired()` (mengisi `generalMessage` dengan `SESSION_EXPIRED_MESSAGE`) dan `$effect` yang memanggilnya bila `page.state.sessionExpired === true` (pola sama dengan `registered` UC-01). Bergantung pada T027, T028.
- [X] T030 [SHARED] [US4] Di `src/app/routes/+layout.svelte`, tambahkan `onMount(() => { void authService.restoreSession(); })` dengan `authService` dari `../providers/auth` (research R-06, keputusan P-3). Sisa isi berkas tetap. Bergantung pada T020.
- [X] T031 [US4] Ubah `src/app/routes/+page.svelte` menjadi layar kosong (hapus perangkaian `LoginPage` dan impornya), karena `restoreSession()` yang membuka layar Masuk atau beranda (research R-06). Periksa `src/app/routes/page.svelte.e2e.ts` (UC-01 memeriksa `h1` di `/`): sesuaikan agar memeriksa `h1` "Masuk" setelah pengalihan ke `/masuk`, dan catat perubahannya di "Catatan implementasi". Bergantung pada T030.

**Checkpoint**: quickstart no. 1, 19, 20 lolos di Android.

---

## Phase 8: User Story 5 - Jaringan tidak tersedia atau galat server (Priority: P3)

**Goal**: 3a dan 4d menampilkan pesan; kedua isian tetap.

**Independent Test**: quickstart no. 12–14.

- [X] T032 [P] [US5] Di `src/pages/masuk/config/messages.ts`, tambahkan `NETWORK_ERROR_MESSAGE = 'Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.'`.
- [X] T033 [US5] Di `LoginPage.svelte`, tambahkan `showNetworkError()` (mengisi `generalMessage` dengan `NETWORK_ERROR_MESSAGE`) dan kasus `offline` → `showNetworkError();` (kedua isian tetap). Pastikan `switch` kini mencakup ketujuh `LoginOutcomeKind`. Bergantung pada T029, T032.

**Checkpoint**: quickstart no. 12–14 lolos.

---

## Phase 9: Polish & pemeriksaan lintas-*story*

- [X] T034 Jalankan `npm run check` dan `npm run build`; perbaiki sampai tanpa galat dan tanpa peringatan baru.
- [X] T035 Jalankan semua `grep` di `specs/001-uc01-daftar-akun/quickstart.md` dan `specs/002-uc02-masuk/quickstart.md`; semuanya harus tanpa hasil (aturan lapisan FSD, tanpa `export *`, tanpa `localStorage`/`sessionStorage`/`@capacitor/preferences` untuk token, tanpa log, tanpa warna/ukuran mentah, kata sandi tidak masuk sesi).
- [X] T036 Cocokkan nama di kode dengan `class-UC-02.puml` (daftar cek §4.4 butir terakhir): setiap kelas, metode, atribut, dan interface di tabel pemetaan plan.md ada dengan nama sama di berkas yang disebut.
- [ ] T037 `npm run build && npx cap sync android`, pasang ke perangkat Android, jalankan quickstart no. 1–21 di mode mock. Catat hasil dan penyimpangan di "Catatan implementasi".

---

## Dependencies & Execution Order

### Ketergantungan fase

- **Phase 1**: T001 → T002. T003 bebas.
- **Phase 2** (memblokir semua *story*):
  - API: T004 → T005, T008; T006 → T007.
  - Lib: T009 → T010.
  - Entity: T011 → T012.
  - Fitur: T013, T014 (perlu T012) → T015 (perlu T005, T010) → T016.
  - Navigasi: T017, T018, T019 bebas → T020 (perlu T016).
- **Phase 3 US1**: T021 → T022; T023 bebas setelah T018.
- **Phase 4 US2**: T024 setelah T019.
- **Phase 5 US3**: T025 → T026 (perlu T021).
- **Phase 6 US6**: T027 setelah T026.
- **Phase 7 US4**: T028 bebas; T029 setelah T027; T030 setelah T020; T031 setelah T030.
- **Phase 8 US5**: T032 bebas; T033 setelah T029.
- **Phase 9**: setelah semua *story*.

### Ketergantungan antar-*story*

- Semua cabang hasil sudah ditangani `AuthService` (T015). Per *story*, yang ditambah hanya tampilan di `LoginPage.svelte` dan rute.
- US3, US6, US4 (T029), dan US5 mengubah **berkas yang sama** (`LoginPage.svelte`), jadi berurutan: T021 → T026 → T027 → T029 → T033.
- US2 dan rute US4 (T030, T031) tidak menyentuh `LoginPage.svelte`.

### Penanda khusus

| Penanda | Tugas |
|---|---|
| **[PLUGIN]** | T001, T002 (`@aparajita/capacitor-secure-storage`) |
| **[DEP]** | T001 |
| **[SHARED]** | T001–T010, T020, T030 |

### Peluang paralel

- Phase 1: T003 ∥ T001.
- Phase 2: T004 ∥ T006 ∥ T009 ∥ T011 ∥ T013 ∥ T017 ∥ T018 ∥ T019.
- Phase 3+: T023 ∥ T024 ∥ T025 ∥ T028 ∥ T032 (berkas berbeda).

## Parallel Example: Phase 2

```text
Task: "T004 UserRole, LoginRequestData, LoginResult di src/shared/api/types.ts"
Task: "T006 mockLogin di src/shared/api/mock/login.ts"
Task: "T009 SecureStorage di src/shared/lib/secure-storage.ts"
Task: "T011 Session di src/entities/user/model/session.ts"
Task: "T013 LoginOutcome di src/features/login/model/login-outcome.ts"
Task: "T018 slice pages/beranda"
Task: "T019 slice pages/tugas"
```

## Parallel Example: User Story 1

```text
# setelah Phase 2:
Task: "T021 formulir masuk di src/pages/masuk/ui/LoginPage.svelte"
Task: "T023 rute src/app/routes/beranda/+page.svelte"
```

---

## Implementation Strategy

### MVP (US1 saja)

1. Phase 1, lalu Phase 2.
2. Phase 3 US1, lalu cek quickstart no. 2 di mode mock (peramban).
3. **Berhenti dan validasi.** Catatan: sebelum T031, rute `/` masih merangkai `LoginPage` (dengan `onLogin`, T022) dan pemulihan sesi belum aktif.

### Bertahap

1. US2 (rute `/tugas`) → quickstart no. 3–5.
2. US3 → no. 6–12.
3. US6 → no. 15–18.
4. US4 → no. 1, 19, 20 di Android.
5. US5 → no. 12–14.
6. Phase 9.

## Notes

- Jangan menambah perilaku di luar spec.md. Bila menemukan kerancuan, berhenti dan catat sebagai temuan di "Catatan implementasi".
- Nama di kode = `class-UC-02.puml`; urutan panggilan = `sequence-UC-02.puml`.
- Komit kecil per fase atau per *story*.

## Catatan implementasi (`/speckit-implement`, 2026-11-30)

- **T001:** dipasang dengan `bun add @aparajita/capacitor-secure-storage@^8.0.1` karena proyek memakai `bun.lock` (sama dengan T003 UC-01). Terpasang versi 8.0.1.
- **T002 / P-8:** `npx cap sync` gagal ("could not determine executable to run"), jadi dipakai `bunx cap sync android`. Keluaran: 4 plugin Android — `@aparajita/capacitor-secure-storage@8.0.1`, `@capacitor/camera`, `@capacitor/geolocation`, `@capacitor/preferences`. **`@capacitor/app` dan `@capacitor/keyboard` tidak terdaftar.** Berkas `android/app/capacitor.build.gradle` dan `android/capacitor.settings.gradle` ikut berubah oleh sync.
- **T005:** pemetaan `peran` memakai `Object.hasOwn(LOGIN_ROLE_VALUES, peran)` agar nilai seperti `constructor`/`toString` tidak terbaca dari prototipe objek (tetap `null` → 4d). Pola yang sama dipakai di `mock/login.ts`.
- **T009:** galat `SecureStorage.get` (data rusak) ditangkap dan dianggap tidak ada token (research R-03); galat `set` dibiarkan dilempar ke `AuthService` (P-5). Komentar berkas sempat memuat kata "localStorage" dan membuat `grep` T035 gagal; kalimatnya diubah tanpa mengubah kode.
- **T021, T026, T027, T029, T033 (`LoginPage.svelte`):** ditulis berurutan dalam satu penyuntingan berkas yang sama; `switch` mencakup ketujuh `LoginOutcomeKind`.
- **T022 / T031:** karena T031 dikerjakan dalam sesi yang sama, rute `/` langsung dibuat kosong (keadaan akhir T031) tanpa melewati keadaan sementara T022. Uji e2e `src/app/routes/page.svelte.e2e.ts` diubah dari "ada `h1`" menjadi "`h1` bertuliskan `Masuk`" setelah `/` dialihkan oleh `restoreSession()`.
- **T034:** `npm run check` → 0 galat, 0 peringatan; `npm run build` lolos; `npx eslint src` bersih. `npm run lint` (Prettier) melaporkan 168 berkas, termasuk berkas UC-01 yang tidak disentuh UC-02 — masalah format yang sudah ada sebelumnya (kemungkinan akhir baris CRLF), tidak diubah di UC-02.
- **T035:** semua `grep` quickstart UC-01 dan UC-02 tanpa hasil.
- **T036:** skrip pencocokan nama: setiap kelas, interface, metode, dan atribut di `class-UC-02.puml` ditemukan di `src/`.
- **Uji cepat peramban (tambahan, bukan BBT):** Playwright memakai Chromium lokal terhadap `npm run preview`, mode mock — 15/15 lolos: quickstart no. 2–9, 10 (bagian pesan), 11, 12, 13, 15–17. Berkas uji disimpan di luar repositori (scratchpad), tidak dikomit.
- **T038 (converge):** `handleSessionExpired()` memakai `try { clearSession() } finally { currentSession = null; openAfterSessionExpired() }`.
- **T039 (converge):** `fetchJson` tidak memasang `Authorization` untuk `/auth/login` dan `/auth/register` (`UNAUTHENTICATED_PATHS`); `postRegistration` kini memakai konstanta `REGISTER_PATH` (nilai sama). Setelah T038–T039: `npm run check` 0 galat, `eslint` bersih, build lolos, `grep` bersih, uji peramban 15/15.
- **T037 belum dikerjakan:** butuh perangkat Android fisik (quickstart no. 1, 10 bagian buka ulang, 14, 18–21, terutama PL no. 19–20 dan pemeriksaan penyimpanan no. 21). Dijalankan peneliti.

## Phase 10: Convergence

- [X] T038 Pastikan `AuthService.handleSessionExpired()` di `src/features/login/model/auth-service.ts` tetap mengosongkan `currentSession` dan memanggil `this.pages.loginPage.openAfterSessionExpired()` walaupun `secureStorage.clearSession()` melempar galat (misalnya `try { await secureStorage.clearSession() } finally { … }`, tanpa log), agar pengguna selalu kembali ke layar Masuk dengan pesan sesi berakhir per FR-009 (partial)
- [X] T039 Jangan pasang header `Authorization` pada `POST /auth/login` dan `POST /auth/register` di `src/shared/api/client.ts` (`fetchJson`), sesuai "Permintaan bertoken lain" di contracts/post-auth-login.md per plan: research R-09 / contracts/post-auth-login.md (contradicts)

## Phase 11: User Story 7 · Halaman Akun dan keluar akun (clarify 2026-12-02, CDR revisi 2026-12-02)

> **Dipindah ke UC-11 (clarify 2026-12-12).** Tugas di fase ini tetap dicatat sebagai pekerjaan iterasi UC-02. Perilakunya kini diatur `specs/011-uc11-keluar/spec.md`, dan kodenya tidak diubah.

**Goal:**
- Warga dan Petugas punya tab **Akun** di navigasi bawah.
- Halaman Akun menampilkan profil dari API setiap dibuka:
  - semua peran: nama, nomor HP, peran;
  - Warga: + alamat;
  - Petugas Instansi: + instansi atau Polsek.
- Bila gagal dimuat: pesan + Coba Lagi.
- Tombol **Keluar** (dialog "Keluar dari akun?") ada di halaman Akun dan dihapus dari Beranda Warga (FR-012, FR-013, FR-013a, FR-014).

**Sumber:**
- `spec.md` US7;
- `sequence-UC-02.puml` bagian "Halaman Akun" dan "Keluar akun dari halaman Akun";
- `class-UC-02.puml`;
- `design-notes.md` §9 (D-9 s.d. D-13);
- UC-04 `design-notes.md` §10.

**Independent Test:**
- Mode mock: masuk sebagai Warga `081200000101`, Petugas Polres `081200000102`, Petugas Instansi `081200000103`, dan personel Polsek `081200000104`. Buka tab Akun; isi profil sesuai peran. Keluar → Ya → layar Masuk.
- Mode pesawat: buka tab Akun → pesan gagal + Coba Lagi, Keluar tetap berfungsi.
- Beranda Warga tidak punya tombol Keluar.

### API (D-12)

- [X] T040 [P] [US7] Tambahkan `UserProfileData` di `src/shared/api/types.ts`.
  - Field: `readonly name: string`, `phoneNumber: string`, `role: UserRole`, `address: string | null`, `unitName: string | null` (class-UC-02).
  - Ekspor sebagai `type` lewat `src/shared/api/index.ts`.
- [X] T041 [US7] Tambahkan `getCurrentUser(): Promise<UserProfileData>` di `src/shared/api/client.ts`, yaitu `GET /api/auth/me` (konstanta `ME_PATH = '/api/auth/me'`, bertoken).
  - Pemetaan:
    - `body.user.name` → `name`;
    - `user.phoneNumber` → `phoneNumber`;
    - `user.role` → `LOGIN_ROLE_VALUES`;
    - `user.address` → string tak kosong atau `null`;
    - `user.agency?.name ?? user.policeSector?.name` → `unitName`, atau `null`.
  - Galat: tanpa `user`, `name` kosong, atau `role` tidak dikenal / admin → `ApiError(status)` (respons tak terduga, FR-013a).
  - 401 lewat `request()` → handler \*a (sudah ada).
  - Nomor HP tidak ditulis ke log (FR-010).
  - Bergantung pada T040.
- [X] T042 [US7] Tambahkan rute mock `GET /api/auth/me` di `src/shared/api/mock/index.ts` beserta data profil tiruan di `src/shared/api/mock/login.ts` (fungsi baru `mockProfileOf(token)`).
  - Profil per akun:

    | Akun | Nama | Peran | Data tambahan |
    |---|---|---|---|
    | `081200000101` | "Budi Santoso" | `CITIZEN` | alamat "Desa Sungai Ayak, Belitang Hilir" |
    | `081200000105` | "Siti Aminah" | `CITIZEN` | alamat "Desa Mungguk, Sekadau Hilir" |
    | `081200000102` | "Bripka Andi" | `POLICE_OFFICER` | tanpa instansi |
    | `081200000103` | "Petugas Damkar" | `AGENCY_OFFICER` | `agency.name` "Damkar Kabupaten Sekadau" |
    | `081200000104` | "Personel Polsek" | `AGENCY_OFFICER` | `policeSector.name` "Polsek Sekadau Hilir" |
    | nomor hasil daftar mock | "Warga" | `CITIZEN` | tanpa alamat |

  - Skenario `localStorage["mock-profil"]`: `gagal` → 500; `401` → 401; `lambat` → tidak menjawab sampai batas waktu.
  - Bentuk balikan `{ user: {...} }` seperti API web.

### Entity dan control (D-9, D-11)

- [X] T043 [P] [US7] Buat entity `UserProfile` di `src/entities/user/model/user-profile.ts` dan ekspor lewat `src/entities/user/index.ts`.
  - Atribut readonly `name`, `phoneNumber`, `role: UserRole`, `address: string | null`, `unitName: string | null`.
  - `static fromData(data: UserProfileData): UserProfile`.
  - Tanpa penyimpanan.
- [X] T044 [US7] Buat slice `src/features/view-profile/`.
  - `model/profile-pages.ts`:
    - interface `AccountPageView { open(): void; showLoading(): void; showProfile(profile: UserProfile): void; showLoadFailed(): void }`;
    - `ProfilePages { readonly accountPage: AccountPageView }` (pola P-1).
  - `model/profile-service.ts`: kelas `ProfileService(pages: ProfilePages, api: Pick<ApiClient, 'getCurrentUser'>)`.
    - `openAccount()`: `pages.accountPage.open()` lalu `loadProfile()`.
    - `loadProfile()`:
      - `showLoading()` → `api.getCurrentUser()` → `UserProfile.fromData()` → `showProfile()`;
      - `ApiError` 401 → tanpa tindakan (\*a sudah dijalankan handler);
      - galat lain atau `NetworkError` → `showLoadFailed()`.
  - `config/messages.ts`: `PROFILE_LOAD_FAILED_MESSAGE` = "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi."
  - `index.ts` mengekspor `ProfileService`, tipe `ProfilePages`/`AccountPageView`, dan pesan (tanpa `export *`).
  - Bergantung pada T041, T043.

### Halaman Akun (D-13)

- [X] T045 [US7] Buat slice halaman `src/pages/akun/`.
  - `model/account-page.svelte.ts`:
    - `accountView = $state<{ status: 'loading' | 'loaded' | 'failed'; profile: UserProfile | null }>`;
    - objek `accountPage` dengan `open()` (`goto(resolve('/akun'))` bila belum di `/akun`), `showLoading()`, `showProfile(profile)`, dan `showLoadFailed()`.
  - `config/messages.ts`:
    - `ACCOUNT_TITLE` "Akun";
    - label baris "Nama", "Nomor HP", "Peran", "Alamat", "Instansi", "Polsek";
    - label peran: Warga / Petugas Polres / Petugas Instansi;
    - `RETRY_LABEL` "Coba Lagi";
    - `LOGOUT_LABEL` "Keluar".
  - Untuk Petugas Instansi, label baris unit adalah "Instansi". Untuk personel Polsek, API hanya mengisi `policeSector`. Agar label tepat, `UserProfile` membawa `unitName` saja, jadi pakai satu label netral **"Instansi / Polsek"**; catat di "Catatan implementasi".
- [X] T046 [US7] Pindahkan dialog Keluar ke halaman Akun.
  - `git mv` `src/pages/beranda-warga/ui/LogoutDialog.svelte` → `src/pages/akun/ui/LogoutDialog.svelte`.
  - `git mv` `src/pages/beranda-warga/model/logout-dialog.svelte.ts` → `src/pages/akun/model/logout-dialog.svelte.ts`.
  - Pindahkan teks `LOGOUT_TITLE` "Keluar dari akun?", `YES_LABEL` "Ya", `NO_LABEL` "Tidak" dari `src/pages/beranda-warga/config/messages.ts` ke `src/pages/akun/config/messages.ts`.
  - Perilaku dialog tidak berubah (UC-04 FR-004b): Ya → `onConfirm` (`AuthService.logout()`), Tidak → `close()`.
  - Hapus ekspor `logoutDialog` dari `src/pages/beranda-warga/index.ts`.
- [X] T047 [US7] Buat `src/pages/akun/ui/AccountPage.svelte`.
  - `AppBar` judul "Akun" (tanpa tombol kembali).
  - Keadaan dari `accountView`:
    - `loading` → kerangka kartu (pola §7.13 Kerangka);
    - `loaded` → kartu profil berisi baris Nama, Nomor HP, Peran; Alamat hanya bila `address` tidak null; Instansi / Polsek hanya bila `unitName` tidak null;
    - `failed` → `InfoBox kind="galat"` berisi `PROFILE_LOAD_FAILED_MESSAGE` + tombol Garis "Coba Lagi" (prop `onRetry`).
  - Tombol Keluar (varian Garis) selalu tampil di semua keadaan, membuka `logoutDialog.open()`.
  - `LogoutDialog onConfirm={onLogout}`.
  - `BottomNav` dengan `active="account"` dan `role` dari prop.
  - Hanya token CSS.
  - Ekspor `AccountPage`, `accountPage` lewat `src/pages/akun/index.ts`.
  - Bergantung pada T044–T046.

### Navigasi bawah dan pemakainya (D-10)

- [X] T048 [US7] Tambahkan tab Akun di `src/shared/ui/BottomNav/BottomNav.svelte`.
  - Tipe `Tab` + `'account'`; prop baru `onAccount?: () => void`.
  - Warga: Beranda, Laporan, Notifikasi, **Akun** (ikon `akun`).
  - Petugas: Tugas, Notifikasi, **Akun**.
  - Area sentuh tiap tab tetap ≥ 44 dp.
  - Perbarui komentar kepala (tab Akun diatur UC-02 FR-012).
- [X] T049 [US7] Teruskan prop `onTabAccount` ke `BottomNav onAccount` di semua halaman bernavigasi bawah:
  - `src/pages/beranda-warga/ui/CitizenHomePage.svelte`. Di sini juga **hapus** tombol Keluar, impor `logoutDialog` / `LogoutDialog`, `LOGOUT_LABEL`, dan prop `onLogout` (FR-014).
  - `src/pages/riwayat/ui/ReportHistoryPage.svelte`;
  - `src/pages/notifikasi/ui/NotificationListPage.svelte` (prop `onAccount`);
  - `src/pages/tugas/ui/TaskListPage.svelte`.
  - Bergantung pada T048.

### Perangkaian app

- [X] T050 [US7] Buat `src/app/providers/profile.ts`: `export const profileService = new ProfileService({ accountPage }, apiClient)` (impor `accountPage` dari `#pages/akun`, `apiClient` dari `#shared/api`). Bergantung pada T044, T047.
- [X] T051 [US7] Buat rute bersama `src/app/routes/akun/+page.svelte` (pola rute `/notifikasi`).
  - `role` dari `authService.currentRole()` (citizen → `'citizen'`, lainnya `'officer'`).
  - `onMount` → `profileService.loadProfile()` (profil diminta setiap halaman dibuka, FR-013).
  - Render `AccountPage` dengan:
    - `onRetry={() => profileService.loadProfile()}`;
    - `onLogout={() => authService.logout()}`;
    - handler tab: Beranda/Laporan/Tugas/Notifikasi sama seperti rute `/notifikasi`.
  - Bergantung pada T050.
- [X] T052 [US7] Perbarui rute `src/app/routes/(warga)/beranda/+page.svelte`, `src/app/routes/(warga)/riwayat/+page.svelte`, `src/app/routes/notifikasi/+page.svelte`, dan `src/app/routes/(petugas)/tugas/+page.svelte`.
  - Tambahkan `onTabAccount={() => profileService.openAccount()}` (atau `onAccount` untuk notifikasi).
  - Hapus `onLogout` dari Beranda.
  - Bergantung pada T049–T051.

### Dokumen dan pemeriksaan

- [X] T053 [P] [US7] Perbarui dokumen pendukung.
  - `specs/002-uc02-masuk/plan.md`: tabel pemetaan kelas → berkas untuk `AccountPage`, `ProfileService`, `ProfilePages`, `UserProfile`, `UserProfileData`, `ApiClient.getCurrentUser()`, `LogoutDialog` pindahan. Rute satu `/akun` bersama (pola `/notifikasi`) menggantikan usulan `(warga)/akun` + `(petugas)/akun` di design-notes §9.7.
  - `specs/002-uc02-masuk/quickstart.md`: skenario US7-1 s.d. US7-12.
  - `specs/004-uc04-draf-laporan/quickstart.md` skenario 8 dan 8a: Keluar lewat tab Akun.
  - `docs/design.md`:
    - §7.8: Warga 4 tab dan Petugas 3 tab termasuk Akun;
    - §8: pola Akun (profil kartu + Keluar) dan Beranda tanpa tombol Keluar.
- [X] T054 Jalankan gerbang constitution.
  - `bun run check` (0 galat) dan `bun run build` (lolos).
  - `bunx eslint src` tanpa galat baru.
  - `grep -rnw "onLogout\|logoutDialog" src/pages/beranda-warga` kosong.
  - `grep -rn "pages/" src/pages/akun` tanpa impor halaman lain.
  - Data profil tidak tersimpan (`grep -rn "localStorage\|Preferences" src/features/view-profile src/pages/akun` kosong).
  - Bergantung pada T040–T053.
- [ ] T055 Uji asap di perangkat Android fisik (mode mock) oleh peneliti: US7-1 s.d. US7-12, plus regresi UC-04 skenario 8/8a (draf per akun lewat Keluar di halaman Akun) dan navigasi bawah di Beranda, Riwayat, Notifikasi, serta Daftar Tugas.

**Ketergantungan Phase 11:**
- T040 → T041 → T042.
- T043 paralel dengan T040.
- T041 dan T043 → T044.
- T045 dan T046 → T047.
- T048 → T049.
- T044 dan T047 → T050 → T051 → T052.
- T053 paralel kapan saja.
- T054 → T055.

**Contoh paralel:** T040, T043, T048, dan T053 dapat dikerjakan bersamaan; setelah itu jalur API/control (T041–T044) dan jalur halaman (T045–T049) berjalan bersamaan.

### Catatan implementasi Phase 11 (`/speckit-implement`, 2026-12-02)

- **T042:** `mockProfileOf(token, signal)` di `mock/login.ts`; rute `GET /api/auth/me` di `mock/index.ts`. Diuji dengan skrip Bun: 4 akun uji menghasilkan profil sesuai peran; tanpa token → 401.
- **T045:** label baris unit "Instansi / Polsek" (satu label, karena `UserProfile` hanya membawa `unitName`). Label peran di `pages/akun/config/messages.ts` (`ROLE_NAMES`).
- **T046:** `LogoutDialog.svelte` dan `logout-dialog.svelte.ts` dipindah dengan `git mv` (lalu dikeluarkan dari stage agar stage API tetap bersih); teks dialog pindah ke `pages/akun/config/messages.ts`.
- **T047:** keadaan memuat memakai `SkeletonCard` dari `shared/ui`; profil sebagai daftar definisi (`<dl>`) di kartu bergaris.
- **T051:** satu rute bersama `src/app/routes/akun/+page.svelte` (pola `/notifikasi`); `onMount` → `loadProfile()`, sehingga profil diminta setiap halaman dibuka, juga lewat navigasi kembali.
- **T052:** impor `authService` yang tak terpakai dihapus dari rute Beranda (keluar sekarang di rute `/akun`).
- **T054:** `bun run check` 0/0; `bun run build` lolos; ESLint tanpa galat; Prettier lolos dengan `--end-of-line auto` setelah 6 berkas diformat. Hasil `grep`: `onLogout`/`logoutDialog` di beranda-warga kosong, `#pages/` di pages/akun kosong, `localStorage`/`Preferences` di view-profile/akun kosong.
- **Catatan stage:** `src/shared/api/client.ts` dan `mock/index.ts` sudah di-stage untuk penyesuaian API. Penambahan `getCurrentUser()` dan rute mock `/api/auth/me` belum ikut stage itu.
- **T055:** menunggu uji peneliti di perangkat Android fisik (quickstart UC-02 skenario 22–28, UC-04 skenario 8/8a).
