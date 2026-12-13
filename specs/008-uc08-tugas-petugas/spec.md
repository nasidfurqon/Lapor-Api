# Feature Specification: UC-08 · Melihat kejadian yang ditugaskan

**Feature Branch**: `nasidfurqon/view-assigned` (folder fitur: `specs/008-uc08-tugas-petugas`)

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "UC-08 Melihat kejadian yang ditugaskan. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-08.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-20, FR-24, BR-10, BR-11, BR-18 dan istilah domain model. Fokus: daftar tugas dengan status dan prioritas, detail kejadian, buka peta, Petugas Instansi tanpa tombol, penugasan ditarik. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard P1, P2, P2i, P2t hanya untuk nama layar."

## Use Case UC-08 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-08 |
| **Nama** | Melihat kejadian yang ditugaskan |
| **Tujuan** | Petugas mengetahui kejadian yang ditugaskan atau didisposisikan kepadanya beserta lokasinya, lalu dapat membuka lokasi itu di aplikasi peta sebagai panduan menuju lokasi (FR-20). |
| **Aktor** | Petugas: Petugas Polres; Petugas Instansi (Damkar, BPBD, Manggala Agni, DLH, TNI, dan personel Polsek) |
| **Pemicu** | Petugas membuka tab Tugas. |
| **Prasyarat** | Petugas sudah masuk. |
| **Layar storyboard** | P1 Daftar Tugas, P2 Detail Kejadian (Petugas Polres), P2i Detail Kejadian (Petugas Instansi), P2t Penugasan Ditarik |
| **Rujukan** | FR-20, FR-24 · BR-10, BR-11, BR-18 · NFR-02, NFR-08 |
| **Use case terkait** | UC-02 (masuk; Petugas tiba di Daftar Tugas; alur \*a sesi berakhir), UC-07 (tab Tugas pada navigasi bawah Petugas; notifikasi Petugas membuka P2/P2i/P2t), UC-09 (lanjutan alternatif 4a) |

### Alur utama (*sunny day*)

1. Petugas membuka tab Tugas.
2. Aplikasi menampilkan daftar kejadian yang ditugaskan atau didisposisikan kepadanya, lengkap dengan status dan prioritas.
3. Petugas memilih satu kejadian.
4. Aplikasi menampilkan detail: foto, keterangan, lokasi, prioritas, status, dan riwayat.
5. Petugas dapat menekan Buka peta untuk membuka lokasi di aplikasi peta sebagai panduan.

**Rujukan alur utama** *(dari dokumen yang sudah ada, bukan perilaku baru)*:

- *Langkah 1:* "tab Tugas" adalah tab **Tugas** pada navigasi bawah Petugas yang dibuat di UC-07 (clarify UC-07 T-12) dan membuka layar P1 Daftar Tugas. Layar P1 juga menjadi tujuan Petugas setelah masuk (UC-02 langkah 6). Kerangka layar P1 sudah ada sejak UC-02; isinya diatur UC-08.
- *Langkah 2:* "ditugaskan atau didisposisikan kepadanya" mengikuti aturan bisnis yang ditetapkan admin di web dan disaring API (NFR-02):
  - Petugas Polres: kejadian tempat ia ditugaskan Admin Polres (BR-11);
  - Petugas Instansi: kejadian yang didisposisikan Admin Polres kepada **seluruh** Petugas Instansi setelah Terverifikasi (BR-11);
  - personel Polsek (berperan Petugas Instansi): juga kejadian darurat tempat ia ditugaskan Admin Polsek **sebelum** verifikasi (BR-10).

  *Isi kartu dan urutan (clarify 2026-12-02, T-01/T-02):* setiap kartu berisi lencana prioritas, lencana status, nomor laporan utama kejadian (`LA-xxxx`, NFR-10), dan "Ditugaskan {waktu}" dengan format `17 Nov 2026 · 10.02 WIB`. Waktu itu adalah waktu Penugasan (Petugas Polres, personel Polsek) atau waktu Disposisi (Petugas Instansi) bagi Petugas tersebut. Kartu **tidak** memuat judul, jarak, atau hitungan (`Angka/Stat`). Kartu diurutkan menurut waktu ditugaskan, terbaru di atas. Seluruh kartu dapat diketuk (langkah 3).
  *Satu kartu per kejadian (clarify 2026-12-02 sesi 2, T-13):* setiap kejadian tampil **satu kali** di Daftar Tugas. Bila personel Polsek punya penugasan (BR-10) dan disposisi (BR-11) pada kejadian yang sama, "Ditugaskan {waktu}" dan urutan memakai waktu **paling awal**, yaitu waktu penugasan oleh Admin Polsek.
  *Pemuatan ulang (clarify 2026-12-02, T-05):* daftar diminta dari API setiap tab Tugas dibuka (termasuk saat tiba di Daftar Tugas setelah masuk) dan saat Petugas menarik daftar ke bawah (tarik-untuk-segarkan). Kembali dari detail kejadian **tidak** memuat ulang; posisi gulir tetap. Bila tarik-untuk-segarkan gagal, berlaku 2b.
  *Rincian (clarify 2026-12-02, T-07/T-08):* setiap kejadian yang **pernah** ditugaskan atau didisposisikan kepada Petugas tetap tampil di Daftar Tugas, apa pun statusnya, termasuk Pemadaman Selesai, Ditutup, dan Ditolak. Kejadian yang penugasan personel Polseknya ditarik tetap tampil dengan status **Ditolak**; mengetuknya membuka P2t (alternatif 4c).
- *Langkah 2 dan 4:* label status di layar mengikuti `docs/design.md` §2.3 (Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, Ditolak). Prioritas berlabel **Darurat** atau **Tidak Darurat** (BR-08) dengan Lencana Prioritas `docs/design.md` §7.4a. Status dan prioritas melekat pada Kejadian (domain model).
  *Rincian (clarify 2026-12-02 sesi 2, T-06):* bila prioritas kejadian belum ditetapkan (Kejadian 0..1 Prioritas), lencana prioritas **tidak ditampilkan** di kartu maupun detail; lencana status dan bagian lain tetap tampil. Lencana prioritas muncul setelah API mengirim prioritas.
