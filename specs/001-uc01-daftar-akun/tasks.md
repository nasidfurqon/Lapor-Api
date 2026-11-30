---
description: "Daftar tugas implementasi UC-01 Mendaftar akun warga"
---

# Tasks: UC-01 · Mendaftar akun warga

**Input**: `specs/001-uc01-daftar-akun/`: plan.md, spec.md, research.md, data-model.md, contracts/post-auth-register.md, quickstart.md, sequence-UC-01.puml (FIX), class-UC-01.puml (FIX)

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis. Constitution melarang TDD dan *unit test* otomatis kecuali diminta peneliti. Gerbangnya `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md, dan Black Box Testing oleh peneliti.

**Organization**: dikelompokkan per *user story* spec.md: US1 (P1), US2 (P1), US3 (P2), US4 (P3).

**Catatan proses**:
- `setup-tasks.sh` gagal ("PyYAML is required to resolve preset template composition"), jadi templat `.specify/templates/tasks-template.md` dipakai manual.
- Sequence dan class berstatus FIX. `docs/02-review/CDR-UC-01.md` berkeputusan **Lolos**, dan semua butir A dan B lolos. Tugas di bawah mengikuti plan.md yang lolos CDR, termasuk temuan **P-1** (research R-03): parameter `ApiClient.postRegistration` bertipe `CitizenRegistrationData`, dan atribut `Citizen` `readonly` publik. Pada 2026-11-30, `class-UC-01.puml` dan `docs/model/class-model.puml` sudah diselaraskan dengan P-1 (`CitizenRegistrationData`, atribut `+ {readOnly}`), dan revisi itu diterima peneliti (CDR-UC-01, 2026-11-30; design-notes.md §7). Class diagram berstatus `FIX (CDR-UC-01, 2026-11-30)`. Kode dan diagram memakai nama dan visibilitas yang sama.
- P-2 (kirim ganda/indikator memuat) dan P-3 (tombol kembali) **tidak** diimplementasikan karena berada di luar spec.

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US4 sesuai spec.md
- **[SHARED]**: membuat atau mengubah **komponen atau infrastruktur bersama** yang akan dipakai ulang UC lain (`shared/ui`, `shared/api`, `shared/lib`, `shared/config`, `app/styles`, `app/routes/+layout`, konfigurasi build)
- **[DEP]**: memasang dependensi npm
- **[PLUGIN]**: memasang plugin Capacitor. **Tidak ada tugas [PLUGIN] di UC-01** (plan.md: tanpa plugin; `NetworkStatus` memakai `navigator.onLine`, R-06)

---

## Phase 1: Setup (struktur proyek dan konfigurasi)

**Purpose**: memindahkan rute ke `src/app/routes`, menyiapkan alias FSD, huruf, lingkungan, dan token desain.

- [X] T001 [SHARED] Ubah `vite.config.ts`: di opsi `sveltekit({...})` tambahkan `files: { routes: 'src/app/routes' }`. Impor lapisan memakai *subpath imports* di `package.json` (`#pages/*`, `#widgets/*`, `#features/*`, `#entities/*`, `#shared/*` → `./src/<lapisan>/*/index.ts`), bukan `alias` (research R-02, diubah saat implement). Opsi `adapter` dan `compilerOptions` yang ada dibiarkan (research R-01).
- [X] T002 [SHARED] Pindahkan `src/routes/+layout.ts` (berisi `export const ssr = false;`) dan `src/routes/+layout.svelte` ke `src/app/routes/`, serta `src/routes/page.svelte.e2e.ts` ke `src/app/routes/page.svelte.e2e.ts`. Hapus `src/routes/+page.svelte` bawaan, `src/routes/demo/` (termasuk `DemoLinks.svelte` dan `playwright/`), lalu folder `src/routes/`. Di `+layout.svelte`, hapus impor dan pemakaian `DemoLinks`. Impor `./layout.css` dan favicon `#lib/assets/favicon.svg` disesuaikan agar tetap jalan (pindahkan `layout.css` ke `src/app/routes/layout.css`) (plan.md Project Structure, R-01).
- [X] T003 [P] [DEP] [SHARED] Pasang paket huruf: `npm install @fontsource/bricolage-grotesque @fontsource/hanken-grotesk`, sehingga `package.json` dan *lockfile* ikut berubah (research R-11). Jangan memasang paket lain.
- [X] T004 [P] [SHARED] Buat `.env.example` di akar proyek berisi `VITE_API_MODE=mock` dan `VITE_API_BASE_URL=https://<staging-tim-web>`, masing-masing dengan komentar singkat (research R-08). `.env` sudah diabaikan `.gitignore`.
- [X] T005 [P] [SHARED] Buat `src/app/styles/tokens.css` berisi blok `:root` dari `docs/design.md` §11 (warna semantik, status, ruang, sudut, `--layar-padding`, huruf, efek), ditambah variabel tipografi design.md §3 untuk `Judul/H1`, `Judul/H2`, `Isi/M`, `Isi/M Tebal`, `Label/S`, `Tombol` (ukuran, tinggi baris, ketebalan, jarak huruf), serta `--tebal-garis: 1px`, `--tebal-garis-fokus: 2px`, `--tinggi-sentuh: 44px`, dan warna galat `--galat: #C2240F` (bara/700, design.md §7.3). Ini **satu-satunya** berkas yang boleh berisi nilai warna atau ukuran mentah (research R-11).
- [X] T006 [SHARED] Di `src/app/routes/+layout.svelte`, impor `../styles/tokens.css` serta `@fontsource/bricolage-grotesque/700.css`, `@fontsource/bricolage-grotesque/800.css`, `@fontsource/hanken-grotesk/400.css`, `@fontsource/hanken-grotesk/600.css`, `@fontsource/hanken-grotesk/700.css`. Beri pembungkus dengan latar `var(--latar-kanvas)`, huruf `var(--huruf-isi)`, warna `var(--teks-utama)`, dan padding atas `calc(env(safe-area-inset-top) + var(--ruang-3))` (design.md §11). Bergantung pada T002, T003, T005.

