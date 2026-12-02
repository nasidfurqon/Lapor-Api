# Implementation Plan: UC-02 · Masuk ke aplikasi

**Branch**: `nasidfurqon/login` (folder fitur `specs/002-uc02-masuk`) | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: `specs/002-uc02-masuk/spec.md`, dengan batasan teknis `sequence-UC-02.puml` dan `class-UC-02.puml` (DRAF, menunggu CDR) serta keputusan desain D-1, D-2, D-4, D-8 (`design-notes.md`).

**Status**: Lolos CDR (CDR-UC-02, 2026-11-30). Temuan P-1 sampai P-5 diputuskan peneliti sesuai usulan (lihat Temuan plan).

## Summary

Warga, Petugas Polres, dan Petugas Instansi masuk dengan nomor HP dan kata sandi. Aplikasi memeriksa isian kosong, memeriksa koneksi, lalu memanggil `POST /auth/login`. Balikan dipetakan ke 2a, 3a, 4a (401), 4b (423), 4c (403 atau peran admin), 4d (lainnya / peran tidak dikenal), atau berhasil. Bila berhasil, token dan peran disimpan aman, lalu Beranda Warga atau Daftar Tugas dibuka. Saat aplikasi dibuka, sesi tersimpan dipulihkan; 401 pada permintaan bertoken menghapus sesi dan kembali ke layar Masuk.

Susunan FSD mengikuti `class-UC-02.puml` dan urutan `sequence-UC-02.puml`:
- `pages/masuk` (`LoginPage`, diperluas dari UC-01), `pages/beranda` (`CitizenHomePage`, kerangka), `pages/tugas` (`TaskListPage`, kerangka);
- `features/login` (`AuthService`, `LoginCredentials`, `LoginOutcome`);
- `entities/user` (`Session`);
- `shared/api` (`ApiClient` diperluas, `UserRole`, `LoginRequestData`, `LoginResult`, mock login);
- `shared/lib` (`SecureStorage`, `SessionData`);
- `app/providers` (instans `authService` yang dirangkai dengan navigasi halaman).

Satu plugin baru: `@aparajita/capacitor-secure-storage` (R-01).

## Technical Context

**Language/Version**: TypeScript 6 (strict), Svelte 5 (runes), SvelteKit 3

