# PDR · UC-10 Menyatakan pemadaman selesai

> Bahan pemeriksaan disiapkan agen pada 2026-12-02. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("loloskan pdr"). Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-10, 2026-12-02)`. `domain-model.puml` **tidak berubah**: usulan atribut `Kejadian.cara penutupan` ditolak lewat clarify (jawaban ke-6). Belum dikomit; peneliti mengomit sendiri.

- **Tanggal:** 2026-12-02
- **Berkas:** specs/010-uc10-nyatakan-selesai/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §0.4, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* ditempel sebagai `note`: aktor, prasyarat, alur utama 1–7, alternatif 5a, \*a, 6a, 6b, 6c, \*b, rujukan UC-02, dan pascakondisi. Rincian dalam kurung serta alternatif 6b/6c berasal dari clarify, bukan dari UC-10.md v0.7 (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 13 dari 13 langkah, ditambah prasyarat dan rujukan UC-02, punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai | Enam entity ada di `domain-model.puml`. Boundary sesuai storyboard S15, S15d, S15c, S15t; `Layar Beranda Warga` sama persis dengan UC-03/UC-05/UC-07 (lihat C). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 57 dari 57 panah sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 – T-08 terjawab lewat clarify 2026-12-02 (8 jawaban). Butir tertunda bukan temuan perilaku (lihat E-3). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness FIX; domain model tetap) · disetujui peneliti 2026-12-02

**Revisi sesudah PDR (DT-1, 2026-12-02):** temuan design DT-1 dijawab lewat `/speckit-clarify` (jawaban ke-9: langkah 7 gagal memuat ulang = pesan 4a UC-05 + Coba Lagi, tanpa Kotak Info Sukses). Atas persetujuan peneliti (opsi 1), `robustness.puml` direvisi **hanya pada penamaan**: control `C6af` menjadi `6a/7 Tampilkan gagal memuat detail`, label panah `C1 → C6af` dan `C6af → BS15` diberi awalan `6a/7`, dan note teks UC langkah 7 ditambah rincian DT-1. Tidak ada objek, hubungan, atau entity baru; 57/57 panah tetap sesuai matriks §2.2; render ulang tanpa galat. Keputusan Lolos tetap berlaku tanpa PDR ulang; status menjadi `FIX (PDR-UC-10, 2026-12-02; revisi DT-1 2026-12-02)`. Rincian: `robustness-notes.md` §3.

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 11–63: `note as UCT` berisi aktor, prasyarat, alur utama 1–7, alternatif 5a, \*a, 6a, 6b, 6c, \*b, rujukan UC-02, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–7, 5a, \*a, 6a, \*b, dan pascakondisi sama dengan UC-10.md v0.7 dan spec.md. Rincian clarify ditulis dalam tanda kurung dengan kode temuannya, sesuai bagian Clarifications spec.md (8 butir): Kotak Info + batas 72 jam (T-01), teks laporan ganda (jawaban ke-7), S15c/S15t = keadaan Detail Laporan (T-04, T-05), Kotak Info Sukses 4 detik (jawaban ke-8), gagal kirim (T-02), tombol nonaktif (T-03), 409 (T-06), 403 dan pelapor laporan utama (T-07), tanpa ajakan laporan baru (T-08), dan penutupan otomatis = Ditutup tanpa Konfirmasi Selesai (jawaban ke-6). |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | `Ambil detail laporan` ↔ 1 (rujukan UC-05 4–5). `Periksa tombol sesuai status dan laporan utama` ↔ 2 (FR-001). `Tampilkan permintaan konfirmasi dan batas waktu` ↔ 2 (FR-002). `Tampilkan dialog konfirmasi` ↔ 3–4 (FR-003). `5a Tutup dialog …` ↔ 5a (FR-004). `Kirim penutupan laporan` ↔ 5–6 (FR-005). `Nonaktifkan tombol selama mengirim` ↔ FR-005a. `Tampilkan Ditutup berhasil`, `Tampilkan status Ditutup` ↔ 7 (FR-006). `~*a …` ↔ \*a (FR-007). `6a …` (dua) ↔ FR-008. `6b …` ↔ FR-005b. `6c …` ↔ FR-013. `~*b …` ↔ \*b (FR-010). `Lanjut ke sesi berakhir UC-02` ↔ FR-012. Alternatif 6b, 6c, tombol nonaktif, Kotak Info, dan pemuatan ulang detail adalah hasil clarify, bukan teks UC-10.md v0.7. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) dan render | Sesuai dengan catatan | `note as UCT` adalah *floating note*, sama dengan contoh §2.4 dan PDR UC-01 – UC-09. Diagram dirender dengan PlantUML dari ekstensi VS Code (`plantuml.jar`, jebbs 2.18.1, `-charset UTF-8`) tanpa galat (4067 × 1495 px, di bawah batas 4096 px). Label panah yang diawali `*` ditulis `<U+002A>a`/`<U+002A>b` agar tidak dirender sebagai butir daftar; nama control memakai `~*a`/`~*b`. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai dengan catatan | Tidak ada nama plugin, berkas, atau *endpoint*. `closed`, `resolved`, 401, 403, 409 berasal dari teks UC-10, clarify, dan \*a UC-02. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–9: `@startuml robustness-UC-10`, `' UC-10 · Menyatakan pemadaman selesai`, `' STATUS: FIX (PDR-UC-10, 2026-12-02)`, catatan sinkronisasi clarify, `' SUMBER: specs/010-uc10-nyatakan-selesai/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |
| A-7 | Penamaan alternatif sesi berakhir | Sesuai dengan catatan | `*a` dan `*b` sudah dipakai teks UC-10, sehingga rujukan UC-02 diberi nama `Lanjut ke sesi berakhir UC-02` tanpa awalan. |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| Prasyarat | dibaca lewat langkah 1: `C1 → EK`, `C0 → ES` | Terpetakan. Detail = layar Detail Laporan UC-05 (5c). |
| 1 | `AW → BS15 → C1 → ESe/BAPI/EL/EK`, `C1 → C0` | Terpetakan. |
| 2 | `C0 → ES/EL/EK/EKS`, `C0 → C2 → ER`, `C2 → BS15 → AW` | Terpetakan. Batas 72 jam (T-01); tombol hanya laporan utama, teks laporan ganda (T-07, jawaban ke-7). |
| 3 | `AW → BS15 → C3` | Terpetakan. |
| 4 | `C3 → BS15d → AW` | Terpetakan. |
| 5 | `AW → BS15d → C6` | Terpetakan. |
| 6 | `C6 → ESe/EK/EKS/BAPI`, `C6 → C6s → BS15d` | Terpetakan. Tombol nonaktif (T-03). |
| 7 | `C6 → C7s → C1`, `C7s → BS15c`, `C0 → C7 → ES/ER/BS15c`, `BS15c → AW` | Terpetakan. Muat ulang detail, Kotak Info Sukses 4 detik (T-04, jawaban ke-8). |
| 5a | `BS15d → C5a → BS15` | Terpetakan. Tanpa panah ke API/entity (status tidak berubah). |
| \*a | `C0 → CXa → EKS/ES/ER`, `CXa → BS15t → AW` | Terpetakan. Dikenali dari tidak adanya Konfirmasi Selesai (jawaban ke-6). |
| 6a | `C6 → C6a → C1/BS15c`, `C1 → C6af → BS15`, `BS15 → C1` | Terpetakan. Muat ulang seluruh detail; gagal = 4a UC-05 + Coba Lagi (T-06). |
| 6b | `C6 → C6b → BS15` | Terpetakan. Kirim ulang manual memakai jalur langkah 3 (T-02). |
| 6c | `C6 → C6c → BS15` | Terpetakan. Tanpa muat ulang (T-07). |
| \*b | `AW → BBW → CXb` | Terpetakan. Tanpa ajakan di layar Ditutup (T-08). |
| UC-02 | `C1/C6 → CS` | Terpetakan; rincian di robustness UC-02. |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `5a`, `~*a`, `6a` (dua), `6b`, `6c`, `~*b`.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 16 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 6 boundary dideklarasikan sekali (baris 67–72). S15, S15c, dan S15t digambar terpisah karena storyboard memberi layar tersendiri, meskipun menurut clarify UC-05 5c dan T-04/T-05 ketiganya adalah keadaan layar Detail Laporan (pola P3/P4 di UC-09). |
| C-2 | Nama boundary sesuai storyboard | Sesuai | `Layar Detail Pemadaman Selesai` ↔ S15, `Dialog Konfirmasi Selesai` ↔ S15d (awalan "Dialog" mengikuti teks UC langkah 4 dan pola UC-09), `Layar Laporan Ditutup` ↔ S15c, `Layar Ditutup Otomatis` ↔ S15t, `Layar Beranda Warga` ↔ S3 (sama dengan UC-03/UC-05/UC-07). |
| C-3 | Entity diambil dari *domain model* | Sesuai | `Sesi`, `Laporan`, `Kejadian`, `Status Penanganan`, `Riwayat Status`, `Konfirmasi Selesai` (baris 91–96) ada di `domain-model.puml`. Hubungan yang dipakai sudah ada: Warga 1 — 0..\* Konfirmasi Selesai, Konfirmasi Selesai 0..1 — 1 Kejadian, Kejadian 1 o— 1..\* Laporan, Kejadian 1 \*— 1..\* Riwayat Status, Riwayat Status 0..\* — 1 Status Penanganan, Pengguna 1 — 0..1 Sesi. Atribut yang dipakai sudah ada: `Kejadian.nomor laporan utama`, `Riwayat Status.waktu perubahan`. |
| C-4 | *Updated domain model* | Sesuai (tidak ada perubahan) | Usulan atribut `Kejadian.cara penutupan` ditolak (jawaban ke-6); penutupan otomatis dimodelkan sebagai Ditutup tanpa Konfirmasi Selesai. Batas konfirmasi dihitung, bukan disimpan (T-01). |
| C-5 | Boundary sistem luar | Sesuai | `API Lapor Api` hanya terhubung ke control (`C1/C6 → BAPI`). Penutupan otomatis 3 hari tidak digambar karena terjadi di API (NFR-02). |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai | UC-03 diwakili `~*b Lanjut ke kirim laporan UC-03`; UC-02 diwakili `Lanjut ke sesi berakhir UC-02`. UC-05 menjadi asal layar Detail Laporan (5c) dan pesan 4a; UC-07 menjadi pintu masuk lewat notifikasi dan tidak digambar. |
| C-7 | Actor | Sesuai | Hanya `Warga`. |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (1), `boundary` (6), `control` (16), dan `entity` (6).

