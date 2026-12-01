# PDR · UC-07 Menerima notifikasi

> Bahan pemeriksaan disiapkan agen pada 2026-12-01. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("oke tambahkan", setelah usulan objek C-4 diajukan bersama rencana Lolos dan FIX). Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-07, 2026-12-01)`. `domain-model.puml` diperbarui sebelum keputusan atas persetujuan peneliti: atribut `Notifikasi` dan hubungan Notifikasi–Laporan (lihat C-4). Belum dikomit atas arahan peneliti.

- **Tanggal:** 2026-12-01
- **Berkas:** specs/007-uc07-notifikasi/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §0.4, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* ditempel sebagai `note`: aktor, prasyarat, alur utama 1–4, alternatif 1a–1d, 2a, 2b, 3a, \*a, dan pascakondisi. Alternatif 2a, 2b, 3a serta semua rincian dalam kurung berasal dari clarify, bukan dari UC-07.md v0.7 (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 12 dari 12 langkah, ditambah prasyarat izin dan sesi, punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai dengan catatan | Delapan entity ada di `domain-model.puml`. Atribut `Notifikasi` dan hubungan Notifikasi–Laporan sudah ditambahkan (C-4). Boundary sesuai storyboard, kecuali `Dialog Izin Notifikasi` yang belum ada di storyboard (C-2). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 84 dari 84 panah sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 – T-12 terjawab lewat tiga sesi clarify 2026-12-01 (12 jawaban). Butir tertunda bukan temuan perilaku (lihat E-3). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness dan domain model FIX) · disetujui peneliti 2026-12-01

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 11–76: `note as UCT` berisi aktor, prasyarat, alur utama 1–4, alternatif 1a–1d, 2a, 2b, 3a, \*a, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–4, 1a–1d, dan pascakondisi sama dengan UC-07.md v0.7 dan spec.md. Rincian clarify ditulis dalam tanda kurung dengan kode temuannya, sesuai bagian Clarifications spec.md (sesi 1–3, 12 butir). Contohnya: daftar dari API terbaru di atas (T-02), isi entri (T-01), izin sekali per perangkat (T-05), tujuan P2/P2i/P2t (T-08), navigasi Petugas (T-12), pendaftaran perangkat (T-06), cakupan peristiwa Warga (T-10), dan penerima 1c (T-09). |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | `Daftarkan perangkat` ↔ prasyarat/langkah 1 (FR-001a). `Terima notifikasi` ↔ 1 (FR-001). `Periksa izin notifikasi`, `Tampilkan notifikasi di perangkat` ↔ 2 (FR-002). `Ambil daftar notifikasi`, `Tampilkan daftar notifikasi` ↔ 2 (FR-003, FR-003a, FR-003b). `Buka daftar tugas` ↔ FR-003 (tab Tugas). `Buka tujuan notifikasi`, `Buka detail laporan UC-05`, `Buka detail kejadian UC-08` ↔ 3–4 (FR-004, FR-005a). `Periksa izin pernah diminta`, `Tampilkan penjelasan izin`, `Minta izin notifikasi` ↔ prasyarat (FR-009a). `1d …` ↔ FR-009b. `2a …` ↔ FR-003c. `2b …` ↔ FR-003d. `3a …` ↔ FR-004a. `~*a` ↔ FR-011. Alternatif 2a, 2b, 3a dan alur permintaan izin adalah hasil clarify (T-03, T-11, T-05), bukan teks UC-07.md v0.7. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Sesuai dengan catatan | `note as UCT` adalah *floating note*, sama dengan contoh §2.4 dan PDR UC-01 – UC-06; saat dirender ia berada di kiri bawah. Diagram sudah dirender dengan PlantUML dari ekstensi VS Code (`plantuml.jar`, jebbs 2.18.1) tanpa galat; gambar 4096 × 2960 px. Gambarnya padat (43 objek, `note` 64 baris), tetapi semua label terbaca. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai | Tidak ada nama plugin, layanan push, berkas, atau *endpoint*. "401" berasal dari \*a UC-02. Penyedia push (P-08) sengaja tidak disebut. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–9: `@startuml robustness-UC-07`, `' UC-07 · Menerima notifikasi`, `' STATUS: FIX (PDR-UC-07, 2026-12-01)`, `' SUMBER: specs/007-uc07-notifikasi/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. Status sudah FIX (E-4). |
| A-7 | Tanda `*` tidak dirender sebagai butir daftar | Sesuai (diperbaiki) | Nama control memakai `~*a` (pelajaran PDR-UC-02). Render pertama menunjukkan baris `*a.` di `note` tampil sebagai "• a."; diperbaiki menjadi `~*a.` (baris 72) dan dirender ulang dengan benar. |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| Prasyarat (izin) | `AW → BBW`, `APP/AI → BDT`, `BBW/BDT → CQ → CPJ → BIZ → aktor`, `aktor → BIZ → CMI` | Terpetakan. Sekali per perangkat (T-05). Dialog izin sistem tidak digambar, mengikuti pola UC-03 2a. |
| Prasyarat (sesi) | `ESe → CD → BAPI`, `CD → CXa` | Terpetakan. Setiap masuk dan setiap aplikasi dibuka, apa pun izinnya (T-06). |
| 1 | `BAPI → C1 → EK` | Terpetakan. Peristiwa dan penerima ditentukan API (NFR-02). |
| 2 | `C1 → EN`, `C1 → CI → C2 → BN → aktor`; `aktor → BNW/BNP → C2l → BAPI/ESe/EN`, `C2l → C2t → BNW/BNP`; `BNP → CT → BDT` | Terpetakan. Notifikasi tersimpan di API, bukan di perangkat (T-02); tidak ada control simpan lokal. |
| 3 | `aktor → BN → C3`, `BNW/BNP → C3`, `C3 → EN` | Terpetakan. Dapat diketuk di perangkat dan di daftar. |
| 4 | `C3 → EP/ESe`, `C3 → C4w → EL`, `C4w → BDL → AW`; `C3 → C4p → EK`, `C4p → BDKP → APP`, `C4p → BDKI/BPT → AI` | Terpetakan. Tujuan per peran dan per jenis peristiwa (T-08). |
| 1a | `C1 → ES`, `BN → AW`, `C4w → EL` (nomor laporan dari notifikasi) | Terpetakan (T-10). |
| 1b | `C1 → EPn`, `BN → APP` | Terpetakan. |
| 1c | `C1 → EDs/EPn`, `BN → AI`, `C4p → BPT` | Terpetakan. Penerima ditentukan API (T-09); larangan tombol aksi ditulis di `note`. |
| 1d | `CI` tidak meneruskan ke `C2`; `C2t → CI → C1dk → BNW/BNP`; `BNW/BNP → C1do → BS` | Terpetakan (T-05). |
| 2a | `C2l → C2a → BNW/BNP` | Terpetakan (T-03). |
| 2b | `C2l → C2b → BNW/BNP`, `BNW/BNP → C2l` (Coba Lagi) | Terpetakan (T-03). |
| 3a | `C3 → ESe`, `C3 → C3a → BM/BBW/BDT`, `BM → aktor` | Terpetakan (T-11). |
| \*a | `C2l → CXa`, `CD → CXa` | Terpetakan; rincian di robustness UC-02. |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `1d` (dua), `2a`, `2b`, `3a`, `~*a`.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 19 control.
- T-07 (notifikasi saat aplikasi terbuka) dan T-04 (tanpa tanda dibaca) tidak menambah objek; keduanya ditulis di `note`.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 13 boundary dideklarasikan sekali (baris 82–94). Pesan 2a, 2b, dan Kotak Info 1d memakai boundary layar Notifikasi yang sama. P2 dan P2i digambar sebagai dua boundary karena storyboard memberi dua layar. |
| C-2 | Nama boundary sesuai storyboard | Sesuai dengan catatan | `Layar Notifikasi Warga` ↔ S11, `Layar Notifikasi Petugas` ↔ P0. Dipakai ulang dengan nama sama persis: `Layar Masuk` (S2, UC-02), `Layar Beranda Warga` (S3), `Layar Daftar Tugas` (P1, UC-02), `Layar Detail Laporan` (S9, UC-05), `Pengaturan Perangkat` (UC-03). Layar UC-08: `Layar Detail Kejadian Petugas Polres` (P2), `Layar Detail Kejadian Petugas Instansi` (P2i), `Layar Penugasan Ditarik` (P2t). **`Dialog Izin Notifikasi` belum ada di storyboard** (hasil T-05); dicatat untuk storyboard/Figma (E-3a). |
| C-3 | Entity diambil dari *domain model* | Sesuai | `Sesi`, `Pengguna`, `Notifikasi`, `Kejadian`, `Status Penanganan`, `Penugasan`, `Disposisi`, `Laporan` (baris 116–123) ada di `domain-model.puml`. Hubungan yang dipakai sudah ada: Notifikasi 0..\* — 1 Pengguna, Notifikasi 0..\* — 1 Kejadian, Pengguna 1 — 0..1 Sesi. |
| C-4 | *Updated domain model* | Sesuai | Disetujui peneliti 2026-12-01 dan dimasukkan sebelum keputusan PDR: (1) atribut `Notifikasi.{judul, isi, waktu}` (T-01, T-02); (2) atribut `Notifikasi.jenis peristiwa` (T-08, T-10); (3) hubungan `Notifikasi "0..*" -- "0..1" Laporan : membuka` (T-10; Warga dengan >1 laporan per kejadian). "Perangkat"/"token perangkat" dan "izin notifikasi" sengaja tidak diusulkan karena teknis (§1). Ditambah juga `note` nilai jenis peristiwa. `domain-model.puml` lolos `plantuml -checkonly`. Komit tersendiri (menunggu arahan peneliti): `model: tambah atribut Notifikasi dan hubungan Notifikasi–Laporan (UC-07)`. |
| C-5 | Boundary sistem luar | Sesuai | `API Lapor Api` hanya terhubung ke control (`CD → BAPI`, `C2l → BAPI`, `BAPI → C1`). `Notifikasi Perangkat` dan `Pengaturan Perangkat` adalah antarmuka perangkat (§2.3 butir 11), sejalan dengan `Kamera Perangkat` (UC-03) dan `Aplikasi Telepon` (UC-06). |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai dengan catatan | Simbol `usecase` dilarang (§2.1). UC-05 diwakili `Buka detail laporan UC-05`, UC-08 oleh `Buka detail kejadian UC-08`, dan UC-02 oleh `~*a Lanjut ke sesi berakhir UC-02`. UC-08 **belum dispesifikasikan**: nama P2, P2i, P2t diambil dari storyboard, dan isinya diuji ulang di BBT UC-08 (spec SC-001). |
| C-7 | Actor | Sesuai | `Warga`, `Petugas Polres`, `Petugas Instansi`, sesuai aktor UC-07 di katalog (Petugas sebagai aktor induk dipecah karena tujuan dan peristiwanya berbeda). |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (3), `boundary` (13), `control` (19), dan `entity` (8).

