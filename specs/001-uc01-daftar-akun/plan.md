# Implementation Plan: UC-01 · Mendaftar akun warga

**Branch**: `nasidfurqon/regist` (folder fitur `specs/001-uc01-daftar-akun`) | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-uc01-daftar-akun/spec.md`, dengan batasan teknis `sequence-UC-01.puml` dan `class-UC-01.puml` (DRAF, menunggu CDR).

**Status**: DRAF, menunggu CDR. Catatan proses: `setup-plan.sh` gagal ("PyYAML is required to resolve preset template composition"), jadi templat `.specify/templates/plan-template.md` disalin manual. Preset `iconix-lapor` tidak menimpa templat plan.

## Summary

Warga mendaftar dari layar Masuk ke layar Daftar Akun dengan nama, nomor HP, alamat, dan kata sandi minimal 8 karakter, tanpa OTP. Aplikasi memeriksa kelengkapan isian dan panjang kata sandi, memeriksa koneksi, lalu mengirim ke `POST /auth/register`. Hasilnya dipetakan ke enam keadaan: berhasil, 4a, 5a, 6a, 6b, 6c.

Pendekatan teknisnya mengikuti `class-UC-01.puml` dan urutan `sequence-UC-01.puml`, dengan susunan FSD berikut:
- `pages/daftar` (`RegisterPage`) dan `pages/masuk` (kerangka `LoginPage` yang dibutuhkan UC-01);
- `features/register` (`RegistrationService`);
- `entities/user` (`User`, `Citizen`);
- `shared/api` (`ApiClient`, galat, mock);
- `shared/lib` (`NetworkStatus`);
- `shared/ui` (`Button`, `TextField`, `AppBar`), yang pertama kali dibuat di UC ini.

Tidak ada plugin Capacitor. Mock API dipakai sampai kontrak final tim web tersedia.

## Technical Context

**Language/Version**: TypeScript 6 (strict), Svelte 5 (runes), SvelteKit 3.2

**Primary Dependencies**:
- Sudah ada: `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `fallback: 'index.html'`, keluaran `dist/`), `@capacitor/core`, `@capacitor/android`.
- **Ditambah:** `@fontsource/bricolage-grotesque` dan `@fontsource/hanken-grotesk` (aset huruf lokal, design.md §3; bukan framework UI).
- **Tidak dipakai di UC-01:** `@capacitor/camera`, `@capacitor/geolocation`, `@capacitor/preferences` (sudah terpasang dari *scaffold*), dan kelas utilitas Tailwind (R-11).

**Storage**: tidak ada. Data pendaftaran hanya di memori (FR-010, NFR-06).

**Testing**: tanpa uji otomatis (constitution). Gerbangnya `npm run check` dan `npm run build`, ditambah pemeriksaan `grep` di `quickstart.md`. Black Box Testing dilakukan peneliti di perangkat Android fisik.

**Target Platform**: Android (APK lewat Capacitor 8, WebView). Pengembangan memakai `vite dev` di peramban.

**Project Type**: aplikasi mobile (SPA SvelteKit di dalam Capacitor) yang memakai REST API tim web.

**Performance Goals**: tidak ada target khusus di spec. Batas waktu permintaan 15 detik (R-07).

**Constraints**:
- FSD dengan impor hanya ke bawah dan lewat `index.ts` tanpa `export *`;
- token CSS, tanpa nilai warna atau ukuran mentah;
- area sentuh ≥ 44;
- teks UI berbahasa Indonesia, nama di kode berbahasa Inggris;
- HTTPS di mode `live`;
- tanpa log data pribadi.

