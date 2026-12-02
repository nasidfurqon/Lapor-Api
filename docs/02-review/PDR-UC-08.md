# PDR · UC-08 Melihat kejadian yang ditugaskan

> Bahan pemeriksaan disiapkan agen pada 2026-12-02. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("oke loloskan pdr"). Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-08, 2026-12-02)`. `domain-model.puml` **tidak berubah**: ketiga usulan atribut ditolak peneliti sebelum PDR (lihat C-4). Belum dikomit atas arahan peneliti.

- **Tanggal:** 2026-12-02
- **Berkas:** specs/008-uc08-tugas-petugas/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §0.4, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* ditempel sebagai `note`: aktor, prasyarat, alur utama 1–5, alternatif 2a, 2b, 4a–4d, 5a, \*a, dan pascakondisi. Alternatif 2a, 2b, 4d, 5a serta semua rincian dalam kurung berasal dari clarify, bukan dari UC-08.md v0.7 (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 13 dari 13 langkah, ditambah prasyarat, punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai | Sebelas entity ada di `domain-model.puml`. Boundary sesuai storyboard P1, P2, P2i, P2t dan sama persis dengan UC-02/UC-07. Usulan atribut ditolak, jadi tidak ada perubahan domain model (C-4). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 69 dari 69 panah sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 – T-13 terjawab lewat dua sesi clarify 2026-12-02 (9 jawaban). Butir tertunda bukan temuan perilaku (lihat E-3). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness FIX; domain model tetap) · disetujui peneliti 2026-12-02

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 11–70: `note as UCT` berisi aktor, prasyarat, alur utama 1–5, alternatif 2a, 2b, 4a–4d, 5a, \*a, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–5, 4a–4c, dan pascakondisi sama dengan UC-08.md v0.7 dan spec.md. Rincian clarify ditulis dalam tanda kurung dengan kode temuannya, sesuai bagian Clarifications spec.md (sesi 1: 5 butir, sesi 2: 4 butir). Contohnya: semua status tetap di daftar (T-07), isi kartu (T-01), urutan (T-02), satu kartu per kejadian (T-13), prioritas kosong (T-06), data laporan utama dan linimasa (T-09, T-11), isi P2t (T-08), P2 tanpa tombol sebelum UC-09 (T-12). |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | `Ambil daftar tugas`, `Tampilkan daftar tugas` ↔ 1–2 (FR-001–FR-003c, FR-009c). `Ambil detail kejadian` ↔ 3 (FR-004). `Periksa peran dan penugasan`, `Tampilkan detail kejadian` ↔ 4 (FR-005). `Buka peta` ↔ 5 (FR-006). `4a …` ↔ FR-007. `4b …` ↔ FR-008. `4c …` ↔ FR-009. `2a …` ↔ FR-009a. `2b …`, `4d …` ↔ FR-009b. `5a …` (dua) ↔ FR-006. `~*a` ↔ FR-010. Alternatif 2a, 2b, 4d, 5a adalah hasil clarify (T-03, T-04, T-10), bukan teks UC-08.md v0.7. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Sesuai dengan catatan | `note as UCT` adalah *floating note*, sama dengan contoh §2.4 dan PDR UC-01 – UC-07; saat dirender ia berada di kiri bawah. Diagram dirender dengan PlantUML dari ekstensi VS Code (`plantuml.jar`, jebbs 2.18.1, `-charset UTF-8`) tanpa galat; semua label terbaca. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai | Tidak ada nama plugin, berkas, atau *endpoint*. "401" berasal dari \*a UC-02. Cara membuka aplikasi peta/peramban tidak disebut. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–9: `@startuml robustness-UC-08`, `' UC-08 · Melihat kejadian yang ditugaskan`, `' STATUS: FIX (PDR-UC-08, 2026-12-02)`, `' SUMBER: specs/008-uc08-tugas-petugas/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |
| A-7 | Tanda `*` tidak dirender sebagai butir daftar | Sesuai | Nama control dan baris `note` memakai `~*a` (pelajaran PDR-UC-02 dan PDR-UC-07). |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| Prasyarat | `C1 → ESe`, `C3p → ESe` | Terpetakan; Sesi menentukan pemilik daftar dan peran. |
| 1 | `APP/AI → BDT → C1` | Terpetakan. Tab dibuka dan tarik-untuk-segarkan meminta daftar (T-05). |
| 2 | `C1 → BAPI/EK`, `C1 → C2 → EPr/ES/EL/EPn/EDs`, `C2 → BDT → APP/AI` | Terpetakan. Penyaringan oleh API (NFR-02); isi kartu dan urutan (T-01, T-02, T-13) dan prioritas kosong (T-06) di `note`. |
| 3 | `APP/AI → BDT → C3 → BAPI/EK` | Terpetakan. |
| 4 | `C3 → C3p → ESe/EPt/EPn`, `C3p → C4 → EF/EL/ELk/EPr/ES/ER`, `BDKP → APP`, `BDKI → AI` | Terpetakan. Data laporan utama dan linimasa (T-09, T-11). |
| 5 | `APP → BDKP`, `AI → BDKI/BPT`, `BDKP/BDKI/BPT → C5 → ELk/BMP`, `BMP → APP/AI` | Terpetakan. Koordinat laporan utama (T-09). |
| 2a | `C1 → C2a → BDT` | Terpetakan (T-03). |
| 2b | `C1 → C2b → BDT`, `BDT → C1` (Coba Lagi) | Terpetakan (T-04). |
| 4a | `C4 → C4a → BDKP`, `APP → BDKP → C4a9` | Terpetakan. Keadaan sementara sebelum UC-09 (T-12) hanya di `note`, mengikuti pola UC-07 DT-1. |
| 4b | `C4 → C4b → BDKI → AI` | Terpetakan (FR-24, BR-18). |
| 4c | `C3p → EPn`, `C4 → C4c → EPn/BPT`, `BPT → AI`, `BPT → C5` | Terpetakan. Isi P2i + Buka peta tetap (T-08). |
| 4d | `C3 → C4d → BDKP/BDKI`, `BDKP/BDKI → C3` (Coba Lagi) | Terpetakan (T-04). |
| 5a | `C5 → C5a → BBR → APP/AI`, `C5a → C5b → BDKP/BDKI/BPT` | Terpetakan (T-10). |
| \*a | `C1 → CXa`, `C3 → CXa` | Terpetakan; rincian di robustness UC-02. |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `2a`, `2b`, `4a` (dua), `4b`, `4c`, `4d`, `5a` (dua), `~*a`.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 16 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 7 boundary dideklarasikan sekali (baris 75–81). Pesan 2a, 2b, 4d, dan 5a memakai boundary layar yang sama. P2, P2i, dan P2t digambar terpisah karena storyboard memberi tiga layar. |
| C-2 | Nama boundary sesuai storyboard | Sesuai | `Layar Daftar Tugas` ↔ P1 (nama sama dengan UC-02/UC-07), `Layar Detail Kejadian Petugas Polres` ↔ P2, `Layar Detail Kejadian Petugas Instansi` ↔ P2i, `Layar Penugasan Ditarik` ↔ P2t (nama sama dengan UC-07). |
| C-3 | Entity diambil dari *domain model* | Sesuai | `Sesi`, `Petugas`, `Penugasan`, `Disposisi`, `Kejadian`, `Prioritas`, `Status Penanganan`, `Riwayat Status`, `Laporan`, `Foto`, `Lokasi` (baris 100–110) ada di `domain-model.puml`. Hubungan yang dipakai sudah ada: Kejadian 1 — 0..\* Penugasan, Penugasan 0..\* — 1 Petugas, Kejadian 1 — 0..1 Disposisi, Kejadian 0..\* — 0..1 Prioritas, Kejadian 1 \*— 1..\* Riwayat Status, Kejadian 1 o— 1..\* Laporan, Laporan \*— Foto/Lokasi, Pengguna 1 — 0..1 Sesi. |
| C-4 | *Updated domain model* | Sesuai (tidak ada perubahan) | Tiga usulan atribut (`Penugasan.ditarik`, `Penugasan.waktu penugasan`, `Disposisi.waktu disposisi`) **ditolak peneliti 2026-12-02**. Keadaan penarikan dan waktu ditugaskan diperlakukan sebagai data API, diputuskan di *detailed design* (`robustness-notes.md` §2). Prioritas kosong cukup dinyatakan dengan multiplisitas 0..1 yang sudah ada (T-06). |
| C-5 | Boundary sistem luar | Sesuai | `API Lapor Api` hanya terhubung ke control (`C1 → BAPI`, `C3 → BAPI`). `Aplikasi Peta` dan `Peramban` adalah antarmuka perangkat (§2.3 butir 11), sejalan dengan `Aplikasi Telepon` (UC-06) dan `Pengaturan Perangkat` (UC-03/UC-07). `Peramban` adalah nama baru. |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai dengan catatan | Simbol `usecase` dilarang (§2.1). UC-09 diwakili `4a Lanjut ke perbarui status UC-09`, dan UC-02 oleh `~*a Lanjut ke sesi berakhir UC-02`. UC-09 **belum dispesifikasikan**: sampai UC-09 selesai P2 tanpa tombol (T-12), dan US4-4, US5-1/2 diuji di BBT UC-09. |
| C-7 | Actor | Sesuai | `Petugas Polres` dan `Petugas Instansi`, turunan aktor induk Petugas di katalog. Dipecah karena layar dan alternatif berbeda per peran (pola UC-07). |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (2), `boundary` (7), `control` (16), dan `entity` (11).

