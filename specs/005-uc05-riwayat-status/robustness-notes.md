# Catatan Robustness · UC-05 Memantau status dan riwayat laporan

> **STATUS:** FIX (PDR-UC-05, 2026-12-01) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-05.md` v0.7; rujukan UC-04 FR-012 untuk draf di Riwayat Laporan, UC-02 \*a untuk sesi berakhir; Clarifications 2026-12-01 sesi 1–3, 14 jawaban)
> Acuan desain: Figma page **Design System Mobile · v0.7** (bingkai "Detail Laporan (Warga)", Kartu Laporan Warga, Navigasi Bawah Warga).
> Bahan PDR: `docs/02-review/PDR-UC-05.md` (Lolos, disetujui peneliti 2026-12-01). Objek baru `Alasan Penolakan` dan atribut UC-05 sudah dimasukkan ke `domain-model.puml`.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| 1 | Warga menekan tab Laporan (= "tab Riwayat"; navigasi bawah hanya Beranda dan Laporan) | Warga, Layar Beranda Warga, *Ambil daftar laporan* | A → BB → C2 |
| 2 | Daftar laporan milik Warga diminta dari API dan ditampilkan (nomor + status kejadian), termasuk draf lokal (UC-04 FR-012); dimuat ulang saat tab Laporan dibuka dan tarik-untuk-segarkan, tidak saat kembali dari detail; tab Beranda kembali ke beranda | *Ambil daftar laporan*, API Lapor Api, Warga, Laporan, Kejadian, Status Penanganan, *Tampilkan riwayat laporan*, *Tampilkan draf di riwayat*, Draf Laporan, Layar Riwayat Laporan, *Tampilkan daftar draf*, Layar Daftar Draf, *Kembali ke beranda* | C2 → API; C2 → EW/EL/EK/ES; C2 → C2t; C2t → CR → EW/ED; CR → BR; C2t → BR → A; BR → CD → ED; CD → BD; BR → CB → BB; BR → C2 (tarik-untuk-segarkan) |
| 3 | Chip Semua (bawaan) + Draf + 7 chip status, pilih satu; laporan dan draf bercampur, terbaru di atas; hasil kosong "Tidak ada laporan berstatus {label status}." / "Tidak ada draf laporan." | Warga, Layar Riwayat Laporan, *Saring menurut status*, Status Penanganan, Laporan, *Tampilkan draf di riwayat* | A → BR → C3; C3 → ES/EL; C3 → CR (chip Semua / Draf); C3 → BR |
| 4 | Warga memilih satu laporan | Warga, Layar Riwayat Laporan, *Ambil detail laporan*, API Lapor Api | A → BR → C4 → API |
| 5 | Satu layar Detail Laporan: lencana + nomor (tanpa judul), Data Laporan (foto "1 / N", lokasi + peta, keterangan, tanggal lapor; peta gagal → "Peta tidak dapat dimuat."), nama Petugas Polres (disembunyikan pada Diterima/Terverifikasi/Ditolak), linimasa Riwayat Status (tahap berikutnya redup) | *Ambil detail laporan*, Laporan, Foto, Lokasi, Kejadian, Status Penanganan, Riwayat Status, Penugasan, Petugas Polres, *Tampilkan detail laporan*, *Tampilkan peta lokasi*, Layar Detail Laporan | C4 → EL/EF/ELo/EK/ES/ERS/EPn/EPP; C4 → C5 → BDL → A; C5 → CP → ELo; CP → BDL |
| 2a | Tanpa laporan dan tanpa draf: "Belum ada riwayat laporan." + Buat Laporan → UC-03 | *2a Tampilkan keadaan kosong*, Layar Riwayat Laporan, *2a Lanjut ke kirim laporan UC-03* | C2t → C2a → BR; BR → C2a3 |
| 2b | Daftar gagal dimuat: pesan + Coba Lagi; draf tetap tampil; tanpa salinan data lama | *2b Tampilkan gagal memuat daftar*, *Tampilkan draf di riwayat*, Layar Riwayat Laporan | C2 → C2b → CR; C2b → BR; BR → C2 (Coba Lagi) |
| 4a | Detail gagal dimuat: pesan + Coba Lagi | *4a Tampilkan gagal memuat detail*, Layar Detail Laporan | C4 → C4a → BDL; BDL → C4 (Coba Lagi) |
| 5a | Ditolak: Kotak Info alasan baku + catatan admin (keadaan S9b; catatan kosong → "Tidak ada catatan dari admin.") | *5a Tampilkan alasan penolakan*, Kejadian, Alasan Penolakan, Layar Detail Laporan | C5 → C5a → EK (catatan admin); C5a → EAP (alasan baku); C5a → BDL |
| 5b | Laporan ganda: Kotak Info nomor laporan utama (keadaan S9c); dapat bersama 5a/5c | *5b Tampilkan laporan utama*, Kejadian, Laporan (utama), Layar Detail Laporan | C5 → C5b → EK/EL; C5b → BDL |
| 5c | Pemadaman Selesai: layar yang sama, lanjut ke UC-10 | *5c Lanjut ke pemadaman selesai UC-10* | C5 → C5c (rincian di robustness UC-10) |
| Tambahan (T-15) | Beranda Warga: Laporan Terakhir, maks. 3 laporan terkirim terbaru (tanpa draf); ketuk → Detail Laporan; disembunyikan bila 0 atau gagal | Warga, Layar Beranda Warga, *Ambil daftar laporan*, *Tampilkan laporan terakhir*, Laporan, *Ambil detail laporan* | A → BB → C2 → CLT → EL; CLT → BB; BB → C4 |
| \*a | 401 saat meminta daftar/detail: alur \*a UC-02 (rujukan) | *\*a Lanjut ke sesi berakhir UC-02* | C2 → CXa; C4 → CXa |

**Ringkasan:** 12 dari 12 langkah terpetakan: 5 alur utama dan 7 alternatif. Ditambah satu perilaku tambahan hasil clarify (Laporan Terakhir). Alternatif 2a, 5a, 5b, dan 5c dari teks UC-05; 2b dan 4a dari clarify; \*a rujukan UC-02. Pascakondisi tercermin pada gambar: tidak ada objek yang membawa posisi petugas. `Petugas Polres` hanya dibaca untuk nama, dan `Lokasi` (termasuk peta) adalah lokasi laporan (BR-14).

**Perubahan dari clarify sesi 3 (2026-12-01):**
- **T-12:** panah `BR → C2` berlabel "tarik-untuk-segarkan". Kembali dari detail tidak memuat ulang, sehingga tidak ada panah `BDL → C2`.
- **T-07, T-08, T-11:** hanya isi tampilan (linimasa tanpa nama pengubah, "Tidak ada catatan dari admin.", nomor laporan utama sebagai teks). Ditulis di `note`; objeknya tidak berubah.

**Perubahan dari clarify sesi 2 (2026-12-01):**
- **T-14:** judul dihapus. Kartu berisi foto mini, status, nomor, dan tanggal kirim. Isi kartu cukup ditulis di `note`; objeknya tidak berubah.
- **T-15:** control `Tampilkan laporan terakhir` (CLT), dengan panah `A → BB → C2 → CLT → EL`, `CLT → BB`, dan `BB → C4`. `Ambil daftar laporan` dipakai ulang dari langkah 2; kegagalan memuat cukup menyembunyikan bagian ini, sehingga tidak perlu control galat.
- **T-06:** bagian petugas disembunyikan pada status sebelum penugasan dan pada Ditolak. Ini cukup ditulis di `note`.
- **T-02:** chip Draf ditambahkan, sehingga panah `C3 → CR` kini berlaku untuk chip Semua dan Draf. Urutan campuran ditulis di `note`.
- **T-09:** control `Tampilkan peta lokasi` (CP) membaca `Lokasi` dan menampilkan peta atau "Peta tidak dapat dimuat." di `Layar Detail Laporan`. Layanan gambar peta adalah detail teknis (§2.3 butir 8), jadi tidak digambar sebagai boundary; sumber peta diputuskan di *detailed design*.

**Perubahan dari clarify sesi 1 (2026-12-01):**
- **T-01:** label panah langkah 1 menjadi "tab Laporan". Ditambah panah `BR → CB → BB` untuk tab Beranda, memakai ulang control `Kembali ke beranda` dari UC-03/UC-04.
- **T-03:** panah `C3 → CR`. Draf hanya disertakan saat chip Semua aktif.
- **T-04:** control `2a Lanjut ke kirim laporan UC-03` untuk tombol Buat Laporan.
- **T-05:** alternatif baru 2b (`C2b`, Coba Lagi `BR → C2`, draf tetap `C2b → CR`) dan 4a (`C4a`, Coba Lagi `BDL → C4`).
- **T-10, T-13:** boundary `Layar Detail Ditolak` dan `Layar Detail Laporan Ganda` dihapus. S9b dan S9c kini keadaan `Layar Detail Laporan`, sesuai §2.3 butir 4 (satu boundary per layar). Control 5a/5b diganti menjadi `5a Tampilkan alasan penolakan` dan `5b Tampilkan laporan utama`, bercabang dari `Tampilkan detail laporan` (C5) karena keduanya menambah Kotak Info ke layar yang sama dan dapat berlaku bersamaan. 5c juga bercabang dari C5, karena layar yang sama tetap tampil.

**Catatan gambar:**
- **Boundary layar:**
  - Milik UC-05: `Layar Riwayat Laporan` (S8) dan `Layar Detail Laporan` (S9; keadaan S9b, S9c, dan S15 UC-10).
  - Dipakai ulang: `Layar Beranda Warga` (S3) sebagai pemilik navigasi bawah, dan `Layar Daftar Draf` (S7, UC-04).
  - Navigasi bawah tampil di Beranda dan Riwayat Laporan. Karena ia bagian kedua layar itu, ia tidak digambar sebagai boundary sendiri.
- **Control milik UC lain yang dipakai ulang:**
  - `Tampilkan draf di riwayat` (CR) dan `Tampilkan daftar draf` (CD) dari UC-04. Pemicu CR yang dibiarkan kosong di UC-04 kini diisi `Tampilkan riwayat laporan`, `2b`, dan `Saring menurut status`.
  - `Kembali ke beranda` (CB) dari UC-03/UC-04.
- **Status berasal dari Kejadian** (BR-09). Karena itu daftar, saringan, dan detail terhubung ke `Kejadian` dan `Status Penanganan`, sehingga laporan ganda ikut tersaring menurut status laporan utama (US3-4).
- **Saringan (langkah 3):** apakah saringan meminta ulang ke API (`GET /reports/mine?status=`) atau menyaring daftar yang sudah ada adalah keputusan *detailed design*, bukan perilaku. Satu batasnya: draf tidak ikut pada chip status.
- **Linimasa dengan tahap redup** (clarify T-10/T-13) adalah tampilan dari `Riwayat Status` + `Status Penanganan`. Urutan tahap adalah urutan BR-05, jadi tidak perlu objek baru.
- **5c, 2a (UC-03), dan \*a** memakai pola control "Lanjut ke … UC-xx", karena simbol `usecase` dilarang (§2.1).
- **Calon kelas pengelola (§2.3 butir 9):**
  - Pengelola riwayat laporan (mis. `ReportHistoryService`): *Ambil daftar laporan*, *Tampilkan riwayat laporan*, *Saring menurut status*, *Ambil detail laporan*, *Tampilkan detail laporan*, serta cabang 2b, 4a, 5a, 5b, dan 5c. Semuanya memegang `Laporan`–`Kejadian`–`Status Penanganan`, dan dipertimbangkan di *detailed design*.
  - Pengelola draf UC-04: *Tampilkan draf di riwayat* dan *Tampilkan daftar draf*. UC-05 hanya memanggilnya.

## 2. Usulan objek baru

| Nama | Jenis | Alasan | Langkah sumber | Status |
|---|---|---|---|---|
| **Alasan Penolakan** | kelas *domain* (daftar baku, seperti `Prioritas`) | BR-13 menetapkan daftar baku lima alasan yang ditampilkan kepada pelapor. Hubungan: `Kejadian "0..*" -- "0..1" Alasan Penolakan : ditolak dengan`, karena status (termasuk Ditolak) melekat di Kejadian (BR-09). Peta kelas §0.4: `RejectionReason` (enum) | 5a | **Disetujui peneliti 2026-12-01** (*object discovery*). Sudah dimasukkan ke `docs/01-requirements/domain-model.puml` dan `docs/aturan-diagram.md` §0.4, dan sudah digambar di `robustness.puml` (entity `EAP`, `C5a → EAP`) |

**Atribut** untuk *updated domain model*: **disetujui peneliti 2026-12-01 dan sudah dimasukkan** ke `docs/01-requirements/domain-model.puml` (nama atribut saja, tanpa tipe dan metode, §1):

| Kelas | Usulan atribut | Langkah sumber | Catatan |
|---|---|---|---|
| Kejadian | catatan admin | 5a | Teks bebas dari admin web yang menyertai penolakan; kosong → "Tidak ada catatan dari admin." (T-08) |
| Kejadian | nomor laporan utama | 5b | Ditulis sebagai atribut Kejadian (bukan Laporan seperti usulan UC-03 8b), karena laporan utama milik kejadian; tetap selaras dengan agregasi "1 utama + 0..* laporan ganda" |
| Laporan | nomor laporan, waktu lapor, keterangan | 2, 5 | Sama dengan usulan UC-03; waktu lapor tampil sebagai tanggal di kartu dan Data Laporan |
| Lokasi | lintang, bujur, akurasi | 5 | Sama dengan usulan UC-03; ditampilkan di Data Laporan beserta peta |
| Riwayat Status | waktu perubahan | 5 | Katalog §5 sudah menyebut "beserta waktu" |
| Pengguna | nama | 5 | Ditaruh di `Pengguna` agar diwarisi Petugas Polres (dan Warga, BR-12). Satu-satunya data petugas yang tampil (BR-14) |

**Usulan atribut UC lain yang masih menunggu** (tidak dipakai UC-05, jadi tidak ikut dimasukkan):
- UC-03: `Laporan.nomor unik perangkat`, `Foto.EXIF lokasi`;
- UC-04: atribut dan komposisi `Draf Laporan`;
- UC-01 dan UC-02: lihat robustness-notes masing-masing.

**Butir untuk storyboard dan Figma:**
- Navigasi bawah Warga pada UC-05 hanya Beranda dan Laporan. Tab Notifikasi menunggu UC-07; tab Akun menunggu UC yang mengaturnya.
- S8: chip Semua + 7 status, pesan "Tidak ada laporan berstatus …", keadaan kosong "Belum ada riwayat laporan." + Buat Laporan, pesan 2b + Coba Lagi, kartu draf (UC-04).
- Bingkai "Detail Laporan (Warga)": hapus judul; tambah bagian **Data Laporan** (foto "1 / N", lokasi + peta dan keadaan "Peta tidak dapat dimuat.", keterangan, tanggal lapor), nama Petugas Polres (sejak Petugas Ditugaskan), Kotak Info 5a dan 5b, dan keadaan 4a.
- Kartu Laporan Warga: hapus judul, tambah foto mini. S8: chip Draf.
- Beranda Warga: Laporan Terakhir maks. 3 kartu; disembunyikan bila 0 atau gagal.
- S9b dan S9c di storyboard ditandai sebagai keadaan S9.

## 3. Temuan

**Sudah terjawab** lewat `/speckit-clarify` 2026-12-01 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-01 | Letak dan nama tab Riwayat | Tab Laporan di navigasi bawah Warga (hanya Beranda dan Laporan), membuka layar "Riwayat Laporan" |
| T-03 | Bentuk saringan, draf, hasil kosong | Chip Semua (bawaan) + 7 status, pilih satu; draf hanya di Semua; "Tidak ada laporan berstatus {label status}." |
| T-04 | Keadaan kosong 2a | Tanpa laporan dan tanpa draf; "Belum ada riwayat laporan." + Buat Laporan → UC-03 |
| T-05 | Gagal memuat | 2b dan 4a: pesan + Coba Lagi; draf tetap tampil; tanpa salinan data lama |
| T-10 | Peralihan 5c | Layar Detail Laporan yang sama; bagian konfirmasi milik UC-10 |
| T-13 | Kombinasi 5a/5b/5c dan isi S9b/S9c | Satu layar Detail Laporan; Kotak Info dapat tampil bersamaan; isi lengkap tetap tampil |
| T-09 | Tampilan lokasi dan foto | Koordinat dan akurasi beserta peta lokasi laporan; peta gagal → "Peta tidak dapat dimuat."; foto > 1 berurutan, dapat digeser, "1 / N" (sesi 2) |
| T-02 | Urutan dan posisi draf | Laporan dan draf bercampur, waktu lapor terbaru di atas; ditambah chip Draf (sesi 2) |
| T-06 | Petugas sebelum ditugaskan | Bagian petugas disembunyikan pada Diterima, Terverifikasi, Ditolak (sesi 2) |
| T-14 | Judul kartu/detail di Figma | Dihapus; kartu = foto mini, status, nomor, "Dikirim {tanggal}" (sesi 2) |
| T-07 | Isi tahap Riwayat Status | Hanya label + tanggal-waktu; nama pengubah tidak pernah tampil (sesi 3) |
| T-08 | Catatan admin kosong | "Tidak ada catatan dari admin."; "Lainnya" diperlakukan sama (sesi 3) |
| T-11 | Nomor laporan utama | Hanya teks, tidak dapat diketuk (sesi 3) |
| T-12 | Pemuatan ulang daftar | Saat tab Laporan dibuka + tarik-untuk-segarkan; kembali dari detail tidak memuat ulang (sesi 3) |
| T-15 | Laporan Terakhir di Beranda | Dibuat: maks. 3 laporan terkirim terbaru, tanpa draf, ketuk → detail, disembunyikan bila 0/gagal (sesi 2) |

**Masih terbuka:** tidak ada. Semua temuan T-01 sampai T-15 sudah dijawab lewat tiga sesi clarify 2026-12-01.

**Butir untuk tim web (bukan temuan perilaku mobile):**
- `GET /reports/mine` perlu mengembalikan status kejadian (bukan status laporan) untuk laporan ganda, sesuai BR-09.
- `GET /reports/{no}` tidak perlu mengirim nama pengubah pada riwayat status (T-07); sebaiknya web admin mewajibkan catatan untuk alasan "Lainnya", walau aplikasi tetap menangani catatan kosong (T-08).
- `GET /reports/{no}` perlu memuat:
  - riwayat status bertanggal;
  - nama Petugas Polres, tanpa posisi;
  - kode alasan penolakan sesuai daftar baku BR-13;
  - catatan admin;
  - nomor laporan utama;
  - koordinat dan akurasi laporan (`docs/03-api/kebutuhan-api-mobile.md` butir 5).
- API tiruan perlu menyediakan laporan untuk ketujuh status, lima alasan penolakan, satu laporan ganda (termasuk yang Ditolak dan yang Pemadaman Selesai), serta mode gagal (tidak terjangkau, batas waktu, galat server, 401).

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`), termasuk prasyarat, alternatif, rincian clarify, \*a rujukan UC-02, dan pascakondisi.
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`): 1 actor, 5 boundary, 18 control, 11 entity. Aturan hubungan §2.2 dicek per panah dengan skrip (**69 panah**, 0 pelanggaran):
  - actor → boundary (`A → BB/BR`);
  - boundary → actor/control (`BR/BDL → A`, `BB → C2/C4`, `BR → C2/C2a3/C3/C4/CD/CB`, `BDL → C4`);
  - control → boundary/control/entity;
  - tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.

  Semua objek terhubung.
- [x] Setiap langkah alur utama dan alternatif terpetakan (12/12), ditambah Laporan Terakhir (T-15).
- [x] Nama boundary sesuai storyboard (S8, S9, serta S3 dan S7 yang dirujuk); boundary sistem luar `API Lapor Api`; entity sesuai *domain model*. Entity `Alasan Penolakan` digambar setelah disetujui dan dimasukkan ke *domain model* (§2).
- [x] Tidak ada perilaku di luar spec.md. Tidak ada temuan terbuka.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan ini. Cek render sebelum PDR.

## PERLU TINJAU ULANG · Laporan Terakhir di Beranda menjadi alternatif 1a (2026-12-13) · DIPUTUSKAN 2026-12-13

> Penyuntingan teks, bukan sesi clarify: perilaku, FR-012c, dan US8 tidak berubah.

Bagian "Tambahan hasil clarify: Laporan Terakhir di Beranda Warga" (T-15) berada di luar langkah teks use case. R&S (2007) menulis teks use case sebagai alur utama dan alur alternatif saja.

Bagian itu kini menjadi alternatif **1a**: Warga membuka Beranda Warga, memilih satu laporan di Laporan Terakhir, lalu alur berlanjut ke langkah 5. Nomor langkah lain tidak bergeser.

Di `robustness.puml` label panah bagian itu diberi awalan `1a` dan catatan teks use case diperbarui. Di `sequence-UC-05.puml` judul bagian, label `alt`, dan catatan diperbarui. Objek, pesan, dan hubungan tidak berubah.

**Keputusan peneliti (2026-12-13):** dipilih lewat dialog ("Alternatif 1a").

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Prasyarat "pernah mengirim laporan" bertentangan dengan alternatif 2a dan 1a (Warga belum punya laporan); pascakondisi "mengetahui" tidak dapat diamati.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").