- *Langkah 4:* "riwayat" adalah riwayat status kejadian beserta waktu perubahannya (domain model: Kejadian 1 — 1..\* Riwayat Status).
  *Rincian (clarify 2026-12-02, T-09/T-11):* foto, keterangan, tanggal lapor, dan lokasi diambil dari **laporan utama** kejadian saja; laporan ganda tidak ditampilkan. Isi detail:
  1. lencana prioritas, lencana status, dan nomor laporan utama `LA-xxxx`;
  2. foto laporan utama (satu foto, tanpa penanda urutan; clarify 2026-12-02);
  3. keterangan (bila ada) dan tanggal lapor (`17 Nov 2026 · 10.02 WIB`);
  4. lokasi berupa koordinat (lintang, bujur) dan akurasi, beserta peta mini yang menandai titik laporan utama. Bila peta mini gagal dimuat, area peta diganti "Peta tidak dapat dimuat."; koordinat, akurasi, bagian lain, dan Buka peta tetap tersedia;
  5. **Riwayat Status** berupa linimasa seperti UC-05: tahap yang sudah terjadi berisi label status dan tanggal-waktunya saja, tanpa nama pengubah; status terkini ditandai aktif; tahap berikutnya pada urutan Diterima → Terverifikasi → Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai → Ditutup tampil redup tanpa tanggal; pada status akhir (Ditutup atau Ditolak) tidak ada tahap redup.
- *Langkah 4:* layar detail ditentukan peran: Petugas Polres → P2 Detail Kejadian (Petugas Polres), Petugas Instansi → P2i Detail Kejadian (Petugas Instansi), penugasan ditarik → P2t Penugasan Ditarik (alternatif 4a–4c). Notifikasi Petugas dari UC-07 membuka layar yang sama (clarify UC-07 T-08).
- *Langkah 5:* lokasi yang dibuka adalah koordinat kejadian (kriteria penerimaan UC-08 v0.7), yaitu koordinat **laporan utama** (clarify 2026-12-02, T-09).
### Alur alternatif (*rainy day*)

- **2a.** Belum ada kejadian yang ditugaskan atau didisposisikan: Daftar Tugas menampilkan "Belum ada tugas." *(clarify 2026-12-02, T-03)*
- **2b.** Daftar gagal dimuat karena jaringan tidak tersedia (tidak terhubung, gagal terhubung ke API, atau batas waktu habis) atau galat server/respons tak terduga: Daftar Tugas menampilkan "Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi** yang meminta ulang daftar (langkah 2). Tidak ada salinan daftar lama yang ditampilkan. *(clarify 2026-12-02, T-04)*
- **4a.** Petugas Polres yang ditugaskan: detail menampilkan tombol perubahan status (lanjut ke UC-09).
  *Rujukan:* BR-06 dan FR-21/FR-22 (UC-09): hanya Petugas Polres yang ditugaskan yang mengubah status; urutan tombol dan penyembunyiannya pada status akhir diatur dan diuji di UC-09.
  *Rincian (clarify 2026-12-02 sesi 2, T-12):* **sampai UC-09 selesai**, P2 tampil **tanpa** tombol perubahan status; isinya sama dengan P2i (langkah 4 dan Buka peta). Tidak ada tombol nonaktif atau tombol sementara. Tombol 4a ditambahkan bersama perilakunya di UC-09, dan skenario 4a (US5) diuji di BBT UC-09.
- **4b.** Petugas Instansi (termasuk personel Polsek): detail tanpa tombol ubah status atau konfirmasi.
  *Rujukan:* FR-24, BR-06, BR-18.
- **4c.** Penugasan personel Polsek ditarik karena laporan ditolak: detail menampilkan pesan penarikan.
  *Rujukan:* BR-10 (personel Polsek ditarik bila laporan ditolak); layar P2t Penugasan Ditarik.
  *Rincian (clarify 2026-12-02, T-08):* P2t dibuka saat personel Polsek memilih kejadian itu dari Daftar Tugas (langkah 3; kejadian tampil berstatus Ditolak) dan saat mengetuk notifikasi penarikan (UC-07 1c).
  *Isi P2t (clarify 2026-12-02, T-08):* di bawah lencana prioritas, lencana status (Ditolak), dan nomor laporan utama tampil Kotak Info "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." Di bawahnya tampil isi detail P2i lengkap (langkah 4, termasuk linimasa) **dan** Buka peta (langkah 5). Tidak ada tombol ubah status atau konfirmasi (4b).
- **4d.** Detail gagal dimuat karena sebab yang sama dengan 2b: layar detail menampilkan "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi** yang meminta ulang detail (langkah 3–4). Tidak ada salinan detail lama. *(clarify 2026-12-02, T-04)*
- **5a.** Tidak ada aplikasi peta di perangkat yang dapat membuka koordinat: lokasi dibuka di **peta web melalui peramban** pada koordinat laporan utama yang sama. Bila peramban pun tidak dapat dibuka, layar detail menampilkan pesan "Lokasi tidak dapat dibuka di aplikasi peta."; detail (termasuk koordinat) tetap tampil. *(clarify 2026-12-02 sesi 2, T-10)*
- **\*a.** *(rujukan UC-02, bukan perilaku baru)* API menjawab 401 karena sesi kedaluwarsa saat meminta daftar atau detail: berlaku alur \*a UC-02 ("Sesi Anda telah berakhir. Silakan masuk kembali.", token dihapus, kembali ke layar Masuk).

> Kalimat alur utama, alternatif 4a–4c, dan pascakondisi sama persis dengan `UC-08.md` v0.7. Alternatif 2a, 2b, 4d, 5a dan semua *Rincian* bertanda *clarify* ditambahkan lewat clarify 2026-12-02 (sesi 1 dan 2). \*a adalah rujukan UC-02. Semua temuan `robustness-notes.md` §3 (T-01–T-13) sudah terjawab; tidak ada perilaku lain yang ditebak. Prasyarat/pascakondisi dikoreksi lewat clarify 2026-12-13.

### Pascakondisi

Detail kejadian tampil beserta lokasinya, dan lokasi dapat dibuka di aplikasi peta.

### Aturan bisnis dan kebutuhan