**Scale/Scope**: 2 layar (Daftar Akun penuh, Masuk berupa kerangka), 3 komponen dasar, 1 *endpoint*.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Prinsip / batasan | Status | Bukti di plan |
|---|---|---|
| I. Satu UC satu spesifikasi | ✓ | Satu folder `specs/001-uc01-daftar-akun`. |
| II. Spec dulu, kode kemudian | ✓ | Semua perilaku ditelusuri ke FR-001 sampai FR-011. Hal di luar spec dijadikan temuan P-2 dan P-3 dan **tidak** diimplementasikan. |
| III. Rancangan ICONIX | ✓ | Robustness FIX (PDR-UC-01); sequence dan class FIX (CDR-UC-01). Nama kelas dan metode di kode = class diagram (tabel pemetaan). P-1 sudah diselaraskan ke class diagram dan diterima peneliti (CDR-UC-01, 2026-11-30). |
| IV. Peran dan kewenangan | ✓ | UC-01 hanya untuk Warga. Tidak ada tindakan status. |
| V. Andal di jaringan lemah | ✓ | 5a: pemeriksaan sebelum mengirim ditambah batas waktu 15 detik, dan isian tetap. Draf laporan tidak relevan di UC-01. |
| VI. Privasi dan keamanan | ✓ | HTTPS (`live`), kata sandi tidak disimpan, tanpa log nomor HP atau kata sandi (R-13). Tidak ada token di UC-01. |
| VII. Antarmuka konsisten | ✓ | `tokens.css` dan `shared/ui` dari design.md; area sentuh ≥ 44; teks Indonesia. |
| Stack: tanpa framework UI tambahan | ✓ | Hanya paket huruf `@fontsource/*`. Tailwind sudah ada sejak *scaffold* dan tidak dipakai komponen UC-01. |
| Backend: logika API tidak diduplikasi | ✓ | Keunikan nomor HP dari 409; tanpa pemeriksaan format nomor HP. |
| Kode HTTP 200/201, 401, 403, 409, 422 | ✓ untuk UC-01 | 201, 409, dan 422 ditangani. 401 dan 403 dipetakan ke `ApiError` di `client.ts`; tindakannya (kembali ke layar masuk, sembunyikan tindakan) ditambahkan UC yang memakai sesi (R-08). |
| Plugin Capacitor hanya bila dibutuhkan | ✓ | Tidak ada plugin dipakai (R-06). |
| FSD dan rute tipis | ✓ | Lihat Project Structure dan Pernyataan aturan lapisan. Navigasi antar-page dirangkai di rute (R-05). |
| Mock API | ✓ | `shared/api/mock` meniru `contracts/post-auth-register.md` dan bisa diganti lewat `VITE_API_MODE`. |

**Hasil gerbang:** lolos, dengan dua butir dicatat untuk CDR: P-1 (penyimpangan teknis dari class diagram) dan status DRAF sequence/class. Tidak ada pelanggaran constitution yang perlu dibenarkan di Complexity Tracking.

**Cek ulang setelah Fase 1:** `data-model.md`, `contracts/post-auth-register.md`, dan `quickstart.md` tidak menambah perilaku di luar spec. Hasilnya tetap lolos.

## Project Structure

### Documentation (this feature)

```text
specs/001-uc01-daftar-akun/
├── spec.md
├── robustness.puml           # FIX (PDR-UC-01)
├── robustness-notes.md
├── sequence-UC-01.puml       # DRAF (menunggu CDR)
├── class-UC-01.puml          # DRAF (menunggu CDR)
├── design-notes.md
├── plan.md                   # berkas ini
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── post-auth-register.md
├── checklists/requirements.md
└── tasks.md                  # dibuat /speckit-tasks
```

### Source Code (repository root)

