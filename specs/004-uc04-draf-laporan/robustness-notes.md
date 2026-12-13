# Catatan Robustness · UC-04 Menyimpan dan mengirim ulang draf laporan

> **STATUS:** FIX (PDR-UC-04, 2026-11-30) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-04.md` v0.7, rujukan perilaku UC-03 FIX untuk 7a, langkah 9, 8a, 8b, dan bagian Clarifications sesi 2026-11-30, 10 jawaban)
> STATUS: FIX (PDR-UC-04, 2026-11-30). Bahan PDR: `docs/02-review/PDR-UC-04.md`. Tidak ada objek baru; usulan hubungan dan atribut *updated domain model* (§2) masih menunggu keputusan peneliti.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| (titik perluasan) | Warga menekan Kirim Laporan di UC-03; pengiriman dicoba | Warga, Layar Isi Laporan, *Kirim laporan (UC-03)*, API Lapor Api | A → BL → C0 → API |
| 1 | Pengiriman gagal karena jaringan tidak tersedia (UC-03 7a: tidak terhubung, gagal terhubung, batas waktu habis) | *Kirim laporan (UC-03)*, *Deteksi jaringan tidak tersedia* | C0 → C1 |
| 2 | Laporan disimpan sebagai draf milik Warga yang sedang masuk, beserta foto, lokasi, waktu, keterangan, nomor unik perangkat; jumlah draf tidak dibatasi | *Simpan draf*, Laporan, Foto, Lokasi, Warga, Draf Laporan | C1 → C2; C2 → EL (isi, waktu, keterangan, nomor unik); C2 → EF; C2 → ELo; C2 → EW (pemilik); C2 → ED |
| 3 | Layar Disimpan sebagai Draf: pesan + Lihat Daftar Draf / Kembali ke Beranda | *Tampilkan disimpan sebagai draf*, Layar Disimpan sebagai Draf, Warga, *Tampilkan daftar draf*, *Kembali ke beranda*, Layar Beranda Warga | C2 → C3 → BS → A; BS → C4 (Lihat Daftar Draf); BS → CB → BB |
| 4 | Daftar Draf dibuka dari S6, tombol/kartu Draf di Beranda, atau kartu Draf di Riwayat; hanya draf milik Warga yang masuk; kartu berisi foto mini, waktu lapor, potongan keterangan, Kirim ulang; terbaru di atas; kosong: "Tidak ada draf laporan."; hanya kirim ulang manual | Warga, Layar Beranda Warga, *Tampilkan daftar draf*, Warga (entity), Draf Laporan, Layar Daftar Draf, *Kirim ulang draf* | A → BB → C4; C4 → EW; C4 → ED; C4 → BD; A → BD → C5 |
| 5 | Draf dikirim ke API dengan nomor unik yang sama; tombol "Mengirim…", semua Kirim ulang nonaktif sampai hasil keluar | *Kirim ulang draf*, Draf Laporan, Layar Daftar Draf, API Lapor Api | C5 → ED; C5 → BD ("Mengirim…"); C5 → API |
| 6 | API menyimpan laporan atau mengembalikan laporan yang sudah tersimpan dengan nomor unik itu | API Lapor Api, *Kirim ulang draf*, *Hapus draf* | C5 → API (pengecekan nomor unik di API); C5 → C7 |
| 7 | Draf dihapus; hasil seperti UC-03 langkah 9 (Laporan Terkirim + Kembali ke Beranda) | *Hapus draf*, Draf Laporan, *Tampilkan laporan terkirim*, Laporan, Kejadian, Status Penanganan, Layar Laporan Terkirim, *Kembali ke beranda* | C7 → ED; C7 → C9 → EL/EK/ES; C9 → BT → A; BT → CB → BB |
| 2a | Draf gagal disimpan: "Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi."; tetap di Isi Laporan dengan isian utuh | *2a Tampilkan draf gagal disimpan*, Layar Isi Laporan | C2 → C2a → BL (C3 tidak dilalui) |
| 5a | Jaringan masih belum tersedia (definisi 7a UC-03): draf tetap; "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti." | *5a Tampilkan jaringan belum tersedia*, Layar Daftar Draf | C5 → C5a → BD (C7 tidak dilalui, ED tidak diubah) |
| 6a | Di luar wilayah (UC-03 8a) atau laporan ganda (UC-03 8b); draf dihapus pada keduanya | *Hapus draf*, Draf Laporan, *6a Tampilkan di luar wilayah*, Layar Di Luar Wilayah, *6a Tampilkan laporan ganda*, Laporan, Kejadian, Status Penanganan, Layar Laporan Ganda, *Kembali ke beranda* | C5 → C7 → ED; C7 → C6a1 → BW → A; BW → CB; C7 → C6a2 → EL/EK/ES; C6a2 → BG → A; BG → CB |
| 6b | Galat validasi API / server / respons tak terduga: "Gagal mengirim laporan, coba lagi" di Daftar Draf; draf tetap | *6b Tampilkan gagal mengirim*, Layar Daftar Draf | C5 → C6b → BD (ED tidak diubah) |
| \*a | 401 saat kirim ulang: alur \*a UC-02; draf tetap | *\*a Lanjut ke sesi berakhir UC-02* | C5 → CXa (rincian di robustness UC-02; ED tidak diubah) |
| Kriteria penerimaan (FR-012) | Draf tampil di Riwayat Laporan (S8) dengan lencana "Draf", tanpa nomor dan status; ketuk → Daftar Draf | Warga, Layar Riwayat Laporan, *Tampilkan draf di riwayat*, Warga (entity), Draf Laporan, *Tampilkan daftar draf* | A → BR; CR → EW; CR → ED; CR → BR; BR → C4 |

**Ringkasan:** 12 dari 12 langkah terpetakan (7 alur utama, 5 alur alternatif), ditambah kriteria penerimaan FR-012. Tidak ada celah.

**Perubahan dari clarify (2026-11-30):**
- *Sesi pertama (5 jawaban):*
  - langkah 3: panah keluar S6 (T-02);
  - langkah 4: titik masuk dari Beranda (T-01);
  - entity `Warga` untuk draf per akun (T-09);
  - 6a lewat `Hapus draf` (T-05);
  - alternatif 6b dan \*a (T-06);
  - definisi dan pesan 5a (T-04).
- *Sesi kedua (5 jawaban):*
  - Alternatif baru 2a: control `2a Tampilkan draf gagal disimpan` → `Layar Isi Laporan` (T-10).
  - Panah `C5 → BD` untuk penanda "Mengirim…" dan tombol nonaktif (T-11).
  - Boundary `Layar Riwayat Laporan` (S8) dan control `Tampilkan draf di riwayat` untuk kriteria penerimaan FR-012. `BR → C4` menambah titik masuk ketiga ke Daftar Draf (T-07).
  - Isi kartu, urutan, keadaan kosong S7 (T-03), dan "hanya kirim ulang manual" (T-08) cukup ditulis di `note`; objeknya tidak berubah.

**Catatan gambar:**
- **Boundary layar** memakai nama storyboard: `Layar Disimpan sebagai Draf` (S6), `Layar Daftar Draf` (S7), `Layar Riwayat Laporan` (S8). Layar milik UC-03 dipakai ulang karena dirujuk teks UC-04: `Layar Isi Laporan` (S4, titik perluasan dan 2a), `Layar Laporan Terkirim` (S5), `Layar Di Luar Wilayah` (S5b), `Layar Laporan Ganda` (S5c), dan `Layar Beranda Warga` (S3).
- **`Layar Riwayat Laporan` (S8) milik UC-05.** UC-04 hanya menambah isinya, yaitu kartu draf berlencana "Draf". Control `Tampilkan draf di riwayat` sengaja tidak punya pemicu di diagram ini, karena pembukaan dan pengisian Riwayat Laporan adalah alur UC-05. Robustness UC-05 nanti harus memanggil control ini.
- **Pesan 5a, 6b, dan "Mengirim…"** tampil di `Layar Daftar Draf`; pesan 2a tampil di `Layar Isi Laporan` (§2.3 butir 12).
- **Keadaan kosong S7** ("Tidak ada draf laporan.") adalah hasil `Tampilkan daftar draf` saat `Draf Laporan` milik Warga kosong (`C4 → BD`), jadi tidak perlu control terpisah.
- **UC-03 dan UC-02** (§2.3 butir 7): simbol `usecase` dilarang (§2.1). Titik perluasan diwakili control `Kirim laporan (UC-03)`, yang sama dengan C7k di robustness UC-03; \*a diwakili `~*a Lanjut ke sesi berakhir UC-02`. Tanda `~*` mengikuti pelajaran UC-02.
- **Tombol Telepon 110** adalah isi `Layar Di Luar Wilayah` (UC-03 8a); menekannya adalah UC-06, jadi tidak digambar.
- **Pengecekan "sudah pernah tersimpan"** (langkah 6) dikerjakan API (NFR-02, FR-13). Aplikasi hanya mengirim nomor unik yang sama.
- **Langkah 4 "saat jaringan tersedia"** adalah keadaan yang dinilai Warga. Tidak ada control pemeriksa jaringan sebelum Kirim ulang, dan tidak ada kirim otomatis (T-08).
- **Calon kelas pengelola (§2.3 butir 9):**
  - *Simpan draf*, *Tampilkan daftar draf*, *Tampilkan draf di riwayat*, *Kirim ulang draf*, dan *Hapus draf* memegang `Draf Laporan` dan `Warga` (pemilik). Kelimanya calon satu kelas pengelola draf per akun yang bertahan setelah aplikasi ditutup (NFR-03) dan dibaca juga oleh UC-05.
  - *Kirim ulang draf* beserta cabang 7, 5a, 6a, 6b, dan \*a sama polanya dengan *Kirim laporan* UC-03. `specs/003-uc03-kirim-laporan/design-notes.md` sudah menyiapkan `ReportSubmissionService` dan titik sambung `offlineHandler` untuk UC-04. Status "sedang mengirim satu draf" (T-11) adalah keadaan pengelola ini. Keputusannya di *detailed design*.
  - *Tampilkan laporan terkirim*, *6a Tampilkan di luar wilayah*, *6a Tampilkan laporan ganda*, dan *Kembali ke beranda* adalah control UC-03 yang dipakai ulang.

## 2. Usulan objek baru

Tidak ada usulan objek baru. Semua entity (`Warga`, `Draf Laporan`, `Laporan`, `Foto`, `Lokasi`, `Kejadian`, `Status Penanganan`) sudah ada di `domain-model.puml`. Semua boundary sesuai storyboard (S3, S4, S5, S5b, S5c, S6, S7, S8).

**Usulan hubungan dan atribut** untuk *updated domain model* (belum dimasukkan; menunggu keputusan peneliti saat PDR):

| Kelas | Usulan | Langkah sumber | Catatan |
|---|---|---|---|
| Draf Laporan | hubungan ke `Foto` dan `Lokasi` (komposisi, seperti Laporan) | 2, 4 | Domain model kini hanya punya `Laporan *-- Foto/Lokasi`. Draf membawa foto (juga untuk foto mini di S7) dan lokasinya sendiri |
| Draf Laporan | nomor unik perangkat | 2, 5 | Sama dengan usulan atribut `Laporan.nomor unik perangkat` di UC-03; kunci FR-13 |
| Draf Laporan | waktu lapor, keterangan | 2, 4 | Sama maknanya dengan atribut Laporan (BR-01); waktu lapor juga dipakai untuk mengurutkan S7 |
| Laporan | nomor laporan | 6, 7 | Sudah diusulkan di UC-03. Pada langkah 6 bisa berupa nomor laporan yang sudah pernah tersimpan |
| Warga – Draf Laporan | (sudah ada: `Warga 1 — 0..* Draf : menyimpan`) | 2, 4, FR-012 | Dipakai untuk menyaring draf per akun (T-09); multiplisitas 0..* sesuai "tanpa batas" (T-10) |

**Butir untuk storyboard:**
- S3 Beranda Warga: tambah tombol/kartu **Draf**.
- S6: lengkapi teks dan tombol (Lihat Daftar Draf, Kembali ke Beranda).
- S7: tambah kartu (foto mini, waktu lapor, potongan keterangan, Kirim ulang), keadaan "Mengirim…", keadaan kosong, serta pesan 5a dan 6b.
- S4: tambah pesan 2a.
- S8: tambah kartu draf berlencana "Draf" (saat UC-05).

## 3. Temuan

Semua temuan yang menyangkut perilaku sudah terjawab lewat `/speckit-clarify` pada 2026-11-30 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-01 | Titik masuk Daftar Draf | Lihat Daftar Draf di S6, tombol/kartu Draf di Beranda Warga (+ kartu Draf di Riwayat, T-07) |
| T-02 | Isi dan tombol S6 | "Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia." + Lihat Daftar Draf / Kembali ke Beranda |
| T-03 | Isi kartu S7, urutan, kosong | Foto mini, waktu lapor, potongan keterangan, Kirim ulang; terbaru di atas; "Tidak ada draf laporan." |
| T-04 | Pesan dan definisi 5a | Definisi 7a UC-03; "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti." |
| T-05 | Nasib draf pada 6a | Dihapus pada 8a maupun 8b |
| T-06 | Galat API lain dan 401 | 6b: "Gagal mengirim laporan, coba lagi", draf tetap. \*a: alur UC-02, draf tetap |
| T-07 | Draf di daftar riwayat | Tampil di Riwayat Laporan (S8) berlencana "Draf", tanpa nomor/status; ketuk → Daftar Draf; diuji di BBT UC-05 |
| T-08 | Kirim otomatis, hapus, ubah | Tidak ada; hanya Kirim ulang manual per draf |
| T-09 | Draf saat keluar akun / akun lain | Per akun; keluar akun tidak menghapus; akun lain tidak melihat |
| T-10 | Gagal simpan, batas jumlah | Tanpa batas; 2a: pesan + tetap di Isi Laporan dengan isian utuh |
| T-11 | Kirim ulang ditekan berulang | "Mengirim…"; semua Kirim ulang nonaktif sampai hasil keluar; satu draf per kiriman |

**Temuan yang masih terbuka:** tidak ada.

**Butir untuk UC-05 (bukan temuan UC-04):** spec dan robustness UC-05 harus merujuk FR-012 UC-04. Artinya, Riwayat Laporan menampilkan draf berlencana "Draf" lewat control `Tampilkan draf di riwayat`, dan kartu draf membuka Daftar Draf.

**Butir untuk tim web (bukan temuan perilaku mobile):**
- Kontrak `POST /reports` harus mengembalikan laporan yang sudah tersimpan (nomor laporan dan status, atau hasil 8b) bila `device_report_id` yang sama dikirim ulang, bukan galat (langkah 6, FR-13, katalog Bagian 7 butir 10).
- API tiruan perlu dapat diatur "menyimpan tetapi menahan jawaban sampai batas waktu habis" (US4, US5-2) dan "menunda jawaban" (US3-13).

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`), termasuk prasyarat, kriteria penerimaan, pascakondisi, dan rincian hasil clarify.
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`). Aturan hubungan §2.2 dicek per panah (58 panah):
  - actor → boundary (`A → BL/BB/BD/BR`);
  - boundary → actor/control (`BS/BT/BW/BG → A`, `BL → C0`, `BB → C4`, `BR → C4`, `BS → C4/CB`, `BD → C5`, `BT/BW/BG → CB`);
  - control → boundary/control/entity;
  - tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.

  Semua objek terhubung. `Tampilkan draf di riwayat` sengaja tanpa pemicu karena pemicunya UC-05.
- [x] Setiap langkah alur utama dan alternatif terpetakan (12/12), ditambah kriteria penerimaan FR-012.
- [x] Nama boundary sesuai storyboard (S6, S7, S8, dan layar UC-03 yang dirujuk: S3, S4, S5, S5b, S5c); boundary sistem luar `API Lapor Api`; entity sesuai *domain model*.
- [x] Tidak ada perilaku di luar spec.md.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan ini. Cek render sebelum PDR.

## 5. PERLU TINJAU ULANG · tombol Keluar (clarify 2026-11-30, setelah CDR) · DIPUTUSKAN 2026-12-01

> `robustness.puml` berstatus FIX (PDR-UC-04) dan **tidak diubah**. Clarify 2026-11-30 (temuan analyze U1) menambah FR-004b: tombol Keluar di Beranda Warga dengan dialog "Keluar dari akun?". Perubahan diagram di bawah ini diusulkan untuk diputuskan peneliti.

**Usulan objek dan hubungan** (simbol dan matriks §2.1–§2.2):

| Objek baru | Jenis | Hubungan |
|---|---|---|
| `Dialog Keluar Akun` | boundary (dialog di S3; usulan storyboard **S3c Keluar dari Akun**) | `A → BB` (tekan Keluar); `BB → CK1`; `CK1 → BK`; `A → BK`; `BK → CK2` (Ya); `BK → CK3` (Tidak) |
| `Tampilkan konfirmasi keluar` (CK1) | control | `BB → CK1 → BK` |
| `Keluar akun` (CK2) | control | `BK → CK2 → ESe` (hapus sesi); `CK2 → BM` |
| `Tetap di beranda` (CK3) | control | `BK → CK3 → BB` |
| `Sesi` (ESe) | entity (sudah ada di *domain model*, UC-02) | `CK2 → ESe` |
| `Layar Masuk` (BM) | boundary (S2, UC-02) | `CK2 → BM` |

`Draf Laporan` sengaja **tidak** dihubungkan ke `Keluar akun`, karena draf tidak dihapus (FR-004a).

**Dampak hilir (spec-anchored loop):**
- `sequence-UC-04.puml`, `class-UC-04.puml`, `class-model.puml` (FIX, CDR-UC-04): pesan dan metode baru, misalnya `CH -> LD : open()`, `LD -> AS : logout()`, `AS -> ST : clearSession()`, `AS -> LP : open()`; kelas boundary dialog baru; `AuthService.logout()`.
- `plan.md`, `tasks.md`: tugas tambahan (dialog di `pages/beranda-warga`, `AuthService.logout()` di `features/login`, rute Beranda).
- `quickstart.md` skenario 8: memakai tombol Keluar.
- Kode: belum ada, karena `/speckit-implement` belum dijalankan.

**Keputusan peneliti (2026-12-01):** varian **tanpa control "Tetap di beranda"**; boundary dialog = **S3c Keluar dari Akun**. Diterapkan di `robustness.puml`:

| Langkah | Objek | Hubungan |
|---|---|---|
| Keluar (FR-004b) | Warga, Layar Beranda Warga, *Tampilkan konfirmasi keluar* (CK1), Dialog Keluar Akun (BKA) | A → BB → CK1 → BKA; A → BKA |
| Keluar → Ya | *Keluar akun* (CK2), Sesi (ESe), Layar Masuk (BM) | BKA → CK2 → ESe (hapus sesi); CK2 → BM |
| Keluar → Tidak | *Tampilkan konfirmasi keluar* (CK1), Layar Beranda Warga | BKA → CK1 → BB |

- Pemeriksaan §2.2 dengan skrip: **66 panah**, tanpa pelanggaran matriks, dan semua objek terhubung. `Draf Laporan` tidak terhubung ke `Keluar akun` (FR-004a).
- Objek baru di diagram: 1 boundary (`Dialog Keluar Akun`) dan 2 control. `Sesi` (domain model UC-02) dan `Layar Masuk` (S2) dipakai ulang; tidak ada usulan objek domain baru.

**Status:** robustness direvisi (FIX tetap, dengan catatan revisi `PDR-UC-04.md`). Berikutnya: `/speckit-design` → cek diagram → CDR revisi → plan/tasks.

## 6. PERLU TINJAU ULANG · bagian Draf Laporan di Beranda (clarify 2026-12-02, setelah CDR) · DIPUTUSKAN 2026-12-02

> `robustness.puml` berstatus FIX (PDR-UC-04) dan **tidak diubah**. Clarify 2026-12-02 mengganti tombol Draf di Beranda Warga dengan bagian **Draf Laporan** (FR-005b, perubahan FR-006a, FR-009, FR-010a). Perubahan diagram di bawah ini diusulkan untuk diputuskan peneliti.

**Usulan objek dan hubungan** (simbol dan matriks §2.1–§2.2):

| Objek | Jenis | Hubungan |
|---|---|---|
| `Tampilkan draf di beranda` (C4b) | control baru | `BB → C4b` (Beranda dibuka); `C4b → EW` (akun yang masuk); `C4b → ED` (baca maks. 3 draf terbaru); `C4b → BB` (kartu atau "Tidak ada draf laporan.") |
| `Tampilkan daftar draf` (C4) | control yang sudah ada | label `BB → C4` diganti "4 Lihat Semua / ketuk kartu" |
| `Kirim ulang draf` (C5) | control yang sudah ada | tambahan `BB → C5` ("4 Kirim ulang dari Beranda") dan `C5 → BB` ("5 Mengirim…, Kirim ulang nonaktif") |
| `5a Tampilkan jaringan belum tersedia` (C5a), `6b Tampilkan gagal mengirim` (C6b) | control yang sudah ada | tambahan `C5a → BB` dan `C6b → BB` (pesan di bagian Draf Laporan) |

- Tidak ada entity atau boundary baru. Bagian Draf Laporan adalah bagian dari `Layar Beranda Warga` (S3).
- Catatan teks UC di diagram (langkah 4–5) diperbarui agar menyebut Beranda.

**Dampak hilir (spec-anchored loop; UC-04 sudah lewat CDR dan sudah diimplementasikan):**
- `sequence-UC-04.puml`, `class-UC-04.puml`, `class-model.puml`:
  - pesan pemuatan bagian draf saat Beranda dibuka (`CH -> DRS : ...`);
  - kirim ulang dari Beranda;
  - tampilan 5a/6b di Beranda;
  - `onDrafts` (tombol Draf) diganti tautan Lihat Semua.
- `plan.md`, `tasks.md`: tugas baru untuk bagian Draf Laporan di `pages/beranda-warga`, memakai ulang kartu draf (`pages/draf/ui/DraftCard.svelte` dipindah ke lapisan yang bisa dipakai Beranda) dan `DraftResendService`.
- `quickstart.md`: skenario US3-15 sampai US3-20.
- Kode: `CitizenHomePage.svelte`, rute `(warga)/beranda`, `features/resend-draft` (keadaan "Mengirim…" dan pesan per layar).
- `docs/design.md` §8 Beranda dan storyboard S3: bagian Draf Laporan di bawah Laporan Terakhir.

**Keputusan peneliti (2026-12-02):** usulan di atas disetujui dan diterapkan di `robustness.puml` (74 panah, tanpa pelanggaran matriks §2.2, semua objek terhubung). Catatan revisi di `docs/02-review/PDR-UC-04.md`. Berikutnya: `/speckit-design` (sequence dan class UC-04) → cek diagram → CDR revisi → `/speckit-tasks` → `/speckit-implement`.

## 7. Keluar akun dipindah ke UC-02 (clarify UC-02 2026-12-02) · DIPUTUSKAN 2026-12-02

Tombol Keluar pindah dari Beranda Warga ke halaman Akun (UC-02 FR-014). Di `robustness.puml` objek `Dialog Keluar Akun`, `Layar Masuk`, `Tampilkan konfirmasi keluar`, `Keluar akun`, `Sesi`, dan panahnya dihapus, diganti catatan rujukan ke robustness UC-02 (`specs/002-uc02-masuk/robustness-notes.md` §6). Aturan FR-004a (draf tidak dihapus saat keluar) tetap. 66 panah, tanpa pelanggaran matriks §2.2.

## PERLU TINJAU ULANG · rujukan keluar akun ke UC-11 (clarify 2026-12-12) · DIPUTUSKAN 2026-12-12

- Hanya komentar di `robustness.puml` yang menyebut letak keluar akun diarahkan ke UC-11 (semula UC-02 FR-014). Objek dan hubungan UC-04 tidak berubah.
- **Keputusan peneliti (2026-12-12):** disetujui.

## PERLU TINJAU ULANG · rujukan nomor langkah UC-03 (penyuntingan UC-03 2026-12-13) · DIPUTUSKAN 2026-12-13

> Bukan sesi clarify: UC-03 hanya menggeser nomor langkah, alurnya tetap (lihat tabel di `specs/003-uc03-kirim-laporan/spec.md`, "Penyuntingan 2026-12-13").

Rujukan ke UC-03 di `spec.md` dan di `robustness.puml` diganti ke nomor baru: langkah 1–9 → 3–11, 2a → 4a, 2b → 4b, 3a → 5a, 4a → 6a, 6a → 8a, 7a → 9a, 8a/8b/8c → 10a/10b/10c.

Objek, pesan, dan hubungan tidak berubah. Bagian Clarifications dan catatan lama di berkas ini tetap memakai nomor lama.

**Keputusan peneliti (2026-12-13):** disetujui bersama penyuntingan UC-03 ("Catatan penyuntingan", langsung di `main`).

## PERLU TINJAU ULANG · paragraf Keluar akun dan Kriteria penerimaan (2026-12-13) · DIPUTUSKAN 2026-12-13

Catatan teks use case di `robustness.puml` memuat dua paragraf yang bukan langkah UC-04: **Keluar akun** dan **Kriteria penerimaan**. R&S (2007) menulis teks use case sebagai alur utama dan alur alternatif saja.

- **Keluar akun** dihapus dari catatan karena keluar akun kini milik UC-11. Aturan draf tidak dihapus tetap di spec (FR-004a) dan di teks UC-11 langkah 7.
- **Kriteria penerimaan** (draf dibedakan di Riwayat Laporan) dihapus dari catatan karena sudah ada di spec sebagai US7.
- Komentar penutup tentang keluar akun diperbarui. Objek dan hubungan tidak berubah.

**Keputusan peneliti (2026-12-13):** disetujui ("sesuaikan supaya lebih rapi").
