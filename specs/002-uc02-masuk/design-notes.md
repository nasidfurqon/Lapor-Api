# Catatan Desain · UC-02 Masuk ke aplikasi

> **STATUS:** FIX (CDR-UC-02, 2026-11-30) · **Berkas:** `sequence-UC-02.puml`, `class-UC-02.puml`, `docs/model/class-model.puml` (bagian UC-02)
> **Masukan:** `spec.md` (dengan Clarifications 2026-11-30), `robustness.puml` (FIX, PDR-UC-02), `docs/01-requirements/domain-model.puml` (dengan Sesi), `docs/aturan-diagram.md` §0.4, §3, §4, `docs/design.md` (nama komponen saja)
> STATUS: FIX (CDR-UC-02, 2026-11-30). Lembar CDR: `docs/02-review/CDR-UC-02.md`.

## 1. Daftar kelas

| Kelas | Stereotip | Asal | Konsep / layar | Keterangan |
|---|---|---|---|---|
| `LoginPage` | boundary | robustness `Layar Masuk`; **dipakai ulang dari UC-01** | S2 Masuk, S2b Masuk (galat) | UC-02 menambah 10 metode. Dua metode UC-01 tetap. |
| `CitizenHomePage` | boundary | robustness `Layar Beranda Warga` | S3 Beranda Warga | UC-02 hanya membuka layar ini; isinya milik UC-03. |
| `TaskListPage` | boundary | robustness `Layar Daftar Tugas` | P1 Daftar Tugas | UC-02 hanya membuka layar ini; isinya milik UC-08. |
| `ApiClient` | boundary | robustness `API Lapor Api`; **dipakai ulang dari UC-01** | — | UC-02 menambah `postLogin()`, `setTokenProvider()`, `setUnauthorizedHandler()`. Sumber 401 untuk \*a. |
| `AuthService` | control | robustness CS, C2, CN, C3, CP, C5, C6, CXa (calon kelas pengelola sesi/autentikasi) | — | Lihat alasan di §2. |
| `Session` | entity | robustness `Sesi` | Sesi (§0.4 `Session`) | Token dan peran. Disetujui di *object discovery* PDR-UC-02. |
| `User` | entity (abstrak) | robustness `Pengguna`; **dipakai ulang dari UC-01** | Pengguna (§0.4) | Tanpa anggota baru; asosiasi `User "1" -- "0..1" Session` mengikuti *domain model*. |
| `UserRole` | enum | peran Pengguna (langkah 4, 6) | jenis Pengguna | `citizen`, `policeOfficer`, `agencyOfficer`, `admin`. Personel Polsek = `agencyOfficer`. |
| `LoginCredentials` | utility | objek pembantu (§3.2 butir 9) untuk control C2 *Periksa isian masuk* | — | Nomor HP dan kata sandi di memori; `validate()` untuk 2a. |
| `LoginRequestData`, `SessionData` | utility (interface) | bentuk data untuk `ApiClient` dan `SecureStorage` | — | Pola sama dengan `CitizenRegistrationData` (revisi P-1 UC-01), agar lapisan bawah tidak bergantung pada kelas lapisan atas. |
| `SecureStorage` | utility | objek infrastruktur (§3.2 butir 9) | — | Penyimpanan aman token (NFR-06, FR-003). |
| `LoginResult` | utility | balikan `postLogin()` | — | `token` dan `role` (`null` bila peran kosong/tidak dikenal). |
| `LoginOutcome`, `LoginOutcomeKind` | utility, enum | balikan `login()` ke layar | — | `success`, `invalid`, `offline`, `invalidCredentials`, `accountDisabled`, `adminRejected`, `failed`. |
| `NetworkStatus`, `FieldError`, `RegistrationField`, `ApiError`, `NetworkError` | utility, enum | **dipakai ulang dari UC-01 tanpa perubahan** | — | Lihat D-1 tentang `RegistrationField`. |

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