```text
.env.example                                   # BARU  VITE_API_MODE, VITE_API_BASE_URL
vite.config.ts                                 # UBAH  files.routes = src/app/routes; alias #pages/#widgets/#features/#entities/#shared
package.json                                   # UBAH  + @fontsource/bricolage-grotesque, @fontsource/hanken-grotesk
src/
├── app/                                       # lapisan app
│   ├── routes/
│   │   ├── +layout.ts                         # PINDAH dari src/routes (ssr = false)
│   │   ├── +layout.svelte                     # PINDAH + UBAH: impor tokens.css dan huruf; DemoLinks dihapus
│   │   ├── +page.svelte                       # BARU  rute "/" → rangkai LoginPage (layar awal aplikasi)
│   │   ├── masuk/+page.svelte                 # BARU  rute "/masuk" → rangkai LoginPage
│   │   └── daftar/+page.svelte                # BARU  rute "/daftar" → rangkai RegisterPage
│   └── styles/
│       └── tokens.css                         # BARU  token design.md §2.2, §3, §4, §5, §11
├── pages/
│   ├── daftar/
│   │   ├── ui/RegisterPage.svelte             # BARU  RegisterPage
│   │   ├── model/navigation.ts                # BARU  open()
│   │   ├── config/messages.ts                 # BARU  teks 5a, 6a, 6c
│   │   └── index.ts                           # BARU  public API: RegisterPage, open
│   └── masuk/
│       ├── ui/LoginPage.svelte                # BARU  kerangka LoginPage untuk UC-01 (form masuk = UC-02)
│       ├── model/navigation.ts                # BARU  openAfterRegistration()
│       ├── config/messages.ts                 # BARU  "Akun berhasil dibuat. Silakan masuk."
│       └── index.ts                           # BARU  public API: LoginPage, openAfterRegistration
├── features/
│   └── register/
│       ├── model/registration-service.ts      # BARU  RegistrationService, registrationService
│       ├── model/registration-outcome.ts      # BARU  RegistrationOutcome, RegistrationOutcomeKind
│       └── index.ts                           # BARU  public API
├── entities/
│   └── user/
│       ├── model/user.ts                      # BARU  User (abstrak)
│       ├── model/citizen.ts                   # BARU  Citizen
│       ├── config/messages.ts                 # BARU  "Isian ini wajib diisi", "Kata sandi minimal 8 karakter"
│       └── index.ts                           # BARU  public API: User, Citizen
└── shared/
    ├── api/
    │   ├── client.ts                          # BARU  ApiClient, apiClient
    │   ├── errors.ts                          # BARU  ApiError, NetworkError, FieldError
    │   ├── types.ts                           # BARU  RegistrationField, CitizenRegistrationData, pemetaan kunci API
    │   ├── mock/register.ts                   # BARU  peniru POST /auth/register
    │   ├── mock/index.ts                      # BARU  pemilih handler mock
    │   └── index.ts                           # BARU  public API segmen api
    ├── config/
    │   ├── api.ts                             # BARU  API_BASE_URL, API_MODE, REQUEST_TIMEOUT_MS = 15000
    │   └── index.ts                           # BARU
    ├── lib/
    │   ├── network-status.ts                  # BARU  NetworkStatus, networkStatus
    │   └── index.ts                           # BARU
    └── ui/
        ├── Button/Button.svelte               # BARU  5 gaya
        ├── TextField/TextField.svelte         # BARU  Default/Fokus/Galat
        ├── AppBar/AppBar.svelte               # BARU  judul + kembali opsional
        └── index.ts                           # BARU  public API: Button, TextField, AppBar
DIHAPUS: src/routes/ (setelah dipindah): +page.svelte bawaan, demo/ (DemoLinks, playwright, uji e2e demo)
```

**Structure Decision**: satu proyek SPA SvelteKit dengan FSD di bawah `src/`. Lapisan `widgets` belum diperlukan di UC-01, jadi tidak dibuat folder kosong. `src/lib` bawaan SvelteKit (favicon dan alias `#lib`) dibiarkan dan tidak dipakai untuk kode baru. `src/app.html` tetap di tempatnya. Uji e2e bawaan `src/routes/page.svelte.e2e.ts` ikut dipindah ke `src/app/routes/`; uji itu hanya memeriksa ada `h1` di `/`, yang tetap terpenuhi oleh H1 "Masuk".

### Berkas per slice dan isinya

| Lapisan / slice | Berkas | Isi singkat |
|---|---|---|
| **app** | `routes/+layout.svelte` | Impor `../styles/tokens.css` dan huruf `@fontsource/*` (400, 600, 700, 800). Latar `--latar-kanvas`. `{@render children()}`. |
| app | `routes/+page.svelte`, `routes/masuk/+page.svelte` | `<LoginPage onOpenRegister={open} />`: `LoginPage` dari `#pages/masuk`, `open` dari `#pages/daftar`. |
| app | `routes/daftar/+page.svelte` | `<RegisterPage onRegistered={openAfterRegistration} />`: `RegisterPage` dari `#pages/daftar`, `openAfterRegistration` dari `#pages/masuk`. |
| app | `styles/tokens.css` | Variabel CSS design.md §11, ditambah ukuran tipografi §3 dan `--tebal-garis: 1px`, `--tebal-garis-fokus: 2px`, `--tinggi-sentuh: 44px`. **Satu-satunya** tempat nilai mentah. |
| **pages/daftar** | `ui/RegisterPage.svelte` | Kerangka pola Formulir (design.md §8): `AppBar` berjudul "Daftar Akun" tanpa tombol kembali, empat `TextField` (Nama, Nomor HP, Alamat, Kata sandi `type=password`), satu pesan umum (`role="alert"`), dan `Button` primer "Daftar". Fungsi internal: `showFieldErrors`, `showNetworkError`, `showPhoneRegistered`, `clearPassword`, `showApiValidationError`, `showRegistrationFailed`. |
| pages/daftar | `model/navigation.ts` | `open()` = `goto('/daftar')`. |
| **pages/masuk** | `ui/LoginPage.svelte` | Kerangka layar Masuk: H1 "Masuk", tempat pesan berhasil, dan `Button` gaya teks "Daftar Akun" yang memanggil prop `onOpenRegister`. Fungsi internal `showRegistrationSuccess()` dipanggil saat `page.state.registered === true`. **Form masuk dikerjakan UC-02.** |
| pages/masuk | `model/navigation.ts` | `openAfterRegistration()` = `goto('/masuk', { state: { registered: true } })`. |
| **features/register** | `model/registration-service.ts` | `class RegistrationService { register(citizen) }` dengan urutan sequence: `validate()` → `isOnline()` → `postRegistration()` → pemetaan galat ke `RegistrationOutcome`. |
| **entities/user** | `model/user.ts`, `model/citizen.ts` | `abstract class User {}`; `class Citizen extends User` dengan atribut `readonly`, `constructor`, dan `validate()`. |
| **shared/api** | `client.ts`, `errors.ts`, `types.ts`, `mock/*` | Lihat research R-03, R-04, R-08 sampai R-10 dan kontrak. |
| **shared/lib** | `network-status.ts` | `class NetworkStatus { isOnline() }` membaca `navigator.onLine`. |
| **shared/config** | `api.ts` | Membaca `import.meta.env.VITE_API_BASE_URL` dan `VITE_API_MODE`; konstanta batas waktu. |
| **shared/ui** | `Button`, `TextField`, `AppBar` | Lihat bagian Komponen. |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