**Primary Dependencies**:
- Sudah ada: `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `fallback: 'index.html'`), `@capacitor/core` dan `@capacitor/android` 8.6.
- **Ditambah:** `@aparajita/capacitor-secure-storage@^8.0.1` (penyimpanan aman token di Android, R-01). Bukan framework UI.
- Tidak dipakai: `@capacitor/preferences` (tidak terenkripsi), `localStorage`/`sessionStorage`.

**Storage**: token dan peran di Android KeyStore + SharedPreferences terenkripsi lewat plugin; di web hanya memori (R-02). Kata sandi tidak disimpan.

**Testing**: tanpa uji otomatis (constitution). Gerbang: `npm run check`, `npm run build`, `grep` di `quickstart.md`. BBT oleh peneliti di perangkat Android fisik.

**Target Platform**: Android (Capacitor 8, WebView); pengembangan di peramban (`vite dev`).

**Project Type**: aplikasi mobile (SPA SvelteKit di Capacitor) yang memakai REST API tim web.

**Performance Goals**: tidak ada target di spec. Batas waktu permintaan 15 detik (R-07 UC-01).

**Constraints**: FSD (impor ke bawah, lewat `index.ts`, tanpa `export *`); token CSS; area sentuh ≥ 44; teks UI Indonesia, kode Inggris; HTTPS di mode `live`; tanpa log nomor HP, kata sandi, atau token.

**Scale/Scope**: 1 layar penuh (Masuk), 2 layar kerangka (Beranda Warga, Daftar Tugas), 1 *endpoint*, 1 plugin.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Prinsip / batasan | Status | Bukti di plan |
|---|---|---|
| I. Satu UC satu spesifikasi | ✓ | Satu folder `specs/002-uc02-masuk`. |
| II. Spec dulu, kode kemudian | ✓ | Setiap perilaku ditelusuri ke FR-001 sampai FR-011. Hal di luar spec (penjaga peran, nama di sesi, kegagalan penyimpanan) dijadikan temuan P-3, P-4, P-5. |
| III. Rancangan ICONIX | ✓ | Robustness FIX (PDR-UC-02); sequence dan class FIX (CDR-UC-02). Nama kelas/metode di kode = class diagram (tabel pemetaan). P-1 sudah diselaraskan ke diagram (design-notes.md §7). |
| IV. Peran dan kewenangan | ✓ | Admin ditolak dua lapis (403 dan `checkRole`); token admin tidak disimpan (FR-003a). Tidak ada tindakan status. |
| V. Andal di jaringan lemah | ✓ | 3a: pemeriksaan sebelum mengirim + batas waktu 15 detik; isian tetap. |
| VI. Privasi dan keamanan | ✓ | Token di penyimpanan aman (R-01); bukan `localStorage` (R-02); kata sandi tidak disimpan; tanpa log (R-14); HTTPS di `live`. |
| VII. Antarmuka konsisten | ✓ | `TextField`, `Button`, `AppBar` dari `shared/ui`; token CSS; teks Indonesia. |
| Stack: tanpa framework UI tambahan | ✓ | Hanya plugin Capacitor penyimpanan aman. |
| Backend: logika API tidak diduplikasi | ✓ | Pemeriksaan kredensial, status akun, peran di API; aplikasi hanya memetakan balikan. `checkRole` adalah lapis pertahanan yang diminta spec (FR-003a), bukan duplikasi. |
| Kode HTTP 200/201, 401, 403, 409, 422 | ✓ dengan catatan | 200, 401, 403 ditangani. **423** dipakai untuk 4b atas keputusan D-2 dan harus disepakati tim web (kontrak). 401 global untuk \*a ditangani di `client.ts`. |
| Plugin Capacitor hanya bila dibutuhkan | ✓ | Plugin dipasang karena langkah 5 dan NFR-06 membutuhkannya. |
| FSD dan rute tipis | ✓ | Lihat Pernyataan aturan lapisan. Rute hanya merangkai; `restoreSession()` dipanggil dari tata letak akar (R-06). |
| Mock API | ✓ | `shared/api/mock/login.ts` meniru `contracts/post-auth-login.md`. |

**Hasil gerbang:** lolos. Tidak ada pelanggaran yang perlu dibenarkan di Complexity Tracking. Butir untuk CDR: P-1 dan status DRAF sequence/class.

**Cek ulang setelah Fase 1:** `data-model.md`, `contracts/post-auth-login.md`, dan `quickstart.md` tidak menambah perilaku di luar spec. Tetap lolos.

## Project Structure

### Documentation (this feature)

```text
specs/002-uc02-masuk/
├── spec.md
├── robustness.puml           # FIX (PDR-UC-02)
├── robustness-notes.md
├── sequence-UC-02.puml       # FIX (CDR-UC-02)
├── class-UC-02.puml          # FIX (CDR-UC-02)
├── design-notes.md
├── plan.md                   # berkas ini
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/post-auth-login.md
├── checklists/requirements.md
└── tasks.md                  # dibuat /speckit-tasks
```

### Source Code (repository root)

```text
package.json                                   # UBAH  + @aparajita/capacitor-secure-storage
src/
├── app.d.ts                                   # UBAH  App.PageState + sessionExpired?: boolean
├── app/
│   ├── providers/
│   │   └── auth.ts                            # BARU  authService = new AuthService({ loginPage, citizenHomePage, taskListPage })
│   └── routes/
│       ├── +layout.svelte                     # UBAH  onMount → authService.restoreSession()
│       ├── +layout.ts                         # TETAP ssr = false
│       ├── +page.svelte                       # UBAH  layar kosong (tidak lagi merangkai LoginPage)
│       ├── masuk/+page.svelte                 # UBAH  + onLogin={(c) => authService.login(c)}
│       ├── beranda/+page.svelte               # BARU  rangkai CitizenHomePage
│       └── tugas/+page.svelte                 # BARU  rangkai TaskListPage
├── pages/
│   ├── masuk/
│   │   ├── ui/LoginPage.svelte                # UBAH  formulir masuk + fungsi show*/clearPassword
│   │   ├── model/navigation.ts                # UBAH  + open(), openAfterSessionExpired()
│   │   ├── config/messages.ts                 # UBAH  + teks 3a, 4a, 4b, 4c, 4d, *a
│   │   └── index.ts                           # UBAH  + open, openAfterSessionExpired
│   ├── beranda/
│   │   ├── ui/CitizenHomePage.svelte          # BARU  kerangka: AppBar "Beranda Warga"
│   │   ├── model/navigation.ts                # BARU  open()
│   │   └── index.ts                           # BARU
│   └── tugas/
│       ├── ui/TaskListPage.svelte             # BARU  kerangka: AppBar "Daftar Tugas"
│       ├── model/navigation.ts                # BARU  open()
│       └── index.ts                           # BARU
├── features/
│   └── login/
│       ├── model/auth-service.ts              # BARU  AuthService, AuthPages
│       ├── model/login-credentials.ts         # BARU  LoginCredentials
│       ├── model/login-outcome.ts             # BARU  LoginOutcome, LoginOutcomeKind
│       └── index.ts                           # BARU  public API
├── entities/
│   └── user/
│       ├── model/session.ts                   # BARU  Session
│       └── index.ts                           # UBAH  + Session, REQUIRED_FIELD_MESSAGE
└── shared/
    ├── api/
    │   ├── client.ts                          # UBAH  + postLogin, setTokenProvider, setUnauthorizedHandler; 401 global
    │   ├── types.ts                           # UBAH  + UserRole, LoginRequestData, LoginResult, pemetaan peran
    │   ├── mock/login.ts                      # BARU  peniru POST /auth/login
    │   ├── mock/index.ts                      # UBAH  + rute mock /auth/login
    │   └── index.ts                           # UBAH  + ekspor baru
    └── lib/
        ├── secure-storage.ts                  # BARU  SecureStorage, secureStorage, SessionData
        └── index.ts                           # UBAH  + ekspor baru
