# PDR · UC-03 Mengirim laporan karhutla

> Bahan pemeriksaan disiapkan agen pada 2026-11-30. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama. Status `robustness.puml` dan `robustness-notes.md` diubah menjadi `FIX (PDR-UC-03, 2026-11-30)`. Tidak ada objek baru, sehingga `domain-model.puml` tidak berubah.

- **Tanggal:** 2026-11-30
- **Berkas:** specs/003-uc03-kirim-laporan/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §1, §2.1–§2.6

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* (alur utama 1–9, 2a, 2b, 3a, 4a, 6a, 7a, 8a, 8b, 8c, \*a, pascakondisi) ditempel sebagai `note`. Beberapa control berasal dari rincian clarify, bukan dari kalimat alur utama (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | 19 dari 19 langkah punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai dengan catatan | Lima entity ada di `domain-model.puml`. Empat boundary tidak ada di storyboard dan **disetujui peneliti** (lihat C-2). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 79 dari 79 hubungan sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai dengan catatan | T-01 – T-07, T-09, T-11 – T-13 terjawab lewat clarify 2026-11-30. T-08 dan T-10 ditunda ke *detailed design*/plan karena tidak mengubah objek maupun perilaku yang teramati (lihat E-3). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

**Keputusan:** **Lolos** (robustness dan domain model FIX) · disetujui peneliti 2026-11-30

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 9–59: `note as UCT` berisi alur utama 1–9, alternatif 2a, 2b, 3a, 4a, 6a, 7a, 8a, 8b, 8c, \*a, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–9 dan 2a, 3a, 6a, 7a, 8a, 8b sama dengan UC-03.md v0.7 dan spec.md. Rincian clarify (pratinjau, waktu lapor, 30 detik, penghitung, teks pesan, tombol layar hasil) ditulis dalam tanda kurung, sesuai bagian Clarifications spec.md (baris 77–85). Alternatif 2b, 4a, 8c, dan \*a berasal dari clarify. |
| A-3 | Setiap control dapat dilacak ke kalimat spec | Sesuai dengan catatan | Beberapa control dilalui jalur alur utama, tetapi sumbernya rincian clarify: `Tampilkan pratinjau foto` (rincian langkah 2, FR-002a), `Hitung karakter keterangan` (rincian langkah 4, FR-005), `Kembali ke beranda` (rincian langkah 9 dan 2a, 2b, 4a, 8a, 8b), dan pemeriksaan lokasi di `Periksa isian laporan` (rincian 6a, FR-006). Semuanya dapat dilacak ke FR. Polanya sama dengan UC-01 dan UC-02 yang sudah lolos PDR. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Catatan kecil | `note as UCT` adalah *floating note*, sama dengan contoh §2.4. Diagram **belum dirender** karena PlantUML tidak terpasang di lingkungan agen, jadi letak `note` dan keterbacaan 79 hubungan belum dicek secara visual. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai dengan catatan | Tidak ada nama berkas, plugin, atau *endpoint*. "EXIF" dan "nomor unik perangkat" muncul karena tertulis di teks UC-03 v0.7; "401" berasal dari clarify (\*a UC-02). |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–7: `@startuml robustness-UC-03`, `' UC-03 · Mengirim laporan karhutla`, `' STATUS: FIX (PDR-UC-03, 2026-11-30)`, `' SUMBER: specs/003-uc03-kirim-laporan/spec.md`, `!include ../../docs/model/gaya.puml`, `title … — Robustness Diagram`. |
| A-7 | Tanda `*` tidak dirender sebagai butir daftar | Sesuai | `note` dan nama control memakai `~*a`, menerapkan pelajaran dari PDR-UC-02 (PERLU TINJAU ULANG UC-02 §5). |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| 1 | `A → BB → C1 "Mulai laporan" → CI "Periksa izin kamera dan lokasi"` | Terpetakan |
| 2 | `CI → C2 "Buka kamera" → BK`, `A → BK → CP "Tampilkan pratinjau foto" → BP`, `A → BP`, `BP → C2` (Ulangi), `BP → CF "Simpan foto dan waktu lapor"` (Lanjutkan), `CF → EF`, `CF → EL`, `CF → BL` | Terpetakan |
| 3 | `CF → C3 "Ambil lokasi GPS" → ELo`, `C3 → BL`; waktu lapor dicatat di `CF → EL` | Terpetakan |
| 4 | `A → BL → CH "Hitung karakter keterangan" → BL` | Terpetakan |
| 5 | `A → BL → C6 "Periksa isian laporan"` | Terpetakan |
| 6 | `C6 → EL`, `C6 → EF`, `C6 → ELo` | Terpetakan |
| 7 | `C6 → C7 "Perkecil foto" → EF`, `C7 → C7k "Kirim laporan" → EL`, `C7k → API` | Terpetakan |
| 8 | `C7k → API` (penyimpanan, wilayah, jarak di API, tidak digambar lebih dalam), `C7k → C9` | Terpetakan |
| 9 | `C9 "Tampilkan laporan terkirim" → EL/EK/ES`, `C9 → BT → A`, `BT → CB → BB` | Terpetakan |
| 2a | `CI → C2a1 → BI`, `A → BI → C2a2`, `C2a2 → C2` (diizinkan), `C2a2 → C2a3` (ditolak), `CI → C2a3` (ditolak permanen), `C2a3 → BI`, `BI → C2a4 → BS` (Buka Pengaturan), `BI → CB → BB` (Kembali) | Terpetakan |
| 2b | `BK → CB → BB` | Terpetakan |
| 3a | `C3 → C3a → BL`, `BL → C3` (Coba Lagi) | Terpetakan |
| 4a | `BL → C4a → BD`, `A → BD`, `BD → CX "Buang isian laporan" → EL`, `CX → CB → BB` (ya), `BD → C4b → BL` (tidak) | Terpetakan |
| 6a | `C6 → C6a → BL`; lokasi belum ada `C6 → C3a → BL` | Terpetakan. C7 dan C7k tidak dilalui, sesuai "laporan tidak dikirim". |
| 7a | `C7k → C7a "7a Lanjut ke UC-04"` | Terpetakan; rincian di robustness UC-04 |
| 8a | `C7k → C8a → BW → A`, `C8a → CX → EL`, `BW → CB → BB` | Terpetakan. Isian dibuang; tidak ada entity Kejadian, sesuai "tidak disimpan". |
| 8b | `C7k → C8b → EL/EK/ES`, `C8b → BG → A`, `BG → CB → BB` | Terpetakan |
| 8c | `C7k → C8c → BL` | Terpetakan. CX tidak dilalui, sesuai "isian tetap". |
| \*a | `C7k → CXa "~*a Lanjut ke sesi berakhir UC-02"` | Terpetakan; rincian di robustness UC-02 |

- Control alur alternatif diberi awalan nomor langkah (§2.3 butir 10): `2a` (empat control), `3a`, `4a` (dua control), `6a`, `7a`, `8a`, `8b`, `8c`, `~*a`. Control bersama `Kembali ke beranda` dan `Buang isian laporan` tidak diberi awalan karena dipakai alur utama (langkah 9) atau lebih dari satu alternatif.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 26 control.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 7, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, setiap layar muncul satu kali | Sesuai | 11 boundary dideklarasikan sekali (baris 63–73). Pesan 3a, 6a, dan 8c memakai boundary `Layar Isi Laporan` yang sama; kembali ke beranda memakai `Layar Beranda Warga` yang sama. |
| C-2 | Nama boundary sesuai storyboard | Sesuai dengan catatan | `Layar Beranda Warga` ↔ S3, `Layar Izin Kamera dan Lokasi` ↔ S3a, `Layar Isi Laporan` ↔ S4 (S4b keadaan galatnya), `Layar Laporan Terkirim` ↔ S5, `Layar Di Luar Wilayah` ↔ S5b, `Layar Laporan Ganda` ↔ S5c. **Empat boundary di luar storyboard disetujui peneliti:** `Layar Pratinjau Foto` (usulan S3b) dan `Dialog Batalkan Laporan` (usulan S4c), yang lahir dari clarify; serta `Kamera Perangkat` dan `Pengaturan Perangkat`, yaitu antarmuka sistem perangkat. Prototipe Figma tidak diperiksa agen. |
| C-3 | Entity diambil dari *domain model* | Sesuai | `Laporan`, `Foto`, `Lokasi`, `Kejadian`, `Status Penanganan` (baris 102–106) ada di `domain-model.puml` (Status Penanganan = `class "Status Penanganan" as Status`). Tidak ada usulan objek baru. |
| C-4 | *Updated domain model* (atribut) | Tertunda | Usulan atribut di `robustness-notes.md` §2 (Laporan: nomor laporan, nomor unik perangkat, waktu lapor, keterangan, nomor laporan utama; Lokasi: lintang, bujur, akurasi; Foto: EXIF lokasi) **belum** dimasukkan. `domain-model.puml` tetap tanpa atribut, sama dengan keadaan setelah PDR-UC-01 dan PDR-UC-02. |
| C-5 | Boundary sistem luar | Sesuai | `boundary "API Lapor Api"` (baris 73), hanya terhubung ke control (`C7k → API`). |
| C-6 | Use case lain yang dipanggil (§2.3 butir 7) | Sesuai dengan catatan | Simbol `usecase` dilarang (§2.1), jadi UC-04 diwakili control `7a Lanjut ke UC-04` dan \*a UC-02 diwakili `~*a Lanjut ke sesi berakhir UC-02`. Tombol Telepon 110 (UC-06) cukup sebagai isi `Layar Di Luar Wilayah`. |
| C-7 | Actor | Sesuai | Hanya `Warga`, sesuai aktor UC-03 di katalog §4. |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (1), `boundary` (11), `control` (26), dan `entity` (5).

| Jenis hubungan | Hubungan di diagram | Jumlah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `A→BB`, `A→BI`, `A→BK`, `A→BP`, `A→BL`, `A→BD` | 6 | ✓ |
| Boundary → Actor | `BT→A`, `BW→A`, `BG→A` | 3 | ✓ |
| Boundary → Control | `BB→C1`, `BI→C2a2`, `BI→C2a4`, `BI→CB`, `BK→CP`, `BK→CB`, `BP→C2`, `BP→CF`, `BL→C3`, `BL→CH`, `BL→C4a`, `BL→C6`, `BD→CX`, `BD→C4b`, `BT→CB`, `BW→CB`, `BG→CB` | 17 | ✓ |
| Control → Boundary | `C2a1→BI`, `C2a3→BI`, `C2a4→BS`, `C2→BK`, `CP→BP`, `CF→BL`, `C3→BL`, `C3a→BL`, `CH→BL`, `C4a→BD`, `C4b→BL`, `C6a→BL`, `C7k→API`, `C9→BT`, `C8a→BW`, `C8b→BG`, `C8c→BL`, `CB→BB` | 18 | ✓ |
| Control → Control | `C1→CI`, `CI→C2a1`, `CI→C2a3`, `CI→C2`, `C2a2→C2`, `C2a2→C2a3`, `CF→C3`, `C3→C3a`, `CX→CB`, `C6→C6a`, `C6→C3a`, `C6→C7`, `C7→C7k`, `C7k→C7a`, `C7k→C9`, `C7k→C8a`, `C7k→C8b`, `C7k→C8c`, `C7k→CXa`, `C8a→CX` | 20 | ✓ |
| Control → Entity | `CF→EF`, `CF→EL`, `C3→ELo`, `CX→EL`, `C6→EL`, `C6→EF`, `C6→ELo`, `C7→EF`, `C7k→EL`, `C9→EL`, `C9→EK`, `C9→ES`, `C8b→EL`, `C8b→EK`, `C8b→ES` | 15 | ✓ |
| **Total** | | **79** | **79/79 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan. Dicek dengan skrip yang membaca deklarasi dan panah `robustness.puml`; semua 43 objek terhubung.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (19 baris), §2 Usulan objek baru (tidak ada; usulan atribut), §3 Temuan. |
| E-2 | Temuan perilaku terbuka | Tidak ada | T-01 – T-07, T-09, T-11 – T-13 terjawab; setiap jawaban cocok dengan bagian Clarifications spec.md (lima Q). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 5 | (a) **T-08** kapan nomor unik perangkat dibuat: diputuskan di *detailed design* (usulan: sekali per laporan, dipakai ulang di setiap percobaan kirim). (b) **T-10** ukuran target foto: ditetapkan di plan bersama tim web. (c) Atribut *updated domain model* (C-4). (d) Butir tim web: `POST /reports` harus membedakan 8a, 8b (termasuk nomor laporan Warga dan status kejadian), 8c, 401, dan kiriman ulang dengan `device_report_id` sama; P-15 memengaruhi 8b. (e) Diagram belum dirender (A-4). |
| E-4 | Baris status | Sesuai | `STATUS: FIX (PDR-UC-03, 2026-11-30)` di `robustness.puml` dan `robustness-notes.md`. |

## Ringkasan

- **Sesuai:** teks *use case* ada di diagram; 19 langkah terpetakan; 79/79 hubungan sesuai matriks; satu boundary per layar; lima entity dari *domain model*; tidak ada temuan perilaku terbuka; tidak ada objek baru.
- **Ditindaklanjuti setelah PDR (tidak menghalangi Lolos):**
  1. Render `robustness.puml` dan cek keterbacaannya (A-4).
  2. Tambahkan layar S3b Pratinjau Foto dan S4c Konfirmasi Batal ke storyboard; perbarui S3a (Buka Pengaturan, Kembali) dan S4 (penghitung "n/300", "Mencari lokasi…", Coba Lagi) (C-2).
  3. Putuskan atribut *updated domain model* (C-4).
  4. Putuskan T-08 di `/speckit-design` dan T-10 di `/speckit-plan` (E-3a, b).
  5. Sampaikan butir kontrak `POST /reports` ke tim web (E-3d).
- **Langkah berikutnya:** komit PDR, tag `PDR-UC-03`, kemudian `/speckit-design` untuk UC-03.


## Catatan revisi setelah PDR

| Tanggal | Asal | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-02 | clarify UC-03 (FR-019–FR-021, lokasi dan wilayah di Beranda) | `robustness.puml` ditambah boundary `Popup Di Luar Wilayah` (usulan storyboard **S3d**) dan control `Tampilkan penjelasan izin lokasi`, `Ambil lokasi beranda`, `Periksa wilayah`, `Tampilkan popup di luar wilayah`; `BB → CL1/CL2`, `CL2 → ELo/BB/CW`, `CW → API/BB`, `C1 → CL2/CW2`, `CW2 → BWP → CB`. Tanpa entity baru; wilayah dari API (FR-016). | Disetujui peneliti |