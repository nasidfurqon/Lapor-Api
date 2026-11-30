# PDR · UC-01 Mendaftar akun warga

> **DRAF bahan PDR.** Disiapkan agen pada 2026-11-30 sebagai bahan tinjauan peneliti. Kolom "Hasil" berisi **usulan** penilaian agen. Bagian **Keputusan** sengaja dikosongkan. Status diagram tidak diubah (`robustness.puml` dan `robustness-notes.md` tetap DRAF).

- **Tanggal:** _(diisi saat PDR)_ · draf disiapkan 2026-11-30
- **Berkas:** specs/001-uc01-daftar-akun/spec.md, robustness.puml, robustness-notes.md, docs/01-requirements/domain-model.puml
- **Acuan pemeriksaan:** `docs/aturan-diagram.md` §0.1, §0.3, §2.1–§2.6

| Pemeriksaan | Hasil (usulan) | Catatan |
|---|---|---|
| Teks spec.md sesuai robustness diagram | Sesuai dengan catatan | Teks *use case* ditempel lengkap sebagai `note`. Ada satu ketidaksesuaian: control `Periksa koneksi jaringan` diberi label langkah 5 (alur utama), padahal kalimat langkah 5 di spec.md tidak menyebut pemeriksaan jaringan (lihat A-3). |
| Objek lengkap untuk alur utama dan alternatif | Sesuai | Ke-12 langkah (1–7, 4a, 5a, 6a, 6b, 6c) punya objek dan hubungan (lihat B). |
| Nama objek konsisten dengan updated domain model | Sesuai dengan catatan | Entity `Warga` ada di domain model, dan nama boundary sesuai storyboard. *Updated domain model* belum dibuat karena usulan atribut Warga masih menunggu keputusan (lihat C-3). |
| Aturan Rosenberg dipatuhi (actor–boundary–control–entity) | Sesuai | 27 dari 27 hubungan sesuai matriks §2.2, dan hanya empat simbol yang dipakai (lihat D). |
| Tidak ada temuan terbuka di robustness-notes.md | Sesuai dengan catatan | Bagian Temuan kosong karena T-01 sampai T-06 sudah terjawab lewat clarify 2026-11-30. Masih ada tiga butir tertunda yang bukan temuan perilaku (lihat E). |

**Jenis kegagalan (jika ada):**
- [ ] Diagram belum sesuai → perbaiki robustness langsung, PDR diulang
- [ ] spec.md belum jelas → /speckit-clarify

> Catatan agen (tidak mencentang): bila peneliti menilai A-3 sebagai kegagalan, jalurnya **/speckit-clarify** (menambah rincian ke langkah 5 di spec.md) **atau** perbaikan diagram (memindahkan `Periksa koneksi jaringan` ke jalur 5a). Pilihan ada di peneliti.

**Keputusan:** Lolos (robustness dan domain model FIX) / Ulang

---

## Rincian pemeriksaan dan bukti

### A. Teks *use case* di diagram dan kesesuaian dengan spec.md (§2.3 butir 1–2, §2.6 butir 1)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| A-1 | Teks *use case* ditempel sebagai `note` | Sesuai | `robustness.puml` baris 9–41: `note as UCT` berisi alur utama 1–7, alur alternatif 4a, 5a, 6a, 6b, 6c, dan pascakondisi. |
| A-2 | Isi `note` sama dengan spec.md | Sesuai | Kalimat 1–7, 4a, 5a, dan 6a sama dengan spec.md baris 26–42. Rincian clarify ditulis dalam tanda kurung, misalnya "Isian ini wajib diisi", "Tidak ada koneksi internet…", "kata sandi dikosongkan", dan "Akun berhasil dibuat. Silakan masuk.". Isi 6b dan 6c sama dengan spec.md baris 43–44. |
| A-3 | Setiap control dapat dilacak ke kalimat spec | **Belum sepenuhnya** | Control `Periksa koneksi jaringan` (CN) berlabel `"5"` pada hubungan `C2 --> CN` dan `CN --> C3`. Kalimat langkah 5 di spec.md (baris 30) hanya berbunyi "Aplikasi mengirim data pendaftaran ke API". Pemeriksaan jaringan sebelum mengirim baru disebut di rincian **5a** (baris 40) dan **FR-008** (baris 166). Akibatnya ada control alur utama yang tidak punya kalimat alur utama. `robustness-notes.md` §1 baris "5" juga menulis "memeriksa jaringan lalu mengirim", yang tidak sama dengan kalimat spec. |
| A-4 | Letak `note` "di sisi kiri" (§2.3 butir 2) | Catatan kecil | `note as UCT` adalah *floating note* tanpa posisi, sama dengan contoh §2.4. Letaknya di gambar bergantung pada *layout* PlantUML. Diagram **belum dirender** karena PlantUML tidak terpasang di lingkungan agen, jadi letak `note` dan keterbacaan 27 hubungan belum dicek secara visual. |
| A-5 | Tidak ada detail teknis (§2.3 butir 8) | Sesuai dengan catatan | Tidak ada nama berkas, plugin, atau *endpoint*. Kode HTTP "409" dan "422" muncul di `note` dan di nama langkah karena tertulis di teks spec (UC-01 v0.7 dan clarify), bukan detail rancangan. |
| A-6 | Kepala berkas (§0.1) | Sesuai | Baris 1–7: `@startuml robustness-UC-01`, `' UC-01 · …`, `' STATUS: DRAF (diperbarui setelah clarify 2026-11-30)`, `' SUMBER: specs/001-uc01-daftar-akun/spec.md`, `!include ../../docs/model/gaya.puml`, dan `title … — Robustness Diagram`. Keterangan dalam kurung di baris STATUS di luar format contoh, tetapi tidak mengubah nilai DRAF. |