- **FR-20**: Petugas dapat melihat daftar dan detail kejadian yang ditugaskan atau didisposisikan kepadanya (foto, lokasi, keterangan, prioritas, status, riwayat), lalu membuka lokasinya pada aplikasi peta sebagai panduan menuju lokasi.
- **FR-24**: Aplikasi tidak menampilkan tindakan perubahan status atau tombol konfirmasi kepada Petugas Instansi.
- **BR-10**: Jika prioritas Darurat, Admin Polsek dapat menugaskan personel Polsek ke lokasi sebelum verifikasi. Jika laporan kemudian ditolak, personel Polsek ditarik. Jika laporan diverifikasi, personel Polsek ikut memadamkan api bersama Petugas Polres dan instansi; yang belum di lokasi menuju lokasi.
- **BR-11**: Setelah Verified, Admin Polres selalu mendisposisikan kejadian kepada seluruh Petugas Instansi (termasuk personel Polsek) dan menugaskan Petugas Polres sehingga status menjadi Assigned.
- **BR-18**: Petugas Instansi tidak memiliki tindakan konfirmasi (misalnya "menuju lokasi" atau "sudah di lokasi") pada versi ini.
- **BR-06** *(rujukan)*: In Progress dan Resolved hanya diubah oleh Petugas Polres yang ditugaskan; Petugas Instansi tidak mengubah status (dasar 4a dan 4b).
- **BR-08** *(rujukan)*: prioritas Darurat atau Tidak Darurat ditetapkan Admin Polsek dan tidak mengubah status.
- **NFR-02**: penugasan, disposisi, penarikan, status, dan prioritas ditentukan API dan admin web; aplikasi hanya menampilkan.
- **NFR-08**: teks antarmuka berbahasa Indonesia; nilai status di kode berbahasa Inggris.

## Clarifications

### Session 2026-12-02

- Q: Kejadian mana saja yang tetap tampil di Daftar Tugas setelah penanganannya berakhir (Pemadaman Selesai, Ditutup, Ditolak), termasuk kejadian yang penugasan personel Polseknya ditarik? (T-07, T-08) → A: Semua kejadian yang pernah ditugaskan atau didisposisikan tetap tampil, apa pun statusnya. Kejadian yang penugasannya ditarik tampil dengan status Ditolak, dan mengetuknya membuka P2t.
- Q: Apa yang tampil di Daftar Tugas bila Petugas belum punya kejadian, apa yang tampil bila daftar atau detail gagal dimuat (jaringan, batas waktu, galat server), dan kapan daftar diminta ulang dari API? (T-03, T-04, T-05) → A: Pola UC-05/UC-07. Kosong (2a): "Belum ada tugas." Daftar gagal (2b): "Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi. Detail gagal (4d): "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi. Tanpa salinan data lama. Daftar diminta ulang setiap tab Tugas dibuka dan saat tarik-untuk-segarkan; kembali dari detail tidak memuat ulang.
- Q: Apa saja isi setiap kartu kejadian di Daftar Tugas selain label status dan prioritas, dan bagaimana kartu diurutkan? (T-01, T-02) → A: Kartu berisi lencana prioritas, lencana status, nomor laporan utama `LA-xxxx`, dan "Ditugaskan {waktu}" (format `17 Nov 2026 · 10.02 WIB`, waktu penugasan atau disposisi). Tanpa judul, jarak, dan hitungan. Urutan: waktu ditugaskan, terbaru di atas.
- Q: Data apa yang ditampilkan di detail kejadian bila kejadian berisi laporan utama dan laporan ganda, bagaimana lokasi dan foto ditampilkan, dan apa bentuk riwayatnya? (T-09, T-11) → A: Data laporan utama saja: foto (> 1 dapat digeser, "1 / N"), keterangan (bila ada), tanggal lapor, lokasi koordinat + akurasi dengan peta mini bertanda titik (gagal: "Peta tidak dapat dimuat.", bagian lain tetap). Buka peta memakai koordinat laporan utama. Riwayat memakai linimasa UC-05 (label + tanggal-waktu, tanpa nama pengubah, tahap berikutnya redup). Laporan ganda tidak ditampilkan.
- Q: Apa isi layar P2t Penugasan Ditarik: pesan apa yang tampil, dan apakah data kejadian serta tombol Buka peta tetap ada? (T-08) → A: Kotak Info "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." di bawah lencana dan nomor, lalu isi detail P2i lengkap termasuk Buka peta; tanpa tombol ubah status atau konfirmasi.

### Session 2026-12-02 (sesi 2)

- Q: Selama UC-09 (memperbarui status) belum dibuat, apa yang tampil di detail kejadian Petugas Polres (P2) sebagai pengganti tombol perubahan status? (T-12) → A: Sampai UC-09 selesai, P2 tampil tanpa tombol perubahan status (isinya sama dengan P2i). Tombol 4a ditambahkan dan diuji di UC-09; US5 UC-08 diuji ulang di BBT UC-09.
- Q: Apa yang tampil pada lencana prioritas, di kartu maupun di detail, bila Admin Polsek belum menetapkan prioritas untuk kejadian itu? (T-06) → A: Lencana prioritas tidak ditampilkan di kartu dan detail selama prioritas belum ditetapkan; lencana status dan bagian lain tetap tampil.
- Q: Apa yang terjadi bila Petugas menekan Buka peta, tetapi di perangkatnya tidak ada aplikasi peta yang bisa membuka koordinat? (T-10) → A: Lokasi dibuka di peta web melalui peramban pada koordinat yang sama. Bila peramban pun tidak dapat dibuka, tampil pesan "Lokasi tidak dapat dibuka di aplikasi peta." dan detail tetap tampil.
- Q: Bila personel Polsek lebih dulu ditugaskan Admin Polsek pada kejadian darurat, lalu kejadian yang sama didisposisikan kepada seluruh Petugas Instansi, apakah kejadian itu tampil sebagai satu kartu atau dua, dan waktu mana yang ditampilkan sebagai "Ditugaskan {waktu}"? (T-13) → A: Satu kartu per kejadian. "Ditugaskan {waktu}" memakai waktu paling awal (penugasan oleh Admin Polsek); urutan daftar memakai waktu yang sama.

### Session 2026-12-02 (sesi 3)

- Q: Apakah Detail Laporan / Detail Kejadian menampilkan lebih dari satu foto? → A: Tidak. Satu laporan berisi satu foto (UC-03 rincian langkah 2; API web menyimpan satu foto per laporan). Foto ditampilkan tunggal, tanpa geser dan tanpa penanda "1 / N". Menggantikan jawaban T-09 tentang foto > 1. (keputusan peneliti)

### Session 2026-12-13 (koreksi teks prasyarat/pascakondisi)