| Jenis hubungan | Hubungan di diagram | Jumlah panah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `AW→BBW/BIZ/BNW/BN`, `APP→BDT/BIZ/BNP/BN`, `AI→BDT/BIZ/BNP/BN` | 12 | ✓ |
| Boundary → Actor | `BIZ→AW/APP/AI`, `BN→AW/APP/AI`, `BM→AW/APP/AI`, `BDL→AW`, `BDKP→APP`, `BDKI→AI`, `BPT→AI` | 13 | ✓ |
| Boundary → Control | `BBW→CQ`, `BDT→CQ`, `BIZ→CMI`, `BAPI→C1`, `BNW/BNP→C2l` (buka dan Coba Lagi), `BNP→CT`, `BNW/BNP→C1do`, `BN/BNW/BNP→C3` | 12 | ✓ |
| Control → Boundary | `CPJ→BIZ`, `CD→BAPI`, `C2→BN`, `C2l→BAPI`, `C2t→BNW/BNP`, `CT→BDT`, `C2a→BNW/BNP`, `C2b→BNW/BNP`, `C1dk→BNW/BNP`, `C1do→BS`, `C3a→BM/BBW/BDT`, `C4w→BDL`, `C4p→BDKP/BDKI/BPT` | 21 | ✓ |
| Control → Control | `CQ→CPJ`, `CD→CXa`, `C1→CI`, `CI→C2`, `C2l→C2t/CXa/C2a/C2b`, `C2t→CI`, `CI→C1dk`, `C3→C3a/C4w/C4p` | 13 | ✓ |
| Control → Entity | `C1→EK/ES/EPn/EDs/EN`, `C2l→ESe/EN`, `C3→EN/ESe/EP`, `C4w→EL`, `C4p→EK` | 12 | ✓ |
| Entity → Control | `ESe→CD` | 1 | ✓ |
| **Total** | | **84** | **84/84 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 43 objek terhubung.