```

**Structure Decision**: tetap satu proyek SPA SvelteKit dengan FSD di `src/`. `widgets` belum diperlukan. Segmen `app/providers` dipakai untuk satu-satunya instans `AuthService`, karena hanya lapisan app yang boleh mengimpor `pages` dan `features` sekaligus (R-05).

### Berkas per slice dan isinya

| Lapisan / slice | Berkas | Isi singkat |
|---|---|---|
| **app** | `providers/auth.ts` | `export const authService = new AuthService({ loginPage: { open, openAfterSessionExpired }, citizenHomePage: { open: openCitizenHome }, taskListPage: { open: openTaskList } })` dengan fungsi dari `#pages/masuk`, `#pages/beranda`, `#pages/tugas`. |
| app | `routes/+layout.svelte` | Tambah `onMount(() => { void authService.restoreSession(); })`. Sisanya tetap (token CSS, huruf). |
| app | `routes/+page.svelte` | Kosong (tanpa komponen). `restoreSession()` yang memilih layar (R-06). |
| app | `routes/masuk/+page.svelte` | `<LoginPage onOpenRegister={openRegister} onLogin={(credentials) => authService.login(credentials)} />` (`open` dari `#pages/daftar` diimpor sebagai `openRegister`). |
| app | `routes/beranda/+page.svelte`, `routes/tugas/+page.svelte` | `<CitizenHomePage />`, `<TaskListPage />`. |
| **pages/masuk** | `ui/LoginPage.svelte` | Pola Formulir (design.md §8): H1 "Masuk", kotak pesan umum (`role="alert"`), pesan berhasil daftar (UC-01, `role="status"`), `TextField` Nomor HP (`type="tel"`) dan Kata sandi (`type="password"`), `Button` primer "Masuk", `Button` teks "Daftar Akun". Fungsi di `<script>`: `showFieldErrors`, `showNetworkError`, `showInvalidCredentials`, `showAccountDisabled`, `showAdminRejected`, `showLoginFailed`, `clearPassword`, `showSessionExpired`, `showRegistrationSuccess` (UC-01). Membaca `page.state.sessionExpired` → `showSessionExpired()`. |
| pages/masuk | `model/navigation.ts` | `open()` = `goto('/masuk')`; `openAfterSessionExpired()` = `goto('/masuk', { state: { sessionExpired: true } })`; `openAfterRegistration()` tetap. |
| pages/masuk | `config/messages.ts` | Teks 3a, 4a, 4b, 4c, 4d, \*a dari spec (Clarifications). |
| **pages/beranda**, **pages/tugas** | `ui/*.svelte`, `model/navigation.ts` | Kerangka `AppBar` berjudul saja (R-11); `open()` = `goto('/beranda')` / `goto('/tugas')`. |
| **features/login** | `model/auth-service.ts` | `class AuthService` dengan konstruktor `(pages: AuthPages)`, atribut privat `currentSession`, dan metode sesuai class diagram (lihat Urutan panggilan). |
| features/login | `model/login-credentials.ts`, `model/login-outcome.ts` | Lihat `data-model.md`. |
| **entities/user** | `model/session.ts` | `class Session implements SessionData { constructor(readonly token: string, readonly role: UserRole) }`. |
| **shared/api** | `client.ts`, `types.ts`, `mock/login.ts` | R-07 sampai R-09 dan kontrak. |
| **shared/lib** | `secure-storage.ts` | Plugin di native, memori di web (R-01 sampai R-03). |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

