# Research · UC-02 Masuk ke aplikasi

> Fase 0 `/speckit-plan`. Format setiap butir: Keputusan · Alasan · Alternatif.
> Batasan masukan: `sequence-UC-02.puml` dan `class-UC-02.puml` (DRAF, menunggu CDR), `design-notes.md` (keputusan D-1, D-2, D-4, D-8), constitution, serta batasan umum dan khusus dari peneliti (perintah plan, 2026-11-30).
> Keputusan UC-01 yang tetap berlaku dan tidak diulang di sini: R-01 (rute di `src/app/routes`), R-02 (*subpath imports* `#layer/slice`), R-07 (batas waktu 15 detik), R-08 (mode mock lewat `VITE_API_MODE`), R-11 (token CSS), R-13 (tanpa log data pribadi) di `specs/001-uc01-daftar-akun/research.md`.

## R-01 Plugin penyimpanan aman token

- **Keputusan:** `@aparajita/capacitor-secure-storage@^8.0.1`.
- **Bukti (diperiksa 2026-11-30 lewat `npm view`):** versi terbaru 8.0.1, ditulis untuk Capacitor 8 (proyek memakai `@capacitor/core` 8.6). Tidak ada `peerDependencies`. Dependensinya `@capacitor/app`, `@capacitor/keyboard`, `@capacitor/core`, `@capacitor/android`, `@capacitor/ios` (semua ^8). Di Android data dienkripsi AES-GCM dengan kunci dari Android KeyStore lalu disimpan di SharedPreferences milik aplikasi, dan terhapus saat aplikasi dihapus.
- **Risiko yang harus dicek saat implement:** keluaran `npx cap sync android` harus mencantumkan plugin ini. Pastikan dependensi turunan (`@capacitor/app`, `@capacitor/keyboard`) tidak ikut terdaftar sebagai plugin aktif tanpa sengaja; bila ikut terdaftar, catat di tasks.md (tidak ada perilaku baru yang memakainya).
- **Alternatif:** (a) `@capacitor/preferences` (sudah terpasang), ditolak karena tidak terenkripsi (NFR-06, constitution VI); (b) `capacitor-secure-storage-plugin` (pihak lain), ditolak karena dukungan Capacitor 8 belum jelas; (c) menulis plugin sendiri, ditolak karena berlebihan.

## R-02 Penyimpanan di web (pengembangan)

- **Keputusan:** `SecureStorage` (shared/lib) memakai plugin **hanya** bila `Capacitor.isNativePlatform()`. Di web (`vite dev`), sesi disimpan di variabel memori modul.
- **Alasan:** README plugin menyatakan di web data disimpan **tanpa enkripsi di `localStorage`**. Batasan peneliti melarang `localStorage` untuk token. Akibatnya, di peramban sesi hilang saat halaman dimuat ulang, jadi pemicu lanjutan (PL) hanya dapat diuji di Android. Ini tidak mengubah perilaku di perangkat target.
- **Alternatif:** memakai bawaan web plugin, ditolak (localStorage); `sessionStorage`, ditolak karena sama-sama penyimpanan peramban tanpa enkripsi.

## R-03 Isi sesi tersimpan

- **Keputusan:** satu kunci `session` berisi JSON `SessionData` `{ token: string, role: UserRole }`. Saat dibaca, data yang tidak berbentuk itu (token bukan string kosong, peran bukan nilai `UserRole` selain `admin`) dianggap **tidak ada token** (`null`).
- **Alasan:** class diagram `Session(token, role)`. Peran diperlukan untuk memilih beranda saat aplikasi dibuka (FR-009a).
- **Catatan batasan peneliti:** batasan khusus menyebut "store sesi berisi peran **dan nama**". Spec UC-02 tidak menampilkan nama di mana pun, dan `class-UC-02.puml` tidak punya atribut nama. Nama **tidak** disimpan agar tidak menambah perilaku di luar spec. Dicatat sebagai temuan P-4.
- **Alternatif:** menyimpan seluruh balikan API (nama, instansi), ditolak karena di luar spec dan memperluas data pribadi yang disimpan.

## R-04 Lokasi kelas di FSD

| Kelas | Lokasi | Alasan |
|---|---|---|
| `AuthService`, `LoginCredentials`, `LoginOutcome`, `LoginOutcomeKind` | `features/login/model` | Batasan peneliti: fitur `features/login`. |
| `Session` | `entities/user/model` | Batasan peneliti: sesi di `entities/user`. |
| `UserRole`, `LoginRequestData`, `LoginResult` | `shared/api/types.ts` | Dipakai `ApiClient` (shared); `shared` tidak boleh mengimpor ke atas. |
| `SecureStorage`, `SessionData` | `shared/lib/secure-storage.ts` | Batasan peneliti: pembungkus penyimpanan aman di `shared/lib`. `SessionData` ada di sini karena dipakai `SecureStorage`. |
| `CitizenHomePage` | `pages/beranda` (rute `/beranda`) | Layar S3; kerangka saja. |
| `TaskListPage` | `pages/tugas` (rute `/tugas`) | Layar P1; kerangka saja. |
| `LoginPage` | `pages/masuk` (sudah ada) | Diperluas, bukan dibuat ulang (P-4 UC-01). |

