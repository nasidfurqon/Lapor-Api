# PDR · UC-09 Memperbarui status penanganan

> Bahan pemeriksaan disiapkan agen pada 2026-12-02. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("oke approve untuk pdr"). Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-09, 2026-12-02)`. `domain-model.puml` **tidak berubah** karena tidak ada usulan objek baru. Belum dikomit; peneliti mengomit sendiri.

- **Tanggal:** 2026-12-02
- **Berkas:** specs/009-uc09-ubah-status/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §0.4, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* ditempel sebagai `note`: aktor, prasyarat, alur utama 1–7, alternatif 2a/5a, 2b/5b, 2c/5c, \*a, dan pascakondisi. Rincian dalam kurung berasal dari clarify, bukan dari UC-09.md v0.7 (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 11 dari 11 langkah, ditambah prasyarat, punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai | Lima entity ada di `domain-model.puml`. Boundary sesuai storyboard P2, P3, P4, P3e; P2 sama persis dengan UC-07/UC-08. Dialog konfirmasi berasal dari clarify T-03 (C-2). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 65 dari 65 panah sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | T-01 – T-07 terjawab lewat clarify 2026-12-02 (5 jawaban). Butir tertunda bukan temuan perilaku (lihat E-3). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness FIX; domain model tetap) · disetujui peneliti 2026-12-02

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 10–59: `note as UCT` berisi aktor, prasyarat, alur utama 1–7, alternatif 2a/5a, 2b/5b, 2c/5c, \*a, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–7, 2a/5a, 2b/5b, 2c/5c, dan pascakondisi sama dengan UC-09.md v0.7 dan spec.md. Rincian clarify ditulis dalam tanda kurung dengan kode temuannya, sesuai bagian Clarifications spec.md (5 butir): P3/P4 = P2 pada status itu dan Kotak Info Sukses (T-01, T-02), dialog konfirmasi (T-03), P3e dan muat ulang detail (T-04), 403 tanpa muat ulang (T-05), kirim ulang manual dan cakupan kegagalan (T-06), tombol nonaktif selama mengirim (T-07). |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | `Periksa tombol sesuai penugasan dan status` ↔ prasyarat (FR-001, FR-002). `Tampilkan dialog konfirmasi`, `Tutup dialog tanpa mengirim` ↔ 1, 4 (FR-002a). `Kirim status in_progress` ↔ 2 (FR-003). `Kirim status resolved` ↔ 5 (FR-004). `Nonaktifkan tombol selama mengirim` ↔ FR-008a. `Tampilkan Pemadaman Berlangsung dan berhasil` ↔ 3; `Tampilkan Pemadaman Selesai menunggu konfirmasi` ↔ 6–7 (FR-005, FR-005a). `2a/5a …` (tiga) ↔ FR-006. `2b/5b …` ↔ FR-007. `2c/5c …` ↔ FR-008. `~*a` ↔ FR-011. Dialog, tombol nonaktif, Kotak Info, dan pemuatan ulang detail adalah hasil clarify (T-01 – T-07), bukan teks UC-09.md v0.7. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Sesuai dengan catatan | `note as UCT` adalah *floating note*, sama dengan contoh §2.4 dan PDR UC-01 – UC-08. Diagram dirender dengan PlantUML dari ekstensi VS Code (`plantuml.jar`, jebbs 2.18.1, `-charset UTF-8`) tanpa galat; semua label terbaca (4073 × 2022 px). |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai dengan catatan | Tidak ada nama plugin, berkas, atau *endpoint*. `in_progress`, `resolved`, 401, 403, 409 berasal dari teks UC-09 dan \*a UC-02. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–8: `@startuml robustness-UC-09`, `' UC-09 · Memperbarui status penanganan`, `' STATUS: FIX (PDR-UC-09, 2026-12-02)`, `' SUMBER: specs/009-uc09-ubah-status/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |
| A-7 | Tanda `*` tidak dirender sebagai butir daftar | Sesuai | Nama control dan baris `note` memakai `~*a` (pelajaran PDR-UC-02 dan PDR-UC-07). |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| Prasyarat | `BDKP → C0 → ESe/EPn/ES`, `C0 → BDKP/BPB/BPS`, `BDKP → APP` | Terpetakan. Tombol hanya bagi yang ditugaskan dan sesuai urutan (FR-22). |
| 1 | `APP → BDKP → C1 → BDLG → APP`, `APP → BDLG`, `BDLG → C1b → BDKP` | Terpetakan. Dialog dan Batal (T-03). |
| 2 | `BDLG → C2 → ESe/EK/BAPI`, `C2 → C1s → BDKP` | Terpetakan. Tombol nonaktif (T-07). |
| 3 | `C2 → C3 → ES/ER/C0`, `C3 → BPB → APP` | Terpetakan. Tetap di detail, Kotak Info Sukses, tombol berganti (T-01, T-02). |
| 4 | `APP → BPB → C1 → BDLG`, `BDLG → C1b → BPB` | Terpetakan (T-03). |
| 5 | `BDLG → C5 → ESe/EK/BAPI`, `C5 → C1s → BPB` | Terpetakan. |
| 6 | `C5 → C7 → ES/ER` | Terpetakan. Pemberitahuan dan permintaan konfirmasi pelapor dikerjakan API (NFR-02). |
| 7 | `C7 → BPS → APP` | Terpetakan. Tanpa tombol + "Menunggu konfirmasi pelapor." (T-02). |
| 2a/5a | `C2/C5 → C2a → BSB → APP`, `C2a → C2a2 → BAPI/EK/ES/ER/C0`, `C2a2 → C2a3 → BSB`, `BSB → C2a2` | Terpetakan. Muat ulang seluruh detail; gagal = pesan 4d UC-08 + Coba Lagi (T-04). |
| 2b/5b | `C2/C5 → C2b → BDKP/BPB` | Terpetakan. Tanpa muat ulang (T-05). |
| 2c/5c | `C2/C5 → C2c → BDKP/BPB` | Terpetakan. Kirim ulang manual memakai jalur langkah 1/4 (T-06). |
| \*a | `C2/C5/C2a2 → CXa` | Terpetakan; rincian di robustness UC-02. |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `2a/5a` (tiga), `2b/5b`, `2c/5c`, `~*a`.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 14 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 6 boundary dideklarasikan sekali (baris 63–68). P3, P4, dan P3e digambar terpisah dari P2 karena storyboard memberi layar tersendiri, meskipun menurut T-02/T-04 ketiganya adalah P2 pada status atau keadaan itu (pola P2/P2i/P2t di UC-08). |
| C-2 | Nama boundary sesuai storyboard | Sesuai dengan catatan | `Layar Detail Kejadian Petugas Polres` ↔ P2 (sama dengan UC-07/UC-08), `Layar Pemadaman Berlangsung` ↔ P3, `Layar Pemadaman Selesai` ↔ P4, `Layar Status Sudah Berubah` ↔ P3e. `Dialog Konfirmasi Perubahan Status` adalah dialog (boundary menurut §2.1) dari clarify T-03 yang **belum ada di storyboard** (E-3a). |
| C-3 | Entity diambil dari *domain model* | Sesuai | `Sesi`, `Penugasan`, `Kejadian`, `Status Penanganan`, `Riwayat Status` (baris 85–89) ada di `domain-model.puml`. Hubungan yang dipakai sudah ada: Kejadian 1 — 0..\* Penugasan, Kejadian 1 \*— 1..\* Riwayat Status, Riwayat Status 0..\* — 1 Status Penanganan, Pengguna 1 — 0..1 Sesi. |
| C-4 | *Updated domain model* | Sesuai (tidak ada perubahan) | Tidak ada usulan objek baru (`robustness-notes.md` §2). Perubahan status tercatat sebagai Riwayat Status; penanda 403 dan antrean tidak dipakai (T-05, T-06). |
| C-5 | Boundary sistem luar | Sesuai | `API Lapor Api` hanya terhubung ke control (`C2/C5/C2a2 → BAPI`). |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai | UC-02 diwakili `~*a Lanjut ke sesi berakhir UC-02`. UC-08 menjadi asal layar P2 (alternatif 4a); pesan gagal memuat detail memakai 4d UC-08. UC-07/UC-10 (notifikasi dan konfirmasi pelapor) dikerjakan API dan tidak digambar. |
| C-7 | Actor | Sesuai | Hanya `Petugas Polres` (BR-06). Petugas Instansi tidak digambar karena tidak punya tombol (FR-24, dimodelkan di UC-08 4b). |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (1), `boundary` (6), `control` (14), dan `entity` (5).