- **`AuthService` sebagai kelas control nyata.** `robustness-notes.md` §1 mencatat CS, C3, CP, C5, dan CXa memegang `Sesi` dan `Pengguna` sebagai calon kelas pengelola. Satu kelas menjaga urutan 2 → 3 → 4 → 5 → 6, pemetaan galat (4a–4d), pemeriksaan peran, dan siklus token (simpan, baca saat dibuka, hapus pada \*a) di satu tempat. Layar hanya menampilkan hasil, jadi ini bukan "controller besar".
- **`checkRole()` mewujudkan control CP** sebelum token disimpan: `admin` → `adminRejected` (4c), `null` → `failed` (4d), selain itu → lanjut ke langkah 5 (FR-003a).
- **`openHome()` mewujudkan control C6.** Dipanggil dari dua jalur: setelah masuk (langkah 6) dan saat aplikasi dibuka dengan token tersimpan (PL). `citizen` → `CitizenHomePage.open()`; `policeOfficer`/`agencyOfficer` → `TaskListPage.open()` (FR-004, FR-009a).
- **`LoginCredentials.validate()`**: nomor HP yang di-*trim* kosong atau kata sandi dengan panjang 0 (tanpa *trim*) menghasilkan `FieldError(…, "Isian ini wajib diisi")` (FR-001a). Tidak ada pemeriksaan format atau panjang lain.
- **Pemeriksaan jaringan** memakai ulang `NetworkStatus.isOnline()` dari UC-01 (FR-007a bagian 1). Gagal terhubung atau batas waktu habis tetap menjadi `NetworkError` dari `ApiClient` (FR-007a bagian 2).
- **Penyimpanan token** lewat `SecureStorage` (`saveSession`, `loadSession`, `clearSession`). Isinya `SessionData` (token dan peran), karena peran dibutuhkan untuk memilih beranda saat aplikasi dibuka (PL). Kata sandi **tidak** pernah diteruskan ke `Session` maupun `SecureStorage` (FR-010, NFR-06).
- **Sambungan `ApiClient` ↔ `AuthService` (keputusan D-4).** Saat aplikasi dibuka, `restoreSession()` mendaftarkan `setTokenProvider(tokenProvider)` (token diambil dari atribut `currentSession`) dan `setUnauthorizedHandler(handleSessionExpired)`. Dengan begitu `ApiClient` tidak mengimpor kelas lapisan atas, dan class, sequence, serta kode memakai nama yang sama. `currentSession` diisi saat token disimpan atau dipulihkan, dan dikosongkan pada \*a.
- **Pembeda 4a/4b/4c (keputusan D-2).** Dipetakan dari kode status saja, tanpa mengubah `ApiError` UC-01: `POST /auth/login` → 401 = 4a, 423 = 4b, 403 = 4c, status lain = 4d. Kode ini **usulan yang harus disepakati tim web**; bila kontrak final berbeda, cukup pemetaan di `AuthService` yang disesuaikan.
- **\*a.** `ApiClient` yang menerima 401 dari permintaan apa pun **selain** `POST /auth/login` memanggil `AuthService.handleSessionExpired()`, yang menghapus token, membuka layar Masuk, lalu `LoginPage.showSessionExpired()`. Pengecualian `POST /auth/login` mencegah salah masuk ke \*a bila API memakai 401 untuk kredensial salah (lihat D-3).
- **Pemicu lanjutan** digambar sebagai pesan masuk dari luar (`[-> S : restoreSession()`), karena robustness tidak punya boundary pemicu (tidak ada layar pembuka di storyboard).
- **Teks pesan** diambil apa adanya dari spec.md: "Isian ini wajib diisi", "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.", "Nomor HP atau kata sandi salah.", "Akun Anda dinonaktifkan. Hubungi Admin Polres.", "Akun admin masuk melalui aplikasi web.", "Gagal masuk, coba lagi", "Sesi Anda telah berakhir. Silakan masuk kembali.".
- **Komponen UI** (`docs/design.md`, hanya nama): `Kolom Isian` (§7.3) keadaan Galat untuk 2a; `Tombol` (§7.2) untuk Masuk; pesan umum 3a/4a–4d/\*a memakai `Kotak info dan alasan` (§7.7) bila cocok. Pilihan akhir diserahkan ke plan.
- **Privasi.** Nomor HP, kata sandi, dan token tidak ditulis ke log, termasuk di `ApiClient` dan `SecureStorage` saat galat (constitution VI).

## 3. Operasi baru

| Kelas | Operasi | Pesan asal di sequence |
|---|---|---|
| `LoginPage` | `open(): void` | `S -> LP : open()` (PL tanpa token) |
| `LoginPage` | `showFieldErrors(fieldErrors: FieldError[]): void` | `LP -> LP : showFieldErrors(fieldErrors)` (2a) |
| `LoginPage` | `showNetworkError(): void` | `LP -> LP : showNetworkError()` (3a, dua tempat) |
| `LoginPage` | `showInvalidCredentials(): void` | `LP -> LP : showInvalidCredentials()` (4a) |
| `LoginPage` | `showAccountDisabled(): void` | `LP -> LP : showAccountDisabled()` (4b) |
| `LoginPage` | `showAdminRejected(): void` | `LP -> LP : showAdminRejected()` (4c, dua tempat) |
| `LoginPage` | `showLoginFailed(): void` | `LP -> LP : showLoginFailed()` (4d, dua tempat) |
| `LoginPage` | `clearPassword(): void` | `LP -> LP : clearPassword()` (4a, 4b, 4c) |
| `LoginPage` | `openAfterSessionExpired(): void` | `S -> LP : openAfterSessionExpired()` (\*a) |
| `LoginPage` | `showSessionExpired(): void` | `LP -> LP : showSessionExpired()` (\*a) |
| `CitizenHomePage` | `open(): void` | `S -> CH : open()` (langkah 6) |
| `TaskListPage` | `open(): void` | `S -> TL : open()` (langkah 6) |
| `ApiClient` | `postLogin(credentials: LoginRequestData): Promise<LoginResult>` | `S -> API : postLogin(credentials)` (langkah 3) |
| `ApiClient` | `setTokenProvider(provider: () => string \| null): void` | `S -> API : setTokenProvider(tokenProvider)` (PL) |
| `ApiClient` | `setUnauthorizedHandler(handler: () => void): void` | `S -> API : setUnauthorizedHandler(handleSessionExpired)` (PL) |
| `AuthService` | `restoreSession(): Promise<void>` | `[-> S : restoreSession()` (PL) |
| `AuthService` | `login(credentials: LoginCredentials): Promise<LoginOutcome>` | `LP -> S : login(credentials)` (langkah 2) |
| `AuthService` | `checkRole(role: UserRole \| null): LoginOutcomeKind` | `S -> S : checkRole(role)` (langkah 4) |
| `AuthService` | `openHome(session: Session): void` | `S -> S : openHome(session)` (langkah 6, PL) |
| `AuthService` | `handleSessionExpired(): Promise<void>` | `API -> S : handleSessionExpired()` (\*a) |
| `Session` | `Session(token: string, role: UserRole)` | `S -> SS : new Session(token, role)` (langkah 5, PL) |
| `LoginCredentials` | `LoginCredentials(phoneNumber: string, password: string)` | `LP -> LC : new LoginCredentials(phoneNumber, password)` (langkah 2) |
| `LoginCredentials` | `validate(): FieldError[]` | `S -> LC : validate()` (langkah 2 / 2a) |
| `SecureStorage` | `loadSession(): Promise<SessionData \| null>` | `S -> ST : loadSession()` (PL) |
| `SecureStorage` | `saveSession(session: SessionData): Promise<void>` | `S -> ST : saveSession(session)` (langkah 5) |
| `SecureStorage` | `clearSession(): Promise<void>` | `S -> ST : clearSession()` (\*a) |