## R-05 `AuthService` memanggil halaman (konflik lapisan)

- **Masalah:** pesan `S -> LP : open()`, `S -> LP : openAfterSessionExpired()`, `S -> CH : open()`, `S -> TL : open()` berarti `features` memanggil `pages`, padahal FSD hanya mengizinkan impor ke bawah.
- **Keputusan:** `AuthService` menerima objek navigasi halaman lewat **konstruktor**: `new AuthService(pages: AuthPages)`, dengan `AuthPages = { loginPage: { open, openAfterSessionExpired }, citizenHomePage: { open }, taskListPage: { open } }` (interface di `features/login/model`). Instansnya dibuat **di lapisan app** (`src/app/providers/auth.ts`) dengan fungsi navigasi dari `#pages/masuk`, `#pages/beranda`, `#pages/tugas`. Di dalam `AuthService`, pesan sequence diwujudkan sebagai `this.pages.loginPage.open()`, `this.pages.citizenHomePage.open()`, dan seterusnya, jadi **nama metode tetap sama** dengan class diagram.
- **Penyimpangan dari class diagram (bahan CDR):** konstruktor `AuthService(pages: AuthPages)` dan interface `AuthPages` belum ada di `class-UC-02.puml`. Diusulkan diselaraskan saat CDR (temuan P-1), pola sama dengan P-1 UC-01.
- **Alternatif:** (a) `AuthService` memanggil `goto()` langsung, ditolak karena metode `LoginPage.open()` dll. tidak lagi punya pemanggil dan nama rute tersebar ke `features`; (b) *store* global "halaman tujuan" yang dibaca rute, ditolak karena menambah keadaan global; (c) metode `setPages()`, ditolak karena konstruktor lebih sederhana dan instans hanya dibuat sekali.

## R-06 Tempat pemicu lanjutan (`restoreSession`)

- **Keputusan:** `authService.restoreSession()` dipanggil **sekali** dari `src/app/routes/+layout.svelte` saat tata letak akar dipasang (`onMount`). Rute `/` menjadi layar kosong tanpa isi (tidak lagi merangkai `LoginPage`), karena `restoreSession()` yang membuka layar Masuk atau beranda. `+layout.ts` tetap berisi `ssr = false`.
- **Alasan:** `restoreSession()` berpindah layar (`goto`). Memanggil `goto` di dalam fungsi `load` (`+layout.ts`) saat navigasi pertama masih berjalan tidak dianjurkan SvelteKit dan rawan membatalkan navigasi awal. `onMount` di tata letak akar berjalan sekali per pembukaan aplikasi, sesuai "saat aplikasi dibuka". Rute `/` kosong mencegah layar Masuk berkedip sebelum pengguna yang sudah masuk dibawa ke beranda.
- **Penyimpangan dari batasan peneliti:** batasan menyebut "penjaga peran di `src/app/routes/+layout.ts`". (1) Pemanggilan diletakkan di `+layout.svelte` karena alasan di atas. (2) **Penjaga peran** dalam arti menolak akses rute menurut peran (misalnya Warga membuka `/tugas`) **tidak** diatur spec UC-02, jadi tidak dibuat. Dicatat sebagai temuan P-3.
- **Alternatif:** `load` di `+layout.ts` dengan `redirect()`, ditolak karena `redirect` tidak dapat memanggil `LoginPage.open()` / `openHome()` sesuai sequence.

## R-07 Kontrak `POST /auth/login` dan pemetaan galat (D-2)

- **Keputusan:** badan permintaan `{ "no_hp": string, "kata_sandi": string }` (kunci sama dengan pendaftaran, R-09 UC-01). Balikan 200 `{ "token": string, "peran": string, "nama"?: string, "instansi"?: string }` (`docs/03-api/kebutuhan-api-mobile.md` no. 2). Hanya `token` dan `peran` yang dibaca. Pemetaan status (keputusan D-2, **usulan yang harus disepakati tim web**): 401 → 4a, 423 → 4b, 403 → 4c, status lain non-2xx → 4d, gagal terhubung/batas waktu → 3a. Rincian di `contracts/post-auth-login.md`.
- **Balikan 200 yang tidak lengkap:** `token` tidak ada atau bukan string tak kosong → `LoginResult.role = null` → 4d (respons tak terduga).
- **Alternatif:** lihat design-notes D-2.

## R-08 Pemetaan nilai peran (D-7)