Nama di kode **sama persis** dengan `class-UC-02.puml`. Kolom terakhir menunjukkan pesan asal di `sequence-UC-02.puml`.

| Kelas (stereotip) | Anggota di class diagram | Lapisan / slice / segmen | Berkas | Wujud di kode | Pesan sequence |
|---|---|---|---|---|---|
| `LoginPage` «boundary» | (kelas) | pages / masuk / ui | `src/pages/masuk/ui/LoginPage.svelte` | komponen Svelte | peserta `LP` |
| | `+ open(): void` | pages / masuk / model | `src/pages/masuk/model/navigation.ts` | fungsi `open()`, diekspor lewat `index.ts`; dirangkai ke `AuthPages.loginPage` di `app/providers/auth.ts` | `S -> LP : open()` |
| | `+ openAfterSessionExpired(): void` | 〃 | 〃 | fungsi `openAfterSessionExpired()` | `S -> LP : openAfterSessionExpired()` |
| | `+ showFieldErrors(fieldErrors: FieldError[]): void` | pages / masuk / ui | `LoginPage.svelte` | fungsi di `<script>` | `LP -> LP : showFieldErrors(fieldErrors)` |
| | `+ showNetworkError(): void` | 〃 | 〃 | 〃 | `LP -> LP : showNetworkError()` |
| | `+ showInvalidCredentials(): void` | 〃 | 〃 | 〃 | `LP -> LP : showInvalidCredentials()` |
| | `+ showAccountDisabled(): void` | 〃 | 〃 | 〃 | `LP -> LP : showAccountDisabled()` |
| | `+ showAdminRejected(): void` | 〃 | 〃 | 〃 | `LP -> LP : showAdminRejected()` |
| | `+ showLoginFailed(): void` | 〃 | 〃 | 〃 | `LP -> LP : showLoginFailed()` |
| | `+ clearPassword(): void` | 〃 | 〃 | 〃 | `LP -> LP : clearPassword()` |
| | `+ showSessionExpired(): void` | 〃 | 〃 | 〃 | `LP -> LP : showSessionExpired()` |
| | `+ openAfterRegistration()`, `+ showRegistrationSuccess()` | (UC-01, tetap) | `navigation.ts`, `LoginPage.svelte` | tidak berubah | sequence UC-01 |
| `CitizenHomePage` «boundary» | (kelas) | pages / beranda / ui | `src/pages/beranda/ui/CitizenHomePage.svelte` | komponen Svelte | peserta `CH` |
| | `+ open(): void` | pages / beranda / model | `src/pages/beranda/model/navigation.ts` | fungsi `open()`; dirangkai ke `AuthPages.citizenHomePage` | `S -> CH : open()` |
| `TaskListPage` «boundary» | (kelas) | pages / tugas / ui | `src/pages/tugas/ui/TaskListPage.svelte` | komponen Svelte | peserta `TL` |
| | `+ open(): void` | pages / tugas / model | `src/pages/tugas/model/navigation.ts` | fungsi `open()`; dirangkai ke `AuthPages.taskListPage` | `S -> TL : open()` |
| `ApiClient` «boundary» | `+ postLogin(credentials: LoginRequestData): Promise<LoginResult>` | shared / api | `src/shared/api/client.ts` | metode kelas; instans `apiClient` | `S -> API : postLogin(credentials)` |
| | `+ setTokenProvider(provider: () => string \| null): void` | 〃 | 〃 | metode kelas (mengganti field privat UC-01) | `S -> API : setTokenProvider(tokenProvider)` |
| | `+ setUnauthorizedHandler(handler: () => void): void` | 〃 | 〃 | metode kelas; dipanggil `request()` saat 401 selain `/auth/login` | `S -> API : setUnauthorizedHandler(...)`; `API -> S : handleSessionExpired()` |
| | `+ postRegistration(...)` | (UC-01, tetap) | 〃 | tidak berubah | sequence UC-01 |
| `AuthService` «control» | (kelas) | features / login / model | `src/features/login/model/auth-service.ts` | `class AuthService`; instans dibuat di `src/app/providers/auth.ts` | peserta `S` |
| | `- currentSession: Session \| null` | 〃 | 〃 | field privat | catatan `currentSession = …` |
| | `+ AuthService(pages: AuthPages)` | 〃 | 〃 | `constructor`; dipanggil sekali di `src/app/providers/auth.ts` | `note over S` (revisi P-1) |
| `AuthPages` «utility» (interface) | `loginPage`, `citizenHomePage`, `taskListPage` | features / login / model | `src/features/login/model/auth-service.ts` | `export interface` | — (tipe parameter) |
| `PageNavigation`, `LoginPageNavigation` «utility» (interface) | `+ open()`, `+ openAfterSessionExpired()` | 〃 | 〃 | `export interface`; dipenuhi fungsi navigasi `pages/*` | `S -> LP/CH/TL : open()`, `S -> LP : openAfterSessionExpired()` |
| | `+ restoreSession(): Promise<void>` | 〃 | 〃 | metode; dipanggil `+layout.svelte` | `[-> S : restoreSession()` |
| | `+ login(credentials: LoginCredentials): Promise<LoginOutcome>` | 〃 | 〃 | metode; dipanggil `LoginPage` lewat prop `onLogin` | `LP -> S : login(credentials)` |
| | `+ checkRole(role: UserRole \| null): LoginOutcomeKind` | 〃 | 〃 | metode | `S -> S : checkRole(role)` |
| | `+ openHome(session: Session): void` | 〃 | 〃 | metode | `S -> S : openHome(session)` |
| | `+ handleSessionExpired(): Promise<void>` | 〃 | 〃 | metode; didaftarkan lewat `setUnauthorizedHandler` | `API -> S : handleSessionExpired()` |
| `Session` «entity» | `+ {readOnly} token: string`, `role: UserRole` | entities / user / model | `src/entities/user/model/session.ts` | `readonly` publik; `implements SessionData` | — |
| | `+ Session(token, role)` | 〃 | 〃 | `constructor` | `S -> SS : new Session(token, role)` |
| `User` «entity» | (abstrak) | entities / user / model | `src/entities/user/model/user.ts` | tetap (UC-01) | — (asosiasi konseptual, D-8) |
| `UserRole` (enum) | `citizen`, `policeOfficer`, `agencyOfficer`, `admin` | shared / api | `src/shared/api/types.ts` | `enum UserRole` | — |
| `LoginCredentials` «utility» | `+ {readOnly} phoneNumber`, `password` | features / login / model | `src/features/login/model/login-credentials.ts` | `readonly` publik; `implements LoginRequestData` | — |
| | `+ LoginCredentials(phoneNumber, password)` | 〃 | 〃 | `constructor` | `LP -> LC : new LoginCredentials(...)` |
| | `+ validate(): FieldError[]` | 〃 | 〃 | metode | `S -> LC : validate()` |
| `LoginRequestData` «utility» (interface) | `phoneNumber`, `password` | shared / api | `src/shared/api/types.ts` | `export interface` | — (tipe parameter) |
| `SessionData` «utility» (interface) | `token`, `role` | shared / lib | `src/shared/lib/secure-storage.ts` | `export interface` | balikan `ST --> S : SessionData \| null` |
| `SecureStorage` «utility» | `+ loadSession(): Promise<SessionData \| null>` | shared / lib | `src/shared/lib/secure-storage.ts` | metode kelas; instans `secureStorage` | `S -> ST : loadSession()` |
| | `+ saveSession(session: SessionData): Promise<void>` | 〃 | 〃 | 〃 | `S -> ST : saveSession(session)` |
| | `+ clearSession(): Promise<void>` | 〃 | 〃 | 〃 | `S -> ST : clearSession()` |
| `LoginResult` «utility» | `token`, `role` | shared / api | `src/shared/api/types.ts` | `class LoginResult` | `API --> S : LoginResult(token, role)` |
| `LoginOutcome` «utility» | `kind`, `fieldErrors` | features / login / model | `src/features/login/model/login-outcome.ts` | `class LoginOutcome` | `S --> LP : LoginOutcome(...)` |
| `LoginOutcomeKind` (enum) | 7 nilai | 〃 | 〃 | `enum LoginOutcomeKind` | — |
| `NetworkStatus`, `FieldError`, `RegistrationField`, `ApiError`, `NetworkError` | (UC-01) | shared | berkas UC-01 | tidak berubah | `S -> N : isOnline()`, `API --> S : NetworkError / ApiError(...)` |
| `AccountPage` «boundary» (revisi FR-012–FR-014) | (kelas) | pages / akun / ui | `src/pages/akun/ui/AccountPage.svelte` | komponen Svelte | peserta `AP` |
| | `+ open()`, `showLoading()`, `showProfile(profile)`, `showLoadFailed()` | pages / akun / model | `src/pages/akun/model/account-page.svelte.ts` | objek `accountPage` + `$state` `accountView`; dirangkai di `app/providers/profile.ts` | `PS -> AP : …` |
| `LogoutDialog` «boundary» (dari UC-04, dipindah D-13) | `+ open()`, `+ close()` | pages / akun / model, ui | `src/pages/akun/model/logout-dialog.svelte.ts`, `src/pages/akun/ui/LogoutDialog.svelte` | dipindah dari `pages/beranda-warga` | `AP -> LD : open()`, `LD -> LD : close()` |
| `ProfileService` «control» | `+ ProfileService(pages, api)`, `+ openAccount()`, `+ loadProfile()` | features / view-profile / model | `src/features/view-profile/model/profile-service.ts` | kelas; instans `profileService` di `app/providers/profile.ts` | `CH/TL -> PS : openAccount()`, `AP -> PS : loadProfile()` |
| `ProfilePages` «utility» | `accountPage` | features / view-profile / model | `src/features/view-profile/model/profile-pages.ts` | interface `ProfilePages`, `AccountPageView` | — |
| `UserProfile` «entity» (D-11) | atribut + `{static} fromData(data)` | entities / user / model | `src/entities/user/model/user-profile.ts` | kelas, hanya di memori | `PS -> UP : UserProfile.fromData(data)` |
| `UserProfileData` «utility» | 5 field | shared / api | `src/shared/api/types.ts` | interface | balikan `getCurrentUser()` |
| `ApiClient` «boundary» | `+ getCurrentUser(): Promise<UserProfileData>` | shared / api | `src/shared/api/client.ts`; mock `src/shared/api/mock/login.ts` (`mockProfileOf`) | `GET /api/auth/me` (D-12) | `PS -> API : getCurrentUser()` |
| (UI, bukan kelas) | tab Akun | shared / ui | `src/shared/ui/BottomNav/BottomNav.svelte` (prop `onAccount`); dipasang di Beranda, Riwayat, Notifikasi, Daftar Tugas | — | `CH/TL -> PS : openAccount()` |
| (rute) | `/akun` | app / routes | `src/app/routes/akun/+page.svelte` | **satu rute bersama** Warga dan Petugas (pola `/notifikasi`), menggantikan usulan `(warga)/akun` + `(petugas)/akun` di design-notes §9.7 | — |