### B. Kelengkapan objek per langkah (§2.6 butir 3)

| Langkah | Objek dan hubungan di diagram | Temuan |
|---|---|---|
| 1 | `A → BM → C1 "Buka layar daftar akun" → BD` | Terpetakan |
| 2 | `A → BD` (label "2, 3") | Terpetakan |
| 3 | `A → BD → C2 "Periksa isian pendaftaran"` | Terpetakan |
| 4 | `C2 → E1 "Warga"` | Terpetakan |
| 5 | `C2 → CN → C3 "Kirim data pendaftaran" → E1`, `C3 → API` | Terpetakan, tetapi lihat A-3 tentang CN |
| 6 | `C3 → API "API Lapor Api"` (label "5, 6") | Terpetakan. Penyimpanan terjadi di API dan tidak digambar lebih dalam (§2.3 butir 11). |
| 7 | `C3 → C5 "Buka layar masuk" → BM`, `C5 → C4 "Tampilkan akun berhasil dibuat" → BM` | Terpetakan. Urutannya mengikuti rincian clarify (layar Masuk dibuka dulu, lalu pesan tampil). |
| 4a | `C2 → C4a "4a Tandai isian yang salah" → BD` | Terpetakan. CN dan C3 tidak dilalui, sesuai "data tidak dikirim". |
| 5a | `CN → C5a`, `C3 → C5a "5a Tampilkan jaringan tidak tersedia" → BD` | Terpetakan, termasuk dua jalur pengenalan (sebelum mengirim dan saat mengirim). |
| 6a | `C3 → C6a "6a Tampilkan nomor HP sudah terdaftar" → BD`, `C6a → C6a2 "6a Kosongkan isian kata sandi" → BD` | Terpetakan |
| 6b | `C3 → C6b "6b Tampilkan galat validasi API" → BD` | Terpetakan |
| 6c | `C3 → C6c "6c Tampilkan pendaftaran gagal" → BD` | Terpetakan |

- Control alur alternatif diberi awalan nomor langkah, sesuai §2.3 butir 10: `4a`, `5a`, `6a` (dua control), `6b`, `6c`.
- Tidak ada "controller besar" (§2.3 butir 5). Setiap control satu kata kerja; total 12 control.
- Pascakondisi "tidak ada OTP" tidak bergambar, karena memang tidak ada objek OTP. Ini sesuai.

### C. Boundary per layar dan entity dari *domain model* (§2.3 butir 4, 6, 11, 12; §2.6 butir 4)

| No | Pemeriksaan | Temuan | Bukti |
|---|---|---|---|
| C-1 | Satu boundary untuk setiap layar, dan setiap layar muncul satu kali | Sesuai | Ada dua boundary layar: `Layar Masuk` (BM) dan `Layar Daftar Akun` (BD), masing-masing dideklarasikan sekali (baris 45–46). Kembali ke layar yang sama digambar dengan panah ke boundary yang sama, misalnya `C4a/C5a/C6a/C6a2/C6b/C6c → BD` dan `C1`/`C5` dengan BM. |
| C-2 | Nama boundary sesuai storyboard | Sesuai dengan catatan | `Layar Daftar Akun` ↔ storyboard "S1 Daftar Akun". S1b "Daftar (galat)" adalah keadaan galat dari layar yang sama, jadi tidak dibuat boundary sendiri (spec.md baris 21 dan 187). `Layar Masuk` ↔ "S2 Masuk" (milik UC-02). **Catatan:** langkah 7 sekarang menampilkan pesan "Akun berhasil dibuat. Silakan masuk." **di layar Masuk**. Storyboard hanya mencantumkan S2 Masuk dan S2b Masuk (galat), sehingga keadaan "Masuk + pesan berhasil daftar" belum tercatat. Hal yang sama berlaku untuk pesan umum 5a, 6b, dan 6c di Layar Daftar Akun. Prototipe Figma **tidak** diperiksa agen. |
| C-3 | Entity diambil dari *domain model* | Sesuai | `entity "Warga" as E1` (baris 62) ↔ `class Warga` di `domain-model.puml` baris 7 (`Warga --|> Pengguna`, baris 31). Tidak ada entity lain. `robustness-notes.md` §2 menulis "Usulan objek baru: tidak ada". |
| C-4 | *Updated domain model* | Tertunda | `domain-model.puml` masih versi awal tanpa atribut (`hide empty members`). `robustness-notes.md` §2 mengusulkan atribut Warga: nama, nomor HP, alamat, dan **kata sandi (perlu diputuskan)**. Katalog §5 hanya menyebut "Warga … (nama, nomor HP, alamat)", tanpa kata sandi. Menurut §1, atribut dimasukkan setelah disetujui peneliti, dengan komit `model: …`. Keputusan ini perlu diambil saat PDR agar status "domain model FIX" bermakna. |
| C-5 | Boundary sistem luar | Sesuai | `boundary "API Lapor Api" as API` (baris 47), sesuai §0.3 dan §2.3 butir 11. Hanya dihubungkan ke control (`C3 → API`). |
| C-6 | Nama actor dan entity | Catatan kecil | Actor `Warga` (A) dan entity `Warga` (E1) bernama sama. Aturan membolehkannya (actor dari katalog, entity dari *domain model*, dan contoh §2.4 juga begitu). Disebut di sini hanya agar tidak membingungkan saat membaca gambar. Selain itu, sebelum langkah 6 data pendaftaran belum menjadi "masyarakat yang **memiliki** akun" (definisi Warga di katalog §5). Agen tidak mengusulkan objek baru; peneliti dapat menilai apakah istilah ini cukup. |