Total: 26 operasi baru (termasuk 2 konstruktor) pada 8 kelas, ditambah atribut `AuthService.currentSession: Session | null`. Dipakai ulang tanpa perubahan: `NetworkStatus.isOnline()`.

## 4. Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| PL. Aplikasi dibuka; token tersimpan → beranda, tanpa token → layar Masuk | `[-> S : restoreSession()`; `S -> API : setTokenProvider(…)`; `S -> API : setUnauthorizedHandler(…)`; `S -> ST : loadSession()`; `alt` tanpa token: `S -> LP : open()`; token: `S -> SS : new Session(…)`, `S -> S : openHome(session)` | *Periksa sesi tersimpan* (CS) → Sesi; CS → *Buka beranda sesuai peran* (C6); CS → Layar Masuk | `AuthService.restoreSession()`, `ApiClient.setTokenProvider()`, `ApiClient.setUnauthorizedHandler()`, `SecureStorage.loadSession()`, `LoginPage.open()`, `Session(…)`, `AuthService.openHome()` |
| 1. Pengguna membuka layar Masuk | `A -> LP : buka layar Masuk` | Warga, Petugas (actor) → Layar Masuk | — (tindakan aktor) |
| 2. Mengisi nomor HP dan kata sandi, menekan Masuk | `A -> LP : isi …`; `A -> LP : tekan "Masuk"`; `LP -> LC : new LoginCredentials(…)`; `LP -> S : login(credentials)`; `S -> LC : validate()` | Layar Masuk → *Periksa isian masuk* (C2) | `LoginCredentials(…)`, `AuthService.login()`, `LoginCredentials.validate()` |
| 3. Mengirim data ke API | `S -> N : isOnline()`; `S -> API : postLogin(credentials)` | C2 → *Periksa koneksi jaringan* (CN) → *Kirim data masuk* (C3) → API Lapor Api | `NetworkStatus.isOnline()`, `ApiClient.postLogin()` |
| 4. API memeriksa akun, mengembalikan token dan peran | `API --> S : LoginResult(token, role)`; `S -> S : checkRole(role)` | C3 → API Lapor Api; C3 → *Periksa peran pengguna* (CP) → Pengguna | `AuthService.checkRole()` |
| 5. Menyimpan token secara aman | `S -> SS : new Session(token, role)`; `S -> ST : saveSession(session)` | CP → *Simpan token sesi* (C5) → Sesi | `Session(…)`, `SecureStorage.saveSession()` |
| 6. Membuka beranda sesuai peran | `S -> S : openHome(session)`; `alt citizen`: `S -> CH : open()`; `else`: `S -> TL : open()`; `S --> LP : LoginOutcome(success)` | C5 → C6 → Pengguna; C6 → Layar Beranda Warga / Layar Daftar Tugas | `AuthService.openHome()`, `CitizenHomePage.open()`, `TaskListPage.open()` |
| 2a. Isian kosong | `alt 2a`: `S --> LP : LoginOutcome(invalid, fieldErrors)`; `LP -> LP : showFieldErrors(fieldErrors)` | C2 → *2a Tandai isian kosong* (C2a) → Layar Masuk | `LoginPage.showFieldErrors()` |
| 3a. Jaringan tidak tersedia, sebelum mengirim | `alt 3a perangkat tidak terhubung`: `S --> LP : LoginOutcome(offline)`; `LP -> LP : showNetworkError()` | CN → *3a Tampilkan jaringan tidak tersedia* (C3a) → Layar Masuk | `LoginPage.showNetworkError()` |
| 3a. Jaringan tidak tersedia, saat mengirim | `alt 3a gagal terhubung / batas waktu habis`: `API --> S : NetworkError`; `S --> LP : LoginOutcome(offline)`; `LP -> LP : showNetworkError()` | C3 → C3a → Layar Masuk | `LoginPage.showNetworkError()` |
| 4a. Nomor HP atau kata sandi salah | `else 4a`: `API --> S : ApiError(401)`; `S --> LP : LoginOutcome(invalidCredentials)`; `showInvalidCredentials()`; `clearPassword()` | C3 → *4a Tampilkan …* (C4a) → Layar Masuk; C4a → *4a-4c Kosongkan isian kata sandi* (CK) → Layar Masuk | `LoginPage.showInvalidCredentials()`, `LoginPage.clearPassword()` |
| 4b. Akun dinonaktifkan | `else 4b`: `API --> S : ApiError(423)`; `S --> LP : LoginOutcome(accountDisabled)`; `showAccountDisabled()`; `clearPassword()` | C3 → C4b → Layar Masuk; C4b → CK → Layar Masuk | `LoginPage.showAccountDisabled()`, `LoginPage.clearPassword()` |
| 4c. Akun admin (ditolak API) | `else 4c akun admin ditolak API`: `API --> S : ApiError(403)`; `S --> LP : LoginOutcome(adminRejected)`; `showAdminRejected()`; `clearPassword()` | C3 → C4c → Layar Masuk; C4c → CK → Layar Masuk | `LoginPage.showAdminRejected()`, `LoginPage.clearPassword()` |
| 4c. Akun admin (peran admin pada balikan) | `alt 4c peran admin pada balikan`: `S --> LP : LoginOutcome(adminRejected)`; `showAdminRejected()`; `clearPassword()`; token tidak disimpan | CP → C4c → Layar Masuk; C4c → CK | `AuthService.checkRole()`, `LoginPage.showAdminRejected()`, `LoginPage.clearPassword()` |
| 4d. Galat server / respons tak terduga | `else 4d`: `API --> S : ApiError(status)`; `S --> LP : LoginOutcome(failed)`; `showLoginFailed()` | C3 → *4d Tampilkan gagal masuk* (C4d) → Layar Masuk | `LoginPage.showLoginFailed()` |
| 4d. Peran kosong / tidak dikenal | `else 4d peran kosong / tidak dikenal`: `S --> LP : LoginOutcome(failed)`; `showLoginFailed()`; token tidak disimpan | CP → C4d → Layar Masuk | `AuthService.checkRole()`, `LoginPage.showLoginFailed()` |
| \*a. Token kedaluwarsa (401) | `[-> API : permintaan …`; `API -> S : handleSessionExpired()`; `S -> ST : clearSession()`; `S -> LP : openAfterSessionExpired()`; `LP -> LP : showSessionExpired()` | API Lapor Api → *\*a Hapus token sesi* (CXa) → Sesi; CXa → *\*a Kembali ke layar masuk* (CXa2) → Layar Masuk; CXa2 → *\*a Tampilkan sesi berakhir* (CXa3) → Layar Masuk | `AuthService.handleSessionExpired()`, `SecureStorage.clearSession()`, `LoginPage.openAfterSessionExpired()`, `LoginPage.showSessionExpired()` |
| Pascakondisi: pengguna masuk dan melihat menu sesuai peran | Jalur `LoginOutcome(success)` setelah `openHome()` | C6 → Layar Beranda Warga / Layar Daftar Tugas | — |