**Checkpoint**: `npm run check` lolos dengan rute di `src/app/routes`.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**: infrastruktur bersama (`shared`), entity `Citizen`, dan tipe hasil pendaftaran. Semua *story* bergantung pada fase ini.

**⚠️ CRITICAL**: tidak ada pekerjaan *story* yang dimulai sebelum fase ini selesai.

### shared/config dan shared/lib

- [X] T007 [P] [SHARED] Buat `src/shared/config/api.ts`: `API_BASE_URL = import.meta.env.VITE_API_BASE_URL`, `API_MODE` (`'mock' | 'live'`, bawaan `'mock'` bila kosong), dan `REQUEST_TIMEOUT_MS = 15000`. Buat juga `src/shared/config/index.ts` yang mengekspor ketiganya satu per satu, tanpa `export *` (research R-07, R-08).
- [X] T008 [P] [SHARED] Buat `src/shared/lib/network-status.ts`: `export class NetworkStatus { isOnline(): Promise<boolean> }` yang mengembalikan `Promise.resolve(navigator.onLine)`, dan `export const networkStatus = new NetworkStatus()`. Buat `src/shared/lib/index.ts` yang mengekspor `NetworkStatus` dan `networkStatus` (class-UC-01, research R-06). **Tanpa** plugin Capacitor.

### shared/api (klien API bersama)

- [X] T009 [P] [SHARED] Buat `src/shared/api/types.ts` berisi:
  - `export enum RegistrationField { name = 'name', phoneNumber = 'phoneNumber', address = 'address', password = 'password' }`;
  - `export interface CitizenRegistrationData { readonly name: string; readonly phoneNumber: string; readonly address: string; readonly password: string }`;
  - peta kunci API ↔ isian `{ nama: name, no_hp: phoneNumber, alamat: address, kata_sandi: password }` (research R-03, R-09; contracts tabel Permintaan).
- [X] T010 [P] [SHARED] Buat `src/shared/api/errors.ts` berisi:
  - `export class FieldError { constructor(readonly field: RegistrationField, readonly message: string) }`;
  - `export class ApiError extends Error { constructor(readonly status: number, readonly fieldErrors: FieldError[] = [], message = '') }`;
  - `export class NetworkError extends Error {}`.

  Nama atribut sama persis dengan class-UC-01 (`field`, `message`, `status`, `fieldErrors`) (research R-04).
- [X] T011 [SHARED] Buat `src/shared/api/mock/register.ts` dan `src/shared/api/mock/index.ts`: peniru `POST /auth/register` sesuai tabel "Aturan mock" di `contracts/post-auth-register.md`:
  - `081200000409` atau nomor yang sudah berhasil didaftarkan selama aplikasi berjalan (disimpan di `Set` di memori) → 409;
  - `081200000422` → 422 dengan `errors: { "no_hp": ["Format nomor HP tidak sesuai"] }`;
  - `081200000423` → 422 hanya dengan `message: "Data pendaftaran tidak valid"`;
  - `081200000500` → 500;
  - `081200000408` → tidak pernah menjawab, sehingga batas waktu habis;
  - nomor lain → 201.

  `mock/index.ts` mengekspor satu fungsi `handleMockRequest(method, path, body, signal)` yang mengembalikan objek bentuk `{ status, body }` dan menghormati `signal` (abort). **Tidak** ada `console.*` dan kata sandi tidak disimpan. Bergantung pada T009.