- Alasan: Pascakondisi "mengetahui" tidak dapat diamati. Kalimat lama berasal dari `UC-08.md` v0.7. Perilaku aplikasi, kode, dan skenario penerimaan tidak berubah.
- Q: Apakah kalimat pascakondisi perlu dikoreksi? → A: Ya. Pascakondisi menjadi "Detail kejadian tampil beserta lokasinya, dan lokasi dapat dibuka di aplikasi peta."

## User Scenarios & Testing *(mandatory)*

> Data uji disiapkan lewat API tiruan atau aplikasi web admin. "K-1", "K-2" adalah kejadian contoh. Kondisi batas ditandai *(batas)*.

### User Story 1 - Melihat daftar kejadian yang ditugaskan (Priority: P1)

Petugas membuka tab Tugas, lalu aplikasi menampilkan kejadian yang ditugaskan atau didisposisikan kepadanya beserta status dan prioritasnya.

**Why this priority**: FR-20 dan pintu masuk semua cerita lain; tanpa daftar, petugas tidak tahu kejadian yang harus ditangani.

**Independent Test**: Masuk sebagai Petugas Polres yang ditugaskan pada dua kejadian, tekan tab Tugas, periksa isi daftar. Ulangi dengan akun Petugas Instansi dan personel Polsek.

**Acceptance Scenarios**:

1. **Given** Petugas Polres P ditugaskan Admin Polres pada K-1 dan K-2, **When** P menekan tab Tugas, **Then** layar Daftar Tugas menampilkan tepat K-1 dan K-2, masing-masing dengan label status dan label prioritas. *(langkah 1–2; FR-20; BR-11)*
2. **Given** Petugas Polres P ditugaskan pada K-1 dan Petugas Polres Q ditugaskan pada K-2, **When** P membuka tab Tugas, **Then** hanya K-1 yang tampil; K-2 tidak tampil. *(langkah 2 "kepadanya")*
3. **Given** K-1 sudah Terverifikasi dan didisposisikan, **When** dua Petugas Instansi dari instansi berbeda (mis. Damkar dan BPBD) masing-masing membuka tab Tugas, **Then** K-1 tampil pada daftar keduanya. *(langkah 2; BR-11 "seluruh Petugas Instansi")*
4. **Given** K-1 berprioritas Darurat dan masih berstatus Diterima, dan personel Polsek S ditugaskan Admin Polsek pada K-1, **When** S membuka tab Tugas, **Then** K-1 tampil dengan label status "Diterima" dan label prioritas "Darurat". *(langkah 2; BR-10 sebelum verifikasi)* *(batas: kejadian yang belum diverifikasi)*
5. **Given** skenario 4, **When** Petugas Instansi lain yang bukan personel Polsek yang ditugaskan (mis. Damkar) membuka tab Tugas, **Then** K-1 tidak tampil karena belum didisposisikan. *(langkah 2; BR-10, BR-11)*
6. **Given** Petugas punya tepat satu kejadian di daftarnya, **When** tab Tugas dibuka, **Then** daftar berisi tepat satu kejadian dengan status dan prioritasnya. *(batas: satu entri)*
7. **Given** kejadian di daftar memiliki prioritas Darurat dan Tidak Darurat, **When** daftar tampil, **Then** setiap kejadian menampilkan label prioritas yang sesuai dengan data API ("Darurat" atau "Tidak Darurat"). *(langkah 2; BR-08)*
   - *7a (clarify T-06):* **Given** K-4 sudah didisposisikan tetapi prioritasnya belum ditetapkan, **When** Daftar Tugas tampil dan detail K-4 dibuka, **Then** kartu dan detail K-4 tidak menampilkan lencana prioritas, sedangkan lencana status, nomor laporan, dan bagian lain tetap tampil. *(batas: prioritas kosong)*
8. **Given** daftar Petugas berisi kejadian dengan setiap nilai status yang dikirim API, **When** daftar tampil, **Then** setiap kejadian menampilkan label status Indonesia sesuai `docs/design.md` §2.3 (mis. `in_progress` → "Pemadaman Berlangsung"), bukan nilai Inggris. *(langkah 2; NFR-08)*
9. **Given** Petugas berada di layar Notifikasi (UC-07), **When** ia menekan tab Tugas, **Then** layar Daftar Tugas terbuka dan daftar kejadian tampil. *(langkah 1; UC-07 T-12)*
10. **Given** Petugas Polres P ditugaskan pada K-1 (Pemadaman Berlangsung), K-2 (Pemadaman Selesai), dan K-3 (Ditutup), **When** P membuka tab Tugas, **Then** ketiga kejadian tampil dengan label statusnya masing-masing. *(langkah 2; clarify T-07)* *(batas: status akhir tetap tampil)*
11. **Given** personel Polsek S ditugaskan pada K-1 darurat, lalu K-1 ditolak dan penugasan S ditarik, **When** S membuka tab Tugas, **Then** K-1 tetap tampil dengan label status "Ditolak". *(langkah 2; clarify T-07/T-08)*
12. **Given** Petugas Polres P ditugaskan pada K-1 yang laporan utamanya LA-0012 pada 17 Nov 2026 10.02 WIB, **When** Daftar Tugas tampil, **Then** kartu K-1 berisi lencana prioritas, lencana status, "LA-0012", dan "Ditugaskan 17 Nov 2026 · 10.02 WIB", tanpa judul, jarak, atau hitungan. *(clarify T-01)*
13. **Given** P ditugaskan pada K-1 (16 Nov 2026 08.00), K-2 (17 Nov 2026 10.02), dan K-3 (17 Nov 2026 09.15), **When** Daftar Tugas tampil, **Then** urutannya K-2, K-3, K-1. *(clarify T-02)* *(batas: dua penugasan pada hari yang sama)*
14. **Given** Petugas Instansi menerima disposisi K-1 pada 18 Nov 2026 07.30, **When** Daftar Tugas tampil, **Then** kartu K-1 menampilkan "Ditugaskan 18 Nov 2026 · 07.30 WIB" (waktu disposisi). *(clarify T-01)*
15. **Given** personel Polsek S ditugaskan Admin Polsek pada K-1 darurat pada 18 Nov 2026 06.10, lalu K-1 diverifikasi dan didisposisikan pada 18 Nov 2026 07.30, **When** S membuka Daftar Tugas, **Then** K-1 tampil **satu kali** dengan "Ditugaskan 18 Nov 2026 · 06.10 WIB", dan urutannya memakai 06.10. *(clarify T-13)* *(batas: penugasan + disposisi pada kejadian yang sama)*

