# PDR · UC-04 Menyimpan dan mengirim ulang draf laporan

> Bahan pemeriksaan disiapkan agen pada 2026-11-30. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama. Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-04, 2026-11-30)`. Tidak ada objek baru, sehingga `domain-model.puml` tidak berubah.

- **Tanggal:** 2026-11-30
- **Berkas:** specs/004-uc04-draf-laporan/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* (prasyarat, alur utama 1–7, alternatif 2a, 5a, 6a, 6b, \*a, kriteria penerimaan, pascakondisi) ditempel sebagai `note`. Alternatif 2a, 6b, \*a dan sejumlah rincian berasal dari clarify, bukan dari UC-04.md v0.7 (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 12 dari 12 langkah ditambah kriteria penerimaan FR-012 punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai | Tujuh entity ada di `domain-model.puml`. Semua boundary sesuai storyboard (S3, S4, S5, S5b, S5c, S6, S7, S8) (lihat C). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 58 dari 58 hubungan sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 – T-11 terjawab lewat dua sesi clarify 2026-11-30 (10 jawaban). Butir tertunda bukan temuan perilaku (lihat E-3). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness dan domain model FIX) · disetujui peneliti 2026-11-30

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 9–54: `note as UCT` berisi prasyarat, alur utama 1–7, alternatif 2a, 5a, 6a, 6b, \*a, kriteria penerimaan, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–7, 5a, 6a, dan pascakondisi sama dengan UC-04.md v0.7 dan spec.md. Rincian clarify (teks S6, titik masuk dan isi kartu S7, "Mengirim…", definisi dan pesan 5a, draf dihapus pada 6a, draf per akun) ditulis dalam tanda kurung, sesuai bagian Clarifications spec.md (10 butir). |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | `Kirim laporan (UC-03)` dan `Deteksi jaringan tidak tersedia` ↔ prasyarat dan langkah 1. `2a Tampilkan draf gagal disimpan` ↔ 2a (FR-002a). `6b Tampilkan gagal mengirim` ↔ 6b (FR-010a). `~*a Lanjut ke sesi berakhir UC-02` ↔ \*a (FR-010b). `Tampilkan draf di riwayat` ↔ kriteria penerimaan UC-04 (FR-012). `Kembali ke beranda` ↔ tombol S6 dan layar hasil UC-03. Semuanya dapat dilacak ke FR. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Catatan kecil | `note as UCT` adalah *floating note*, sama dengan contoh §2.4 dan PDR UC-01 – UC-03. Diagram **belum dirender** karena PlantUML tidak terpasang di lingkungan agen, jadi letak dan keterbacaannya belum dicek secara visual. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai dengan catatan | Tidak ada nama berkas, plugin, penyimpanan, atau *endpoint*. "Nomor unik perangkat" muncul karena tertulis di UC-04.md dan FR-13; "401" berasal dari clarify (\*a UC-02). |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–7: `@startuml robustness-UC-04`, `' UC-04 · Menyimpan dan mengirim ulang draf laporan`, `' STATUS: FIX (PDR-UC-04, 2026-11-30)`, `' SUMBER: specs/004-uc04-draf-laporan/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |
| A-7 | Tanda `*` tidak dirender sebagai butir daftar | Sesuai | `note` dan nama control memakai `~*a` (pelajaran PDR-UC-02). |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| (titik perluasan) | `A → BL → C0 "Kirim laporan (UC-03)" → API` | Terpetakan |
| 1 | `C0 → C1 "Deteksi jaringan tidak tersedia"` | Terpetakan |
| 2 | `C1 → C2 "Simpan draf"`, `C2 → EL/EF/ELo/EW/ED` | Terpetakan. `EW` = pemilik draf (clarify T-09). |
| 3 | `C2 → C3 → BS → A`, `BS → C4` (Lihat Daftar Draf), `BS → CB → BB` (Kembali ke Beranda) | Terpetakan |
| 4 | `A → BB → C4 "Tampilkan daftar draf"`, `C4 → EW/ED`, `C4 → BD`, `A → BD → C5` | Terpetakan. Isi kartu, urutan, dan keadaan kosong adalah hasil `C4 → BD`. |
| 5 | `C5 "Kirim ulang draf" → ED`, `C5 → BD` ("Mengirim…"), `C5 → API` | Terpetakan |
| 6 | `C5 → API` (pengecekan nomor unik di API, tidak digambar lebih dalam), `C5 → C7` | Terpetakan |
| 7 | `C7 "Hapus draf" → ED`, `C7 → C9 → EL/EK/ES`, `C9 → BT → A`, `BT → CB → BB` | Terpetakan |
| 2a | `C2 → C2a → BL` | Terpetakan. C3 tidak dilalui, sesuai "layar Disimpan sebagai Draf tidak tampil". |
| 5a | `C5 → C5a → BD` | Terpetakan. C7 tidak dilalui, sesuai "draf tetap tersimpan". |
| 6a | `C5 → C7 → ED`, `C7 → C6a1 → BW → A`, `BW → CB`, `C7 → C6a2 → EL/EK/ES`, `C6a2 → BG → A`, `BG → CB` | Terpetakan. Draf dihapus lebih dulu, sesuai clarify T-05. |
| 6b | `C5 → C6b → BD` | Terpetakan. C7 tidak dilalui, sesuai "draf tetap". |
| \*a | `C5 → CXa "~*a Lanjut ke sesi berakhir UC-02"` | Terpetakan; rincian di robustness UC-02. C7 tidak dilalui. |
| FR-012 | `A → BR`, `CR "Tampilkan draf di riwayat" → EW/ED`, `CR → BR`, `BR → C4` | Terpetakan. `CR` tanpa pemicu karena pembukaan Riwayat Laporan adalah alur UC-05 (lihat C-6). |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `2a`, `5a`, `6a` (dua control), `6b`, `~*a`. Control bersama `Hapus draf` dan `Kembali ke beranda` tidak diberi awalan karena dipakai alur utama dan alternatif.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 16 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 9 boundary dideklarasikan sekali (baris 58–66). Pesan 5a, 6b, dan "Mengirim…" memakai `Layar Daftar Draf` yang sama; pesan 2a memakai `Layar Isi Laporan`. |
| C-2 | Nama boundary sesuai storyboard | Sesuai | `Layar Disimpan sebagai Draf` ↔ S6, `Layar Daftar Draf` ↔ S7, `Layar Riwayat Laporan` ↔ S8. Layar UC-03 yang dirujuk teks UC-04: `Layar Beranda Warga` ↔ S3, `Layar Isi Laporan` ↔ S4, `Layar Laporan Terkirim` ↔ S5, `Layar Di Luar Wilayah` ↔ S5b, `Layar Laporan Ganda` ↔ S5c. Tidak ada boundary di luar storyboard. Prototipe Figma tidak diperiksa agen. |
| C-3 | Entity diambil dari *domain model* | Sesuai | `Warga`, `Laporan`, `Draf Laporan`, `Foto`, `Lokasi`, `Kejadian`, `Status Penanganan` (baris 85–91) ada di `domain-model.puml` (`class "Draf Laporan" as Draf`, `class "Status Penanganan" as Status`). Tidak ada usulan objek baru. |
| C-4 | *Updated domain model* (hubungan dan atribut) | Tertunda | Usulan di `robustness-notes.md` §2 **belum** dimasukkan: Draf Laporan *-- Foto/Lokasi; atribut Draf Laporan (nomor unik perangkat, waktu lapor, keterangan); Laporan.nomor laporan. Hubungan `Warga 1 — 0..* Draf` sudah ada dan dipakai untuk draf per akun (T-09) serta jumlah tanpa batas (T-10). `domain-model.puml` tetap tanpa atribut, sama dengan keadaan setelah PDR-UC-01 – UC-03. |
| C-5 | Boundary sistem luar | Sesuai | `boundary "API Lapor Api"` (baris 66), hanya terhubung ke control (`C0 → API`, `C5 → API`). |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai dengan catatan | Simbol `usecase` dilarang (§2.1). UC-03 diwakili `Kirim laporan (UC-03)`, yang sama dengan C7k di robustness UC-03. \*a UC-02 diwakili `~*a Lanjut ke sesi berakhir UC-02`. **UC-05:** `Layar Riwayat Laporan` dan `Tampilkan draf di riwayat` ditarik ke diagram karena kriteria penerimaan UC-04 (FR-012); robustness UC-05 wajib memanggil control ini. Tombol Telepon 110 (UC-06) cukup sebagai isi `Layar Di Luar Wilayah`. |
| C-7 | Actor | Sesuai | Hanya `Warga`, sesuai aktor UC-04 di katalog §4. |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (1), `boundary` (9), `control` (16), dan `entity` (7).