**Diperbaiki:** `BNW → C2l` dan `BNP → C2l` semula muncul dua kali ("2, 1d" dan "2b Coba Lagi"); kini masing-masing satu panah berlabel "2, 1d, 2b Coba Lagi".

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (14 baris), §2 Usulan objek baru (3 usulan, belum diputuskan), §3 Temuan, §4 Daftar cek. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-12 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md (12 Q dalam tiga sesi). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 5 | (a) **Figma/storyboard:** layar S11 dan P0 (entri judul + isi + waktu, keadaan 2a/2b, Kotak Info 1d), dialog penjelasan izin di atas Beranda Warga/Daftar Tugas, navigasi bawah Warga (Beranda, Laporan, Notifikasi) dan Petugas (Tugas, Notifikasi). (b) **Tim web:** P-08 (layanan push dan konfigurasinya); bentuk data notifikasi (judul, isi, waktu, jenis peristiwa, rujukan kejadian, nomor laporan terbaru milik Warga, pemilik akun untuk 3a); pendaftaran perangkat ke akun yang masuk terakhir; cakupan peristiwa Warga (T-10); penerima 1c (T-09); API tiruan untuk `GET /notifications` dan `POST /devices`. (c) **UC-08:** layar P2, P2i, P2t belum dispesifikasikan; skenario tujuan Petugas diuji ulang di BBT UC-08. (d) **Keputusan objek** C-4: selesai. (e) Diagram sudah dirender; tidak ada tindak lanjut render (A-4). |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-07, 2026-12-01)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:**
  - teks *use case* ada di diagram;
  - 12 langkah dan prasyarat terpetakan;
  - 84/84 panah sesuai matriks;
  - satu boundary per layar, sesuai storyboard (kecuali dialog izin yang dicatat);
  - delapan entity dari *domain model*;
  - tidak ada temuan perilaku terbuka.
- **Diputuskan sebelum Lolos:** usulan objek C-4 disetujui dan dimasukkan ke `domain-model.puml`.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Perbarui Figma dan storyboard (E-3a).
  2. Sampaikan butir kontrak API ke tim web, terutama P-08 (E-3b).
- **Langkah berikutnya:**
  - komit domain model (`model: tambah atribut Notifikasi dan hubungan Notifikasi–Laporan (UC-07)`), lalu spec, robustness, dan PDR, kemudian tag `PDR-UC-07` (menunggu arahan peneliti);
  - `/speckit-design` untuk UC-07.