---

### User Story 2 - Melihat detail kejadian (Priority: P1)

Petugas memilih satu kejadian dari daftar, lalu aplikasi menampilkan foto, keterangan, lokasi, prioritas, status, dan riwayatnya.

**Why this priority**: FR-20; detail memberi bekal petugas sebelum menuju lokasi.

**Independent Test**: Dari Daftar Tugas, ketuk K-1 dan bandingkan isi detail dengan data K-1 di API tiruan.

**Acceptance Scenarios**:

1. **Given** Daftar Tugas menampilkan K-1, **When** Petugas mengetuk K-1, **Then** layar detail K-1 terbuka berisi foto, keterangan, lokasi, prioritas, status, dan riwayat K-1. *(langkah 3–4; FR-20)*
2. **Given** daftar berisi K-1 dan K-2, **When** Petugas mengetuk K-2, **Then** detail yang tampil adalah K-2, bukan K-1. *(langkah 3; batas: kejadian tidak tertukar)*
3. **Given** K-1 baru memiliki satu entri riwayat (Diterima), **When** detail dibuka oleh personel Polsek yang ditugaskan, **Then** riwayat berisi satu entri "Diterima" beserta waktunya. *(langkah 4)* *(batas: riwayat minimum)*
4. **Given** K-1 sudah melalui Diterima → Terverifikasi → Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai → Ditutup, **When** detail dibuka, **Then** riwayat memuat keenam status itu masing-masing dengan waktunya. *(langkah 4)* *(batas: riwayat penuh)*
5. **Given** keterangan K-1 kosong, **When** detail dibuka, **Then** foto, lokasi, prioritas, status, dan riwayat tetap tampil. *(langkah 4)* *(batas: keterangan 0 karakter)*
6. **Given** keterangan K-1 berisi 300 karakter, **When** detail dibuka, **Then** seluruh 300 karakter tampil tanpa terpotong. *(langkah 4)* *(batas: keterangan maksimum UC-03)*
7. **Given** detail K-1 terbuka, **When** dibandingkan dengan Daftar Tugas, **Then** label status dan prioritas di detail sama dengan di daftar. *(langkah 2 dan 4)*
8. **Given** K-1 berisi laporan utama LA-0012 (foto F1, keterangan "Asap tebal") dan laporan ganda LA-0015 (foto F2, keterangan lain), **When** detail K-1 dibuka, **Then** hanya foto F1, keterangan "Asap tebal", dan lokasi LA-0012 yang tampil; data LA-0015 tidak tampil. *(clarify T-09)*
9. **Given** laporan utama K-1, **When** detail dibuka, **Then** satu foto laporan utama tampil tanpa penanda urutan dan tidak dapat digeser. *(clarify 2026-12-02, menggantikan T-09 foto > 1)*
10. **Given** detail K-1 terbuka dan peta mini gagal dimuat, **When** detail tampil, **Then** area peta berisi "Peta tidak dapat dimuat.", sedangkan koordinat, akurasi, bagian lain, dan Buka peta tetap tersedia. *(clarify T-09)*
11. **Given** K-1 berstatus Petugas Ditugaskan, **When** riwayat tampil, **Then** Diterima, Terverifikasi, dan Petugas Ditugaskan berisi label + tanggal-waktu tanpa nama pengubah, Petugas Ditugaskan ditandai aktif, dan Pemadaman Berlangsung, Pemadaman Selesai, Ditutup tampil redup tanpa tanggal. *(clarify T-11)*
12. **Given** K-1 berstatus Ditolak (Diterima → Ditolak), **When** riwayat tampil, **Then** tidak ada tahap redup. *(clarify T-11)* *(batas: status akhir)*

---

### User Story 3 - Membuka lokasi di aplikasi peta (Priority: P1)

Dari detail kejadian, Petugas menekan Buka peta dan aplikasi peta di perangkat terbuka pada koordinat kejadian sebagai panduan menuju lokasi.

**Why this priority**: FR-20 "panduan menuju lokasi"; kriteria penerimaan UC-08.

**Independent Test**: Buka detail K-1 dengan koordinat yang diketahui, tekan Buka peta, periksa titik pada aplikasi peta.

**Acceptance Scenarios**:

1. **Given** detail K-1 (Petugas Polres) terbuka dan K-1 berkoordinat lintang 0,0412, bujur 110,9874, **When** Petugas menekan Buka peta, **Then** aplikasi peta di perangkat terbuka dengan penanda pada koordinat 0,0412, 110,9874. *(langkah 5; kriteria penerimaan UC-08)*
2. **Given** detail K-1 terbuka oleh Petugas Instansi, **When** ia menekan Buka peta, **Then** aplikasi peta terbuka pada koordinat K-1. *(langkah 5 berlaku untuk semua Petugas)*
3. **Given** kejadian berkoordinat lintang negatif (mis. −0,1205, 110,8501; wilayah Sekadau dilalui garis khatulistiwa), **When** Buka peta ditekan, **Then** penanda berada di selatan khatulistiwa pada koordinat itu, bukan di utara. *(langkah 5)* *(batas: tanda lintang)*
4. **Given** aplikasi peta sudah dibuka dari detail K-1, **When** Petugas kembali ke Lapor Api, **Then** detail K-1 masih tampil. *(langkah 5 "dapat"; Buka peta tidak menutup detail)*
5. **Given** perangkat tanpa aplikasi peta (aplikasi peta dicopot/dinonaktifkan) dan detail K-1 terbuka, **When** Petugas menekan Buka peta, **Then** peta web terbuka di peramban dengan penanda pada koordinat laporan utama K-1. *(5a; clarify T-10)*
6. **Given** perangkat tanpa aplikasi peta maupun peramban yang dapat dibuka, **When** Petugas menekan Buka peta, **Then** tampil "Lokasi tidak dapat dibuka di aplikasi peta." dan detail K-1, termasuk koordinat, tetap tampil. *(5a; clarify T-10)* *(batas: tidak ada cadangan)*

---

### User Story 4 - Petugas Instansi tanpa tombol ubah status atau konfirmasi (Priority: P1)