**Cakupan control robustness:** ke-17 control (CS, C2, CN, C3, CP, C5, C6, C2a, C3a, C4a, C4b, C4c, C4d, CK, CXa, CXa2, CXa3) punya pesan di sequence. Boundary robustness menjadi `LoginPage`, `CitizenHomePage`, `TaskListPage`, `ApiClient`; entity menjadi `Session` dan `User` (peran sebagai `UserRole`).

## 5. Temuan

Keputusan peneliti 2026-11-30 (dialog pertanyaan) untuk D-1, D-2, D-4, dan D-8 sudah diterapkan ke diagram.

| Kode | Temuan | Keputusan / tindak lanjut |
|---|---|---|
| D-1 | `FieldError.field` bertipe `RegistrationField` (UC-01, FIX), dipakai UC-02 untuk `phoneNumber` dan `password`. | **Diputuskan: dipakai ulang apa adanya.** Kelas FIX UC-01 tidak diubah; catatan "dipakai bersama UC-01 dan UC-02" ditambahkan di `class-UC-02.puml`. |
| D-2 | Cara membedakan 4a, 4b, 4c dari respons API belum ada di kontrak. | **Diputuskan: petakan dari kode status saja**, tanpa mengubah `ApiError`. Usulan: `POST /auth/login` 401 = 4a, 423 = 4b, 403 = 4c, lainnya = 4d. Diterapkan di guard sequence. **Butir untuk tim web:** kode ini harus disepakati; bila 4b dan 4c memakai kode yang sama di kontrak final, keputusan ini perlu ditinjau ulang lewat clarify/design. |
| D-3 | Bila API memakai 401 untuk kredensial salah, penanganan 401 global (\*a) bisa salah terpicu. | **Sudah diatasi di desain** dan makin penting setelah D-2 (401 = 4a): `POST /auth/login` dikecualikan dari \*a. Wajib tercermin di plan dan mock. |
| D-4 | Sambungan `ApiClient → AuthService` (401) dan pemasangan token butuh mekanisme yang tidak melanggar FSD. | **Diputuskan: tambah metode dan pesan.** `ApiClient.setTokenProvider()` dan `setUnauthorizedHandler()` dipanggil `restoreSession()` saat aplikasi dibuka; `AuthService.currentSession` menyimpan sesi aktif. Hubungan `ApiClient ..> AuthService` dihapus dari class diagram. |
| D-5 | Pemicu lanjutan tidak punya boundary pemicu, jadi digambar sebagai pesan dari luar `[-> S : restoreSession()`. | Plan menentukan tempat pemanggilannya (misalnya rute akar). Tidak menambah perilaku. |
| D-6 | `CitizenHomePage` (UC-03) dan `TaskListPage` (UC-08) belum ada. | Plan menyiapkan kerangka layar minimal tanpa perilaku UC-03/UC-08. |
| D-7 | Nilai peran mentah dari API untuk admin belum diketahui. | Pemetaan nilai mentah → `UserRole` di `ApiClient`; nilai tidak dikenal → `null` (4d). **Butir untuk tim web.** |
| D-8 | Asosiasi `User "1" -- "0..1" Session` tanpa objek `User` di UC-02. | **Diputuskan: tetap digambar, ditandai konseptual** (`note on link` di `class-UC-02.puml`): di kode diwujudkan lewat `Session.role`. Converge tidak menandainya sebagai kekurangan. |