- **Keputusan:** di `shared/api/types.ts`: `warga` → `citizen`, `petugas_polres` → `policeOfficer`, `petugas_instansi` → `agencyOfficer`, `admin`, `admin_polres`, `admin_polsek` → `admin`. Nilai lain, kosong, atau tidak ada → `null`.
- **Alasan:** nilai `warga`/`petugas_polres`/`petugas_instansi` dari `kebutuhan-api-mobile.md`; nilai admin belum ada di kontrak, jadi ketiga ejaan yang wajar dipetakan ke `admin` agar 4c (bukan 4d) tetap berlaku. **Butir untuk tim web.**
- **Alternatif:** memperlakukan nilai admin yang tidak dikenal sebagai `null` (4d), ditolak karena akun admin harus mendapat pesan 4c.

## R-09 Penanganan 401 global dan token di `ApiClient` (D-3, D-4)

- **Keputusan:** `ApiClient` (shared/api/client.ts) mendapat dua metode publik sesuai class diagram: `setTokenProvider(provider)` (mengganti titik sambung privat `tokenProvider` dari UC-01) dan `setUnauthorizedHandler(handler)`. Di `request()`: header `Authorization: Bearer <token>` dipasang bila penyedia mengembalikan token; respons **401 pada path selain `/auth/login`** memanggil *handler* lalu tetap dilempar sebagai `ApiError(401)`. Respons 401 pada `/auth/login` hanya dilempar sebagai `ApiError(401)` (4a).
- **Mode mock:** `handleMockRequest` tidak menerima header, jadi token tidak diperiksa mock di UC-02 (tidak ada *endpoint* bertoken di UC-02, lihat P-2).
- **Alternatif:** penanganan 401 di setiap pemanggil, ditolak karena berulang dan rawan terlewat.

## R-10 Navigasi ke layar Masuk setelah sesi berakhir

- **Keputusan:** `openAfterSessionExpired()` = `goto('/masuk', { state: { sessionExpired: true } })` di `pages/masuk/model/navigation.ts`, pola sama dengan `openAfterRegistration()` (R-05 UC-01). `LoginPage` membaca `page.state.sessionExpired` lalu memanggil `showSessionExpired()`. `App.PageState` di `src/app.d.ts` diberi `sessionExpired?: boolean`.
- **Alternatif:** parameter URL, ditolak karena pesan muncul lagi saat URL dibuka ulang.

## R-11 Layar tujuan sementara

- **Keputusan:** `pages/beranda` (`CitizenHomePage`) dan `pages/tugas` (`TaskListPage`) dibuat sebagai kerangka: `AppBar` berjudul "Beranda Warga" / "Daftar Tugas" saja, tanpa isi dan tanpa tindakan. Masing-masing punya `open()` = `goto('/beranda')` / `goto('/tugas')`.
- **Alasan:** UC-02 hanya mensyaratkan layar itu terbuka (D-6). Isi layar milik UC-03 dan UC-08.
- **Alternatif:** menunda rute sampai UC-03/UC-08, ditolak karena langkah 6 tidak bisa diuji.

## R-12 Pesan dan komponen di layar Masuk

- **Keputusan:** `LoginPage` memakai `TextField` (nomor HP `type="tel"`, kata sandi `type="password"`), `Button` primer "Masuk", dan `Button` teks "Daftar Akun" (sudah ada). Galat 2a ditampilkan di `TextField` (`error`). Pesan umum 3a, 4a–4d, \*a ditampilkan di satu kotak pesan `role="alert"` di atas formulir, dengan gaya yang sama seperti kotak pesan umum `RegisterPage` (design.md §7.7). Pesan berhasil daftar (UC-01) tetap `role="status"`. Teks pesan di `pages/masuk/config/messages.ts`. Teks "Isian ini wajib diisi" dipakai ulang dari `entities/user/config/messages.ts` (diekspor lewat `#entities/user`).
- **Penghapusan pesan lama:** setiap kali Masuk ditekan, pesan umum dan galat isian sebelumnya dihapus lebih dulu (sama dengan `RegisterPage`), agar pesan di layar selalu milik percobaan terakhir.
- **Alternatif:** komponen pesan baru di `shared/ui`, ditolak karena belum dibutuhkan lebih dari dua layar.

## R-13 Kegagalan penyimpanan aman

- **Keputusan sementara:** bila `saveSession()` melempar galat (misalnya KeyStore gagal), `AuthService.login()` mengembalikan `LoginOutcome(failed)` (pesan 4d) dan tidak membuka beranda.
- **Alasan:** spec tidak mengatur kegagalan ini. Pengguna tidak boleh dianggap masuk tanpa token tersimpan (FR-003). Dicatat sebagai temuan P-5 untuk dikonfirmasi peneliti.
- **Alternatif:** tetap masuk dengan token hanya di memori, ditolak karena bertentangan dengan langkah 5.

## R-14 Privasi

- **Keputusan:** sama dengan R-13 UC-01. Tambahan untuk UC-02: token tidak pernah dicetak, termasuk saat `SecureStorage` gagal; `LoginCredentials` hanya hidup di fungsi kirim `LoginPage` sampai `login()` selesai; kata sandi tidak diteruskan ke `Session`, `SecureStorage`, atau `currentSession`. Isian kata sandi dikosongkan pada 4a–4c sesuai spec.
