# PDR · UC-06 Menghubungi Call Center 110

> Bahan pemeriksaan disiapkan agen pada 2026-12-01. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("oke loloskan"). Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-06, 2026-12-01)`. `domain-model.puml` tidak berubah, karena UC-06 tidak memakai entity dan tidak ada usulan objek baru (lihat C-4).

- **Tanggal:** 2026-12-01
- **Berkas:** specs/006-uc06-hubungi-110/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai | Teks *use case* (prasyarat, alur utama 1–2, alternatif 2a, pascakondisi) ditempel sebagai `note`, dengan rincian clarify T-01 – T-04 dalam tanda kurung (lihat A). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 3 dari 3 langkah punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai dengan catatan | Tidak ada entity; UC-06 tidak membaca atau mengubah konsep domain. Boundary sesuai storyboard (S3, S5b, S10) (lihat C). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 9 dari 9 panah sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 – T-04 terjawab lewat clarify 2026-12-01; T-03 diperbarui atas arahan peneliti (lihat E). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness FIX; domain model tidak berubah) · disetujui peneliti 2026-12-01

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 9–34: `note as UCT` berisi prasyarat, alur utama 1–2, alternatif 2a, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1, 2, 2a, prasyarat, dan pascakondisi sama dengan UC-06.md v0.7. Rincian clarify ditulis dalam tanda kurung: label tombol (T-01), S10 = aplikasi telepon (T-04), 2a hanya bila aplikasi telepon tidak dapat dibuka tanpa memeriksa SIM/sinyal (T-03, diperbarui), teks 2a di bawah tombol (T-02). |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai | `Buka aplikasi telepon 110` ↔ langkah 2 (FR-003 – FR-007, FR-008a). `2a Tampilkan nomor 110` ↔ 2a (FR-008). |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Catatan kecil | `note as UCT` adalah *floating note*, sama dengan contoh §2.4 dan PDR UC-01 – UC-05. Diagram **belum dirender** karena PlantUML tidak terpasang di lingkungan agen. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai dengan catatan | "tautan tel:110" tertulis di teks UC-06 yang disetujui M1, jadi dipertahankan di `note`. Tidak ada nama berkas, plugin, atau *endpoint*. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–7: `@startuml robustness-UC-06`, `' UC-06 · Menghubungi Call Center 110`, `' STATUS: FIX (PDR-UC-06, 2026-12-01)`, `' SUMBER: specs/006-uc06-hubungi-110/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| 1 | `A → BB → C2`, `A → BW → C2` | Terpetakan. Tombol di dua layar prasyarat. |
| 2 | `C2 → BT → A` | Terpetakan. Pascakondisi tercermin pada panah ini. |
| 2a | `C2 → C2a → BB`, `C2a → BW` | Terpetakan. Teks tampil di layar asal, jadi tidak ada boundary dialog (T-02). |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `2a Tampilkan nomor 110`.
- Tidak ada "controller besar" (§2.3 butir 5); total 2 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 3 boundary dideklarasikan sekali (baris 38–40). Teks 2a memakai boundary layar asal. |
| C-2 | Nama boundary sesuai storyboard | Sesuai | `Layar Beranda Warga` ↔ S3 dan `Layar Di Luar Wilayah` ↔ S5b (nama sama dengan robustness UC-03). `Aplikasi Telepon` ↔ S10 (clarify T-04). |
| C-3 | Entity diambil dari *domain model* | Tidak berlaku | Tidak ada entity. Nomor 110 adalah nilai tetap, bukan konsep domain. |
| C-4 | *Updated domain model* | Tidak berubah | Tidak ada usulan objek atau atribut baru (`robustness-notes.md` §2). |
| C-5 | Boundary sistem luar | Sesuai dengan catatan | `Aplikasi Telepon` adalah antarmuka ke aplikasi bawaan perangkat (§2.3 butir 11), sejalan dengan `Kamera Perangkat` dan `Pengaturan Perangkat` di UC-03. `API Lapor Api` tidak digambar karena UC-06 tidak memanggil API. |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai | UC-03 8a dan UC-04 6a hanya jalan menuju `Layar Di Luar Wilayah` (prasyarat), jadi tidak ditarik sebagai control. |
| C-7 | Actor | Sesuai | Hanya `Warga`, sesuai aktor UC-06 di katalog §4. |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (1), `boundary` (3), `control` (2), dan `entity` (0).

| Jenis hubungan | Hubungan di diagram | Jumlah panah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `A→BB`, `A→BW` | 2 | ✓ |
| Boundary → Actor | `BT→A` | 1 | ✓ |
| Boundary → Control | `BB→C2`, `BW→C2` | 2 | ✓ |
| Control → Boundary | `C2→BT`, `C2a→BB`, `C2a→BW` | 3 | ✓ |
| Control → Control | `C2→C2a` | 1 | ✓ |
| **Total** | | **9** | **9/9 sesuai** |

Hubungan terlarang tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 6 objek terhubung.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (3 baris), §2 Usulan objek baru (tidak ada), §3 Temuan. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-04 terjawab; cocok dengan bagian Clarifications spec.md (4 Q). Jawaban T-03 diperbarui atas arahan peneliti: cakupan hanya membuka aplikasi telepon dengan 110 terisi, tanpa memeriksa SIM/sinyal. |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 3 | (a) **Figma**: keadaan 2a (teks + 110 besar di bawah tombol) di S3 dan S5b. (b) **Storyboard**: S10 ditandai sebagai gambar aplikasi telepon bawaan. (c) **Kode UC-03**: tombol "Telepon 110" di layar Di Luar Wilayah perlu memakai komponen bersama UC-06 agar 2a berlaku; spec, robustness, dan BBT UC-03 tidak berubah. |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-06, 2026-12-01)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:**
  - teks *use case* ada di diagram;
  - 3 langkah terpetakan;
  - 9/9 panah sesuai matriks;
  - satu boundary per layar, semuanya sesuai storyboard;
  - tidak ada temuan perilaku terbuka.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Render `robustness.puml` dan cek keterbacaannya (A-4).
  2. Perbarui Figma dan storyboard (E-3a, E-3b).
  3. Satukan tombol "Telepon 110" UC-03 ke komponen bersama saat implement UC-06 (E-3c).
- **Langkah berikutnya:** komit spec, robustness, dan PDR; tag `PDR-UC-06`; `/speckit-design` untuk UC-06.