### D. Matriks hubungan Rosenberg (§2.1, §2.2; §2.6 butir 2)

**Simbol:** hanya `actor` (1), `boundary` (3), `control` (12), dan `entity` (1). Tidak ada `class`, `component`, `usecase`, `database`, atau `participant`.

| Jenis hubungan | Hubungan di diagram | Jumlah | Matriks §2.2 |
|---|---|---|---|
| Actor → Boundary | `A→BM`, `A→BD` | 2 | ✓ |
| Boundary → Control | `BM→C1`, `BD→C2` | 2 | ✓ |
| Control → Boundary | `C1→BD`, `C4a→BD`, `C3→API`, `C5a→BD`, `C6a→BD`, `C6a2→BD`, `C6b→BD`, `C6c→BD`, `C5→BM`, `C4→BM` | 10 | ✓ |
| Control → Control | `C2→C4a`, `C2→CN`, `CN→C5a`, `CN→C3`, `C3→C5a`, `C3→C6a`, `C6a→C6a2`, `C3→C6b`, `C3→C6c`, `C3→C5`, `C5→C4` | 11 | ✓ |
| Control → Entity | `C2→E1`, `C3→E1` | 2 | ✓ |
| **Total** | | **27** | **27/27 sesuai** |

Hubungan terlarang (boundary–boundary, boundary–entity, entity–entity, actor–control, actor–entity) tidak ditemukan.

### E. Status catatan robustness (§2.5)

| No | Butir | Temuan | Bukti |
|---|---|---|---|
| E-1 | Format §2.5 (pemetaan, usulan objek baru, temuan) | Sesuai | `robustness-notes.md` §1 Pemetaan langkah (12 baris), §2 Usulan objek baru, dan §3 Temuan. |
| E-2 | Temuan terbuka | Tidak ada | §3 menyatakan T-01 sampai T-06 terjawab, dan setiap jawaban cocok dengan bagian Clarifications di spec.md (baris 60–64). |
| E-3 | Butir tertunda yang bukan temuan perilaku | Ada 3 | (a) Keputusan atribut Warga, terutama kata sandi (C-4). (b) Butir untuk tim web: balikan 422 harus menyebut isian, agar 6b dapat menampilkan pesan pada isian itu. (c) Diagram belum dirender (A-4). |
| E-4 | Baris status | Sesuai | Masih `STATUS: DRAF`. Baris `STATUS: FIX (PDR-UC-01, tanggal)` belum ditambahkan, dan memang tidak diubah. |

## Ringkasan untuk peninjau

- **Sesuai:** teks *use case* ada di diagram; ke-12 langkah terpetakan; 27/27 hubungan sesuai matriks; satu boundary per layar; entity `Warga` dari *domain model*; tidak ada temuan terbuka.
- **Perlu diputuskan peneliti sebelum Keputusan:**
  1. **A-3:** control `Periksa koneksi jaringan` berada di alur utama, tetapi kalimat langkah 5 tidak menyebutnya. Perbaiki lewat clarify (tambah rincian ke langkah 5) atau ubah diagram (jadikan bagian jalur 5a).
  2. **C-4:** atribut Warga untuk *updated domain model*, terutama apakah kata sandi dicantumkan.
  3. **C-2:** apakah storyboard perlu mencatat keadaan S2 Masuk dengan pesan berhasil daftar, dan pesan umum di S1b.
  4. **A-4:** render diagram dan cek keterbacaannya sebelum diberi status FIX.