**Revisi P-1 (diterima saat CDR):** `+ AuthService(pages: AuthPages)` dan interface `AuthPages`, `PageNavigation`, `LoginPageNavigation` «utility» kini ada di `class-UC-02.puml`. Ketiganya ditulis di `src/features/login/model/auth-service.ts` sebagai `export interface`; fungsi `open`/`openAfterSessionExpired` dari `pages/*` memenuhinya saat dirangkai di `src/app/providers/auth.ts`.

**Bukan kelas diagram, tetapi perlu ada sebagai penghubung** (bukan perilaku baru):
- `LoginPage.svelte`: penangan tekan "Masuk" (`handleSubmit`) yang mewujudkan `A -> LP : tekan "Masuk"`: hapus pesan lama → `new LoginCredentials(phoneNumber, password)` → `await onLogin(credentials)` → panggil `show*`/`clearPassword` sesuai `kind` (`data-model.md`). Prop `onLogin` dan `onOpenRegister` dirangkai rute.
- `app/providers/auth.ts`: pembuatan instans `authService`.
- `shared/api/types.ts`: pemetaan nilai peran API ↔ `UserRole` (R-08).
- `shared/api/client.ts`: `request()` internal (UC-01) diperluas dengan pemasangan token dan pemeriksaan 401.