- [X] T012 [SHARED] Buat `src/shared/api/client.ts` dengan `export class ApiClient` dan `export const apiClient = new ApiClient()`. Isinya:
  - **Fungsi internal privat `request(method, path, body)`**:
    - `API_MODE === 'mock'` → `handleMockRequest`; selain itu `fetch(API_BASE_URL + path)` dengan JSON dan `Accept: application/json`;
    - header `Authorization: Bearer <token>` hanya bila penyedia token tersedia (di UC-01 tidak ada, cukup titik sambung opsional privat `tokenProvider?: () => string | null`);
    - batas waktu `REQUEST_TIMEOUT_MS` memakai `AbortController`;
    - kegagalan transport atau abort → lempar `NetworkError`;
    - status non-2xx → lempar `ApiError(status, fieldErrors, message)`, dengan `fieldErrors` dibentuk dari `body.errors` (pesan pertama per kunci, hanya kunci yang dikenal peta T009; kunci lain diabaikan) dan `message` dari `body.message` (atau `''`);
    - 401 dan 403 cukup dipetakan ke `ApiError` dengan status itu, **tanpa** tindakan tambahan (research R-08).
  - **Metode publik `postRegistration(citizen: CitizenRegistrationData): Promise<void>`**: memanggil `request('POST', '/auth/register', { nama, no_hp, alamat, kata_sandi })` dengan nilai apa adanya (tanpa *trim*) dan selesai tanpa nilai bila 2xx (class-UC-01, contracts, plan P-1).
  - **Tidak** ada `console.*` yang mencetak permintaan, respons, nomor HP, atau kata sandi (FR-010, R-13).

  Bergantung pada T007, T009, T010, T011.
- [X] T013 [SHARED] Buat `src/shared/api/index.ts` yang mengekspor satu per satu `ApiClient`, `apiClient`, `ApiError`, `NetworkError`, `FieldError`, `RegistrationField`, dan tipe `CitizenRegistrationData`, tanpa `export *`. Bergantung pada T009, T010, T012.

### shared/ui (komponen UI dasar bersama, pertama kali dibuat di UC-01)

- [X] T014 [P] [SHARED] Buat `src/shared/ui/Button/Button.svelte` (design.md §7.2):
  - prop `variant: 'primer' | 'sekunder' | 'garis' | 'teks' | 'bahaya'` (bawaan `primer`), `type` (bawaan `'button'`), `disabled`, `onclick`, dan `children` (snippet);
  - gaya hanya dari `var(--...)`: primer = latar `--brand-primer`, teks `--teks-on-brand`, bayangan `--bayangan-primer`, `:active` latar `--brand-primer-tekan`; sekunder = latar `--brand-lembut`, teks `--brand-teks`; garis = latar `--latar-permukaan`, garis `--tebal-garis` `--garis-kuat`; teks = tanpa latar, teks `--brand-teks`; bahaya = cadangan, warna `--galat`;
  - nonaktif = opasitas 40% tanpa bayangan; sudut `--sudut-m`; tinggi minimal `--tinggi-sentuh`; huruf variabel `Tombol`.

  **Tidak** ada keadaan memuat (plan R-12, P-2).
- [X] T015 [P] [SHARED] Buat `src/shared/ui/TextField/TextField.svelte` (design.md §7.3):
  - prop `label`, `value` (`$bindable`), `type` (bawaan `'text'`), `name`, `error` (string, kosong = tanpa galat), `autocomplete`;
  - label `Label/S` warna `--teks-sekunder`, jarak `--ruang-2`; kotak berlatar `--latar-permukaan`, garis `--tebal-garis` `--garis-kuat`, sudut `--sudut-m`, padding `--ruang-3`, nilai `Isi/M`;
  - **Fokus**: garis `--tebal-garis-fokus` `--brand-primer` dan `box-shadow: var(--cincin-fokus)`;
  - **Galat** (bila `error` tidak kosong): garis `--tebal-garis-fokus` `--galat`, pesan `Label/S` warna `--galat` di bawah kotak dengan `id` unik, ditambah `aria-invalid="true"` dan `aria-describedby` ke pesan itu;
  - tinggi minimal `--tinggi-sentuh`.