| Jenis hubungan | Hubungan di diagram | Jumlah panah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `AW→BS15` (2), `AW→BS15d`, `AW→BBW` | 4 | ✓ |
| Boundary → Actor | `BS15/BS15d/BS15c/BS15t→AW` | 4 | ✓ |
| Boundary → Control | `BS15→C1` (2: buka detail, Coba Lagi), `BS15→C3`, `BS15d→C5a/C6`, `BBW→CXb` | 6 | ✓ |
| Control → Boundary | `C1/C6→BAPI`, `C2/C5a/C6af/C6b/C6c→BS15`, `C3/C6s→BS15d`, `C7s/C7/C6a→BS15c`, `CXa→BS15t` | 13 | ✓ |
| Control → Control | `C1→C0/C6af/CS`, `C0→C2/C7/CXa`, `C6→C6s/C7s/C6a/C6b/C6c/CS`, `C7s→C1`, `C6a→C1` | 14 | ✓ |
| Control → Entity | `C1→ESe/EL/EK`, `C0→ES/EL/EK/EKS`, `C2→ER`, `C6→ESe/EK/EKS`, `C7→ES/ER`, `CXa→EKS/ES/ER` | 16 | ✓ |
| **Total** | | **57** | **57/57 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 29 objek terhubung.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (15 baris), §2 Usulan objek baru (tidak ada; satu usulan ditolak), §3 Temuan, §4 Daftar cek. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-08 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md (8 Q). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 2 | (a) **Figma/storyboard:** Kotak Info permintaan (laporan utama dan ganda), dialog S15d dengan tombol nonaktif + indikator memuat, Kotak Info Sukses 4 detik, Kotak Info ditutup otomatis, Kotak Info Peringatan 409, Kotak Info Galat gagal kirim dan 403. Teks pesan ditulis agen saat clarify dan perlu dicocokkan dengan Figma. (b) **Tim web:** kebutuhan API no. 5 harus memuat `resolved_at` dan ada/tidaknya Konfirmasi Selesai pada kejadian Ditutup; kebutuhan no. 6 perlu menegaskan "hanya pelapor laporan utama" serta jawaban 403/409. P-15 masih terbuka. |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-10, 2026-12-02)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:**
  - teks *use case* ada di diagram;
  - 13 langkah, prasyarat, dan rujukan UC-02 terpetakan;
  - 57/57 panah sesuai matriks;
  - satu boundary per layar, sesuai storyboard;
  - enam entity dari *domain model*, tanpa perubahan domain model;
  - tidak ada temuan perilaku terbuka.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Perbarui Figma dan storyboard (E-3a).
  2. Sampaikan butir kontrak API ke tim web (E-3b).
- **Langkah berikutnya:**
  - komit spec, robustness, dan PDR, kemudian tag `PDR-UC-10` (oleh peneliti);
  - `/speckit-design` untuk UC-10.


## Catatan revisi setelah PDR

| Tanggal | Asal | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-03 | pemeriksaan diagram peneliti | Boundary "Layar Detail Pemadaman Selesai", "Layar Laporan Ditutup", "Layar Ditutup Otomatis" digabung menjadi "Layar Detail Laporan" (S15, S15c, S15t = keadaan; clarify T-04, T-05; UC-05 5c), sama dengan UC-05 dan UC-07. Label kode HTTP diganti alasan ("sudah ditutup", "tidak berwenang", "sesi berakhir"). 55 panah, tanpa objek baru. | Disetujui peneliti |