| Jenis hubungan | Hubungan di diagram | Jumlah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `A→BL`, `A→BB`, `A→BD`, `A→BR` | 4 | ✓ |
| Boundary → Actor | `BS→A`, `BT→A`, `BW→A`, `BG→A` | 4 | ✓ |
| Boundary → Control | `BL→C0`, `BS→C4`, `BS→CB`, `BB→C4`, `BD→C5`, `BR→C4`, `BT→CB`, `BW→CB`, `BG→CB` | 9 | ✓ |
| Control → Boundary | `C0→API`, `C2a→BL`, `C3→BS`, `C4→BD`, `CR→BR`, `C5→BD`, `C5→API`, `C9→BT`, `C5a→BD`, `C6a1→BW`, `C6a2→BG`, `C6b→BD`, `CB→BB` | 13 | ✓ |
| Control → Control | `C0→C1`, `C1→C2`, `C2→C2a`, `C2→C3`, `C5→C7`, `C7→C9`, `C5→C5a`, `C7→C6a1`, `C7→C6a2`, `C5→C6b`, `C5→CXa` | 11 | ✓ |
| Control → Entity | `C2→EL`, `C2→EF`, `C2→ELo`, `C2→EW`, `C2→ED`, `C4→EW`, `C4→ED`, `CR→EW`, `CR→ED`, `C5→ED`, `C7→ED`, `C9→EL`, `C9→EK`, `C9→ES`, `C6a2→EL`, `C6a2→EK`, `C6a2→ES` | 17 | ✓ |
| **Total** | | **58** | **58/58 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 33 objek terhubung.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (13 baris + FR-012), §2 Usulan objek baru (tidak ada; usulan hubungan dan atribut), §3 Temuan. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-11 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md (10 Q). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 5 | (a) Hubungan dan atribut *updated domain model* (C-4). (b) **UC-05** wajib merujuk FR-012 UC-04; US7 diuji pada BBT UC-05 (SC-001). (c) Butir tim web: `POST /reports` harus mengembalikan laporan yang sudah tersimpan bila `device_report_id` yang sama dikirim ulang, dan API tiruan harus dapat menahan atau menunda jawaban. (d) Butir storyboard: S3 (tombol/kartu Draf), S4 (pesan 2a), S6 (teks dan tombol), S7 (kartu, "Mengirim…", kosong, pesan 5a/6b), S8 (kartu Draf). (e) Diagram belum dirender (A-4). |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-04, 2026-11-30)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:** teks *use case* ada di diagram; 12 langkah dan kriteria FR-012 terpetakan; 58/58 hubungan sesuai matriks; satu boundary per layar, semuanya sesuai storyboard; tujuh entity dari *domain model*; tidak ada temuan perilaku terbuka; tidak ada objek baru.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Render `robustness.puml` dan cek keterbacaannya (A-4).
  2. Perbarui storyboard S3, S4, S6, S7, dan S8 (E-3d).
  3. Putuskan hubungan dan atribut *updated domain model* (C-4).
  4. Catat FR-012 sebagai masukan spec UC-05 (E-3b).
  5. Sampaikan butir kontrak `POST /reports` dan API tiruan ke tim web (E-3c).