### Urutan panggilan (sama dengan `sequence-UC-02.puml`)

- **PL:** `+layout.svelte` → `authService.restoreSession()` → `apiClient.setTokenProvider(...)` → `apiClient.setUnauthorizedHandler(() => this.handleSessionExpired())` → `secureStorage.loadSession()` → [`null`: `pages.loginPage.open()`] / [data: `new Session(token, role)`, `currentSession = session`, `openHome(session)`].
- **Masuk:** `LoginPage` (tekan "Masuk") → `new LoginCredentials(...)` → `authService.login(credentials)` → `credentials.validate()` → [2a] → `networkStatus.isOnline()` → [3a] → `apiClient.postLogin(credentials)` → [3a `NetworkError` | 4a 401 | 4b 423 | 4c 403 | 4d lainnya | 200] → `checkRole(role)` → [4c admin | 4d `null`] → `new Session(token, role)` → `secureStorage.saveSession(session)` → `currentSession = session` → `openHome(session)` → `pages.citizenHomePage.open()` / `pages.taskListPage.open()` → `LoginOutcome(success)`.
- **\*a:** `request()` menerima 401 (bukan `/auth/login`) → *handler* → `authService.handleSessionExpired()` → `secureStorage.clearSession()` → `currentSession = null` → `pages.loginPage.openAfterSessionExpired()` → `LoginPage.showSessionExpired()`.