Nama di kode **sama persis** dengan `class-UC-01.puml`. Kolom terakhir menunjukkan pesan asalnya di `sequence-UC-01.puml`.

| Kelas (stereotip) | Anggota di class diagram | Lapisan / slice / segmen | Berkas | Wujud di kode | Pesan sequence |
|---|---|---|---|---|---|
| `LoginPage` «boundary» | (kelas) | pages / masuk / ui | `src/pages/masuk/ui/LoginPage.svelte` | komponen Svelte | peserta `LP` |
| | `+ openAfterRegistration(): void` | pages / masuk / model | `src/pages/masuk/model/navigation.ts` | fungsi `openAfterRegistration()`, diekspor lewat `pages/masuk/index.ts`; dipanggil `RegisterPage` lewat prop `onRegistered` (R-05) | `RP -> LP : openAfterRegistration()` |
| | `+ showRegistrationSuccess(): void` | pages / masuk / ui | `LoginPage.svelte` | fungsi di `<script>` | `LP -> LP : showRegistrationSuccess()` |
| `RegisterPage` «boundary» | (kelas) | pages / daftar / ui | `src/pages/daftar/ui/RegisterPage.svelte` | komponen Svelte | peserta `RP` |
| | `+ open(): void` | pages / daftar / model | `src/pages/daftar/model/navigation.ts` | fungsi `open()`, diekspor lewat `pages/daftar/index.ts`; dipanggil `LoginPage` lewat prop `onOpenRegister` | `LP -> RP : open()` |
| | `+ showFieldErrors(fieldErrors)` | pages / daftar / ui | `RegisterPage.svelte` | fungsi di `<script>` | `RP -> RP : showFieldErrors(fieldErrors)` |
| | `+ showNetworkError()` | 〃 | 〃 | 〃 | `RP -> RP : showNetworkError()` |
| | `+ showPhoneRegistered()` | 〃 | 〃 | 〃 | `RP -> RP : showPhoneRegistered()` |
| | `+ clearPassword()` | 〃 | 〃 | 〃 | `RP -> RP : clearPassword()` |
| | `+ showApiValidationError(fieldErrors, message)` | 〃 | 〃 | 〃 | `RP -> RP : showApiValidationError(...)` |
| | `+ showRegistrationFailed()` | 〃 | 〃 | 〃 | `RP -> RP : showRegistrationFailed()` |
| `RegistrationService` «control» | `+ register(citizen: Citizen): Promise<RegistrationOutcome>` | features / register / model | `src/features/register/model/registration-service.ts` | metode kelas; instans `registrationService` diekspor lewat `features/register/index.ts` | `RP -> S : register(citizen)` |
| `User` «entity» | (abstrak) | entities / user / model | `src/entities/user/model/user.ts` | `abstract class User` | — (generalisasi) |
| `Citizen` «entity» | `+ {readOnly} name`, `phoneNumber`, `address`, `password` | entities / user / model | `src/entities/user/model/citizen.ts` | `readonly` publik; `implements CitizenRegistrationData` | — |
| | `+ Citizen(name, phoneNumber, address, password)` | 〃 | 〃 | `constructor` | `RP -> C : new Citizen(...)` |
| | `+ validate(): FieldError[]` | 〃 | 〃 | metode kelas | `S -> C : validate()` |
| `NetworkStatus` «utility» | `+ isOnline(): Promise<boolean>` | shared / lib | `src/shared/lib/network-status.ts` | metode kelas; instans `networkStatus` | `S -> N : isOnline()` |
| `ApiClient` «boundary» | `+ postRegistration(citizen: CitizenRegistrationData): Promise<void>` | shared / api | `src/shared/api/client.ts` | metode kelas; instans `apiClient` | `S -> API : postRegistration(citizen)` |
| `CitizenRegistrationData` «utility» (interface) | `+ {readOnly} name`, `phoneNumber`, `address`, `password` | shared / api | `src/shared/api/types.ts` | `export interface` | — (tipe parameter) |
| `FieldError` «utility» | `field`, `message` | shared / api | `src/shared/api/errors.ts` | `class FieldError` | balikan `C --> S : FieldError[]` |
| `RegistrationField` (enum) | `name`, `phoneNumber`, `address`, `password` | shared / api | `src/shared/api/types.ts` | `enum RegistrationField` | — |
| `ApiError` «utility» | `status`, `fieldErrors`, `message` | shared / api | `src/shared/api/errors.ts` | `class ApiError extends Error` | `API --> S : ApiError(...)` |
| `NetworkError` «utility» | — | shared / api | `src/shared/api/errors.ts` | `class NetworkError extends Error` | `API --> S : NetworkError` |
| `RegistrationOutcome` «utility» | `kind`, `fieldErrors`, `message` | features / register / model | `src/features/register/model/registration-outcome.ts` | `class RegistrationOutcome` | `S --> RP : RegistrationOutcome(...)` |
| `RegistrationOutcomeKind` (enum) | 6 nilai | features / register / model | 〃 | `enum RegistrationOutcomeKind` | — |