- **Langkah berikutnya:** komit PDR, tag `PDR-UC-04`, kemudian `/speckit-design` untuk UC-04.

## Catatan revisi setelah PDR

| Tanggal | Butir | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-01 | clarify UC-04 (FR-004b, temuan analyze U1) | Tombol Keluar + dialog "Keluar dari akun?". `robustness.puml` ditambah boundary `Dialog Keluar Akun` (usulan storyboard **S3c Keluar dari Akun**) dan `Layar Masuk`, control `Tampilkan konfirmasi keluar` dan `Keluar akun`, serta entity `Sesi` (sudah ada di *domain model*). Ya: `BKA → CK2 → ESe`, `CK2 → BM`. Tidak: `BKA → CK1 → BB`. `Draf Laporan` tidak dihapus. Matriks §2.2: 66/66 panah sesuai; semua objek terhubung. Varian tanpa control "Tetap di beranda". | Disetujui peneliti |
| 2026-12-02 | clarify UC-04 (FR-005b, bagian Draf Laporan di Beranda) | Tombol Draf di Beranda diganti bagian Draf Laporan (maks. 3 draf + Lihat Semua; kosong: "Tidak ada draf laporan."; Kirim ulang juga dari Beranda). `robustness.puml` ditambah control `Tampilkan draf di beranda` (`BB → C4b → EW/ED`, `C4b → BB`); label `BB → C4` menjadi "Lihat Semua / ketuk kartu"; tambahan `BB → C5`, `C5 → BB`, `C5a → BB`, `C6b → BB`. Tanpa entity/boundary baru. Matriks §2.2: 74/74 panah sesuai; semua objek terhubung. | Disetujui peneliti |
| 2026-12-02 | clarify UC-02 (FR-014, keluar akun dipindah ke halaman Akun) | Objek dan panah keluar akun (FR-004b) dihapus dari `robustness.puml`, diganti catatan rujukan ke robustness UC-02. FR-004a tetap. Matriks §2.2: 66/66 panah sesuai. | Disetujui peneliti |