## Komponen

| Komponen | Status | Dipakai di UC-02 |
|---|---|---|
| `shared/ui/TextField` | **Dipakai ulang** (UC-01) | Nomor HP, Kata sandi (galat 2a lewat prop `error`) |
| `shared/ui/Button` | **Dipakai ulang** (UC-01) | primer "Masuk"; teks "Daftar Akun" |
| `shared/ui/AppBar` | **Dipakai ulang** (UC-01) | judul kerangka Beranda Warga dan Daftar Tugas |
| `app/styles/tokens.css` | **Dipakai ulang** (UC-01) | semua layar |
| `shared/lib/NetworkStatus` | **Dipakai ulang** (UC-01) | 3a |
| `shared/api/ApiClient`, `ApiError`, `NetworkError`, `FieldError`, `RegistrationField` | **Dipakai ulang**, `ApiClient` diperluas | permintaan masuk, 401 global |
| `entities/user` pesan "Isian ini wajib diisi" | **Dipakai ulang**, diekspor lewat `index.ts` | `LoginCredentials.validate()` |
| Komponen baru di `shared/ui` | tidak ada | — |

## Pernyataan aturan lapisan FSD

Tidak ada impor dalam rencana ini yang melanggar aturan lapisan.

| Pengimpor | Yang diimpor | Arah | Lewat |
|---|---|---|---|
| `app/providers/auth.ts` | `#features/login`, `#pages/masuk`, `#pages/beranda`, `#pages/tugas` | app → features/pages ✓ | `index.ts` |
| `app/routes/*` | `#pages/*`, `../providers/auth` (dalam lapisan app) | app → pages ✓ | `index.ts` |
| `pages/masuk` | `#features/login` (`LoginCredentials`, `LoginOutcome`, `LoginOutcomeKind`), `#shared/ui`, `#shared/api` (tipe `FieldError`, `RegistrationField`) | pages → features/shared ✓ | `index.ts` |
| `pages/beranda`, `pages/tugas` | `#shared/ui` | pages → shared ✓ | `index.ts` |
| `features/login` | `#entities/user` (`Session`, `REQUIRED_FIELD_MESSAGE`), `#shared/api`, `#shared/lib` | features → entities/shared ✓ | `index.ts` |
| `entities/user` | `#shared/api` (`UserRole`, `FieldError`), `#shared/lib` (tipe `SessionData`) | entities → shared ✓ | `index.ts` |
| `shared/lib/secure-storage.ts` | `@aparajita/capacitor-secure-storage`, `@capacitor/core`, `../api` (tipe `UserRole`) | shared → pustaka/shared ✓ | relatif dalam shared |
| `shared/api` | `shared/config` | shared → shared ✓ | relatif |

