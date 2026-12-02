# PDR · UC-02 Masuk ke aplikasi

> Bahan pemeriksaan disiapkan agen pada 2026-11-30. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama. Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-02, 2026-11-30)`, dan usulan objek **Sesi** dimasukkan ke `domain-model.puml`.

- **Tanggal:** 2026-11-30
- **Berkas:** specs/002-uc02-masuk/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* (alur utama, 2a, 3a, 4a–4d, \*a, pemicu lanjutan, pascakondisi) ditempel sebagai `note`. Empat control alur utama berasal dari rincian clarify, bukan dari kalimat alur utama (lihat A-3), dengan pola yang sama seperti UC-01 yang sudah lolos PDR. |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 14 dari 14 langkah (1–6, 2a, 3a, 4a, 4b, 4c, 4d, \*a, PL) punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai | Entity `Pengguna` dan `Sesi` ada di `domain-model.puml`; Sesi ditambahkan lewat *object discovery* (lihat C-3). Nama boundary sesuai storyboard. |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 44 dari 44 hubungan sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 sampai T-08 terjawab lewat clarify 2026-11-30. Butir tertunda yang tersisa bukan temuan perilaku (lihat E). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness dan domain model FIX) · disetujui peneliti 2026-11-30

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 9–47: `note as UCT` berisi alur utama 1–6, alur alternatif 2a, 3a, 4a, 4b, 4c, 4d, \*a, pemicu lanjutan, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–6, 4a, 4b, 4c, dan \*a sama dengan UC-02.md v0.7 dan spec.md. Rincian clarify (teks pesan, isian setelah gagal, token dihapus, peran admin/tidak dikenal) ditulis dalam tanda kurung, sesuai bagian Clarifications spec.md (baris 65–71). |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | Empat control dilalui jalur alur utama, tetapi kalimat alur utamanya tidak menyebut pemeriksaan: `Periksa isian masuk` (label "2"; sumber 2a/FR-001a), `Periksa koneksi jaringan` (label "3"; sumber 3a/FR-007a), `Periksa peran pengguna` (label "4"; sumber 4c, 4d/FR-003a), dan `Periksa sesi tersimpan` (label "PL"; sumber pemicu lanjutan/FR-009a). Semuanya dapat dilacak ke rincian clarify dan FR. Pola ini sama dengan control `Periksa koneksi jaringan` di UC-01 yang sudah lolos PDR. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Catatan kecil | `note as UCT` adalah *floating note*, sama dengan contoh §2.4. Diagram **belum dirender** karena PlantUML tidak terpasang di lingkungan agen, jadi letak `note` dan keterbacaan 44 hubungan belum dicek secara visual. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai dengan catatan | Tidak ada nama berkas, plugin, atau *endpoint*. "401" muncul karena tertulis di teks UC-02 v0.7. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–7: `@startuml robustness-UC-02`, `' UC-02 · Masuk ke aplikasi`, `' STATUS: FIX (PDR-UC-02, 2026-11-30)`, `' SUMBER: specs/002-uc02-masuk/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| PL | `CS "Periksa sesi tersimpan" → ES`, `CS → C6` (ada token), `CS → BM` (tanpa token) | Terpetakan. Tidak ada layar pembuka di storyboard, jadi CS tidak punya boundary pemicu (lihat C-2). |
| 1 | `AW → BM`, `AP → BM` | Terpetakan |
| 2 | `AW/AP → BM → C2 "Periksa isian masuk"` | Terpetakan (lihat A-3) |
| 3 | `C2 → CN "Periksa koneksi jaringan" → C3 "Kirim data masuk" → API` | Terpetakan (lihat A-3) |
| 4 | `C3 → API` (pemeriksaan akun di API, tidak digambar lebih dalam), `C3 → CP "Periksa peran pengguna" → EP` | Terpetakan |
| 5 | `CP → C5 "Simpan token sesi" → ES` | Terpetakan |
| 6 | `C5 → C6 "Buka beranda sesuai peran" → EP`, `C6 → BW → AW`, `C6 → BT → AP` | Terpetakan |
| 2a | `C2 → C2a → BM` | Terpetakan. CN dan C3 tidak dilalui, sesuai "data tidak dikirim". |
| 3a | `CN → C3a`, `C3 → C3a`, `C3a → BM` | Terpetakan, termasuk dua jalur pengenalan (sebelum dan saat mengirim). |
| 4a | `C3 → C4a → BM`, `C4a → CK → BM` | Terpetakan |
| 4b | `C3 → C4b → BM`, `C4b → CK → BM` | Terpetakan |
| 4c | `C3 → C4c`, `CP → C4c`, `C4c → BM`, `C4c → CK → BM` | Terpetakan. C5 tidak dilalui, sesuai "token tidak disimpan". |
| 4d | `C3 → C4d`, `CP → C4d`, `C4d → BM` | Terpetakan. CK tidak dilalui, sesuai "kedua isian tetap". |
| \*a | `API → CXa "*a Hapus token sesi" → ES`, `CXa → CXa2 → BM`, `CXa2 → CXa3 → BM` | Terpetakan |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `2a`, `3a`, `4a`, `4b`, `4c`, `4d`, `4a-4c`, `*a` (tiga control).
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 17 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | Tiga boundary layar dideklarasikan sekali (baris 52–54): `Layar Masuk`, `Layar Beranda Warga`, `Layar Daftar Tugas`. Kembali ke layar Masuk pada 2a–4d dan \*a memakai boundary yang sama. |
| C-2 | Nama boundary sesuai storyboard | Sesuai dengan catatan | `Layar Masuk` ↔ S2 Masuk; S2b Masuk (galat) adalah keadaan galat layar yang sama. `Layar Beranda Warga` ↔ S3 (UC-03). `Layar Daftar Tugas` ↔ P1 (UC-08). **Catatan:** pemicu lanjutan (aplikasi dibuka dengan token tersimpan) tidak punya layar pembuka di storyboard; keadaan pesan \*a dan 4c/4d di S2b juga belum tercatat rinci. Prototipe Figma tidak diperiksa agen. |
| C-3 | Entity diambil dari *domain model* | Sesuai | `entity "Pengguna"` (baris 75) ↔ `abstract class Pengguna`. `entity "Sesi"` (baris 76) ↔ `class Sesi`, ditambahkan ke `domain-model.puml` setelah usulan objek baru disetujui peneliti, dengan hubungan `Pengguna "1" -- "0..1" Sesi : memiliki >`. Nama kelas kode `Session` sudah ada di peta §0.4. |
| C-4 | *Updated domain model* (atribut) | Tertunda | Usulan atribut di `robustness-notes.md` §2 (Pengguna: nomor HP, peran, status aktif; Sesi: token, peran) **belum** dimasukkan; `domain-model.puml` tetap tanpa atribut (`hide empty members`), sama dengan keadaan setelah PDR-UC-01. |
| C-5 | Boundary sistem luar | Sesuai | `boundary "API Lapor Api"` (baris 55), hanya terhubung ke control (`C3 → API`, `API → CXa`). |
| C-6 | Actor | Sesuai | `Warga` dan `Petugas` (aktor induk, katalog §4). Petugas Polres dan Petugas Instansi sama-sama ke Daftar Tugas; perbedaan menunya diatur UC-08/UC-09 (jawaban T-04). |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (2), `boundary` (4), `control` (17), dan `entity` (2).