| Jenis hubungan | Hubungan di diagram | Jumlah panah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `APP→BDT/BDKP`, `AI→BDT/BDKI/BPT` | 5 | ✓ |
| Boundary → Actor | `BDT→APP/AI`, `BDKP→APP`, `BDKI→AI`, `BPT→AI`, `BMP→APP/AI`, `BBR→APP/AI` | 9 | ✓ |
| Boundary → Control | `BDT→C1/C3`, `BDKP/BDKI→C3` (Coba Lagi), `BDKP→C4a9`, `BDKP/BDKI/BPT→C5` | 8 | ✓ |
| Control → Boundary | `C1→BAPI`, `C2/C2a/C2b→BDT`, `C3→BAPI`, `C4d→BDKP/BDKI`, `C4a→BDKP`, `C4b→BDKI`, `C4c→BPT`, `C5→BMP`, `C5a→BBR`, `C5b→BDKP/BDKI/BPT` | 15 | ✓ |
| Control → Control | `C1→C2/C2a/C2b/CXa`, `C3→CXa/C4d/C3p`, `C3p→C4`, `C4→C4a/C4b/C4c`, `C5→C5a`, `C5a→C5b` | 13 | ✓ |
| Control → Entity | `C1→ESe/EK`, `C2→EPr/ES/EL/EPn/EDs`, `C3→EK`, `C3p→ESe/EPt/EPn`, `C4→EF/EL/ELk/EPr/ES/ER`, `C4c→EPn`, `C5→ELk` | 19 | ✓ |
| **Total** | | **69** | **69/69 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 36 objek terhubung.