**Butir untuk tim web (dikumpulkan):** kode status 401/423/403 untuk `POST /auth/login` (D-2), nilai peran mentah termasuk admin (D-7), dan 401 untuk token kedaluwarsa pada permintaan lain.

## 6. Daftar cek

### §3.4 Sequence

- [x] Semua langkah spec.md ada sebagai pembatas `== … ==`: PL, langkah 1–6, dan \*a.
- [x] Semua alur alternatif ada di blok `alt`: 2a, 3a (sebelum dan saat mengirim), 4a, 4b, 4c (dua jalur), 4d (dua jalur), dan PL (dengan/tanpa token).
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4; 17/17 control).
- [x] Tidak ada perilaku di luar spec. Objek tambahan hanya infrastruktur dan tipe data (§2).
- [x] Teks *use case* ditempel sebagai `note left of A` (§3.2 butir 2).
- [x] Pesan ke API ditulis sebagai metode `ApiClient`, dengan *endpoint* di `note right` (§3.2 butir 6).
- [x] Tidak ada logika API yang digambar (§3.2 butir 7); guard 4a–4c memakai kode status usulan (D-2), tanpa menggambar logika API.
- [x] `activate`/`deactivate` tidak dipakai, jadi konsisten (§3.2 butir 8).

### §4.4 Class

- [x] Setiap metode punya pesan asal di sequence: 26/26 metode baru (tabel §3). Tiga metode lama berasal dari `sequence-UC-01.puml`.
- [x] Atribut bertipe TypeScript; enum `UserRole`, `LoginOutcomeKind` baru; `IncidentStatus` tidak dipakai.
- [x] Stereotip lengkap. Tidak ada kelas ganda di `class-model.puml` (27 kelas/interface/enum, tanpa duplikat); `LoginPage` dan `ApiClient` diperluas, bukan digandakan.
- [x] Hubungan entity sesuai *domain model*: `User "1" -- "0..1" Session` (Pengguna–Sesi), ditandai konseptual (D-8).
- [ ] Nama kelas dan metode ada di kode dengan nama yang sama. **Belum dapat dicek**, karena kode UC-02 belum ditulis. Dicek saat CDR dan converge.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan agen. Render dan cek keterbacaannya sebelum pengecekan diagram dan CDR.

## 7. Penyelarasan P-1 (2026-11-30) · DITERIMA SAAT CDR

> Diterapkan atas persetujuan peneliti saat CDR-UC-02, untuk menyelaraskan diagram dengan plan.md (temuan **P-1**, research R-05) sebelum `/speckit-tasks`.

**Alasan:** di FSD, `AuthService` (features) tidak boleh mengimpor halaman (pages). Navigasi halaman disuntikkan lewat konstruktor dari lapisan app.

| No | Sebelum | Sesudah | Pesan sequence terdampak |
|---|---|---|---|
| 1 | — | `+ AuthService(pages: AuthPages)` | Catatan `note over S` di awal PL: instans dibuat sekali di lapisan app. Pesan lain tetap. |
| 2 | — | `interface AuthPages <<utility>>` (`loginPage: LoginPageNavigation`, `citizenHomePage: PageNavigation`, `taskListPage: PageNavigation`, semua `{readOnly}`) | — |
| 3 | — | `interface PageNavigation <<utility>> { + open(): void }`, `interface LoginPageNavigation <<utility>> { + openAfterSessionExpired(): void }`, `LoginPageNavigation --|> PageNavigation` | `S -> LP : open()`, `S -> LP : openAfterSessionExpired()`, `S -> CH : open()`, `S -> TL : open()` tetap; nama metode sama |
| 4 | `AuthService ..> LoginPage/CitizenHomePage/TaskListPage : membuka` | `AuthService ..> AuthPages : memakai`; `LoginPage ..|> LoginPageNavigation`; `CitizenHomePage ..|> PageNavigation`; `TaskListPage ..|> PageNavigation` | — |

**Tidak berubah:** nama kelas dan metode lain, robustness, perilaku spec.md. Setiap metode tetap punya pesan asal di sequence: metode antarmuka `open()` / `openAfterSessionExpired()` sama dengan pesan ke halaman; konstruktor tercatat di `note over S`.