- [X] T016 [P] [SHARED] Buat `src/shared/ui/AppBar/AppBar.svelte` (design.md §7.1): prop `title` dan `onBack?: () => void`. Bila `onBack` diberikan, tampilkan tombol kembali `←` dengan area sentuh `--tinggi-sentuh` dan `aria-label="Kembali"`. Judul memakai variabel `Judul/H2`, tanpa latar. Di UC-01 dipakai **tanpa** `onBack` (plan P-3).
- [X] T017 [SHARED] Buat `src/shared/ui/index.ts` yang mengekspor `Button`, `TextField`, `AppBar` satu per satu. Bergantung pada T014–T016.

### entities/user

- [X] T018 [P] Buat `src/entities/user/config/messages.ts`: `REQUIRED_FIELD_MESSAGE = 'Isian ini wajib diisi'` dan `PASSWORD_MIN_LENGTH_MESSAGE = 'Kata sandi minimal 8 karakter'`, serta `PASSWORD_MIN_LENGTH = 8` (spec FR-004).
- [X] T019 [P] Buat `src/entities/user/model/user.ts`: `export abstract class User {}` (class-UC-01, konsep Pengguna).
- [X] T020 Buat `src/entities/user/model/citizen.ts`: `export class Citizen extends User implements CitizenRegistrationData` dengan `constructor(readonly name: string, readonly phoneNumber: string, readonly address: string, readonly password: string)` yang memanggil `super()` dan menyimpan nilai apa adanya. Metode `validate(): FieldError[]` mengembalikan **semua** galat dengan urutan name, phoneNumber, address, password, sesuai data-model.md:
  - "`name` kosong setelah *trim* → `FieldError(name, "Isian ini wajib diisi")`";
  - "`phoneNumber` kosong setelah *trim* → `FieldError(phoneNumber, "Isian ini wajib diisi")`; **tanpa** pemeriksaan format";
  - "`address` kosong setelah *trim* → `FieldError(address, "Isian ini wajib diisi")`";
  - "`password` panjang 0 → `FieldError(password, "Isian ini wajib diisi")`; panjang 1–7 (dihitung **tanpa** *trim*) → `FieldError(password, "Kata sandi minimal 8 karakter")`".

  Impor `FieldError`, `RegistrationField`, dan `CitizenRegistrationData` dari `#shared/api`. Bergantung pada T013, T018, T019.
- [X] T021 Buat `src/entities/user/index.ts` yang mengekspor `User` dan `Citizen` satu per satu. Bergantung pada T020.

### features/register (tipe hasil)

- [X] T022 [P] Buat `src/features/register/model/registration-outcome.ts` berisi:
  - `export enum RegistrationOutcomeKind { success = 'success', invalid = 'invalid', offline = 'offline', phoneTaken = 'phoneTaken', apiInvalid = 'apiInvalid', failed = 'failed' }`;
  - `export class RegistrationOutcome { constructor(readonly kind: RegistrationOutcomeKind, readonly fieldErrors: FieldError[] = [], readonly message: string = '') }`.

  Impor `FieldError` dari `#shared/api` (class-UC-01, data-model.md). Bergantung pada T013.

**Checkpoint**: `npm run check` lolos. Komponen dan klien bersama siap dipakai.

---

## Phase 3: User Story 1 - Warga mendaftar dengan data yang benar (Priority: P1) 🎯 MVP

**Goal**: dari layar Masuk, warga membuka layar Daftar Akun, mengisi data sah, menekan Daftar, lalu layar Masuk terbuka dengan "Akun berhasil dibuat. Silakan masuk.", tanpa OTP.

**Independent Test**: mode mock, data sah, nomor HP baru, kata sandi 8 karakter → layar Masuk dengan pesan berhasil (quickstart no. 1–3, 14).

- [X] T023 [US1] Buat `src/features/register/model/registration-service.ts` dengan `export class RegistrationService` dan `export const registrationService = new RegistrationService()`. Metode `async register(citizen: Citizen): Promise<RegistrationOutcome>` mengikuti **urutan** `sequence-UC-01.puml`:
  1. `const fieldErrors = citizen.validate()`; bila tidak kosong → `return new RegistrationOutcome(invalid, fieldErrors)` (4a);
  2. `if (!(await networkStatus.isOnline()))` → `return new RegistrationOutcome(offline)` (5a sebelum mengirim);
  3. `await apiClient.postRegistration(citizen)` → `return new RegistrationOutcome(success)`;
  4. `catch`: `NetworkError` → `offline` (5a); `ApiError` 409 → `phoneTaken` (6a); `ApiError` 422 → `apiInvalid` dengan `fieldErrors` dan `message` dari galat (6b); galat lain → `failed` (6c).

  Impor `Citizen` dari `#entities/user`, `apiClient`, `ApiError`, `NetworkError` dari `#shared/api`, dan `networkStatus` dari `#shared/lib`. Bergantung pada T008, T013, T021, T022.