**Diperbaiki saat PDR:** `APP → BDKP` semula muncul dua kali ("4a tombol ubah status" dan "5 Buka peta"); kini satu panah berlabel "4a tombol ubah status, 5 Buka peta" (pola PDR-UC-07 D).

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (14 baris), §2 Usulan objek baru (3 usulan, ditolak), §3 Temuan, §4 Daftar cek. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-13 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md (9 Q dalam dua sesi). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 4 | (a) **Figma/storyboard:** kartu P1 (prioritas, status, nomor, "Ditugaskan {waktu}", tanpa judul/jarak/`Angka/Stat`), keadaan kosong/gagal P1 dan gagal P2/P2i, susunan detail pola UC-05, Kotak Info P2t, lencana prioritas disembunyikan bila kosong, pesan 5a; `docs/design.md` §7 (kartu Petugas, `Angka/Stat`) perlu disesuaikan. (b) **Tim web:** bentuk data `GET /assignments` (satu entri per kejadian, waktu ditugaskan paling awal, prioritas boleh kosong, penanda penarikan, semua status) dan `GET /incidents/{id}` (data laporan utama, riwayat, tanpa nomor HP pelapor); P-09 masih terbuka. (c) **UC-09:** tombol 4a dan skenario US4-4, US5-1/2 diuji di BBT UC-09. (d) **UC-07:** ketukan notifikasi Petugas kini membuka P2/P2i/P2t (FR-011), diuji ulang di BBT UC-08. |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-08, 2026-12-02)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:**
  - teks *use case* ada di diagram;
  - 13 langkah dan prasyarat terpetakan;
  - 69/69 panah sesuai matriks;
  - satu boundary per layar, sesuai storyboard;
  - sebelas entity dari *domain model*;
  - tidak ada temuan perilaku terbuka.
- **Diputuskan sebelum Lolos:** tiga usulan atribut ditolak; `domain-model.puml` tidak berubah.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Perbarui Figma, storyboard, dan `docs/design.md` §7 (E-3a).
  2. Sampaikan butir kontrak API ke tim web (E-3b).
- **Langkah berikutnya:**
  - komit spec, robustness, dan PDR, kemudian tag `PDR-UC-08` (menunggu arahan peneliti);
  - `/speckit-design` untuk UC-08.