- **`features/login` tidak mengimpor `pages`.** Navigasi halaman disuntikkan lewat konstruktor dari lapisan app (R-05).
- **Tidak ada impor antar-page** dan **tidak ada impor antar-entity** (notasi `@x` belum perlu).
- **`shared` tidak mengimpor `entities`/`features`.** `ApiClient` memakai `LoginRequestData`, `SecureStorage` memakai `SessionData`; `ApiClient` memanggil `AuthService` hanya lewat *handler* terdaftar.
- **Tidak ada `export *`.** Pemeriksaan memakai `grep` di `quickstart.md`.

## Temuan plan (bahan CDR)

| Kode | Temuan | Usulan |
|---|---|---|
| P-1 | **Selesai: diselaraskan ke diagram dan diterima peneliti (CDR-UC-02, 2026-11-30; design-notes.md §7).** Semula `AuthService` butuh konstruktor `AuthService(pages: AuthPages)` dan interface `AuthPages` agar `features` tidak mengimpor `pages` (R-05). Keduanya belum ada di `class-UC-02.puml`, dan konstruktor belum punya pesan `new` di sequence. | Selaraskan saat CDR: tambahkan `+ AuthService(pages: AuthPages)`, `interface AuthPages <<utility>>`, dan relasi `AuthService ..> AuthPages`; tambahkan catatan di sequence bahwa instans dibuat sekali di lapisan app. Nama metode yang dipanggil (`open`, `openAfterSessionExpired`) tetap. |
| P-2 | UC-02 belum punya permintaan bertoken setelah masuk, jadi \*a (US4-1, US4-2, US4-3, US4-4, US4-7) tidak dapat dipicu di aplikasi. | Diusulkan: \*a diperiksa lewat tinjauan kode saat converge, dan diuji BBT pada UC pertama yang punya permintaan bertoken (UC-03 atau UC-08). Alternatif yang **tidak** dipilih karena menambah perilaku: *endpoint* bertoken khusus uji. **Diputuskan (CDR): sesuai usulan.** |
| P-3 | Batasan peneliti menyebut "penjaga peran di `+layout.ts`". (a) `restoreSession()` diletakkan di `+layout.svelte` (`onMount`) karena berpindah layar (R-06). (b) Penjaga yang menolak akses rute menurut peran (misalnya Warga membuka `/tugas`) tidak diatur spec, jadi tidak dibuat. | (a) diterima atau dipindah oleh peneliti; (b) **temuan untuk /speckit-clarify** bila dibutuhkan, kemungkinan lebih tepat di UC-08/UC-09. **Diputuskan (CDR): (a) diterima, (b) tidak dibuat di UC-02.** |
| P-4 | Batasan peneliti menyebut "store sesi berisi peran **dan nama**". Spec dan class diagram tidak memuat nama. | Nama tidak disimpan (R-03). Bila dibutuhkan UC lain (misalnya sapaan di beranda), tambahkan lewat clarify UC tersebut. **Diputuskan (CDR): nama tidak disimpan.** |
| P-5 | Spec tidak mengatur kegagalan penyimpanan aman saat menyimpan token. | Sementara: `LoginOutcome(failed)` → pesan 4d, tidak masuk (R-13). **Diputuskan (CDR): diterima.** |
| P-6 | Sama dengan P-2 UC-01: tekan Masuk berulang saat permintaan berjalan dan indikator memuat tidak diatur spec. Juga tidak diatur apakah tombol kembali Android dari beranda kembali ke layar Masuk. | Tidak dinonaktifkan, tanpa indikator memuat; navigasi riwayat bawaan. **Temuan untuk /speckit-clarify** bila perlu. |
| P-7 | Pemetaan 401/423/403 (D-2) dan nilai peran admin (D-7) masih usulan. | Sepakati dengan tim web sebelum BBT mode `live`; hanya `client.ts`, `types.ts`, dan mock yang berubah bila berbeda. |
| P-8 | Plugin membawa dependensi `@capacitor/app` dan `@capacitor/keyboard` (R-01). | Periksa keluaran `npx cap sync android` saat implement dan catat di tasks.md. |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.

> **Catatan lokasi (CDR-UC-03, 2026-11-30, plan UC-03 P-2):** slice `pages/beranda` dipindah menjadi `pages/beranda-warga`, dan rute `src/app/routes/beranda/+page.svelte` menjadi `src/app/routes/(warga)/beranda/+page.svelte`. URL `/beranda`, nama kelas `CitizenHomePage`, dan metode `open()` tidak berubah. Diagram UC-02 tidak diubah.
