# Catatan Robustness · UC-08 Melihat kejadian yang ditugaskan

> **STATUS:** FIX (PDR-UC-08, 2026-12-02) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-08.md` v0.7; FR-20, FR-24; BR-10, BR-11, BR-18; rujukan UC-02 untuk \*a dan Layar Daftar Tugas, UC-07 untuk tab Tugas dan tujuan notifikasi P2/P2i/P2t; Clarifications 2026-12-02 sesi 1–2, 9 jawaban)
> Tidak ada temuan terbuka. Usulan objek §2 **ditolak peneliti 2026-12-02**; `domain-model.puml` tidak berubah. Bahan PDR: `docs/02-review/PDR-UC-08.md` (Lolos, disetujui peneliti 2026-12-02).

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| Prasyarat | Petugas sudah masuk | Sesi | dibaca `Ambil daftar tugas` dan `Periksa peran dan penugasan` |
| 1 | Petugas membuka tab Tugas; daftar diminta setiap tab dibuka dan saat tarik-untuk-segarkan, tidak saat kembali dari detail (T-05) | Petugas Polres, Petugas Instansi, Layar Daftar Tugas, *Ambil daftar tugas* | APP/AI → BDT → C1 |
| 2 | Daftar kejadian yang ditugaskan atau didisposisikan, dengan status dan prioritas; semua status tetap tampil, ditarik = Ditolak (T-07); kartu: prioritas, status, nomor laporan utama, "Ditugaskan {waktu}" (T-01); terbaru di atas (T-02); satu kartu per kejadian, waktu paling awal (T-13); prioritas kosong = lencana disembunyikan (T-06) | *Ambil daftar tugas*, Sesi, API Lapor Api, Kejadian, *Tampilkan daftar tugas*, Prioritas, Status Penanganan, Laporan, Penugasan, Disposisi, Layar Daftar Tugas | C1 → ESe, BAPI, EK; C1 → C2 → EPr, ES, EL, EPn, EDs; C2 → BDT → APP/AI |
| 3 | Petugas memilih satu kejadian | aktor, Layar Daftar Tugas, *Ambil detail kejadian*, API Lapor Api, Kejadian | APP/AI → BDT → C3 → BAPI, EK |
| 4 | Detail dari laporan utama saja: foto ("1 / N"), keterangan, nomor, lokasi + peta mini, prioritas, status, linimasa riwayat (T-09, T-11); layar menurut peran | *Periksa peran dan penugasan*, Sesi, Petugas, Penugasan, *Tampilkan detail kejadian*, Foto, Laporan, Lokasi, Prioritas, Status Penanganan, Riwayat Status | C3 → C3p → ESe, EPt, EPn; C3p → C4 → EF, EL, ELk, EPr, ES, ER |
| 5 | Buka peta membuka aplikasi peta pada koordinat laporan utama (T-09) | aktor, Layar Detail Kejadian Petugas Polres/Instansi, Layar Penugasan Ditarik, *Buka peta*, Lokasi, Aplikasi Peta | APP → BDKP; AI → BDKI/BPT; BDKP/BDKI/BPT → C5 → ELk; C5 → BMP → APP/AI |
| 2a | Belum ada tugas: "Belum ada tugas." (T-03) | *2a Tampilkan belum ada tugas*, Layar Daftar Tugas | C1 → C2a → BDT |
| 2b | Daftar gagal dimuat: pesan + Coba Lagi, tanpa data lama (T-04) | *2b Tampilkan gagal memuat daftar*, Layar Daftar Tugas | C1 → C2b → BDT; BDT → C1 (Coba Lagi) |
| 4a | Petugas Polres yang ditugaskan: tombol perubahan status (lanjut UC-09); sampai UC-09 selesai P2 tanpa tombol (T-12) | *4a Tampilkan tombol ubah status*, Layar Detail Kejadian Petugas Polres, *4a Lanjut ke perbarui status UC-09* | C4 → C4a → BDKP → APP; APP → BDKP → C4a9 |
| 4b | Petugas Instansi (termasuk personel Polsek): tanpa tombol ubah status atau konfirmasi (FR-24, BR-18) | *4b Tampilkan detail tanpa tombol*, Layar Detail Kejadian Petugas Instansi | C4 → C4b → BDKI → AI |
| 4c | Penugasan personel Polsek ditarik: P2t dari daftar atau notifikasi = Kotak Info penarikan + isi P2i + Buka peta (T-08) | *Periksa peran dan penugasan*, Penugasan, *Tampilkan detail kejadian*, *4c Tampilkan pesan penarikan*, Layar Penugasan Ditarik | C3p → EPn; C4 → C4c → EPn; C4c → BPT → AI |
| 4d | Detail gagal dimuat: pesan + Coba Lagi, tanpa data lama (T-04) | *4d Tampilkan gagal memuat detail*, Layar Detail Kejadian Petugas Polres/Instansi | C3 → C4d → BDKP/BDKI; BDKP/BDKI → C3 (Coba Lagi) |
| 5a | Tanpa aplikasi peta: peta web di peramban; peramban gagal: "Lokasi tidak dapat dibuka di aplikasi peta.", detail tetap (T-10) | *Buka peta*, *5a Buka peta web*, Peramban, *5a Tampilkan lokasi tidak dapat dibuka*, Layar Detail Kejadian Petugas Polres/Instansi, Layar Penugasan Ditarik | C5 → C5a → BBR → APP/AI; C5a → C5b → BDKP/BDKI/BPT |
| \*a | (rujukan UC-02) 401 saat meminta daftar atau detail | *~\*a Lanjut ke sesi berakhir UC-02* | C1 → CXa; C3 → CXa |

**Ringkasan:** 13 dari 13 langkah terpetakan: 5 alur utama, 3 alternatif dari teks UC (4a–4c), 4 alternatif dari clarify (2a, 2b, 4d, 5a), dan \*a sebagai rujukan UC-02. Prasyarat ikut dipetakan. Pascakondisi ("Petugas mengetahui kejadian dan lokasinya") tercermin pada `BDKP/BDKI/BPT → aktor` (langkah 4) dan `BMP → aktor` (langkah 5).

**Perubahan dari clarify 2026-12-02:**
- **T-01/T-02:** `Tampilkan daftar tugas` kini membaca `Laporan` (nomor laporan utama), `Penugasan` (waktu penugasan), dan `Disposisi` (waktu disposisi). Panah `Ambil daftar tugas → Penugasan/Disposisi` dipindah ke `Tampilkan daftar tugas`. Urutan hanya ditulis di `note`.
- **T-03/T-04:** ditambah control `2a Tampilkan belum ada tugas`, `2b Tampilkan gagal memuat daftar`, dan `4d Tampilkan gagal memuat detail`, beserta panah Coba Lagi `BDT → C1` dan `BDKP/BDKI → C3`.
- **T-05:** label `BDT → C1` mencakup tarik-untuk-segarkan; tidak ada panah muat ulang dari layar detail.
- **T-07:** tidak ada objek baru; penyaringan semua status oleh API ditulis di `note`.
- **T-08:** `4c Tampilkan pesan penarikan` kini dipanggil dari `Tampilkan detail kejadian` (isi detail tetap tampil), bukan langsung dari `Periksa peran dan penugasan`. Ditambah panah `AI → BPT` dan `BPT → Buka peta`.
- **T-09/T-11:** label `C4 → ELk` ("lokasi, peta mini") dan `C5 → ELk` ("koordinat laporan utama"). Linimasa ditulis di `note`; objek `Riwayat Status` sudah ada.

**Perubahan dari clarify 2026-12-02 (sesi 2):**
- **T-10:** ditambah boundary `Peramban` (sistem luar, §2.3 butir 11, sejalan dengan `Aplikasi Peta`) serta control `5a Buka peta web` dan `5a Tampilkan lokasi tidak dapat dibuka` (ke P2, P2i, P2t).
- **T-12:** objek 4a tetap digambar karena menggambarkan perilaku akhir setelah UC-09. Keadaan sementara (P2 tanpa tombol sampai UC-09 selesai) hanya ditulis di `note`, mengikuti keputusan UC-07 DT-1 yang tidak menggambar tujuan sementara.
- **T-06, T-13:** hanya ditulis di `note`; objeknya tetap (`Prioritas`, `Penugasan`, `Disposisi` sudah terhubung ke `Tampilkan daftar tugas`).

**Catatan gambar:**
- **Aktor:** dua aktor turunan, bukan aktor induk "Petugas", karena layar detail dan alternatif berbeda menurut peran (4a P2; 4b dan 4c P2i/P2t). Pola sama dengan UC-07.
- **Boundary:**
  - `Layar Daftar Tugas` (P1) dipakai ulang dengan nama sama persis seperti UC-02 dan UC-07.
  - `Layar Detail Kejadian Petugas Polres` (P2), `Layar Detail Kejadian Petugas Instansi` (P2i), dan `Layar Penugasan Ditarik` (P2t) memakai nama yang sama persis dengan UC-07; satu boundary per layar storyboard.
  - `Peramban` (5a) adalah antarmuka sistem luar yang sama jenisnya dengan `Aplikasi Peta`; nama baru, belum dipakai UC lain.
  - `Aplikasi Peta` adalah antarmuka sistem dengan dunia luar (§2.3 butir 11), sejalan dengan `Aplikasi Telepon` (UC-06) dan `Pengaturan Perangkat` (UC-03, UC-07).
  - Peta mini di detail adalah bagian dari layar detail, bukan boundary tersendiri (sama dengan UC-05).
- **Control:**
  - `Periksa peran dan penugasan` memilih P2, P2i, atau P2t dari peran (Sesi) dan keadaan Penugasan (ditarik atau tidak; usulan §2).
  - `4a Lanjut ke perbarui status UC-09` menarik *use case* lain (§2.3 butir 7). Aturan tombol (urutan status, status akhir, 403/409) milik UC-09 (FR-21, FR-22).
  - `4b Tampilkan detail tanpa tombol` mewujudkan batasan tampilan FR-24/BR-18 sebagai control agar 4b punya objek yang dapat diuji.
  - `4d Tampilkan gagal memuat detail` ke P2 dan P2i; P2t tidak digambar terpisah karena layar yang tampil saat gagal memuat belum tentu diketahui sebelum detail diterima.
- **Entity:** semua dari *domain model*: Sesi, Petugas, Penugasan, Disposisi, Kejadian, Prioritas, Status Penanganan, Riwayat Status, Laporan, Foto, Lokasi.
- **Calon kelas pengelola (§2.3 butir 9):**
  - pengelola daftar tugas: `Ambil daftar tugas`, `Tampilkan daftar tugas`, `2a Tampilkan belum ada tugas`, `2b Tampilkan gagal memuat daftar`;
  - pengelola detail kejadian: `Ambil detail kejadian`, `Periksa peran dan penugasan`, `Tampilkan detail kejadian`, `4a Tampilkan tombol ubah status`, `4b Tampilkan detail tanpa tombol`, `4c Tampilkan pesan penarikan`, `4d Tampilkan gagal memuat detail`;
  - pengelola peta: `Buka peta`, `5a Buka peta web`, `5a Tampilkan lokasi tidak dapat dibuka` (membuka aplikasi luar, mirip mekanisme `Aplikasi Telepon` UC-06).

  Diputuskan di *detailed design*. Linimasa, penggeser foto, dan peta mini dapat memakai ulang komponen UC-05 (`status-timeline`, detail laporan).

## 2. Usulan objek baru

Tidak ada kelas baru. Ketiga usulan atribut di bawah **ditolak peneliti 2026-12-02** (*object discovery*), sehingga `docs/01-requirements/domain-model.puml` dan peta §0.4 tidak berubah.

**Akibat penolakan:** keadaan penarikan (4c) dan waktu ditugaskan (kartu, urutan, T-13) diperlakukan sebagai data yang dikirim API, bukan atribut ranah masalah. Diagram tidak berubah: `Periksa peran dan penugasan → Penugasan` dan `Tampilkan daftar tugas → Penugasan/Disposisi` tetap menunjuk konsep yang sudah ada. Bentuk datanya diputuskan di *detailed design* (sequence/class) dan dicocokkan dengan kontrak tim web.

| Usulan | Jenis | Alasan | Langkah sumber | Keputusan |
|---|---|---|---|---|
| Penugasan.**ditarik** (keadaan penarikan; boleh disertai waktu penarikan) | atribut | Aplikasi perlu membedakan penugasan personel Polsek yang masih berlaku dari yang ditarik untuk memilih P2t (4c) atau P2i (4b). *Domain model* saat ini hanya mencatat "dapat ditarik" di glosarium Penugasan, tanpa atribut | 4, 4c | ditolak 2026-12-02 |
| Penugasan.**waktu penugasan** | atribut | Ditampilkan sebagai "Ditugaskan {waktu}" pada kartu Petugas Polres dan personel Polsek, sekaligus dasar urutan daftar (T-01, T-02); untuk personel Polsek yang juga menerima disposisi, waktu ini yang dipakai karena paling awal (T-13) | 2 | ditolak 2026-12-02 |
| Disposisi.**waktu disposisi** | atribut | Ditampilkan sebagai "Ditugaskan {waktu}" pada kartu Petugas Instansi, sekaligus dasar urutan daftar (T-01, T-02) | 2 | ditolak 2026-12-02 |

**Tidak diusulkan:**
- "Aplikasi Peta": sistem luar (boundary), bukan konsep ranah masalah (§1).
- Prioritas: nilai Darurat/Tidak Darurat sudah tercatat di BR-08; prioritas kosong cukup dinyatakan dengan multiplisitas 0..1 yang sudah ada (T-06).
- "Peramban": sistem luar (boundary), bukan konsep ranah masalah.
- Nomor laporan utama sudah ada (`Kejadian.nomor laporan utama`, UC-05).

**Butir untuk storyboard dan Figma:**
- P1: kartu berisi lencana prioritas, lencana status, nomor laporan utama, dan "Ditugaskan {waktu}", tanpa judul, jarak, atau hitungan `Angka/Stat` (T-01). `docs/design.md` §7 (kartu Petugas dan `Angka/Stat`) perlu disesuaikan.
- P1: keadaan kosong "Belum ada tugas." dan keadaan gagal + Coba Lagi (T-03, T-04). P2/P2i: keadaan gagal memuat detail (T-04).
- P2/P2i/P2t: susunan detail mengikuti pola Detail Laporan UC-05 (foto "1 / N", lokasi + peta mini, linimasa) (T-09, T-11).
- P1/P2/P2i/P2t: lencana prioritas disembunyikan bila prioritas belum ditetapkan (T-06).
- P2: sampai UC-09 selesai tanpa tombol perubahan status (T-12).
- P2/P2i/P2t: pesan "Lokasi tidak dapat dibuka di aplikasi peta." (T-10).
- P2t: Kotak Info "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." di atas isi P2i + Buka peta (T-08).

## 3. Temuan

**Sudah terjawab** lewat `/speckit-clarify` 2026-12-02 sesi 1–2 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-07, T-08 (jalan masuk) | Kejadian berstatus akhir di daftar dan jalan masuk P2t | Semua kejadian yang pernah ditugaskan/didisposisikan tetap tampil apa pun statusnya; ditarik tampil sebagai Ditolak dan membuka P2t (juga dari notifikasi) |
| T-03, T-04, T-05 | Daftar kosong, gagal memuat, pemuatan ulang | Pola UC-05/UC-07: "Belum ada tugas."; 2b/4d pesan + Coba Lagi tanpa data lama; muat ulang saat tab dibuka + tarik-untuk-segarkan, tidak saat kembali dari detail |
| T-01, T-02 | Isi kartu dan urutan | Prioritas, status, nomor laporan utama, "Ditugaskan {waktu}"; tanpa judul/jarak/hitungan; terbaru di atas |
| T-09, T-11 | Data detail dan bentuk riwayat | Laporan utama saja (foto "1 / N", keterangan, tanggal lapor, koordinat + akurasi + peta mini); Buka peta = koordinat laporan utama; linimasa UC-05 |
| T-08 (isi) | Isi P2t | Kotak Info penarikan + isi P2i lengkap + Buka peta; tanpa tombol ubah status/konfirmasi |
| T-12 (sesi 2) | Tombol 4a sebelum UC-09 | P2 tanpa tombol perubahan status dalam bentuk apa pun sampai UC-09 selesai; US5-1/2 diuji di BBT UC-09 |
| T-06 (sesi 2) | Kejadian tanpa prioritas | Lencana prioritas disembunyikan di kartu dan detail; bagian lain tetap |
| T-10 (sesi 2) | Aplikasi peta tidak tersedia | Peta web di peramban pada koordinat yang sama; peramban gagal → "Lokasi tidak dapat dibuka di aplikasi peta.", detail tetap |
| T-13 (sesi 2) | Penugasan + disposisi pada kejadian yang sama | Satu kartu per kejadian; waktu paling awal (penugasan Admin Polsek) untuk tampilan dan urutan |

**Masih terbuka:** tidak ada.

**Butir untuk tim web:**
- `GET /assignments` (butir 7): per entri status, prioritas (mungkin kosong, T-06), nomor laporan utama, waktu ditugaskan paling awal bagi Petugas itu (penugasan atau disposisi, T-01/T-13), penanda penarikan (4c); semua status (T-07); satu entri per kejadian (T-13); aturan penyaringan BR-10/BR-11.
- `GET /incidents/{id}` (butir 8): foto, keterangan, waktu lapor, dan lokasi (lintang, bujur, akurasi) **laporan utama** (T-09); riwayat bertanggal; prioritas; penanda penugasan ditarik bagi Petugas yang meminta; tanpa nomor HP pelapor (NFR-09).
- P-09 (jumlah Petugas Polres per kejadian) masih terbuka; asumsi sementara satu.

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`): aktor, prasyarat, alur utama 1–5, alternatif 2a, 2b, 4a–4d, 5a, \*a, rincian clarify 2026-12-02 sesi 1–2, dan pascakondisi.
- [x] Hanya empat simbol: 2 actor, 7 boundary, 16 control, 11 entity. Aturan hubungan §2.2 dicek per panah dengan skrip (**69 panah**, 0 pelanggaran; semua objek terhubung):
  - actor → boundary (`APP/AI → BDT`, `APP → BDKP` (satu panah "4a tombol ubah status, 5 Buka peta"), `AI → BDKI/BPT`);
  - boundary → actor/control (`BDT → C1/C3`, `BDKP/BDKI → C3` (Coba Lagi), `BDKP → C4a9/C5`, `BDKI/BPT → C5`, `BDT/BDKP/BDKI/BPT/BMP/BBR → aktor`);
  - control → boundary/control/entity (mis. `C2/C2a/C2b → BDT`, `C4d → BDKP/BDKI`, `C3 → C3p → C4 → C4a/C4b/C4c`, `C2 → EL/EPn/EDs`, `C5 → BMP`, `C5 → C5a → BBR`, `C5b → BDKP/BDKI/BPT`);
  - tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.
- [x] Setiap langkah alur utama dan alternatif terpetakan (13/13, ditambah prasyarat).
- [x] Nama boundary sesuai storyboard (P1, P2, P2i, P2t) dan sama persis dengan UC-02/UC-07; `Aplikasi Peta` dan `Peramban` sistem luar. Nama entity sesuai *domain model*.
- [x] Tidak ada perilaku di luar spec.md; tidak ada temuan terbuka.

> Diagram sudah dirender dengan PlantUML (`plantuml.jar` dari ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`) tanpa galat; gambar 4006 × 2366 px.

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Pascakondisi "mengetahui" tidak dapat diamati.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").