**Bukan kelas diagram, tetapi perlu ada sebagai penghubung** (bukan perilaku baru):
- `RegisterPage.svelte`: penangan tekan "Daftar" (`handleSubmit`) yang mewujudkan pesan aktor `A -> RP : tekan "Daftar"`. Isinya menghapus galat lama, `new Citizen(...)`, `registrationService.register(citizen)`, lalu memanggil salah satu fungsi `show*` atau `onRegistered()` sesuai `kind` (data-model.md).
- `LoginPage.svelte`: penangan tekan "Daftar Akun" yang mewujudkan `A -> LP : tekan "Daftar Akun"` dan memanggil `onOpenRegister()`.
- `shared/api/client.ts`: fungsi internal `request()` (R-08), dipakai `postRegistration`.
- `shared/api/types.ts`: `CitizenRegistrationData` dan pemetaan kunci API ↔ `RegistrationField` (R-03, R-09).

### Urutan panggilan (sama dengan `sequence-UC-01.puml`)

`LoginPage` (tekan "Daftar Akun") → `open()` → `RegisterPage` (tekan "Daftar") → `new Citizen(...)` → `registrationService.register(citizen)` → `citizen.validate()` → [4a] → `networkStatus.isOnline()` → [5a] → `apiClient.postRegistration(citizen)` → [5a `NetworkError` | 6a 409 | 6b 422 | 6c lainnya | 201] → `RegisterPage.show*` atau `openAfterRegistration()` → `LoginPage.showRegistrationSuccess()`.

## Komponen

| Komponen | Status | Dipakai di UC-01 | Dipakai ulang (rencana) |
|---|---|---|---|
| `shared/ui/Button` | **Baru** (UC-01). Gaya `primer`, `sekunder`, `garis`, `teks`, `bahaya`; keadaan ditekan dan nonaktif | `RegisterPage` (primer "Daftar"); `LoginPage` (teks "Daftar Akun") | UC-02 sampai UC-10 |
| `shared/ui/TextField` | **Baru** (UC-01). Default, Fokus, Galat; label; pesan galat di bawah kotak; `aria-invalid` | `RegisterPage` (4 isian) | UC-02 (Masuk), UC-03 (keterangan) |
| `shared/ui/AppBar` | **Baru** (UC-01). Judul H2; tombol kembali opsional (`onBack`) | `RegisterPage` (judul saja) | UC-03, UC-05, UC-08 |
| `app/styles/tokens.css` | **Baru** (UC-01) | semua komponen | semua UC |
| Komponen yang dipakai ulang dari UC lain | — | tidak ada (UC-01 adalah UC pertama) | — |