**Berkas yang ikut diselaraskan:** `class-UC-02.puml`, `sequence-UC-02.puml` (catatan), `docs/model/class-model.puml` (bagian UC-02), plan.md (P-1).

**Daftar cek §4.4 setelah perubahan:**
- [x] Setiap metode punya pesan asal di sequence (26 metode + konstruktor `AuthService` dari catatan pembuatan instans).
- [x] Atribut bertipe; enum sesuai.
- [x] Stereotip lengkap, termasuk `AuthPages`, `PageNavigation`, `LoginPageNavigation` «utility». Tidak ada kelas ganda di model bersama.
- [x] Hubungan entity sesuai *domain model* (`User "1" -- "0..1" Session`, konseptual).
- [ ] Nama di kode sama dengan diagram. Dicek saat implement dan converge.

## 8. PERLU TINJAU ULANG · usulan dari UC-04 (2026-11-30) · DITERIMA SAAT CDR-UC-04

> Diagram UC-02 berstatus FIX (CDR-UC-02) dan **tidak diubah**. Perubahan di bawah ini diusulkan oleh UC-04 (temuan desain **D-1**, `specs/004-uc04-draf-laporan/design-notes.md`) dan disetujui arahnya oleh peneliti saat `/speckit-plan` UC-04. **Diputuskan saat CDR-UC-04 (2026-11-30):** diterima. `sequence-UC-02.puml` (`LoginResult(token, role, userId)`, `new Session(token, role, userId)`, cabang "PL tanpa token" mencakup sesi tanpa `userId`) dan `class-UC-02.puml` (`userId` pada `Session`, `SessionData`, `LoginResult`) sudah diselaraskan; status tetap FIX dengan catatan revisi. `currentUserId()` hanya digambar di `class-UC-04.puml`, karena pesan asalnya di `sequence-UC-04.puml`.

**Alasan:** draf laporan disimpan per akun Warga (UC-04 FR-004a). Untuk itu dibutuhkan identitas Warga yang tetap antar-masuk, padahal `Session` hanya memuat `token` (berubah setiap masuk) dan `role`.

| Kelas UC-02 | Perubahan yang diusulkan | Pesan sequence UC-02 terdampak |
|---|---|---|
| `LoginResult` | + `{readOnly} userId: string` (dari `user_id` di balikan `POST /auth/login`) | `API --> AS : LoginResult(token, role, userId)` |
| `SessionData`, `Session` | + `{readOnly} userId: string`; konstruktor `Session(token, role, userId)` | `AS -> SE : new Session(token, role, userId)`; `restoreSession()` membaca `userId` |
| `AuthService` | + `currentUserId(): string \| null` (pesan asal di `sequence-UC-04.puml`) | — |
| `SecureStorage` | data sesi tanpa `userId` dianggap tidak ada sesi (masuk ulang sekali setelah pembaruan) | `restoreSession()` cabang "tanpa token" |
| `ApiClient.postLogin()` | balikan 200 tanpa `user_id` → `role = null` → 4d (respons tak terduga) | 4d |

Perilaku yang teramati di UC-02 tidak berubah, kecuali satu hal: Warga yang sudah masuk sebelum pembaruan diminta masuk ulang sekali. Kontrak: `specs/004-uc04-draf-laporan/contracts/post-auth-login-user-id.md`. Di `docs/model/class-model.puml` ditandai `' --- UC-04 (D-1, PERLU TINJAU ULANG UC-02) ---`.

**Clarify 2026-12-01:** perilaku di tabel §8 kini tercatat di spec UC-02, yaitu FR-009b (sesi lama tanpa `userId` → layar Masuk tanpa pesan) dan FR-003b (balikan tanpa `user_id` → 4d). Label cabang 4d di `sequence-UC-02.puml` diselaraskan ("tanpa user_id"); metode dan pesan tidak berubah. Temuan analyze UC-04 **C1 terselesaikan**.

## 9. PERLU TINJAU ULANG · halaman Akun dan keluar akun (clarify 2026-12-02, setelah CDR) · DITERIMA CDR REVISI 2026-12-02

> Sumber: `spec.md` FR-012, FR-013, FR-013a, FR-014 dan US7 (clarify 2026-12-02); `robustness.puml` revisi yang disetujui peneliti (`robustness-notes.md` §6, `docs/02-review/PDR-UC-02.md`). `sequence-UC-02.puml`, `class-UC-02.puml`, dan `docs/model/class-model.puml` diperbarui. Bagian "Keluar akun" di `specs/004-uc04-draf-laporan/sequence-UC-04.puml` diganti rujukan ke UC-02 (UC-04 `design-notes.md` §10).

### 9.1 Daftar kelas

| Kelas | Stereotip | Status | Peran |
|---|---|---|---|
| `AccountPage` | boundary | **baru** | Layar Akun (usulan storyboard S12) |
| `ProfileService` | control | **baru** | *Tampilkan profil*, *Tampilkan profil gagal dimuat* |
| `UserProfile` | entity | **baru** | konsep Pengguna yang ditampilkan (D-11) |
| `UserProfileData` | utility | **baru** | bentuk balikan `ApiClient.getCurrentUser()` |
| `ProfilePages` | utility | **baru** | halaman yang disuntikkan ke `ProfileService` (pola P-1) |
| `ApiClient` | boundary | perluasan | `getCurrentUser()` |
| `LogoutDialog` | boundary | ulang (UC-04) | dibuka dari `AccountPage`, bukan `CitizenHomePage` |
| `AuthService` | control | ulang (UC-04) | `logout()`, `handleSessionExpired()` |
| `CitizenHomePage`, `TaskListPage` | boundary | ulang | tab Akun → `ProfileService.openAccount()` |