| Jenis hubungan | Hubungan di diagram | Jumlah panah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `APP→BDKP/BPB/BDLG` | 3 | ✓ |
| Boundary → Actor | `BDKP/BDLG/BPB/BPS/BSB→APP` | 5 | ✓ |
| Boundary → Control | `BDKP→C0/C1`, `BPB→C1`, `BDLG→C1b/C2/C5`, `BSB→C2a2` (Coba Lagi) | 7 | ✓ |
| Control → Boundary | `C0→BDKP/BPB/BPS`, `C1→BDLG`, `C1b→BDKP/BPB`, `C1s→BDKP/BPB`, `C2/C5/C2a2→BAPI`, `C3→BPB`, `C7→BPS`, `C2a/C2a3→BSB`, `C2b→BDKP/BPB`, `C2c→BDKP/BPB` | 19 | ✓ |
| Control → Control | `C2→C1s/C3/C2a/C2b/C2c/CXa`, `C5→C1s/C7/C2a/C2b/C2c/CXa`, `C3→C0`, `C2a→C2a2`, `C2a2→C0/C2a3/CXa` | 17 | ✓ |
| Control → Entity | `C0→ESe/EPn/ES`, `C2→ESe/EK`, `C3→ES/ER`, `C5→ESe/EK`, `C7→ES/ER`, `C2a2→EK/ES/ER` | 14 | ✓ |
| **Total** | | **65** | **65/65 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 26 objek terhubung.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (12 baris), §2 Usulan objek baru (tidak ada), §3 Temuan, §4 Daftar cek. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-07 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md (5 Q). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 3 | (a) **Figma/storyboard:** dialog konfirmasi langkah 1 dan 4, Kotak Info Sukses P3/P4, Kotak Info "Menunggu konfirmasi pelapor." P4, Kotak Info Peringatan P3e, Kotak Info Galat 403 dan galat kirim, tombol nonaktif + indikator memuat. Teks pesan ditulis agen saat clarify dan perlu dicocokkan dengan Figma. (b) **Tim web:** `PATCH /incidents/{id}/status` (jawaban sukses memuat status dan riwayat, 403, 409); P-09 masih terbuka. (c) **UC-08:** FR-007 dan skenario US4-4, US5-1/2 UC-08 diuji di BBT UC-09 (US3-4, US3-5). Notes `checklists/requirements.md` sudah diperbarui saat PDR. |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-09, 2026-12-02)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:**
  - teks *use case* ada di diagram;
  - 11 langkah dan prasyarat terpetakan;
  - 65/65 panah sesuai matriks;
  - satu boundary per layar, sesuai storyboard (dialog dari clarify);
  - lima entity dari *domain model*;
  - tidak ada temuan perilaku terbuka.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Perbarui Figma dan storyboard (E-3a).
  2. Sampaikan butir kontrak API ke tim web (E-3b).
- **Langkah berikutnya:**
  - komit spec, robustness, dan PDR, kemudian tag `PDR-UC-09` (oleh peneliti);
  - `/speckit-design` untuk UC-09.


## Catatan revisi setelah PDR

| Tanggal | Asal | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-03 | pemeriksaan diagram peneliti | Boundary "Layar Pemadaman Berlangsung", "Layar Pemadaman Selesai", "Layar Status Sudah Berubah" digabung ke "Layar Detail Kejadian Petugas Polres" (P3, P4, P3e = keadaan P2; clarify T-01, T-02, T-04; satu boundary per layar, aturan §2.3.12). Label kode HTTP pada panah diganti alasan ("status sudah berubah", "tidak berwenang", "belum terkirim"). 54 panah, tanpa objek baru. | Disetujui peneliti |