## Pernyataan aturan lapisan FSD

Tidak ada impor dalam rencana ini yang melanggar aturan lapisan.

| Pengimpor | Yang diimpor | Arah | Lewat |
|---|---|---|---|
| `app/routes/*` | `#pages/masuk`, `#pages/daftar` | app → pages ✓ | `index.ts` |
| `pages/daftar` | `#features/register`, `#entities/user`, `#shared/ui`, `#shared/api` (tipe `FieldError`) | pages → features/entities/shared ✓ | `index.ts` |
| `pages/masuk` | `#shared/ui`, `$app/state`, `$app/navigation` (SvelteKit, bukan lapisan app) | pages → shared ✓ | `index.ts` |
| `features/register` | `#entities/user`, `#shared/api`, `#shared/lib` | features → entities/shared ✓ | `index.ts` |
| `entities/user` | `#shared/api` (`FieldError`, `RegistrationField`) | entities → shared ✓ | `index.ts` |
| `shared/api` | `shared/config` (relatif, satu lapisan tanpa slice) | shared → shared ✓ | relatif |

- **Tidak ada impor antar-page.** Navigasi `LoginPage ↔ RegisterPage` dirangkai di `app/routes` lewat prop (R-05).
- **Tidak ada impor antar-entity**, jadi notasi `@x` belum diperlukan di UC-01.
- **`shared` tidak mengimpor `entities`.** `ApiClient` memakai interface `CitizenRegistrationData` (R-03).
- **Tidak ada `export *`**; setiap `index.ts` mengekspor nama satu per satu.
- Pemeriksaan otomatis memakai perintah `grep` di `quickstart.md`.

## Temuan plan (bahan CDR)

| Kode | Temuan | Usulan |
|---|---|---|
| P-1 | **Selesai: diselaraskan ke diagram dan diterima peneliti (CDR-UC-01, 2026-11-30; design-notes.md §7).** Semula ada dua penyimpangan teknis dari `class-UC-01.puml` karena aturan FSD: (a) parameter `ApiClient.postRegistration` bertipe `CitizenRegistrationData` (shared), bukan `Citizen`; (b) atribut `Citizen` `readonly` publik, bukan `-` privat. | Perbarui `class-UC-01.puml` dan `class-model.puml` saat CDR: tambahkan `CitizenRegistrationData` «utility» dan relasi `Citizen ..|> CitizenRegistrationData`, lalu ubah visibilitas atribut menjadi `+ {readOnly}`. Atau peneliti menerima penyimpangan ini dan mencatatnya. |
| P-2 | Spec tidak mengatur apa yang terjadi bila Daftar ditekan lagi saat pengiriman masih berjalan (kirim ganda), atau apakah ada indikator memuat. | **Temuan untuk /speckit-clarify.** Sampai dijawab, tombol tidak dinonaktifkan dan tidak ada indikator memuat. |
| P-3 | `AppBar` di design.md §7.1 memiliki tombol kembali, tetapi spec UC-01 tidak mengatur kembali dari layar Daftar Akun ke layar Masuk. | **Temuan untuk /speckit-clarify.** Sementara `AppBar` dipakai tanpa tombol kembali. Tombol kembali bawaan Android tetap bekerja sebagai navigasi riwayat WebView. |
| P-4 | Layar awal aplikasi (`/`) dan isi penuh layar Masuk adalah wewenang UC-02. UC-01 hanya membuat kerangka `LoginPage` (H1, pesan berhasil, tombol "Daftar Akun"). | Catat di UC-02: `LoginPage` diperluas, bukan dibuat ulang. |
| P-5 | Butir dari design-notes yang masih terbuka: D-1 (rincian langkah 5), D-2 (letak kata sandi), D-3 (bentuk 422). | D-3 diatasi sementara oleh R-10. D-1 dan D-2 diputuskan peneliti saat CDR. |
| P-6 | Kata sandi yang hanya berisi spasi (misalnya 8 spasi) lolos pemeriksaan klien, sesuai jawaban clarify. | Tidak ada perubahan. Disebut agar peneliti sadar saat menyusun kasus BBT. |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.
