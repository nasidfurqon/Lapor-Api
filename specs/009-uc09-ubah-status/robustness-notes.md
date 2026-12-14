# Catatan Robustness · UC-09 Memperbarui status penanganan

> **STATUS:** FIX (PDR-UC-09, 2026-12-02) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-09.md` v0.7; FR-21, FR-22; BR-05, BR-06; rujukan UC-08 4a/4d untuk layar P2 dan pesan gagal memuat detail, UC-02 untuk \*a; Clarifications 2026-12-02, 5 jawaban)
> Tidak ada temuan terbuka. Tidak ada usulan objek baru; `domain-model.puml` tidak berubah. Bahan PDR: `docs/02-review/PDR-UC-09.md` (Lolos, disetujui peneliti 2026-12-02).

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| Prasyarat | Petugas Polres ditugaskan pada kejadian berstatus Petugas Ditugaskan; tombol hanya bagi yang ditugaskan dan sesuai urutan status (FR-22); P3/P4 = P2 pada status itu (T-02) | Layar Detail Kejadian Petugas Polres, *Periksa tombol sesuai penugasan dan status*, Sesi, Penugasan, Status Penanganan | BDKP → C0 → ESe, EPn, ES; C0 → BDKP/BPB/BPS; BDKP → APP |
| 1 | Petugas Polres menekan Tiba di lokasi · mulai pemadaman; dialog Ya, mulai pemadaman / Batal (T-03) | Petugas Polres, Layar Detail Kejadian Petugas Polres, *Tampilkan dialog konfirmasi*, Dialog Konfirmasi Perubahan Status, *Tutup dialog tanpa mengirim* | APP → BDKP → C1 → BDLG → APP; APP → BDLG; BDLG → C1b → BDKP (Batal) |
| 2 | Aplikasi mengirim in_progress ke API; tombol nonaktif + indikator memuat (T-07) | Dialog Konfirmasi Perubahan Status, *Kirim status in_progress*, *Nonaktifkan tombol selama mengirim*, Sesi, Kejadian, API Lapor Api | BDLG → C2 → ESe, EK, BAPI; C2 → C1s → BDKP |
| 3 | API menyimpan Pemadaman Berlangsung dan memberi tahu pelapor; aplikasi tetap di detail, lencana + linimasa dimuat ulang, Kotak Info Sukses, tombol berganti (T-01, T-02) | *Tampilkan Pemadaman Berlangsung dan berhasil*, Status Penanganan, Riwayat Status, *Periksa tombol …*, Layar Pemadaman Berlangsung | C2 → C3 → ES, ER, C0; C3 → BPB → APP |
| 4 | Petugas Polres menekan Pemadaman selesai; dialog Ya, selesai / Batal (T-03) | Petugas Polres, Layar Pemadaman Berlangsung, *Tampilkan dialog konfirmasi*, Dialog Konfirmasi Perubahan Status, *Tutup dialog tanpa mengirim* | APP → BPB → C1 → BDLG; BDLG → C1b → BPB (Batal) |
| 5 | Aplikasi mengirim resolved ke API (T-07) | *Kirim status resolved*, *Nonaktifkan tombol selama mengirim*, Sesi, Kejadian, API Lapor Api | BDLG → C5 → ESe, EK, BAPI; C5 → C1s → BPB |
| 6 | API menyimpan Pemadaman Selesai dan meminta konfirmasi pelapor | *Tampilkan Pemadaman Selesai menunggu konfirmasi*, Status Penanganan, Riwayat Status | C5 → C7 → ES, ER |
| 7 | Status terbaru tanpa tombol lanjutan; Kotak Info Sukses + "Menunggu konfirmasi pelapor." (T-01, T-02) | *Tampilkan Pemadaman Selesai menunggu konfirmasi*, Layar Pemadaman Selesai | C7 → BPS → APP |
| 2a/5a | 409: Kotak Info Peringatan, seluruh detail dimuat ulang, tombol ikut status terbaru; gagal memuat = pesan 4d UC-08 + Coba Lagi (T-04) | *2a/5a Tampilkan status sudah berubah*, Layar Status Sudah Berubah, *2a/5a Muat ulang detail kejadian*, API Lapor Api, Kejadian, Status Penanganan, Riwayat Status, *Periksa tombol …*, *2a/5a Tampilkan gagal memuat detail* | C2/C5 → C2a → BSB → APP; C2a → C2a2 → BAPI, EK, ES, ER, C0; C2a2 → C2a3 → BSB; BSB → C2a2 (Coba Lagi) |
| 2b/5b | 403: Kotak Info Galat, tombol disembunyikan selama layar terbuka, tanpa muat ulang (T-05) | *2b/5b Tampilkan tidak berwenang dan sembunyikan tombol*, Layar Detail Kejadian Petugas Polres, Layar Pemadaman Berlangsung | C2/C5 → C2b → BDKP (2b), BPB (5b) |
| 2c/5c | Tidak terhubung, batas waktu, 5xx: Kotak Info Galat "Status belum terkirim. …"; status dan tombol tetap; kirim ulang manual (T-06) | *2c/5c Tampilkan status belum terkirim*, Layar Detail Kejadian Petugas Polres, Layar Pemadaman Berlangsung | C2/C5 → C2c → BDKP (2c), BPB (5c); kirim ulang = jalur langkah 1/4 lagi |
| \*a | (rujukan UC-02) 401 | *~\*a Lanjut ke sesi berakhir UC-02* | C2/C5/C2a2 → CXa |

**Ringkasan:** 11 dari 11 langkah terpetakan: 7 alur utama, 3 alternatif berpasangan dari teks UC (2a/5a, 2b/5b, 2c/5c), dan \*a sebagai rujukan UC-02. Prasyarat ikut dipetakan. Pascakondisi ("status kejadian maju satu tahap sesuai urutan") tercermin pada `C3 → ES` (langkah 3), `C7 → ES` (langkah 6), dan `C0 → ES` (tombol sesuai urutan).

**Perubahan dari clarify 2026-12-02:**
- **T-01/T-02:** `Tampilkan Pemadaman Berlangsung` menjadi `Tampilkan Pemadaman Berlangsung dan berhasil` (Kotak Info Sukses) dan memanggil `Periksa tombol …` (tombol berganti). `Tampilkan status terbaru tanpa tombol` menjadi `Tampilkan Pemadaman Selesai menunggu konfirmasi`. P3/P4 tetap boundary terpisah sesuai storyboard, tetapi `note` menyatakan keduanya P2 pada status itu.
- **T-03:** ditambah boundary `Dialog Konfirmasi Perubahan Status` serta control `Tampilkan dialog konfirmasi` dan `Tutup dialog tanpa mengirim`. Panah `BDKP → Kirim status in_progress` dan `BPB → Kirim status resolved` diganti `BDLG → C2/C5` (Ya).
- **T-04:** `2a/5a Muat status terbaru` menjadi `2a/5a Muat ulang detail kejadian` (juga membaca `Riwayat Status`). Ditambah control `2a/5a Tampilkan gagal memuat detail` dan panah Coba Lagi `BSB → C2a2`.
- **T-05:** tidak ada objek baru; tanpa muat ulang dinyatakan dengan tidak adanya panah dari `C2b` ke API atau entity.
- **T-06:** `2c/5c Tampilkan jaringan tidak tersedia` menjadi `2c/5c Tampilkan status belum terkirim` (cakupan termasuk batas waktu dan 5xx). Kirim ulang manual memakai jalur langkah 1/4, tanpa control antrean.
- **T-07:** ditambah control `Nonaktifkan tombol selama mengirim`.

**Catatan gambar:**
- **Aktor:** hanya Petugas Polres. Petugas Instansi tidak digambar karena tidak punya tombol (FR-24, sudah dimodelkan di UC-08 4b).
- **Boundary:**
  - `Layar Detail Kejadian Petugas Polres` (P2) dipakai ulang dengan nama sama persis seperti UC-07 dan UC-08.
  - `Layar Pemadaman Berlangsung` (P3), `Layar Pemadaman Selesai` (P4), dan `Layar Status Sudah Berubah` (P3e) mengikuti nama storyboard; satu boundary per layar storyboard. Menurut T-02/T-04 ketiganya adalah P2 pada status atau keadaan tertentu, sama seperti P2/P2i/P2t di UC-08 yang juga digambar terpisah.
  - `Dialog Konfirmasi Perubahan Status` adalah dialog (boundary menurut §2.1) untuk langkah 1 dan 4; satu boundary untuk kedua dialog karena bentuknya sama dan hanya teksnya berbeda. Belum ada di storyboard (lihat butir storyboard di §2).
  - `API Lapor Api` sebagai satu boundary sistem luar (§2.3 butir 11). Pemberitahuan pelapor dan permintaan konfirmasi (langkah 3, 6) terjadi di dalam API sehingga tidak digambar lebih dalam.
- **Control:**
  - `Periksa tombol sesuai penugasan dan status` mewujudkan FR-22 dan dipakai ulang setelah langkah 3 dan setelah 409.
  - Status tidak berubah pada 2b/2c (FR-009 spec) dinyatakan dengan **tidak adanya** panah dari control alternatif ke `Status Penanganan`.
- **Entity:** semua dari *domain model*: Sesi, Penugasan, Kejadian, Status Penanganan, Riwayat Status.
- **Calon kelas pengelola (§2.3 butir 9):** pengelola perubahan status: `Tampilkan dialog konfirmasi`, `Tutup dialog tanpa mengirim`, `Nonaktifkan tombol selama mengirim`, `Kirim status in_progress`, `Kirim status resolved`, `Periksa tombol sesuai penugasan dan status`, `2a/5a Muat ulang detail kejadian`, dan control tampilan hasilnya. Kedua control "Kirim" berpola sama (hanya nilai status berbeda) dan berpeluang menjadi satu operasi. `2a/5a Muat ulang detail kejadian` dan `2a/5a Tampilkan gagal memuat detail` dapat memakai ulang pengelola detail kejadian UC-08 (`Ambil detail kejadian`, `4d Tampilkan gagal memuat detail`). Diputuskan di *detailed design*.

## 2. Usulan objek baru

Tidak ada. Semua entity yang dibutuhkan sudah ada di `docs/01-requirements/domain-model.puml` (Kejadian, Status Penanganan, Riwayat Status dengan `waktu perubahan`, Penugasan, Sesi). Peta §0.4 tidak berubah.

**Tidak diusulkan:**
- "Perubahan status" sebagai kelas: setiap perubahan yang disimpan API sudah tercatat sebagai Riwayat Status.
- Penanda "pelapor sudah diberi tahu" / "konfirmasi diminta": milik API dan UC-07/UC-10 (Konfirmasi Selesai sudah ada di domain model).
- Penanda "tidak berwenang" di perangkat: T-05 menetapkan tanpa penanda tersimpan.
- Antrean perubahan status: T-06 menetapkan kirim ulang manual, tanpa antrean.

**Butir untuk storyboard dan Figma:**
- P2/P3: dialog konfirmasi langkah 1 ("Tandai tiba di lokasi? Status akan menjadi Pemadaman Berlangsung dan tidak dapat dikembalikan." Ya, mulai pemadaman / Batal) dan langkah 4 ("Nyatakan pemadaman selesai? Pelapor akan diminta mengonfirmasi. Status tidak dapat dikembalikan." Ya, selesai / Batal) (T-03).
- P3/P4: Kotak Info Sukses "Status diperbarui menjadi {label status}."; P4 Kotak Info "Menunggu konfirmasi pelapor." (T-01, T-02).
- P3e: Kotak Info Peringatan "Status kejadian sudah berubah. Status terbaru ditampilkan." di atas detail yang dimuat ulang (T-04).
- P2/P3: Kotak Info Galat 403 "Anda tidak berwenang mengubah status kejadian ini." (T-05) dan galat kirim "Status belum terkirim. Periksa jaringan lalu coba lagi." (T-06); tombol nonaktif + indikator memuat (T-07).

## 3. Temuan

**Sudah terjawab** lewat `/speckit-clarify` 2026-12-02 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-01, T-02 | Respons setelah langkah 3; hubungan P2/P3/P4 | P3/P4 = P2 pada status itu; tetap di detail, lencana + linimasa dimuat ulang, Kotak Info Sukses, tombol berganti; P4 + "Menunggu konfirmasi pelapor." |
| T-03 | Konfirmasi sebelum mengirim | Dialog Ya/Batal untuk kedua tombol; Batal tidak mengirim |
| T-06, T-07 | Jaringan gagal; ketukan ganda | Kirim ulang manual; batas waktu/5xx sama; Kotak Info Galat "Status belum terkirim. …"; tombol nonaktif + indikator memuat selama mengirim |
| T-04 | 409 dan isi P3e | Kotak Info Peringatan; seluruh detail dimuat ulang; tombol ikut status terbaru; gagal = pesan 4d UC-08 |
| T-05 | 403 | Kotak Info Galat "Anda tidak berwenang …"; tombol disembunyikan selama layar terbuka; tanpa muat ulang dan tanpa penanda tersimpan |

**Masih terbuka:** tidak ada.

**Butir untuk tim web:**
- `PATCH /incidents/{id}/status` (butir 9): nilai `in_progress`/`resolved`; jawaban sukses sebaiknya memuat status baru dan riwayat bertanggal (T-01; bila tidak, aplikasi memuat ulang detail); 403 bila bukan Petugas Polres yang ditugaskan; 409 bila status saat ini bukan tahap sebelumnya.
- P-09 (jumlah Petugas Polres per kejadian) masih terbuka; asumsi sementara satu. Bila lebih dari satu, 409 menjadi skenario yang lebih sering.

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`): aktor, prasyarat, alur utama 1–7, alternatif 2a/5a, 2b/5b, 2c/5c, \*a, rincian clarify 2026-12-02, dan pascakondisi.
- [x] Hanya empat simbol: 1 actor, 6 boundary, 14 control, 5 entity. Aturan hubungan §2.2 dicek per panah dengan skrip (**65 panah**, 0 pelanggaran; semua objek terhubung):
  - actor → boundary (`APP → BDKP/BPB/BDLG`);
  - boundary → actor/control (`BDKP → C0/C1`, `BPB → C1`, `BDLG → C1b/C2/C5`, `BSB → C2a2` (Coba Lagi), `BDKP/BDLG/BPB/BPS/BSB → APP`);
  - control → boundary/control/entity (mis. `C0 → BDKP/BPB/BPS`, `C1 → BDLG`, `C1b → BDKP/BPB`, `C1s → BDKP/BPB`, `C3 → C0/BPB`, `C7 → BPS`, `C2a/C2a3 → BSB`, `C2a2 → C0/C2a3`, `C2b/C2c → BDKP/BPB`, `C2/C5/C2a2 → BAPI`, `C3/C7/C2a2 → ES, ER`);
  - tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.