- [X] T024 [US1] Buat `src/features/register/index.ts` yang mengekspor `RegistrationService`, `registrationService`, `RegistrationOutcome`, `RegistrationOutcomeKind` satu per satu. Bergantung pada T023.
- [X] T025 [P] [US1] Buat `src/pages/masuk/config/messages.ts`: `REGISTRATION_SUCCESS_MESSAGE = 'Akun berhasil dibuat. Silakan masuk.'` (spec FR-006).
- [X] T026 [P] [US1] Buat `src/pages/masuk/model/navigation.ts`: `export function openAfterRegistration(): void`, yang memanggil `goto('/masuk', { state: { registered: true } })` dari `$app/navigation` (research R-05).
- [X] T027 [US1] Buat `src/pages/masuk/ui/LoginPage.svelte`, kerangka layar Masuk untuk UC-01 (form masuk dikerjakan UC-02, plan P-4):
  - prop `onOpenRegister: () => void`;
  - H1 "Masuk" (variabel `Judul/H1`), padding samping `--layar-padding`;
  - tempat pesan berhasil (`role="status"`, `Isi/M Tebal`), tersembunyi bila kosong;
  - `Button` gaya `teks` berlabel "Daftar Akun" yang memanggil `onOpenRegister()` (pesan `A -> LP : tekan "Daftar Akun"`);
  - fungsi internal `showRegistrationSuccess(): void` yang mengisi pesan dengan `REGISTRATION_SUCCESS_MESSAGE`, dipanggil dalam `$effect` bila `page.state.registered === true` (`page` dari `$app/state`).

  Hanya `var(--...)`. Bergantung pada T017, T025.
- [X] T028 [US1] Buat `src/pages/masuk/index.ts` yang mengekspor `LoginPage` dan `openAfterRegistration` satu per satu. Bergantung pada T026, T027.
- [X] T029 [P] [US1] Buat `src/pages/daftar/model/navigation.ts`: `export function open(): void`, yang memanggil `goto('/daftar')` (research R-05).
- [X] T030 [US1] Buat `src/pages/daftar/ui/RegisterPage.svelte` (pola Formulir design.md §8):
  - prop `onRegistered: () => void`;
  - `AppBar title="Daftar Akun"` tanpa `onBack`;
  - empat `TextField` dengan `bind:value`: label "Nama" (`name`), "Nomor HP" (`phoneNumber`, `type="tel"`), "Alamat" (`address`), "Kata sandi" (`password`, `type="password"`, `autocomplete="new-password"`);
  - keadaan `$state` untuk galat per isian (`Record<RegistrationField, string>`) dan satu pesan umum (`role="alert"`, tersembunyi bila kosong);
  - `Button` primer berlabel "Daftar", `type="submit"` di dalam `<form>`.

  Penangan `handleSubmit` (pesan `A -> RP : tekan "Daftar"`) melakukan:
  1. `preventDefault`;
  2. menghapus semua galat isian dan pesan umum;
  3. `const citizen = new Citizen(name, phoneNumber, address, password)`;
  4. `const outcome = await registrationService.register(citizen)`;
  5. `switch (outcome.kind)` dengan cabang `success` → `onRegistered()`. Cabang lain diisi di US2–US4.

  `citizen` hanya variabel lokal fungsi; tidak disimpan ke *store* atau penyimpanan (R-13). Hanya `var(--...)`. Bergantung pada T017, T021, T024.
- [X] T031 [US1] Buat `src/pages/daftar/index.ts` yang mengekspor `RegisterPage` dan `open` satu per satu. Bergantung pada T029, T030.
- [X] T032 [P] [US1] Buat `src/app/routes/+page.svelte` dan `src/app/routes/masuk/+page.svelte`, keduanya hanya berisi `<LoginPage onOpenRegister={open} />`, dengan `LoginPage` dari `#pages/masuk` dan `open` dari `#pages/daftar`. Tanpa logika lain (research R-05). Bergantung pada T028, T031.
- [X] T033 [P] [US1] Buat `src/app/routes/daftar/+page.svelte` yang hanya berisi `<RegisterPage onRegistered={openAfterRegistration} />`, dengan `RegisterPage` dari `#pages/daftar` dan `openAfterRegistration` dari `#pages/masuk`. Tanpa logika lain. Bergantung pada T028, T031.

