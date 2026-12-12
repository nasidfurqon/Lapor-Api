# Catatan Robustness · UC-02 Masuk ke aplikasi

> **STATUS:** FIX (PDR-UC-02, 2026-11-30) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-02.md` v0.7 dan bagian Clarifications sesi 2026-11-30)
> STATUS: FIX (PDR-UC-02, 2026-11-30). Bahan PDR: `docs/02-review/PDR-UC-02.md`.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| PL | Aplikasi dibuka: token tersimpan → beranda sesuai peran; tanpa token → layar Masuk | *Periksa sesi tersimpan*, Sesi (entity), *Buka beranda sesuai peran*, Layar Masuk | CS → ES; CS → C6; CS → BM |
| 1 | Pengguna membuka layar Masuk | Warga, Petugas (actor), Layar Masuk | AW → BM; AP → BM |
| 2 | Pengguna mengisi nomor HP dan kata sandi, lalu menekan Masuk | Warga, Petugas (actor), Layar Masuk, *Periksa isian masuk* | AW/AP → BM → C2 |
| 3 | Aplikasi memeriksa jaringan lalu mengirim data ke API | *Periksa koneksi jaringan*, *Kirim data masuk*, API Lapor Api | C2 → CN → C3 → API |
| 4 | API memeriksa akun, mengembalikan token dan peran; aplikasi memeriksa peran | API Lapor Api, *Kirim data masuk*, *Periksa peran pengguna*, Pengguna (entity) | C3 → API (pemeriksaan akun di API, tidak digambar lebih dalam); C3 → CP → EP |
| 5 | Aplikasi menyimpan token (dan peran) secara aman | *Simpan token sesi*, Sesi (entity) | CP → C5 → ES |
| 6 | Membuka Beranda Warga (Warga) atau Daftar Tugas (Petugas) | *Buka beranda sesuai peran*, Pengguna (entity), Layar Beranda Warga, Layar Daftar Tugas | C5 → C6 → EP; C6 → BW → AW; C6 → BT → AP |
| 2a | Isian kosong: tandai "Isian ini wajib diisi", data tidak dikirim | *2a Tandai isian kosong*, Layar Masuk | C2 → C2a → BM (CN dan C3 tidak dilalui) |
| 3a | Jaringan tidak tersedia (sebelum mengirim, atau gagal terhubung / batas waktu habis): pesan, isian tetap | *3a Tampilkan jaringan tidak tersedia*, Layar Masuk | CN → C3a → BM; C3 → C3a |
| 4a | Nomor HP atau kata sandi salah: "Nomor HP atau kata sandi salah."; kata sandi dikosongkan | *4a Tampilkan nomor HP atau kata sandi salah*, *4a-4c Kosongkan isian kata sandi*, Layar Masuk | C3 → C4a → BM; C4a → CK → BM |
| 4b | Akun dinonaktifkan: "Akun Anda dinonaktifkan. Hubungi Admin Polres."; kata sandi dikosongkan | *4b Tampilkan akun dinonaktifkan*, *4a-4c Kosongkan isian kata sandi*, Layar Masuk | C3 → C4b → BM; C4b → CK → BM |
| 4c | Akun admin (ditolak API atau peran admin pada balikan): "Akun admin masuk melalui aplikasi web."; token tidak disimpan; kata sandi dikosongkan | *4c Tampilkan admin masuk lewat web*, *Periksa peran pengguna*, *4a-4c Kosongkan isian kata sandi*, Layar Masuk | C3 → C4c; CP → C4c; C4c → BM; C4c → CK → BM (C5 tidak dilalui) |
| 4d | Galat server / respons tak terduga / peran kosong atau tidak dikenal: "Gagal masuk, coba lagi"; isian tetap | *4d Tampilkan gagal masuk*, *Periksa peran pengguna*, Layar Masuk | C3 → C4d; CP → C4d; C4d → BM (C5 tidak dilalui) |
| \*a | 401 saat aplikasi dipakai: hapus token, kembali ke layar Masuk, "Sesi Anda telah berakhir. Silakan masuk kembali." | API Lapor Api, *\*a Hapus token sesi*, Sesi, *\*a Kembali ke layar masuk*, *\*a Tampilkan sesi berakhir*, Layar Masuk | API → CXa → ES; CXa → CXa2 → BM; CXa2 → CXa3 → BM |

**Ringkasan:** 14 dari 14 langkah terpetakan (6 alur utama, 7 alur alternatif, 1 pemicu lanjutan).

**Perubahan dari versi sebelum clarify:**
- Control baru `Periksa sesi tersimpan` untuk pemicu lanjutan (T-06).
- Control baru `Periksa isian masuk` dan `2a Tandai isian kosong` (T-03).
- Control baru `Periksa koneksi jaringan`, `3a Tampilkan jaringan tidak tersedia`, dan `4d Tampilkan gagal masuk` (T-02).
- Control baru `Periksa peran pengguna`; peran admin menuju 4c dan peran tidak dikenal menuju 4d sebelum token disimpan (T-04, T-07).
- Control baru `4a-4c Kosongkan isian kata sandi` (T-05).
- Control baru `*a Hapus token sesi` dengan hubungan ke `Sesi` (T-06).
- Teks pesan dari T-01 ditambahkan ke `note` sebagai rincian.

**Catatan gambar:**
- S2 Masuk dan S2b Masuk (galat) digambar sebagai **satu boundary** `Layar Masuk` (§2.3 butir 4 dan 12). Kembali ke layar Masuk pada 2a–4d dan \*a memakai boundary yang sama.
- Layar tujuan memakai nama storyboard: `Layar Beranda Warga` (S3, UC-03) dan `Layar Daftar Tugas` (P1, UC-08). Isinya bukan bagian UC-02.
- Aktor digambar sebagai `Warga` dan `Petugas` (aktor induk menurut katalog §4). Petugas Polres dan Petugas Instansi sama-sama menuju Daftar Tugas; perbedaan menunya diatur UC-08/UC-09 (jawaban T-04).
- **Pemicu lanjutan (PL)** tidak punya layar storyboard tersendiri (tidak ada layar pembuka), jadi `Periksa sesi tersimpan` digambar tanpa boundary pemicu. Perilakunya jelas di spec, sehingga ini bukan temuan perilaku. Jika storyboard nanti menambah layar pembuka, boundary-nya ditambahkan di sini.
- Pada \*a, sumber 401 adalah `API Lapor Api` (boundary → control), karena 401 dapat muncul dari layar mana pun "saat aplikasi dipakai".
- **Calon kelas pengelola (§2.3 butir 9):** *Periksa sesi tersimpan*, *Kirim data masuk*, *Periksa peran pengguna*, *Simpan token sesi*, dan *\*a Hapus token sesi* memegang `Sesi` dan `Pengguna`; calon satu kelas pengelola sesi/autentikasi. *Periksa koneksi jaringan* dapat dipakai ulang dari UC-01. Penanganan 401 (\*a) kemungkinan terpusat untuk semua UC yang memanggil API. Diputuskan pada *detailed design*.

## 2. Usulan objek baru

| Nama | Alasan | Langkah sumber | Catatan |
|---|---|---|---|
| **Sesi** | Langkah 4–5 menyebut token sesi yang disimpan aman; \*a menghapusnya; pemicu lanjutan membacanya saat aplikasi dibuka. Konsep ini belum ada di `domain-model.puml`. | 4, 5, \*a, PL | **Disetujui peneliti (object discovery, PDR-UC-02 2026-11-30).** Ditambahkan ke `domain-model.puml` dengan hubungan Pengguna "1" -- "0..1" Sesi : memiliki; kelas kode `Session` (peta §0.4). Komit: `model: tambah Sesi (UC-02)`. |

**Usulan atribut** untuk *updated domain model* (belum dimasukkan; menunggu keputusan peneliti, lihat PDR-UC-02 C-4):

| Kelas | Atribut | Langkah sumber | Catatan |
|---|---|---|---|
| Pengguna | nomor HP | 2, BR-12 | Dipakai untuk masuk; tidak ditulis ke log (NFR-06) |
| Pengguna | peran | 4, 6 | Mungkin cukup diwakili generalisasi yang sudah ada; diputuskan saat *object discovery* |
| Pengguna | status aktif | 4b | Ditentukan API; aplikasi hanya menerima hasilnya |
| Sesi | token, peran | 4, 5, PL | Disimpan aman (NFR-06); peran dipakai memilih beranda saat aplikasi dibuka |

## 3. Temuan

Tidak ada temuan terbuka. Temuan T-01 sampai T-08 sudah terjawab lewat `/speckit-clarify` pada 2026-11-30 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-01 | Teks pesan 4a, 4b, 4c, \*a | "Nomor HP atau kata sandi salah." · "Akun Anda dinonaktifkan. Hubungi Admin Polres." · "Akun admin masuk melalui aplikasi web." · "Sesi Anda telah berakhir. Silakan masuk kembali." Semua pesan umum di layar Masuk |
| T-02 | Jaringan dan galat server | 3a (pola UC-01) dan 4d "Gagal masuk, coba lagi"; isian tetap |
| T-03 | Isian kosong | 2a: ditandai "Isian ini wajib diisi", tidak dikirim; nomor HP spasi saja = kosong |
| T-04 | Menu Petugas Polres vs Instansi; peran tidak dikenal | Perbedaan menu di UC-08/UC-09; peran tidak dikenal → 4d tanpa menyimpan token |
| T-05 | Isian setelah ditolak | 4a–4c: nomor HP tetap, kata sandi dikosongkan; 3a/4d: kedua isian tetap |
| T-06 | Token pada \*a; sesi saat dibuka ulang | Token dihapus pada \*a; token tersimpan → langsung ke beranda sesuai peran |
| T-07 | Siapa yang menolak admin | API dan aplikasi; peran admin pada balikan → 4c tanpa menyimpan token |
| T-08 | Tujuan setelah masuk ulang dari \*a | Beranda sesuai peran (langkah 6) |

**Butir untuk tim web (bukan temuan perilaku):**
- Kontrak `POST /auth/login` harus membedakan 4a, 4b, dan 4c (kode HTTP dan kode galat), mengembalikan nilai peran (`warga`, `petugas_polres`, `petugas_instansi`), dan memastikan 401 dipakai untuk token kedaluwarsa. Dicatat untuk `docs/03-api/`.

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`), termasuk rincian hasil clarify.
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`). Aturan hubungan §2.2 tidak dilanggar: actor → boundary; boundary → actor/control (`BW → AW`, `BT → AP`, `BM → C2`, `API → CXa`); control → boundary/control/entity; tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.
- [x] Setiap langkah alur utama, alternatif, dan pemicu lanjutan terpetakan (14/14).
- [x] Nama boundary sesuai storyboard (Layar Masuk = S2/S2b, Layar Beranda Warga = S3, Layar Daftar Tugas = P1); boundary sistem luar `API Lapor Api`; entity `Pengguna` dan `Sesi` sesuai *domain model* (Sesi ditambahkan setelah disetujui).
- [x] Tidak ada perilaku di luar spec.md.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan ini. Cek render sebelum PDR.

## 5. PERLU TINJAU ULANG · Tampilan label `*a` (2026-11-30)

> `robustness.puml` berstatus **FIX (PDR-UC-02)**, jadi tidak ditimpa. Usulan di bawah menunggu keputusan peneliti.

- **Masalah:** PlantUML membaca `*` di awal teks sebagai butir daftar (creole). Akibatnya baris `*a.` di `note` dan nama control `*a Hapus token sesi`, `*a Kembali ke layar masuk`, serta `*a Tampilkan sesi berakhir` tampil sebagai "• a …" saat dirender.
- **Usulan perubahan:** tambahkan karakter lolos `~` di depan `*` pada baris 41 (`~*a. Token kedaluwarsa …`) dan baris 71–73 (`control "~*a Hapus token sesi"` dst.). Label panah `"*a"` tidak terdampak.
- **Dampak ke objek dan hubungan:** **tidak ada.** Hanya tampilan teks; nama objek, hubungan, dan perilaku tetap. Tidak ada usulan objek baru dan tidak ada temuan baru.
- **Artefak lain:** `sequence-UC-02.puml` (DRAF) sudah memakai `~*a` pada `note` dan pembatas `== ~*a. … ==`.

## Catatan clarify 2026-12-01 (dari /speckit-analyze UC-04, temuan C1)

Spec menambah FR-009b (sesi tersimpan tanpa identitas akun → dianggap tidak ada token, layar Masuk tanpa pesan) dan FR-003b (balikan masuk tanpa `user_id` → 4d). **Robustness FIX tidak berubah**, karena kedua perilaku memakai objek yang sudah ada:
- FR-009b → `Periksa sesi tersimpan` → cabang PL tanpa token → `Layar Masuk`;
- FR-003b → `Kirim data masuk` → `4d Tampilkan gagal masuk`.

Tidak ada usulan objek baru.

## 6. PERLU TINJAU ULANG · halaman Akun dan keluar akun (clarify 2026-12-02, setelah CDR) · DIPUTUSKAN 2026-12-02

> `robustness.puml` berstatus FIX (PDR-UC-02) dan **tidak diubah**. Clarify 2026-12-02 menambah FR-012, FR-013, FR-013a, dan FR-014: tab Akun untuk Warga dan Petugas, halaman Akun (profil dari API), serta tombol Keluar yang dipindah dari Beranda Warga (UC-04 FR-004b). Perubahan diagram di bawah ini diusulkan untuk diputuskan peneliti.

**Usulan objek dan hubungan** (simbol dan matriks §2.1–§2.2):

| Objek | Jenis | Hubungan |
|---|---|---|
| `Layar Akun` (BA) | boundary baru (usulan storyboard **S12 Akun**, dipakai Warga dan Petugas) | `AW → BA`, `AP → BA` (ketuk tab Akun dari `BW` / `BT`) |
| `Dialog Keluar Akun` (BKA) | boundary yang sudah ada di UC-04 (S3c) | `AW → BKA`, `AP → BKA` |
| `Tampilkan profil` (CPr) | control baru | `BW → CPr`, `BT → CPr` (tab Akun); `BA → CPr` (Coba Lagi); `CPr → ES` (sesi untuk permintaan); `CPr → API` (minta profil); `CPr → EP` (data Pengguna); `CPr → BA` |
| `Tampilkan profil gagal dimuat` (CPrF) | control baru | `CPr → CPrF → BA` (pesan + Coba Lagi; Keluar tetap) |
| `Tampilkan konfirmasi keluar` (CK1) | control (pola UC-04) | `BA → CK1 → BKA`; Tidak: `BKA → CK1 → BA` |
| `Keluar akun` (CK2) | control (pola UC-04) | `BKA → CK2 → ES` (hapus sesi); `CK2 → BM` |
| 401 saat minta profil | dipakai ulang | `CPr → CXa` (alur \*a yang sudah ada) |

- `Pengguna` dan `Sesi` sudah ada di diagram. `Draf Laporan` sengaja **tidak** dihubungkan ke `Keluar akun` (UC-04 FR-004a).
- Data profil tidak disimpan: tidak ada panah dari `Tampilkan profil` ke penyimpanan selain membaca `Sesi`.
- Catatan teks UC di diagram ditambah ringkasan "Halaman Akun (clarify 2026-12-02)".

**Usulan objek baru untuk *domain model*:** tidak ada. Atribut profil (nama, nomor HP, alamat, instansi/Polsek) adalah atribut `Pengguna` / `Warga` / `Petugas Instansi` yang sudah ada.

**Dampak lintas UC:**
- UC-04 `robustness.puml` (FIX): `BB → CK1` ("Keluar" dari Beranda) diganti asal dari `Layar Akun`. Usulan: hubungan keluar akun dipindah ke UC-02, dan UC-04 cukup merujuk. Dicatat di `specs/004-uc04-draf-laporan/robustness-notes.md` saat peneliti menyetujui.
- UC-05/UC-07: navigasi bawah bertambah tab Akun (tanpa perubahan perilaku UC itu).

**Dampak hilir (spec-anchored loop; UC-02 sudah lewat CDR dan diimplementasikan):**
- `sequence-UC-02.puml`, `class-UC-02.puml`, `class-model.puml`:
  - `AccountPage` «boundary»;
  - `AuthService` / layanan profil (`loadProfile()`);
  - `ApiClient.getCurrentUser()` (`GET /api/auth/me`);
  - `LogoutDialog` dan `AuthService.logout()` dipakai ulang dari UC-04.
- UC-04 `sequence-UC-04.puml` bagian "Keluar akun": asal dari `AccountPage`, bukan `CitizenHomePage`.
- `plan.md`, `tasks.md`, `quickstart.md` UC-02 (dan catatan UC-04).
- Kode:
  - `shared/ui/BottomNav` (tab Akun Warga dan Petugas);
  - halaman Akun baru;
  - `CitizenHomePage` (hapus tombol Keluar);
  - rute baru;
  - `ApiClient` dan mock `GET /api/auth/me`.
- `docs/design.md` §7.8 dan §8; storyboard (layar Akun baru).

**Keputusan peneliti (2026-12-02):** usulan disetujui dan diterapkan di `robustness.puml` (65 panah, tanpa pelanggaran matriks §2.2, semua objek terhubung). Objek keluar akun di `specs/004-uc04-draf-laporan/robustness.puml` dihapus dan diganti rujukan ke UC-02 (66 panah). Berikutnya: `/speckit-design` UC-02 (dan bagian "Keluar akun" sequence UC-04) → CDR revisi → `/speckit-tasks` → `/speckit-implement`.

## 7. PERLU TINJAU ULANG · pemisahan halaman Akun dan keluar akun ke UC-11 (clarify 2026-12-12) · DIPUTUSKAN 2026-12-12

> Tahap *Code Review and Model Update*. Teks UC-02 memuat dua tujuan dengan pemicu berbeda (masuk dan keluar), sehingga melebihi pedoman dua paragraf Rosenberg & Stephens (2007, Bab 3); contoh studi kasus buku itu memodelkan Login dan Logout sebagai dua *use case* (Gambar 3-6).

- Objek `Layar Akun`, `Dialog Keluar Akun`, `Tampilkan profil`, `Tampilkan profil gagal dimuat`, `Tampilkan konfirmasi keluar`, `Keluar akun`, beserta hubungannya (§6), **dipindah** ke `specs/011-uc11-keluar/robustness.puml` dengan label nomor langkah UC-11.
- Ringkasan "Halaman Akun" dihapus dari `note`. Objek dan hubungan UC-02 lainnya tidak berubah.
- Artefak hilir yang terdampak (UC-02 sudah lewat CDR): `sequence-UC-02.puml`, `class-UC-02.puml`, `design-notes.md`, `plan.md`, `tasks.md`. Bagian halaman Akun dan keluar akun dipindah ke `specs/011-uc11-keluar/` lewat `/speckit-design` UC-11.
- Kode tidak diubah. Kepemilikan T040–T054 (`tasks.md` Phase 11) berpindah ke UC-11.
- **Keputusan peneliti (2026-12-12):** disetujui.