### 9.2 Operasi baru (dari pesan sequence)

| Pesan sequence | Operasi | Kelas |
|---|---|---|
| `CH/TL -> PS : openAccount()` | `openAccount(): Promise<void>` | `ProfileService` |
| `PS -> AP : open()` | `open(): void` | `AccountPage` |
| `PS -> PS : loadProfile()`, `AP -> PS : loadProfile()` | `loadProfile(): Promise<void>` | `ProfileService` |
| `PS -> AP : showLoading()` | `showLoading(): void` | `AccountPage` |
| `PS -> API : getCurrentUser()` | `getCurrentUser(): Promise<UserProfileData>` | `ApiClient` |
| `PS -> UP : UserProfile.fromData(data)` | `{static} fromData(data: UserProfileData): UserProfile` | `UserProfile` |
| `PS -> AP : showProfile(profile)` | `showProfile(profile: UserProfile): void` | `AccountPage` |
| `PS -> AP : showLoadFailed()` | `showLoadFailed(): void` | `AccountPage` |

Dipakai ulang tanpa operasi baru: `AP -> LD : open()`, `LD -> S : logout()`, `S -> ST : clearSession()`, `S -> LP : open()`, `LD -> LD : close()`, `API -> S : handleSessionExpired()`.

### 9.3 Keputusan desain

- **D-9 · Control profil tersendiri.**
  - *Tampilkan profil* diwujudkan sebagai `ProfileService` di slice baru `features/view-profile`, bukan ditambahkan ke `AuthService`. `AuthService` tetap mengurus sesi; `ProfileService` hanya meminta dan menampilkan profil.
  - Halaman disuntikkan lewat `ProfilePages` (pola P-1); `ApiClient` lewat konstruktor.
- **D-10 · Tab Akun di semua layar bernavigasi bawah.**
  - Pesan di sequence ditulis dari `CitizenHomePage` (Warga) dan `TaskListPage` (Petugas).
  - Layar lain yang memakai `BottomNav` (Riwayat Laporan, Notifikasi) memanggil `openAccount()` yang sama. Di kode, `BottomNav` mendapat tab `account` untuk kedua peran.
- **D-11 · `UserProfile` sebagai entity profil.**
  - Konsep *Pengguna* dipetakan ke `User` (§0.4), tetapi `User` di kode adalah kelas abstrak tanpa atribut, induk `Citizen` dan `PoliceOfficer`, sehingga tidak dapat menampung profil dari API untuk semua peran.
  - `UserProfile` adalah proyeksi Pengguna yang sedang masuk (tanpa kata sandi). `unitName` = nama instansi, atau nama Polsek untuk personel Polsek.
  - Objek hanya hidup di memori halaman Akun (FR-013, constitution VI).
  - **Disetujui peneliti saat CDR revisi 2026-12-02** (kelas tambahan di luar peta §0.4: Pengguna yang ditampilkan → `UserProfile`).
- **D-12 · Pemetaan API.**
  - `getCurrentUser()` memanggil `GET /api/auth/me` (`docs/03-api/kesesuaian-api-web.md`).
  - Pemetaan field: `user.name` → `name`, `user.phoneNumber` → `phoneNumber`, `user.role` → `role` (`LOGIN_ROLE_VALUES`), `user.address` → `address`, dan `user.agency?.name ?? user.policeSector?.name ?? null` → `unitName`.
  - Mock: profil dibuat dari akun tiruan (`mock/login.ts`).
- **D-13 · `LogoutDialog` dipindah.**
  - Dialog dibuka dari `AccountPage`. Berkasnya dipindah dari `pages/beranda-warga` ke halaman Akun (`pages/akun`).
  - Tombol Keluar dan `logoutDialog` dihapus dari Beranda Warga (FR-014).
  - Kelas dan metodenya tidak berubah (UC-04).
- Profil tidak dimuat ulang saat dialog Keluar ditutup dengan Tidak; halaman Akun tetap dengan isi sebelumnya (US7-8).

