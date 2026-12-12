# PDR · UC-11 Keluar dari aplikasi

> Bahan pemeriksaan disiapkan agen pada 2026-12-12 di branch `nasidfurqon/logout`. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama. Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-11, 2026-12-12)`. `domain-model.puml` tidak berubah.

- **Tanggal:** 2026-12-12
- **Berkas:** specs/011-uc11-keluar/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai | Teks *use case* (prasyarat, alur utama 1–7, alternatif 2a, 6a, sesi berakhir, pascakondisi) ditempel sebagai `note` (lihat A). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 10 dari 10 langkah punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai | Entity `Pengguna` dan `Sesi` sudah ada; boundary sesuai storyboard (S3, P1, S12, S3c, S2) (lihat C). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 27 dari 27 panah sesuai matriks §2.2; 15 objek, semuanya terhubung; hanya empat simbol (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai | Tidak ada temuan; perilaku sudah dijawab lewat clarify UC-02 2026-12-02 dan UC-04 2026-11-30 (lihat E). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness FIX; domain model tidak berubah) · disetujui peneliti 2026-12-12

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 9–36: `note as UCT`. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–7, 2a, 6a, sesi berakhir, prasyarat, dan pascakondisi sama dengan `UC-11.md` v1.0 dan spec.md. |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai | `Tampilkan profil` ↔ 1–3 (FR-001, FR-002); `2a Tampilkan profil gagal dimuat` ↔ 2a (FR-003); `Tampilkan konfirmasi keluar` ↔ 4–5, 6a (FR-004); `Keluar akun` ↔ 6–7 (FR-004); `Akhiri sesi dan buka layar Masuk` ↔ sesi berakhir (FR-006). |
| A-4 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai | Tidak ada nama berkas, plugin, atau *endpoint*. |
| A-5 | Kepala berkas (§0.1) | Sesuai | `@startuml robustness-UC-11`, `' UC-11 · Keluar dari aplikasi`, `' STATUS: DRAF`, `' SUMBER: specs/011-uc11-keluar/spec.md …`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |

### B. Kelengkapan objek per langkah

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| 1 | `AW → BW → CPr`, `AP → BT → CPr` | Terpetakan. Tab Akun ada di navigasi bawah kedua layar. |
| 2 | `CPr → ES` (token), `CPr → API` | Terpetakan. |
| 3 | `CPr → EP`, `CPr → BA → AW/AP` | Terpetakan. |
| 4 | `AW/AP → BA → CK1` | Terpetakan. |
| 5 | `CK1 → BKA` | Terpetakan. |
| 6 | `AW/AP → BKA → CK2` | Terpetakan. |
| 7 | `CK2 → ES` (hapus sesi), `CK2 → BM` | Terpetakan. `Draf Laporan` sengaja tidak dihubungkan (UC-04 FR-004a). |
| 2a | `CPr → CPrF → BA`, `BA → CPr` (Coba Lagi) | Terpetakan. |
| 6a | `BKA → CK1 → BA` | Terpetakan. |
| Sesi berakhir | `CPr → CXa → ES`, `CXa → BM` | Terpetakan. |

### C. Boundary dan entity

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar | Sesuai | 6 boundary, masing-masing dideklarasikan sekali. |
| C-2 | Nama boundary sesuai storyboard | Sesuai | `Layar Beranda Warga` (S3), `Layar Daftar Tugas` (P1), `Layar Akun` (S12), `Dialog Keluar Akun` (S3c), `Layar Masuk` (S2); sistem luar `API Lapor Api`. Nama sama dengan robustness UC-02 dan UC-04. |
| C-3 | Entity dari *domain model* | Sesuai | `Pengguna`, `Sesi`. |
| C-4 | *Updated domain model* | Tidak berubah | Tidak ada usulan objek atau atribut baru. |

### D. Aturan hubungan

- 27 panah dicek terhadap matriks §2.2: tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.
- Tidak ada objek yang berdiri sendiri.

### E. Temuan

- Tidak ada temuan perilaku.
- Catatan proses: teks UC-11 belum melalui *Requirements Review* (M1) karena dipisah setelah implementasi (lihat `robustness-notes.md` §3).