| Jenis hubungan | Hubungan di diagram | Jumlah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `AW→BM`, `AP→BM` | 2 | ✓ |
| Boundary → Actor | `BW→AW`, `BT→AP` | 2 | ✓ |
| Boundary → Control | `BM→C2`, `API→CXa` | 2 | ✓ |
| Control → Boundary | `CS→BM`, `C2a→BM`, `C3→API`, `C3a→BM`, `C6→BW`, `C6→BT`, `C4a→BM`, `C4b→BM`, `C4c→BM`, `C4d→BM`, `CK→BM`, `CXa2→BM`, `CXa3→BM` | 13 | ✓ |
| Control → Control | `CS→C6`, `C2→C2a`, `C2→CN`, `CN→C3a`, `CN→C3`, `C3→C3a`, `C3→CP`, `CP→C5`, `C5→C6`, `C3→C4a`, `C3→C4b`, `C3→C4c`, `CP→C4c`, `C3→C4d`, `CP→C4d`, `C4a→CK`, `C4b→CK`, `C4c→CK`, `CXa→CXa2`, `CXa2→CXa3` | 20 | ✓ |
| Control → Entity | `CS→ES`, `CP→EP`, `C5→ES`, `C6→EP`, `CXa→ES` | 5 | ✓ |
| **Total** | | **44** | **44/44 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (14 baris), §2 Usulan objek baru, §3 Temuan. |
| E-2 | Temuan terbuka | Tidak ada | T-01 sampai T-08 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md. |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 3 | (a) Atribut *updated domain model* (C-4). (b) Butir untuk tim web: `POST /auth/login` harus membedakan 4a/4b/4c, mengembalikan nilai peran, dan memakai 401 untuk token kedaluwarsa. (c) Diagram belum dirender (A-4). |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-02, 2026-11-30)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:** teks *use case* ada di diagram; 14 langkah terpetakan; 44/44 hubungan sesuai matriks; satu boundary per layar; entity `Pengguna` dan `Sesi` dari *domain model*; tidak ada temuan terbuka.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Render `robustness.puml` dan cek keterbacaannya (A-4).
  2. Putuskan atribut *updated domain model* (C-4).
  3. Sampaikan butir kontrak `POST /auth/login` ke tim web (E-3b).
  4. Pertimbangkan pencatatan layar pembuka dan keadaan pesan S2b di storyboard (C-2).
- **Langkah berikutnya:** komit (`model: tambah Sesi (UC-02)` lalu komit PDR), tag `PDR-UC-02`, kemudian `/speckit-design` untuk UC-02.


## Catatan revisi setelah PDR

| Tanggal | Asal | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-02 | clarify UC-02 (FR-012–FR-014, halaman Akun) | `robustness.puml` ditambah boundary `Layar Akun` (usulan storyboard **S12 Akun**) dan `Dialog Keluar Akun` (dari UC-04), control `Tampilkan profil`, `Tampilkan profil gagal dimuat`, `Tampilkan konfirmasi keluar`, `Keluar akun`. Profil: `BW/BT → CPr → ES/API/EP → BA`; gagal `CPr → CPrF → BA`; 401 `CPr → CXa`. Keluar: `BA → CK1 → BKA → CK2 → ES/BM`; Tidak `BKA → CK1 → BA`. Matriks §2.2: 65/65 panah sesuai; tanpa entity baru. | Disetujui peneliti |