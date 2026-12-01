# PDR · UC-05 Memantau status dan riwayat laporan

> Bahan pemeriksaan disiapkan agen pada 2026-12-01. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("oke fix kan"). Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-05, 2026-12-01)`. `domain-model.puml` sudah diperbarui sebelum PDR atas persetujuan peneliti: kelas baru **Alasan Penolakan** dan atribut UC-05 (lihat C-4).

- **Tanggal:** 2026-12-01
- **Berkas:** specs/005-uc05-riwayat-status/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §0.4, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* (prasyarat, alur utama 1–5, alternatif 2a, 2b, 4a, 5a, 5b, 5c, \*a, tambahan Laporan Terakhir, pascakondisi) ditempel sebagai `note`. Alternatif 2b, 4a, Laporan Terakhir, dan rincian lain berasal dari clarify, bukan dari UC-05.md v0.7 (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 12 dari 12 langkah ditambah Laporan Terakhir punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai | Sebelas entity ada di `domain-model.puml`, termasuk `Alasan Penolakan` yang baru ditambahkan. Boundary sesuai storyboard (S3, S7, S8, S9) (lihat C). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 69 dari 69 panah sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 – T-15 terjawab lewat tiga sesi clarify 2026-12-01 (14 jawaban). Butir tertunda bukan temuan perilaku (lihat E-3). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness dan domain model FIX) · disetujui peneliti 2026-12-01

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 9–66: `note as UCT` berisi prasyarat, alur utama 1–5, alternatif 2a, 2b, 4a, 5a, 5b, 5c, \*a, tambahan Laporan Terakhir, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–5, 2a, 5a, 5b, 5c, dan pascakondisi sama dengan UC-05.md v0.7 dan spec.md. Rincian clarify ditulis dalam tanda kurung, sesuai bagian Clarifications spec.md (sesi 1–3, 14 butir). Contohnya: tab Laporan, isi kartu, chip Semua/Draf/7 status, satu layar Detail Laporan, Data Laporan dengan peta, petugas disembunyikan sebelum penugasan, dan catatan admin kosong. |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | `Ambil daftar laporan`, `Tampilkan riwayat laporan`, `Tampilkan draf di riwayat` ↔ langkah 2 (FR-002, FR-003). `Saring menurut status` ↔ 3 (FR-006). `Ambil detail laporan`, `Tampilkan detail laporan`, `Tampilkan peta lokasi` ↔ 4–5 (FR-007, FR-007a). `2a …` ↔ FR-005. `2b …` ↔ FR-012a. `4a …` ↔ FR-012b. `5a`/`5b`/`5c` ↔ FR-010/011/012. `~*a` ↔ FR-013. `Tampilkan laporan terakhir` ↔ FR-012c. `Kembali ke beranda` ↔ FR-001 (tab Beranda). Alternatif 2b, 4a, dan Laporan Terakhir adalah hasil clarify, bukan dari teks UC-05.md v0.7. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Catatan kecil | `note as UCT` adalah *floating note*, sama dengan contoh §2.4 dan PDR UC-01 – UC-04. Diagram **belum dirender** karena PlantUML tidak terpasang di lingkungan agen, jadi letak dan keterbacaannya belum dicek secara visual. `note` cukup panjang (58 baris). |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai | Tidak ada nama berkas, plugin, penyimpanan, atau *endpoint*. Layanan gambar peta sengaja tidak digambar sebagai boundary; sumbernya diputuskan di *detailed design*. "401" berasal dari \*a UC-02. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–7: `@startuml robustness-UC-05`, `' UC-05 · Memantau status dan riwayat laporan`, `' STATUS: FIX (PDR-UC-05, 2026-12-01)`, `' SUMBER: specs/005-uc05-riwayat-status/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |
| A-7 | Tanda `*` tidak dirender sebagai butir daftar | Sesuai | `note` dan nama control memakai `~*a` (pelajaran PDR-UC-02). |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| 1 | `A → BB "tab Laporan" → C2` | Terpetakan. "Tab Riwayat" = tab Laporan (clarify T-01). |
| 2 | `C2 → API`, `C2 → EW/EL/EK/ES`, `C2 → C2t → BR → A`, `C2t → CR → EW/ED`, `CR → BR`, `BR → CD → ED/BD`, `BR → CB → BB`, `BR → C2` (tarik-untuk-segarkan) | Terpetakan. Status dibaca dari `Kejadian` (BR-09). |
| 3 | `A → BR → C3 → ES/EL`, `C3 → CR` (chip Semua/Draf), `C3 → BR` | Terpetakan |
| 4 | `BR → C4 → API` | Terpetakan |
| 5 | `C4 → EL/EF/ELo/EK/ES/ERS/EPn/EPP`, `C4 → C5 → BDL → A`, `C5 → CP → ELo`, `CP → BDL` | Terpetakan. `Petugas Polres` hanya dibaca untuk nama (BR-14). |
| 2a | `C2t → C2a → BR`, `BR → C2a3 "2a Lanjut ke kirim laporan UC-03"` | Terpetakan |
| 2b | `C2 → C2b → BR`, `C2b → CR` (draf tetap), `BR → C2` (Coba Lagi) | Terpetakan |
| 4a | `C4 → C4a → BDL`, `BDL → C4` (Coba Lagi) | Terpetakan |
| 5a | `C5 → C5a → EK` (catatan admin), `C5a → EAP` (alasan baku), `C5a → BDL` | Terpetakan. Keadaan S9b pada layar yang sama. |
| 5b | `C5 → C5b → EK/EL`, `C5b → BDL` | Terpetakan. Keadaan S9c pada layar yang sama; dapat bersama 5a/5c. |
| 5c | `C5 → C5c "5c Lanjut ke pemadaman selesai UC-10"` | Terpetakan; rincian di robustness UC-10. |
| \*a | `C2 → CXa`, `C4 → CXa` | Terpetakan; rincian di robustness UC-02. |
| Laporan Terakhir (T-15) | `A → BB → C2 → CLT → EL`, `CLT → BB`, `BB → C4` | Terpetakan. Gagal memuat cukup menyembunyikan bagian ini, tanpa control galat. |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `2a` (dua), `2b`, `4a`, `5a`, `5b`, `5c`, `~*a`.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 18 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 5 boundary dideklarasikan sekali (baris 70–74). S9b dan S9c adalah keadaan `Layar Detail Laporan`, bukan layar terpisah (clarify T-10/T-13). Pesan 2a, 2b, dan chip kosong memakai `Layar Riwayat Laporan`; pesan 4a dan "Peta tidak dapat dimuat." memakai `Layar Detail Laporan`. |
| C-2 | Nama boundary sesuai storyboard | Sesuai dengan catatan | `Layar Riwayat Laporan` ↔ S8, `Layar Detail Laporan` ↔ S9; dipakai ulang: `Layar Beranda Warga` ↔ S3, `Layar Daftar Draf` ↔ S7. Navigasi bawah bagian dari S3/S8, jadi tidak digambar sebagai boundary sendiri. Acuan desain Figma "Design System Mobile · v0.7" diperiksa agen untuk bingkai "Detail Laporan (Warga)", Kartu Laporan Warga, Navigasi Bawah, dan Beranda Warga. |
| C-3 | Entity diambil dari *domain model* | Sesuai | `Warga`, `Laporan`, `Draf Laporan`, `Foto`, `Lokasi`, `Kejadian`, `Status Penanganan`, `Riwayat Status`, `Penugasan`, `Petugas Polres`, `Alasan Penolakan` (baris 95–105) ada di `domain-model.puml`. |
| C-4 | *Updated domain model* | Sesuai | Disetujui peneliti 2026-12-01 dan dimasukkan sebelum PDR. **Kelas baru** `Alasan Penolakan` (`Kejadian "0..*" -- "0..1" Alasan Penolakan : ditolak dengan`; §0.4 `RejectionReason` enum). **Atribut:** `Pengguna.nama`, `Laporan.{nomor laporan, waktu lapor, keterangan}`, `Lokasi.{lintang, bujur, akurasi}`, `Kejadian.{nomor laporan utama, catatan admin}`, `Riwayat Status.waktu perubahan`. Usulan atribut UC-01 – UC-04 yang tidak dipakai UC-05 tetap menunggu (`robustness-notes.md` §2). |
| C-5 | Boundary sistem luar | Sesuai | `boundary "API Lapor Api"` (baris 74), hanya terhubung ke control (`C2 → API`, `C4 → API`). |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai | Simbol `usecase` dilarang (§2.1). UC-03 diwakili `2a Lanjut ke kirim laporan UC-03`, UC-10 oleh `5c Lanjut ke pemadaman selesai UC-10`, dan UC-02 oleh `~*a Lanjut ke sesi berakhir UC-02`. **UC-04:** `Tampilkan draf di riwayat` dan `Tampilkan daftar draf` dipakai ulang. Ini memenuhi "butir untuk UC-05" di PDR-UC-04 (C-6, E-3b). |
| C-7 | Actor | Sesuai | Hanya `Warga`, sesuai aktor UC-05 di katalog §4. |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (1), `boundary` (5), `control` (18), dan `entity` (11).