**Checkpoint**: US1 bisa diuji sendiri (quickstart no. 1–3, 14).

---

## Phase 4: User Story 2 - Isian kosong atau kata sandi terlalu pendek ditandai (Priority: P1)

**Goal**: setiap isian yang salah ditandai beserta pesannya ("Isian ini wajib diisi" / "Kata sandi minimal 8 karakter"), dan data tidak dikirim.

**Independent Test**: kosongkan isian satu per satu, isian berisi spasi saja, kata sandi 7 dan 1 karakter, serta `abc d123` (quickstart no. 4–7; spec US2-1 sampai US2-10).

- [X] T034 [US2] Di `src/pages/daftar/ui/RegisterPage.svelte`, tambahkan fungsi internal `showFieldErrors(fieldErrors: FieldError[]): void` yang mengisi galat setiap isian dari `fieldError.field` dan `fieldError.message`, lalu teruskan ke prop `error` masing-masing `TextField`. Tambahkan cabang `case RegistrationOutcomeKind.invalid: showFieldErrors(outcome.fieldErrors)` di `handleSubmit`. Nilai isian **tidak** diubah (spec FR-004, 4a). Bergantung pada T030.

**Checkpoint**: US1 dan US2 berjalan. Data tidak valid tidak pernah sampai ke `apiClient`.

---

## Phase 5: User Story 3 - Pendaftaran ditolak API (Priority: P2)

**Goal**: 409 → "Nomor HP sudah terdaftar" pada isian nomor HP dan kata sandi dikosongkan; 422 → pesan API pada isian atau pesan umum; galat lain → "Pendaftaran gagal, coba lagi".

**Independent Test**: nomor HP mock `081200000409`, `081200000422`, `081200000423`, `081200000500` (quickstart no. 8–11; spec US3-1 sampai US3-4).

- [X] T035 [P] [US3] Buat `src/pages/daftar/config/messages.ts`: `PHONE_REGISTERED_MESSAGE = 'Nomor HP sudah terdaftar'`, `REGISTRATION_FAILED_MESSAGE = 'Pendaftaran gagal, coba lagi'`, `NETWORK_ERROR_MESSAGE = 'Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.'` (spec FR-007, FR-007b, FR-008).
- [X] T036 [US3] Di `src/pages/daftar/ui/RegisterPage.svelte`, tambahkan fungsi internal:
  - `showPhoneRegistered()`: galat isian nomor HP = `PHONE_REGISTERED_MESSAGE`;
  - `clearPassword()`: nilai isian kata sandi = `''`;
  - `showApiValidationError(fieldErrors: FieldError[], message: string)`: bila `fieldErrors` tidak kosong, isi galat isian terkait; bila kosong, pesan umum = `message`;
  - `showRegistrationFailed()`: pesan umum = `REGISTRATION_FAILED_MESSAGE`.

  Tambahkan cabang di `handleSubmit`:
  - `phoneTaken` → `showPhoneRegistered(); clearPassword();` (urutan sesuai sequence);
  - `apiInvalid` → `showApiValidationError(outcome.fieldErrors, outcome.message)`;
  - `failed` → `showRegistrationFailed()`.

  Hanya isian kata sandi pada 6a yang diubah; pada 6b dan 6c semua isian tetap (spec FR-007, FR-007a, FR-007b). Bergantung pada T034, T035.

**Checkpoint**: US1–US3 berjalan.

---

## Phase 6: User Story 4 - Jaringan tidak tersedia saat mendaftar (Priority: P3)

**Goal**: perangkat tanpa jaringan, gagal terhubung, atau batas waktu 15 detik habis → "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.", dan semua isian tetap.

**Independent Test**: mode pesawat, dan nomor HP mock `081200000408` (quickstart no. 12–13; spec US4-1, US4-2).

- [X] T037 [US4] Di `src/pages/daftar/ui/RegisterPage.svelte`, tambahkan fungsi internal `showNetworkError(): void` yang mengisi pesan umum dengan `NETWORK_ERROR_MESSAGE`, dan cabang `case RegistrationOutcomeKind.offline: showNetworkError()` di `handleSubmit`. Semua nilai isian tetap (spec FR-008). Bergantung pada T035, T036 (berkas yang sama).

**Checkpoint**: semua *story* UC-01 berjalan.

---

## Phase 7: Polish & pemeriksaan lintas-*story*