Petugas Instansi, termasuk personel Polsek, hanya melihat detail dan lokasi kejadian; tidak ada tombol ubah status maupun tombol konfirmasi.

**Why this priority**: FR-24, BR-06, BR-18; kriteria penerimaan UC-08 "Petugas Instansi tidak melihat tombol ubah status".

**Independent Test**: Buka detail kejadian yang sama dengan akun Damkar, personel Polsek, dan Petugas Polres yang ditugaskan; bandingkan tombol yang tampil.

**Acceptance Scenarios**:

1. **Given** Petugas Instansi (Damkar) membuka detail K-1 berstatus Petugas Ditugaskan, **When** detail tampil (layar P2i), **Then** tidak ada tombol ubah status dan tidak ada tombol konfirmasi; tersedia Buka peta. *(4b; FR-24, BR-18)*
2. **Given** personel Polsek yang ditugaskan membuka detail K-1, **When** detail tampil, **Then** tidak ada tombol ubah status dan tidak ada tombol konfirmasi. *(4b "termasuk personel Polsek")*
3. **Given** kejadian dengan setiap status dari Diterima sampai Ditutup, **When** Petugas Instansi membuka detailnya, **Then** pada status mana pun tidak pernah tampil tombol ubah status atau konfirmasi. *(4b)* *(batas: semua status)*
4. *(diuji di BBT UC-09, clarify T-12)* **Given** K-1 berstatus Petugas Ditugaskan dan UC-09 sudah selesai, **When** Petugas Polres yang ditugaskan dan Petugas Instansi membuka detail K-1, **Then** hanya layar Petugas Polres (P2) yang memuat tombol perubahan status. *(4a dibanding 4b)*

---

### User Story 5 - Petugas Polres melihat tombol perubahan status (Priority: P2)

Petugas Polres yang ditugaskan melihat tombol perubahan status pada detail kejadian; perilaku tombol dilanjutkan di UC-09.

**Why this priority**: 4a menghubungkan UC-08 ke UC-09; isi dan aturan tombol diuji di UC-09. Sampai UC-09 selesai, hanya skenario 3 yang diuji di BBT UC-08; skenario 1–2 diuji di BBT UC-09 (clarify T-12).

**Independent Test**: Masuk sebagai Petugas Polres yang ditugaskan pada K-1 berstatus Petugas Ditugaskan, buka detail.

**Acceptance Scenarios**:

1. *(diuji di BBT UC-09)* **Given** UC-09 sudah selesai dan Petugas Polres P ditugaskan pada K-1 berstatus Petugas Ditugaskan, **When** P membuka detail K-1, **Then** layar P2 menampilkan tombol perubahan status bersama foto, keterangan, lokasi, prioritas, status, riwayat, dan Buka peta. *(langkah 4–5; 4a)*
2. *(diuji di BBT UC-09)* **Given** skenario 1, **When** P menekan tombol perubahan status, **Then** alur berlanjut ke UC-09. *(4a "lanjut ke UC-09")*
3. **Given** UC-09 belum dibuat dan Petugas Polres P ditugaskan pada K-1, **When** P membuka detail K-1, **Then** layar P2 menampilkan foto, keterangan, lokasi, prioritas, status, riwayat, dan Buka peta, **tanpa** tombol perubahan status (aktif, nonaktif, maupun sementara). *(clarify T-12)*

---

### User Story 6 - Penugasan personel Polsek ditarik (Priority: P2)

Personel Polsek yang penugasannya ditarik karena laporan ditolak melihat pesan penarikan saat membuka kejadian itu.

**Why this priority**: BR-10; memberi tahu personel Polsek bahwa ia tidak perlu lagi menuju lokasi.

**Independent Test**: Tugaskan personel Polsek S pada K-1 darurat, lalu tolak K-1 di web admin sehingga penugasan S ditarik; S membuka K-1.

**Acceptance Scenarios**:

1. **Given** personel Polsek S ditugaskan pada K-1 darurat, lalu K-1 ditolak dan penugasan S ditarik, **When** S mengetuk K-1 (berlabel "Ditolak") di Daftar Tugas, **Then** layar P2t Penugasan Ditarik menampilkan Kotak Info "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." di bawah lencana dan nomor laporan utama. *(langkah 3; 4c; BR-10; clarify T-08)*
2. **Given** skenario 1, **When** layar penarikan tampil, **Then** foto, keterangan, lokasi, prioritas, status Ditolak, riwayat, dan Buka peta tetap tampil, dan tidak ada tombol ubah status atau konfirmasi. *(4b, FR-24; clarify T-08)*
3. **Given** personel Polsek S ditugaskan pada K-1 dan K-2, dan hanya penugasan K-1 yang ditarik, **When** S membuka K-2, **Then** detail K-2 tampil seperti biasa (P2i) tanpa pesan penarikan. *(4c hanya untuk penugasan yang ditarik)* *(batas: penarikan tidak menular)*
4. **Given** notifikasi penarikan K-1 diterima S (UC-07 1c), **When** S mengetuknya, **Then** layar P2t untuk K-1 terbuka. *(UC-07 langkah 4, clarify UC-07 T-08; diuji ulang di BBT UC-08)*

---

### User Story 7 - Sesi berakhir saat melihat tugas (Priority: P3)

Bila sesi kedaluwarsa saat aplikasi meminta daftar atau detail, berlaku alur \*a UC-02.

**Why this priority**: rujukan UC-02, bukan perilaku baru; menjaga data penugasan tidak tampil tanpa sesi sah.

**Independent Test**: Buat token Petugas kedaluwarsa di API tiruan, lalu buka tab Tugas dan detail kejadian.

**Acceptance Scenarios**:

1. **Given** token Petugas sudah kedaluwarsa, **When** tab Tugas dibuka dan API menjawab 401, **Then** tampil "Sesi Anda telah berakhir. Silakan masuk kembali." dan layar Masuk terbuka. *(\*a UC-02)*
2. **Given** token kedaluwarsa saat Petugas mengetuk kejadian, **When** API menjawab 401 untuk detail, **Then** berlaku hal yang sama dengan skenario 1. *(\*a UC-02)*

---

### User Story 8 - Daftar kosong, gagal memuat, dan pemuatan ulang (Priority: P2)

Bila Petugas belum punya tugas, atau daftar/detail gagal dimuat, aplikasi menampilkan pesan yang jelas dan cara mencoba lagi. Daftar selalu diminta dari API saat tab Tugas dibuka dan saat ditarik ke bawah.