- [x] Setiap langkah alur utama dan alternatif terpetakan (11/11, ditambah prasyarat).
- [x] Nama boundary sesuai storyboard (P2, P3, P4, P3e); P2 sama persis dengan UC-07/UC-08. `Dialog Konfirmasi Perubahan Status` adalah dialog dari clarify T-03 dan dicatat untuk storyboard. Nama entity sesuai *domain model*.
- [x] Tidak ada perilaku di luar spec.md; tidak ada temuan terbuka.

> Diagram sudah dirender dengan PlantUML (`plantuml.jar` dari ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`) tanpa galat; gambar 4073 × 2022 px.

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Pascakondisi "maju satu tahap" bertentangan dengan alur utama yang memajukan status dua tahap; prasyarat belum mencakup petugas yang membuka aplikasi lagi saat status sudah Pemadaman Berlangsung.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").

## PERLU TINJAU ULANG · perapian teks use case UC-09 (clarify 2026-12-14) · DIPUTUSKAN 2026-12-14

Hasil review peneliti terhadap teks UC-09:

- Prasyarat hanya memuat kondisi awal langkah 1. Kasus detail dibuka saat status sudah Pemadaman Berlangsung menjadi alternatif **1b**.
- Batal pada dialog konfirmasi menjadi alternatif **1a/4a**.
- Sesi berakhir (401) dinomori **2d/5d**, semula `*a`, karena 401 hanya terjadi saat mengirim di langkah 2 dan 5.
- Pascakondisi: status menjadi Pemadaman Berlangsung (bila baru tiba di lokasi) atau Pemadaman Selesai tanpa tombol lanjutan; bila dibatalkan atau gagal, status tidak berubah. Aturan maju satu tahap tetap di BR-05.

Di diagram, yang berubah hanya catatan teks use case, label panah, label `alt`/`else`, dan awalan nama control `Tutup dialog tanpa mengirim` (1a/4a) dan `Lanjut ke sesi berakhir UC-02` (2d/5d). Objek, pesan, dan hubungan tetap.

Usulan memecah UC-09 menjadi dua *use case* tidak diambil (satu tujuan pengguna).

**Keputusan peneliti (2026-12-14):** disetujui ("okee terapkan").

## PERLU TINJAU ULANG · 409 dan 403 bukan alur alternatif (clarify 2026-12-14, lanjutan) · DIPUTUSKAN 2026-12-14

Peneliti memutuskan bahwa 2a/5a "status sudah diubah pengguna lain" dan 2b/5b "akun tidak berwenang" tidak terjadi lewat alur normal: satu kejadian hanya punya satu Petugas Polres dan penugasannya tidak dipindah (P-09, asumsi).

- 409 hanya muncul saat kiriman ulang setelah jawaban sebelumnya hilang, jadi dicatat sebagai rincian 2a/5a (jaringan tidak tersedia, semula 2c/5c).
- 403 dicatat sebagai pengaman, bukan alur alternatif. Kodenya tetap ada karena API dapat mengirim 403.
- Penomoran: 2c/5c → 2a/5a, 2d/5d → 2b/5b.

Di diagram, yang berubah hanya catatan teks, label panah, label `else`, dan awalan nama control (`2c/5c …` → `2a/5a …`, `2b/5b …` → `Pengaman 403 …`, `2d/5d …` → `2b/5b …`). Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-14):** "Nomori ulang" dan "US4 ke 2c, US5 pengaman", dipilih lewat dialog.