- [X] T038 Jalankan semua perintah `grep` aturan lapisan, `export *`, `console.*`, dan nilai warna/ukuran mentah di bagian "Gerbang kualitas" `specs/001-uc01-daftar-akun/quickstart.md`. Perbaiki setiap temuan di berkas sumbernya sampai semua perintah tanpa hasil.
- [X] T039 Periksa bahwa setiap nama kelas dan metode di tabel pemetaan `specs/001-uc01-daftar-akun/plan.md` ada dengan nama yang **sama persis** di berkas yang disebut, dan bahwa tidak ada metode publik tambahan di luar tabel itu dan daftar "penghubung" plan.md (`handleSubmit`, `request`, `tokenProvider`, `handleMockRequest`).
- [X] T040 Jalankan `npm run check` lalu `npm run build` (keluaran `dist/`). Keduanya harus tanpa galat; perbaiki penyebabnya bila gagal (constitution: gerbang sebelum converge).
- [X] T041 Jalankan `npx cap sync android` agar `dist/` tersalin ke proyek Android, siap untuk Black Box Testing peneliti di perangkat fisik (quickstart "Menjalankan"). Tidak ada plugin baru yang disinkronkan.

---

## Dependencies & Execution Order

### Ketergantungan fase

- **Phase 1 Setup**: T001 → T002 → T006. T003, T004, T005 paralel, dan T006 menunggu T002, T003, T005.
- **Phase 2 Foundational**: bergantung pada Phase 1 dan **memblokir** semua *story*.
  - Rantai API: T009, T010 → T011 → T012 → T013.
  - Rantai UI: T014, T015, T016 → T017.
  - Rantai entity: T018, T019, T013 → T020 → T021.
  - T022 menunggu T013. T007 dan T008 bebas.
- **Phase 3 US1**: T023 (perlu T008, T013, T021, T022) → T024 → T030 → T031. Lalu T025, T026 → T027 → T028. Lalu T029 → T031. T032 dan T033 menunggu T028 dan T031.
- **Phase 4 US2**: T034 menunggu T030.
- **Phase 5 US3**: T035 bebas; T036 menunggu T034 dan T035.
- **Phase 6 US4**: T037 menunggu T036 (berkas yang sama: `RegisterPage.svelte`).
- **Phase 7 Polish**: setelah semua *story*.

### Ketergantungan antar-*story*

- US1 tidak bergantung pada *story* lain.
- US2, US3, US4 memakai `RegisterPage.svelte` dan `handleSubmit` dari US1. Ketiganya mengubah **berkas yang sama**, jadi dikerjakan berurutan US2 → US3 → US4.
- Logika hasil untuk semua cabang sudah ada di `RegistrationService` (T023). Per *story*, yang ditambah hanya tampilannya.

### Penanda khusus

| Penanda | Tugas |
|---|---|
| **[PLUGIN]** | tidak ada |
| **[DEP]** | T003 (`@fontsource/bricolage-grotesque`, `@fontsource/hanken-grotesk`) |
| **[SHARED]** (dipakai ulang UC lain) | T001, T002, T003, T004, T005, T006, T007, T008, T009, T010, T011, T012, T013, T014, T015, T016, T017 |

### Peluang paralel

- Phase 1: T003 ∥ T004 ∥ T005.
- Phase 2: T007 ∥ T008 ∥ T009 ∥ T010 ∥ T014 ∥ T015 ∥ T016 ∥ T018 ∥ T019. Setelah T013: T020 ∥ T022.
- Phase 3: T025 ∥ T026 ∥ T029 (berkas berbeda); T032 ∥ T033.
- Phase 5: T035 dapat dikerjakan sejak Phase 2 selesai.

## Parallel Example: Phase 2

```text
Task: "T014 Button.svelte di src/shared/ui/Button/"
Task: "T015 TextField.svelte di src/shared/ui/TextField/"
Task: "T016 AppBar.svelte di src/shared/ui/AppBar/"
Task: "T009 types.ts di src/shared/api/"
Task: "T010 errors.ts di src/shared/api/"
Task: "T019 user.ts di src/entities/user/model/"
```

## Parallel Example: User Story 1

```text
Task: "T025 messages.ts di src/pages/masuk/config/"
Task: "T026 navigation.ts di src/pages/masuk/model/"
Task: "T029 navigation.ts di src/pages/daftar/model/"
# setelah T028 dan T031:
Task: "T032 rute / dan /masuk"
Task: "T033 rute /daftar"
```

---

## Implementation Strategy

### MVP (US1 saja)

1. Phase 1 Setup, lalu Phase 2 Foundational.
2. Phase 3 US1, lalu cek quickstart no. 1–3 dan 14 di mode mock.
3. **Berhenti dan validasi** sebelum lanjut.

### Bertahap