| Jenis hubungan | Hubungan di diagram | Jumlah panah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `A→BB` (tab Laporan; Beranda), `A→BR` | 3 | ✓ |
| Boundary → Actor | `BR→A`, `BDL→A` | 2 | ✓ |
| Boundary → Control | `BB→C2`, `BB→C4`, `BR→C2` (Coba Lagi; tarik-untuk-segarkan), `BR→C2a3`, `BR→C3`, `BR→C4`, `BR→CD`, `BR→CB`, `BDL→C4` | 11 | ✓ |
| Control → Boundary | `C2→API`, `C4→API`, `C2t→BR`, `CR→BR`, `C2a→BR`, `C2b→BR`, `C3→BR`, `CD→BD`, `CB→BB`, `CLT→BB`, `C5→BDL`, `CP→BDL`, `C4a→BDL`, `C5a→BDL`, `C5b→BDL` | 15 | ✓ |
| Control → Control | `C2→C2t`, `C2→C2b`, `C2→CLT`, `C2→CXa`, `C2t→CR`, `C2t→C2a`, `C2b→CR`, `C3→CR`, `C4→C5`, `C4→C4a`, `C4→CXa`, `C5→CP`, `C5→C5a`, `C5→C5b`, `C5→C5c` | 15 | ✓ |
| Control → Entity | `C2→EW/EL/EK/ES`, `CR→EW/ED`, `CD→ED`, `C3→ES/EL`, `C4→EL/EF/ELo/EK/ES/ERS/EPn/EPP`, `CP→ELo`, `C5a→EK/EAP`, `C5b→EK/EL`, `CLT→EL` | 23 | ✓ |
| **Total** | | **69** | **69/69 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 35 objek terhubung.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (13 baris), §2 Usulan objek baru (Alasan Penolakan, disetujui), §3 Temuan. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-15 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md (14 Q dalam tiga sesi). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 5 | (a) **Figma**: hapus judul kartu/detail, foto mini di kartu, chip Draf, bagian Data Laporan (foto "1 / N", peta + "Peta tidak dapat dimuat."), petugas sejak Petugas Ditugaskan, Kotak Info 5a/5b, keadaan 2a/2b/4a, Laporan Terakhir maks. 3, navigasi bawah hanya Beranda dan Laporan. (b) **Storyboard**: S9b/S9c ditandai sebagai keadaan S9. (c) **Tim web**: `GET /reports/mine` (status kejadian untuk laporan ganda), `GET /reports/{no}` (riwayat bertanggal tanpa nama pengubah, nama Petugas Polres tanpa posisi, kode alasan BR-13, catatan admin, nomor laporan utama, koordinat dan akurasi), catatan wajib untuk "Lainnya" di web admin, dan API tiruan untuk tujuh status, lima alasan, laporan ganda, serta mode gagal. (d) **Keadaan memuat** (kerangka kartu, `docs/design.md` §7.13) belum diatur spec; diputuskan di *detailed design* sebagai tampilan, bukan perilaku. (e) Diagram belum dirender (A-4). |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-05, 2026-12-01)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:**
  - teks *use case* ada di diagram;
  - 12 langkah dan Laporan Terakhir terpetakan;
  - 69/69 panah sesuai matriks;
  - satu boundary per layar, semuanya sesuai storyboard;
  - sebelas entity dari *updated domain model*;
  - tidak ada temuan perilaku terbuka.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Render `robustness.puml` dan cek keterbacaannya (A-4).
  2. Perbarui Figma dan storyboard (E-3a, E-3b).
  3. Sampaikan butir kontrak API dan API tiruan ke tim web (E-3c).
  4. Putuskan tampilan keadaan memuat saat *detailed design* (E-3d).
- **Langkah berikutnya:**
  - komit domain model (`model: tambah Alasan Penolakan dan atribut UC-05 (UC-05)`);
  - komit spec, robustness, dan PDR;
  - tag `PDR-UC-05`;
  - `/speckit-design` untuk UC-05.