**Why this priority**: sinyal di wilayah Sekadau sering lemah; tanpa ini Petugas melihat layar kosong yang menyesatkan (clarify T-03, T-04, T-05).

**Independent Test**: Dengan API tiruan, kosongkan daftar, putus jaringan, dan ubah data di antara pembukaan tab.

**Acceptance Scenarios**:

1. **Given** Petugas belum punya kejadian yang ditugaskan atau didisposisikan, **When** tab Tugas dibuka, **Then** Daftar Tugas menampilkan "Belum ada tugas." *(2a)* *(batas: nol entri)*
2. **Given** jaringan perangkat mati, **When** tab Tugas dibuka, **Then** tampil "Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi, tanpa kartu kejadian. *(2b)*
3. **Given** skenario 2, **When** jaringan dinyalakan dan Coba Lagi ditekan, **Then** daftar kejadian tampil. *(2b)*
4. **Given** API menjawab galat server (5xx) atau tidak menjawab sampai batas waktu, **When** daftar diminta, **Then** pesan 2b tampil. *(2b)*
5. **Given** daftar pernah tampil, lalu jaringan mati, **When** Petugas menarik daftar ke bawah, **Then** pesan 2b tampil dan kartu lama tidak ditampilkan. *(2b; T-05)*
6. **Given** daftar tampil dan jaringan mati, **When** Petugas mengetuk K-1, **Then** layar detail menampilkan "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi; setelah jaringan pulih dan Coba Lagi ditekan, detail K-1 tampil. *(4d)*
7. **Given** Daftar Tugas tampil, lalu Admin menugaskan Petugas pada K-9 di web, **When** Petugas membuka tab Notifikasi lalu kembali ke tab Tugas, **Then** K-9 tampil. *(T-05: tab Tugas dibuka)*
8. **Given** skenario 7 tetapi Petugas tetap di Daftar Tugas, **When** ia menarik daftar ke bawah, **Then** K-9 tampil. *(T-05: tarik-untuk-segarkan)*
9. **Given** Petugas sudah menggulir daftar lalu membuka detail K-5, **When** ia kembali ke Daftar Tugas, **Then** daftar tidak dimuat ulang dan posisi gulir sama seperti sebelumnya. *(T-05)*

---

### Edge Cases

- **Kejadian sebelum verifikasi** (Diterima, prioritas Darurat) hanya tampil bagi personel Polsek yang ditugaskan, tidak bagi Petugas Instansi lain (US1-4, US1-5; BR-10, BR-11).
- **Satu entri** di daftar dan **riwayat minimum/penuh** di detail (US1-6, US2-3, US2-4).
- **Keterangan 0 dan 300 karakter** (US2-5, US2-6).
- **Lintang negatif** di sekitar khatulistiwa (US3-3).
- **Tombol ubah status/konfirmasi** tidak pernah tampil bagi Petugas Instansi pada status apa pun (US4-3).
- **Penarikan hanya untuk penugasan yang ditarik** (US6-3).
- **Nol entri, gagal memuat, pemuatan ulang** (US8; clarify T-03–T-05): "Belum ada tugas."; pesan 2b/4d + Coba Lagi tanpa data lama; muat ulang saat tab dibuka dan tarik-untuk-segarkan, tidak saat kembali dari detail.
- **Status akhir tetap di daftar:** Pemadaman Selesai, Ditutup, Ditolak, dan penugasan ditarik tetap tampil (US1-10, US1-11; clarify T-07).
- **Prioritas kosong:** lencana prioritas disembunyikan, bagian lain tetap (US1-7a; clarify T-06).
- **Penugasan + disposisi pada kejadian yang sama:** satu kartu, waktu paling awal (US1-15; clarify T-13).
- **Tanpa aplikasi peta:** peta web di peramban; tanpa peramban: "Lokasi tidak dapat dibuka di aplikasi peta." (US3-5, US3-6; clarify T-10).
- **Sebelum UC-09 dibuat:** P2 tanpa tombol perubahan status dalam bentuk apa pun (US5-3; clarify T-12).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Aplikasi MUST membuka layar Daftar Tugas (P1) ketika Petugas menekan tab Tugas pada navigasi bawah Petugas. *(langkah 1)*
- **FR-002**: Daftar Tugas MUST menampilkan setiap kejadian yang ditugaskan atau didisposisikan kepada Petugas yang sedang masuk, sesuai yang dikirim API, apa pun statusnya (termasuk Pemadaman Selesai, Ditutup, Ditolak, dan penugasan yang ditarik), dan tidak menampilkan kejadian lain. *(langkah 2; FR-20; BR-10, BR-11; NFR-02; clarify T-07)*
- **FR-003**: Setiap kartu kejadian pada Daftar Tugas MUST menampilkan label status (`docs/design.md` §2.3), label prioritas (Darurat atau Tidak Darurat), nomor laporan utama `LA-xxxx`, dan "Ditugaskan {waktu}" (`17 Nov 2026 · 10.02 WIB`, waktu penugasan atau disposisi), tanpa judul, jarak, atau hitungan. *(langkah 2; BR-08; NFR-08, NFR-10; clarify T-01)*
- **FR-003b**: Bila prioritas kejadian belum ditetapkan, kartu dan detail MUST NOT menampilkan lencana prioritas; bagian lain tetap tampil. *(clarify T-06)*
- **FR-003a**: Kartu di Daftar Tugas MUST diurutkan menurut waktu ditugaskan, terbaru di atas. *(clarify T-02)*
- **FR-003c**: Setiap kejadian MUST tampil satu kali di Daftar Tugas. Bila Petugas punya penugasan dan disposisi pada kejadian yang sama, waktu ditugaskan yang ditampilkan dan dipakai untuk urutan MUST waktu paling awal. *(clarify T-13)*
- **FR-004**: Petugas MUST dapat memilih satu kejadian dari Daftar Tugas untuk membuka detailnya. *(langkah 3)*
- **FR-005**: Detail kejadian MUST menampilkan foto, keterangan, tanggal lapor, dan lokasi (koordinat, akurasi, peta mini) dari **laporan utama** saja, beserta prioritas, status, nomor laporan utama, dan linimasa Riwayat Status (label + tanggal-waktu, tanpa nama pengubah, tahap berikutnya redup kecuali pada status akhir). Foto tunggal (satu laporan satu foto, clarify 2026-12-02); peta mini yang gagal diganti "Peta tidak dapat dimuat." tanpa memengaruhi bagian lain. *(langkah 4; FR-20; clarify T-09, T-11)*
- **FR-006**: Detail kejadian MUST menyediakan tindakan **Buka peta** yang membuka aplikasi peta di perangkat pada koordinat laporan utama kejadian. Bila tidak ada aplikasi peta, lokasi MUST dibuka di peta web melalui peramban; bila itu pun gagal, aplikasi MUST menampilkan "Lokasi tidak dapat dibuka di aplikasi peta." dan detail tetap tampil. *(langkah 5, 5a; kriteria penerimaan UC-08; clarify T-09, T-10)*
- **FR-007**: Bagi Petugas Polres yang ditugaskan, detail kejadian (P2) MUST menampilkan tombol perubahan status yang melanjutkan ke UC-09 **setelah UC-09 selesai**. Sebelum itu, P2 MUST NOT menampilkan tombol perubahan status dalam bentuk apa pun (aktif, nonaktif, atau sementara). *(4a; clarify T-12)*
- **FR-008**: Bagi Petugas Instansi, termasuk personel Polsek, detail kejadian (P2i) MUST NOT menampilkan tombol ubah status maupun tombol konfirmasi pada status apa pun. *(4b; FR-24; BR-18)*
- **FR-009**: Bila penugasan personel Polsek pada suatu kejadian ditarik karena laporan ditolak, membuka kejadian itu — dari Daftar Tugas maupun dari notifikasi penarikan — MUST menampilkan layar Penugasan Ditarik (P2t): Kotak Info "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." disertai isi detail P2i lengkap dan Buka peta, tanpa tombol ubah status atau konfirmasi. *(4c; BR-10; FR-24; clarify T-08)*
- **FR-009a**: Bila daftar kosong, Daftar Tugas MUST menampilkan "Belum ada tugas." *(2a; clarify T-03)*
- **FR-009b**: Bila daftar atau detail gagal dimuat (jaringan tidak tersedia, batas waktu habis, galat server/respons tak terduga), aplikasi MUST menampilkan pesan 2b atau 4d beserta tombol Coba Lagi yang meminta ulang, tanpa menampilkan salinan data lama. *(2b, 4d; clarify T-04)*
- **FR-009c**: Aplikasi MUST meminta daftar dari API setiap tab Tugas dibuka dan saat tarik-untuk-segarkan, dan MUST NOT memuat ulang saat kembali dari detail (posisi gulir tetap). *(clarify T-05)*
- **FR-010**: Bila API menjawab 401 saat meminta daftar atau detail, aplikasi MUST menjalankan alur \*a UC-02. *(rujukan UC-02)*
- **FR-011**: Ketukan notifikasi Petugas (UC-07) MUST membuka P2, P2i, atau P2t sesuai peran dan jenis peristiwa, menggantikan tujuan sementara Daftar Tugas (clarify UC-07 T-08 dan DT-1). *(rujukan UC-07; bukan perilaku baru)*

