# Pengecekan Diagram dan CDR · UC-02 Masuk ke aplikasi

> Disiapkan agen pada 2026-11-30. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama, termasuk keputusan temuan plan P-1 sampai P-5 sesuai usulan. Status `sequence-UC-02.puml`, `class-UC-02.puml`, dan `design-notes.md` menjadi `FIX (CDR-UC-02, 2026-11-30)`.
> **Berkas:** specs/002-uc02-masuk/spec.md, robustness.puml (FIX, PDR-UC-02), sequence-UC-02.puml, class-UC-02.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/post-auth-login.md, quickstart.md, docs/model/class-model.puml

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Pembatas `== … ==` untuk PL, langkah 1–6, dan \*a; blok `alt` untuk 2a, 3a (dua jalur), 4a, 4b, 4c (dua jalur), 4d (dua jalur), PL dengan/tanpa token, dan beranda per peran (design-notes §4, §6). |
| Objek sequence sesuai robustness yang FIX | Lolos | 17/17 control robustness punya pesan. Boundary → `LoginPage`, `CitizenHomePage`, `TaskListPage`, `ApiClient`; entity → `Session`, `User` (peran = `UserRole`). Objek tambahan hanya infrastruktur/tipe data (`LoginCredentials`, `SecureStorage`, `NetworkStatus`), dijelaskan di design-notes §2. |
| Setiap metode class berasal dari pesan sequence | Lolos | 26/26 metode baru punya pesan asal (dicek dengan skrip); 3 metode lama dari sequence UC-01. Konstruktor `AuthService(pages)` hasil revisi P-1 tercatat di `note over S` pada awal PL. |
| Tidak ada perilaku di luar spec.md | Lolos | Teks pesan sama persis dengan Clarifications spec. Kode 401/423/403 adalah pemetaan teknis (keputusan D-2), bukan perilaku baru. |

**Render:** ketiga diagram dan model bersama dirender tanpa galat dengan PlantUML dari ekstensi VS Code (`-charset UTF-8`). Label `*a` di sequence sudah ditulis `~*a`.

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas/metode `class-UC-02.puml` → lapisan/slice/segmen/berkas FSD beserta pesan asalnya; bagian "Urutan panggilan" mengikuti sequence untuk PL, masuk, dan \*a. |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Hal di luar spec tidak dibuat dan dicatat sebagai temuan: penjaga peran per rute (P-3b), nama di sesi (P-4), indikator memuat/tekan berulang (P-6). Satu-satunya keputusan perilaku sementara (P-5, kegagalan penyimpanan → 4d) disetujui peneliti. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos | SvelteKit + TypeScript, adapter-static, Capacitor 8. Satu plugin baru, `@aparajita/capacitor-secure-storage@^8.0.1`, dipasang karena langkah 5 dan NFR-06 membutuhkannya. Token tidak di `localStorage`/`Preferences`; kata sandi tidak disimpan; tanpa log. FSD: tidak ada impor ke atas/samping (pernyataan lapisan di plan.md). |

**Keputusan:** **Lolos**

## Keputusan temuan plan saat CDR

| Butir | Keputusan |
|---|---|
| P-1 | **Diterima dan diselaraskan.** `+ AuthService(pages: AuthPages)` dan interface `AuthPages`, `PageNavigation`, `LoginPageNavigation` «utility» ditambahkan ke `class-UC-02.puml` dan `class-model.puml`; catatan pembuatan instans di sequence (design-notes §7). |
| P-2 | **Sesuai usulan.** \*a (US4-1, US4-2, US4-3, US4-4, US4-7) diperiksa lewat tinjauan kode saat converge, lalu diuji BBT pada UC pertama yang punya permintaan bertoken (UC-03 atau UC-08). |
| P-3 | **Sesuai usulan.** (a) `restoreSession()` dipanggil di `+layout.svelte` (`onMount`); (b) penjaga akses rute per peran tidak dibuat di UC-02. |
| P-4 | **Sesuai usulan.** Nama tidak disimpan di sesi. |
| P-5 | **Sesuai usulan.** Kegagalan menyimpan token → `LoginOutcome(failed)` (pesan 4d), tidak masuk. |
| P-6, P-7, P-8 | Tetap catatan: P-6 bisa dibawa ke clarify bila perlu; P-7 disepakati dengan tim web sebelum BBT mode `live`; P-8 dicek saat `npx cap sync android`. |

## Butir tertunda (tidak menghalangi Lolos)

1. **Robustness `~*a`:** usulan tampilan di `robustness-notes.md` §5 (PERLU TINJAU ULANG) masih menunggu keputusan peneliti; tidak mengubah objek atau hubungan.
2. **Kontrak tim web:** kode 401/423/403 untuk `POST /auth/login`, nilai peran admin, dan 401 untuk token kedaluwarsa (design-notes §5, `contracts/post-auth-login.md`).
3. **Pemeriksaan nama di kode:** daftar cek §4.4 butir terakhir dicek saat implement dan converge.

## Catatan revisi setelah CDR

| Tanggal | Butir | Perubahan | Keputusan |
|---|---|---|---|
| — | — | — | — |


## Catatan revisi setelah CDR

| Tanggal | Asal | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-02 | clarify UC-02 (FR-012–FR-014, halaman Akun) | `sequence-UC-02.puml`: bagian "Halaman Akun" (`CH/TL -> PS : openAccount()`, `PS -> AP : open()/showLoading()`, `PS -> API : getCurrentUser()`, `UserProfile.fromData()`, `showProfile()` / `showLoadFailed()`, Coba Lagi `AP -> PS : loadProfile()`, 401 → \*a) dan "Keluar akun dari halaman Akun" (`AP -> LD : open()`, `LD -> S : logout()`, `clearSession()`, `LP.open()`; Tidak `LD.close()`). Kelas baru `AccountPage`, `ProfileService`, `UserProfile` (D-11, di luar peta §0.4, disetujui), `UserProfileData`, `ProfilePages`; `ApiClient.getCurrentUser()`. Keputusan D-9 s.d. D-13 (design-notes §9). Semua metode baru berpesan asal. | **Lolos** (CDR revisi), disetujui peneliti |