1. US2, lalu cek quickstart no. 4–7.
2. US3, lalu cek quickstart no. 8–11.
3. US4, lalu cek quickstart no. 12–13.
4. Phase 7, lalu `/speckit-converge`, lalu Black Box Testing peneliti (`docs/04-testing/`), lalu komit dan tag `BBT-UC-01`.

---

## Notes

- Tidak ada tugas uji otomatis (constitution).
- Tugas yang mengubah `RegisterPage.svelte` (T030, T034, T036, T037) dikerjakan berurutan.
- Jangan menambah perilaku di luar spec.md: tanpa tombol kembali, tanpa indikator memuat, tanpa pemeriksaan format nomor HP, dan tanpa tindakan 401/403.
- Komit kecil per kelompok tugas, misalnya `feat(shared): ui dasar Button/TextField/AppBar (UC-01)`.

---

## Catatan implementasi (`/speckit-implement`, 2026-11-30)

- **Status:** 41/41 tugas selesai.
- **Gerbang:**
  - `npm run check`: 0 galat, 0 peringatan.
  - `npm run build`: lolos (`dist/`).
  - `npx eslint src`: bersih.
  - `npx prettier --check src`: bersih.
  - semua perintah `grep` aturan lapisan dan privasi di quickstart.md: tanpa hasil.
- **Validasi skenario:** quickstart no. 1–13 dijalankan sekali di Chromium *headless* terhadap `vite preview` (mode mock). Hasilnya 13/13 lulus, termasuk batas waktu habis sekitar 15 detik. Skrip validasinya tidak dikomit, karena constitution tidak memakai uji otomatis. BBT resmi tetap dilakukan peneliti di perangkat fisik.
- **Penyimpangan dari teks tugas (tanpa perubahan perilaku):**
  - T001: impor lapisan memakai *subpath imports* `#pages/*`, `#features/*`, `#entities/*`, `#shared/*` di package.json, bukan `alias` `$…`. Alasannya, SvelteKit 3.2 memperingatkan `config_option_deprecated_alias` dan `tsconfig_invalid`. Research R-02, plan.md, dan quickstart.md sudah diperbarui.
  - T003: dipasang dengan `bun add` karena proyek memakai `bun.lock`.
  - T041: `bunx cap sync android`, karena CLI Capacitor terpasang lewat bun (`npx cap` tidak menemukan *executable*).
  - `prettier.config.js`: `tailwindStylesheet` dipindah ke `./src/app/routes/layout.css`, mengikuti pemindahan rute di T002.
  - `src/app.d.ts`: `App.PageState.registered?: boolean` ditambahkan untuk penanda langkah 7 (research R-05).
  - `RegisterPage`: variabel keadaan galat bernama `fieldErrorMessages`, supaya nama parameter `showFieldErrors(fieldErrors)` dan `showApiValidationError(fieldErrors, message)` sama persis dengan class-UC-01.
  - `ApiClient`: selain `request()`, ada dua fungsi privat pembantu, `fetchJson()` dan `toApiError()`. Keduanya tidak publik dan tidak menambah perilaku.
- **Plugin:** tidak ada plugin yang dipasang di UC-01. `cap sync` menampilkan `@capacitor/camera`, `@capacitor/geolocation`, dan `@capacitor/preferences`. Ketiganya sudah ada di package.json sejak *scaffold*, dan tidak dipakai UC-01.

## Phase 8: Convergence

- [ ] T042 Di `src/shared/config/api.ts`, bila `API_MODE === 'live'` dan `API_BASE_URL` tidak diawali `https://` (termasuk kosong), lempar `Error` saat modul dimuat dengan pesan pengembang yang menyebut `VITE_API_BASE_URL` (tanpa mencetak nilainya ke log), sehingga `npm run dev`/`npm run build` dengan konfigurasi live non-HTTPS gagal terlihat dan aplikasi tidak pernah berkomunikasi lewat HTTP; mode `mock` tidak terpengaruh per Constitution VI, plan: Constraints "HTTPS di mode `live`" (partial)

## Phase 9: Clarify lanjutan 6b (2026-11-30)

- [X] T043 [US3] Di `src/pages/daftar/ui/RegisterPage.svelte`, ubah `showApiValidationError(fieldErrors, message)`: bila `fieldErrors` kosong, pesan umum = `message`, atau `REGISTRATION_FAILED_MESSAGE` ("Pendaftaran gagal, coba lagi") bila `message` kosong; semua isian tetap. Di `src/shared/api/mock/register.ts`, tambahkan aturan nomor `081200000424` → 422 dengan badan `{}` (contracts/post-auth-register.md). Per spec 6b, FR-007a, US3-5 (clarify setelah converge)
