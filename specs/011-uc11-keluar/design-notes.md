# Catatan Design · UC-11 Keluar dari aplikasi

> **STATUS:** FIX (CDR-UC-11, 2026-12-12) · **Diagram:** `sequence-UC-11.puml`, `class-UC-11.puml` · **Masukan:** `spec.md`, `robustness.puml` (FIX, PDR-UC-11), `docs/01-requirements/domain-model.puml`, `docs/model/class-model.puml`, `docs/aturan-diagram.md` §3–§4

## 1. Asal rancangan

- Semua pesan dan kelas UC-11 **sudah ada** di rancangan UC-02 (bagian "Halaman Akun" dan "Keluar akun dari halaman Akun" di `specs/002-uc02-masuk/sequence-UC-02.puml` dan `class-UC-02.puml`, CDR revisi 2026-12-02; design D-9 s.d. D-13 di `specs/002-uc02-masuk/design-notes.md` §9) dan di kode.
- `/speckit-design` UC-11 memindahkan rancangan itu tanpa mengubah nama, tanda tangan, atau urutan pesan. Yang berubah hanya label blok: nomor langkah UC-11 (`1`, `2a`, `3`, `6`, `6a`, `sesi berakhir`) dan pembatas `== … ==` per langkah.
- Alur sesi berakhir digambar lengkap di UC-11 (`handleSessionExpired()` → `clearSession()` → `openAfterSessionExpired()` → `showSessionExpired()`), karena diagram UC-11 tidak boleh merujuk diagram *use case* lain.

## 2. Kelas

| Kelas | Peran | Asal |
|---|---|---|
| `CitizenHomePage`, `TaskListPage` | boundary asal tab Akun | UC-03, UC-08 (kelas bersama) |
| `AccountPage` | boundary Layar Akun (S12) | UC-02 revisi (D-13) |
| `LogoutDialog` | boundary Dialog Keluar Akun (S3c) | UC-04, dipindah ke AccountPage di UC-02 revisi |
| `LoginPage` | boundary Layar Masuk (S2) | UC-01/UC-02 |
| `ApiClient` | boundary API Lapor Api | UC-01/UC-02 |
| `ProfileService` | control profil | UC-02 revisi (D-10) |
| `AuthService` | control sesi | UC-02 |
| `UserProfile` | entity profil yang ditampilkan | UC-02 revisi (D-11) |
| `Session`, `UserRole` | entity sesi dan peran | UC-02 |
| `UserProfileData`, `ProfilePages`, `AccountPageView`, `AuthPages`, `PageNavigation`, `LoginPageNavigation`, `SecureStorage`, `ApiError`, `NetworkError` | kelas pembantu | UC-01/UC-02 |

**Operasi baru:** tidak ada. Semua operasi sudah ada di `docs/model/class-model.puml` dan kode.

**Objek tambahan di luar robustness (§3.2 butir 9):** `SecureStorage` (penyimpanan aman sesi) dan `ApiClient` (klien API), sama dengan UC-02.

## 3. Tabel cek

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| 1 | `A -> CH/TL : ketuk tab "Akun"`; `CH/TL -> PS : openAccount()`; `PS -> AP : open()` | Layar Beranda Warga, Layar Daftar Tugas, Tampilkan profil | `ProfileService.openAccount()`, `AccountPage.open()` |
| 2 | `PS -> PS : loadProfile()`; `PS -> AP : showLoading()`; `PS -> API : getCurrentUser()` | Tampilkan profil, Sesi, API Lapor Api | `ProfileService.loadProfile()`, `AccountPage.showLoading()`, `ApiClient.getCurrentUser()` |
| 3 | `PS -> UP : UserProfile.fromData(data)`; `PS -> AP : showProfile(profile)` | Tampilkan profil, Pengguna, Layar Akun | `UserProfile.fromData()`, `AccountPage.showProfile()` |
| 4 | `A -> AP : tekan "Keluar"` | Layar Akun, Tampilkan konfirmasi keluar | (aksi aktor) |
| 5 | `AP -> LD : open()` | Tampilkan konfirmasi keluar, Dialog Keluar Akun | `LogoutDialog.open()` |
| 6 | `A -> LD : tekan "Ya"`; `LD -> S : logout()` | Dialog Keluar Akun, Keluar akun | `AuthService.logout()` |
| 7 | `S -> ST : clearSession()`; `S -> LP : open()` | Keluar akun, Sesi, Layar Masuk | `SecureStorage.clearSession()`, `LoginPage.open()` |
| 2a | `PS -> AP : showLoadFailed()`; opt Coba Lagi `AP -> PS : loadProfile()` | 2a Tampilkan profil gagal dimuat, Layar Akun | `AccountPage.showLoadFailed()`, `ProfileService.loadProfile()` |
| 3a | opt `A -> AP : tarik halaman ke bawah`; `AP -> PS : loadProfile()` | Layar Akun, Tampilkan profil | `ProfileService.loadProfile()` |
| 6a | `A -> LD : tekan "Tidak"`; `LD -> LD : close()` | Dialog Keluar Akun, Tampilkan konfirmasi keluar, Layar Akun | `LogoutDialog.close()` |
| Sesi berakhir | `API -> S : handleSessionExpired()`; `S -> ST : clearSession()`; `S -> LP : openAfterSessionExpired()`; `LP -> LP : showSessionExpired()` | Tampilkan profil, Akhiri sesi dan buka layar Masuk, Sesi, Layar Masuk | `AuthService.handleSessionExpired()`, `SecureStorage.clearSession()`, `LoginPage.openAfterSessionExpired()`, `LoginPage.showSessionExpired()` |

## 4. Daftar cek (§3.4 dan §4.4)

- [x] Semua langkah spec.md ada sebagai pembatas `== … ==` (langkah 2–3 dan 6–7 digabung dalam satu pembatas karena berada di blok `alt` yang sama).
- [x] Semua alur alternatif ada di blok `alt`/`opt` (2a, 3a, 6a, sesi berakhir).
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §3).
- [x] Setiap metode class berasal dari pesan sequence; tidak ada metode tanpa pesan.
- [x] Tidak ada perilaku atau objek di luar spec dan robustness.

## 5. Temuan

Tidak ada temuan untuk `/speckit-clarify`.

**Catatan:** komentar kode yang menyebut asal UC-02 untuk halaman Akun diperbarui ke UC-11 atas keputusan peneliti (plan P-1, 2026-12-12). Hanya komentar; perilaku tidak berubah.

## 6. Revisi 3a tarik ke bawah (clarify 2026-12-12, converge F1) · DITERIMA 2026-12-12

Blok `opt 3a` ditambahkan di sequence; label relasi `AccountPage ..> ProfileService` menjadi "Coba Lagi / tarik ke bawah". Tidak ada kelas atau operasi baru; kode (`PullToRefresh onRefresh={onRetry}` di `AccountPage.svelte`) sudah ada.