### 9.4 Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| FR-012 tab Akun | `A -> CH/TL`; `CH/TL -> PS : openAccount()` | Warga/Petugas → Layar Beranda Warga / Daftar Tugas → *Tampilkan profil* | `ProfileService.openAccount()` |
| FR-013 buka halaman | `PS -> AP : open()`, `showLoading()` | *Tampilkan profil* → Layar Akun | `AccountPage.open()`, `showLoading()` |
| FR-013 minta profil (token) | `PS -> API : getCurrentUser()` | *Tampilkan profil* → Sesi, API Lapor Api | `ApiClient.getCurrentUser()` |
| FR-013 data Pengguna | `PS -> UP : UserProfile.fromData(data)` | *Tampilkan profil* → Pengguna | `UserProfile.fromData()` |
| FR-013 tampil profil | `PS -> AP : showProfile(profile)` | *Tampilkan profil* → Layar Akun | `AccountPage.showProfile()` |
| FR-013a gagal | `PS -> AP : showLoadFailed()` | *Tampilkan profil gagal dimuat* → Layar Akun | `AccountPage.showLoadFailed()` |
| FR-013a Coba Lagi | `AP -> PS : loadProfile()` | Layar Akun → *Tampilkan profil* | `ProfileService.loadProfile()` |
| FR-013a 401 | `API -> S : handleSessionExpired()` | *Tampilkan profil* → *\*a Hapus token sesi* | `AuthService.handleSessionExpired()` |
| FR-014 Keluar | `AP -> LD : open()` | Layar Akun → *Tampilkan konfirmasi keluar* → Dialog Keluar Akun | `LogoutDialog.open()` |
| FR-014 Ya | `LD -> S : logout()`; `S -> ST : clearSession()`; `S -> LP : open()` | Dialog Keluar Akun → *Keluar akun* → Sesi, Layar Masuk | `AuthService.logout()`, `SecureStorage.clearSession()`, `LoginPage.open()` |
| FR-014 Tidak | `LD -> LD : close()` | Dialog Keluar Akun → *Tampilkan konfirmasi keluar* → Layar Akun | `LogoutDialog.close()` |

### 9.5 Daftar cek (§3.4, §4.4)

- [x] Langkah tambahan ada sebagai pembatas `== … ==` ("Halaman Akun", "Keluar akun dari halaman Akun").
- [x] Alur alternatif (gagal, Coba Lagi, 401; Ya/Tidak) di blok `alt`/`opt`.
- [x] Setiap pesan dapat dipetakan ke control robustness (*Tampilkan profil*, *Tampilkan profil gagal dimuat*, *Tampilkan konfirmasi keluar*, *Keluar akun*, \*a).
- [x] Tidak ada perilaku di luar spec dan robustness.
- [x] Setiap metode baru punya pesan asal (tabel 9.2).
- [x] Atribut bertipe TypeScript; `UserRole` sesuai §0.4.
- [x] Tidak ada kelas ganda: `UserProfile` adalah kelas baru di luar peta §0.4, disetujui peneliti (D-11, CDR revisi 2026-12-02).
- [x] Hubungan entity: `UserProfile --> UserRole`; `User` dan subkelasnya tidak berubah.
- [ ] Nama di kode: dicek saat converge (kode belum dibuat).

### 9.6 Temuan

Tidak ada temuan untuk `/speckit-clarify`. D-11 (`UserProfile`) disetujui saat CDR revisi 2026-12-02.

### 9.7 Dampak hilir

- `plan.md`, `tasks.md`, `quickstart.md` UC-02.
- Kode:
  - slice baru `features/view-profile` (`ProfileService`, `ProfilePages`);
  - `entities/user` (`UserProfile`);
  - halaman `pages/akun` (`AccountPage`, `LogoutDialog` pindahan);
  - rute `(warga)/akun` dan `(petugas)/akun`;
  - `shared/ui/BottomNav` (tab Akun kedua peran) dan semua halaman pemakainya;
  - `shared/api` (`getCurrentUser()`, tipe `UserProfileData`, mock);
  - `CitizenHomePage` (hapus Keluar);
  - `app/providers`.
- `docs/design.md` §7.8, §8; storyboard S12.

**Status:** CDR revisi lolos, disetujui peneliti 2026-12-02. **Berikutnya:** `/speckit-tasks` → `/speckit-implement`.

## 10. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-02.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 11. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- `ProfileService(pages: ProfilePages, api: Pick<ApiClient, 'getCurrentUser'>)` mengikuti kode.
- `ProfilePages.accountPage: AccountPageView` mengikuti kode.
- `ApiClient.setUserIdProvider(provider: () => string | null): void` ditambahkan ke class dan sequence (`S -> API : setUserIdProvider(userIdProvider)`, dipanggil di `restoreSession()`).
- `ApiError.code: string` ditambahkan.

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## 12. PERLU TINJAU ULANG · halaman Akun dan keluar akun dipindah ke UC-11 (2026-12-12, setelah CDR) · DITERIMA 2026-12-12

**Perubahan:** bagian "Halaman Akun" dan "Keluar akun dari halaman Akun" dihapus dari `sequence-UC-02.puml`; kelas `AccountPage`, `LogoutDialog`, `ProfileService`, `UserProfile`, `UserProfileData`, `ProfilePages`, operasi `ApiClient.getCurrentUser()` dan `AuthService.logout()`, serta hubungannya dihapus dari `class-UC-02.puml`. Semuanya kini ada di `specs/011-uc11-keluar/sequence-UC-11.puml` dan `class-UC-11.puml` (FIX, CDR-UC-11).

**Alasan:** clarify UC-02 sesi 2026-12-12 memindahkan FR-012 – FR-014 ke UC-11 Keluar dari aplikasi (tahap *Code Review and Model Update*). Keputusan D-9 s.d. D-13 (§9) tetap berlaku dan kini dimiliki UC-11.

**Dampak:** nama kelas, metode, dan kode tidak berubah. Kelas tetap ada di `docs/model/class-model.puml` dengan keterangan pemilik UC-11. Komentar kode yang menyebut UC-02 untuk halaman Akun diperbarui ke UC-11 (plan UC-11 P-1).

**Keputusan peneliti (2026-12-12): diterima.**