### Key Entities *(include if feature involves data)*

- **Kejadian**: tiket yang mengelompokkan satu laporan utama dan laporan ganda; memiliki Status Penanganan, Prioritas, Riwayat Status, Penugasan, dan Disposisi.
- **Penugasan**: penunjukan satu Petugas ke Kejadian — Petugas Polres oleh Admin Polres, atau personel Polsek oleh Admin Polsek (dapat ditarik, BR-10).
- **Disposisi**: penerusan Kejadian yang sudah Terverifikasi kepada seluruh Petugas Instansi (BR-11).
- **Prioritas**: Darurat atau Tidak Darurat, ditetapkan Admin Polsek (BR-08).
- **Status Penanganan** dan **Riwayat Status**: status kejadian saat ini dan catatan perubahan status beserta waktu perubahan.
- **Laporan**, **Foto**, **Lokasi**: foto, keterangan, waktu lapor, dan koordinat (lintang, bujur, akurasi) yang ditampilkan di detail diambil dari **laporan utama** kejadian; laporan ganda tidak ditampilkan (clarify T-09).
- **Petugas** (Petugas Polres, Petugas Instansi) dan **Sesi**: penentu daftar milik siapa dan layar detail mana yang dipakai.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pada BBT, 100% kejadian yang ditugaskan atau didisposisikan kepada akun uji tampil di Daftar Tugas, dan 0 kejadian milik petugas lain tampil.
- **SC-002**: Petugas dapat berpindah dari Daftar Tugas ke aplikasi peta yang menunjuk lokasi kejadian dengan paling banyak 2 ketukan (pilih kejadian, Buka peta).
- **SC-003**: Pada BBT, 0 tombol ubah status atau konfirmasi tampil bagi akun Petugas Instansi dan personel Polsek di semua status yang diuji.
- **SC-004**: Pada BBT, koordinat yang dibuka aplikasi peta sama dengan koordinat kejadian di data uji untuk 100% kasus, termasuk lintang negatif.
- **SC-005**: Semua kriteria penerimaan US1–US8 lulus Black Box Testing oleh peneliti.

## Assumptions

- Penentuan kejadian yang masuk daftar, prioritas, status, dan penarikan dilakukan API dan admin web (NFR-02); aplikasi hanya menampilkan apa yang dikirim API untuk Petugas yang sedang masuk.
- P-09 masih terbuka; asumsi sementara katalog dipakai: satu Petugas Polres per kejadian.
- Detail kejadian hanya memuat butir yang disebut langkah 4. Nomor HP pelapor dan data lain tidak ditampilkan (NFR-09; kontrak API butir 8 "tanpa data yang tidak perlu").
- Aplikasi tidak melacak atau menampilkan posisi petugas; Buka peta hanya membuka koordinat kejadian di aplikasi peta luar (NFR-04).
- Layar P2, P2i, dan P2t dipakai bersama dengan UC-07 sebagai tujuan ketukan notifikasi; isi ketiganya diatur di sini.
- Hal yang tidak dijelaskan teks UC-08 dicatat sebagai temuan di `robustness-notes.md` §3 dan sudah diselesaikan lewat `/speckit-clarify` 2026-12-02 (sesi 1 dan 2). Bentuk data (satu entri per kejadian, waktu paling awal, prioritas kosong) perlu dikonfirmasi tim web.
