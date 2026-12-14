# Feature Specification: UC-09 · Memperbarui status penanganan

**Feature Branch**: `nasidfurqon/set-status` (folder fitur: `specs/009-uc09-ubah-status`)

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "UC-09 Memperbarui status penanganan. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-09.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-21, FR-22, BR-05, BR-06 dan istilah domain model. Fokus: assigned → in_progress (tiba) → resolved (selesai), hanya Petugas Polres yang ditugaskan, maju satu tahap, 403/409, jaringan gagal. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard P2, P3, P4, P3e hanya untuk nama layar."

## Use Case UC-09 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-09 |
| **Nama** | Memperbarui status penanganan |
| **Tujuan** | Petugas Polres yang ditugaskan mencatat kemajuan penanganan kejadian: tiba di lokasi dan mulai memadamkan (Pemadaman Berlangsung), lalu pemadaman selesai (Pemadaman Selesai), sehingga status kejadian maju satu tahap sesuai urutan (FR-21, BR-05). |
| **Aktor** | Petugas Polres |
| **Pemicu** | Petugas Polres menekan **Tiba di lokasi · mulai pemadaman** pada detail kejadian (langkah 1), atau **Pemadaman selesai** bila kejadian sudah berstatus Pemadaman Berlangsung (alternatif 1b). |
| **Prasyarat** | Petugas Polres sudah masuk (UC-02), ditugaskan pada kejadian berstatus Petugas Ditugaskan (assigned), dan membuka Layar Detail Kejadian Petugas Polres (P2). |
| **Layar storyboard** | P2 Detail Kejadian (Petugas Polres), P3 Pemadaman Berlangsung, P4 Pemadaman Selesai, P3e Status Sudah Berubah |
| **Rujukan** | FR-21, FR-22 · BR-05, BR-06 (juga BR-07, BR-16, BR-17 sebagai rujukan) · NFR-02, NFR-08 |
| **Use case terkait** | UC-08 (alternatif 4a: detail kejadian Petugas Polres menampilkan tombol perubahan status dan berlanjut ke UC-09), UC-07 (notifikasi perubahan status kepada pelapor, dikirim API), UC-10 (konfirmasi pelapor setelah Pemadaman Selesai), UC-02 (alternatif 2b/5b: alur sesi berakhir) |

### Alur utama (*sunny day*)

1. Setelah tiba di lokasi, Petugas Polres menekan Tiba di lokasi · mulai pemadaman.
2. Aplikasi mengirim perubahan status in_progress ke API.
3. API menyimpan status Pemadaman Berlangsung dan memberi tahu pelapor.
4. Setelah pemadaman bersama selesai, Petugas Polres menekan Pemadaman selesai.
5. Aplikasi mengirim perubahan status resolved ke API.
6. API menyimpan status Pemadaman Selesai dan meminta konfirmasi pelapor.
7. Aplikasi menampilkan status terbaru tanpa tombol lanjutan.

**Rujukan alur utama** *(dari dokumen yang sudah ada, bukan perilaku baru)*:

- *Langkah 1 dan 1b:* tombol berada pada Layar Detail Kejadian Petugas Polres (P2), yang dibuka dari Daftar Tugas atau notifikasi (UC-08 alternatif 4a; UC-07). Tampilnya tombol mengikuti aturan **FR-22** (hanya bagi Petugas Polres yang ditugaskan dan sesuai urutan status; kriteria penerimaan UC-09): pada Petugas Ditugaskan tombolnya **Tiba di lokasi · mulai pemadaman**; pada Pemadaman Berlangsung tombolnya **Pemadaman selesai**; pada status lain tidak ada tombol perubahan status.
- *Langkah 1–2 dan 4–5 (clarify 2026-12-02, T-03):* sebelum mengirim, aplikasi menampilkan dialog konfirmasi. Langkah 1: "Tandai tiba di lokasi? Status akan menjadi Pemadaman Berlangsung dan tidak dapat dikembalikan." dengan tombol **Ya, mulai pemadaman** dan **Batal**. Langkah 4: "Nyatakan pemadaman selesai? Pelapor akan diminta mengonfirmasi. Status tidak dapat dikembalikan." dengan tombol **Ya, selesai** dan **Batal**. Perubahan dikirim (langkah 2 atau 5) hanya setelah tombol Ya ditekan; Tombol **Batal** diatur alternatif 1a/4a.
- *Langkah 2 dan 5:* status hanya maju satu tahap (BR-05). Validasi transisi dan kewenangan berada di API (NFR-02); aplikasi menampilkan hasilnya.
- *Langkah 3 dan 6:* penyimpanan status, pemberitahuan kepada pelapor, dan permintaan konfirmasi dilakukan API. Notifikasi kepada pelapor diatur UC-07 (alternatif 1a); konfirmasi pelapor dan penutupan otomatis 3 hari diatur UC-10 (BR-16).
- *Langkah 7:* "tanpa tombol lanjutan" karena Pemadaman Selesai bukan tahap yang diubah Petugas Polres; tahap berikutnya (Ditutup) diubah Warga pelapor atau otomatis oleh sistem (BR-06, BR-16). Label status mengikuti `docs/design.md` §2.3.
- *Langkah 3 dan 7 (clarify 2026-12-02, T-01/T-02):* P3 Pemadaman Berlangsung dan P4 Pemadaman Selesai adalah **layar detail kejadian Petugas Polres (P2) pada status itu**, bukan layar tersendiri; isi detail UC-08 (foto, keterangan, lokasi, prioritas, linimasa, Buka peta) tetap tampil. Setelah API menyimpan perubahan, aplikasi **tetap di layar detail** dan memuat ulang statusnya: lencana status dan linimasa Riwayat Status diperbarui, tombol berganti (Pemadaman Berlangsung → **Pemadaman selesai**; Pemadaman Selesai → tanpa tombol), dan tampil Kotak Info Sukses singkat "Status diperbarui menjadi {label status}." Pada P4 tampil Kotak Info "Menunggu konfirmasi pelapor." Membuka kejadian berstatus Pemadaman Berlangsung atau Pemadaman Selesai dari Daftar Tugas atau notifikasi membuka P2 dalam keadaan yang sama (P3/P4), tanpa Kotak Info Sukses.

### Alur alternatif (*rainy day*)

- **1a/4a.** Petugas Polres menekan **Batal** pada dialog konfirmasi: dialog tertutup tanpa mengirim apa pun, dan status kejadian tidak berubah. *(clarify 2026-12-02, T-03; dipindah dari rincian langkah 1–2 dan 4–5 lewat clarify 2026-12-14)*
  *Rincian:* layar detail tetap seperti sebelumnya; label status, linimasa, dan tombol tidak berubah.
- **1b.** Kejadian sudah berstatus Pemadaman Berlangsung saat detail dibuka (langkah 1–3 sudah dijalankan sebelumnya): tombol yang tampil adalah **Pemadaman selesai**, lalu alur berlanjut ke langkah 4. *(clarify 2026-12-14; semula ditulis di prasyarat)*

- **2a/5a.** Jaringan tidak tersedia: aplikasi menampilkan pesan; status tidak berubah sampai berhasil terkirim.
  *Rujukan:* kriteria penerimaan UC-09 "perubahan yang ditolak API tidak mengubah tampilan status".
  *Rincian (clarify 2026-12-02, T-06/T-07):* "jaringan tidak tersedia" mencakup tidak terhubung, gagal terhubung ke API, batas waktu habis, dan galat server/respons tak terduga (pola UC-05/UC-08). Aplikasi menampilkan Kotak Info Galat "Status belum terkirim. Periksa jaringan lalu coba lagi."; label status, linimasa, dan tombol tetap seperti sebelum ditekan. Pengiriman ulang **manual**: Petugas menekan tombol yang sama lagi, dialog konfirmasi (T-03) muncul kembali. Tidak ada antrean atau pengiriman otomatis di latar.
  *Rincian kiriman ulang (clarify 2026-12-14; isi P3e dari clarify 2026-12-02, T-04):* bila kiriman sebelumnya ternyata sudah tersimpan di server tetapi jawabannya tidak sampai, kiriman ulang ditolak API (409) karena status di server sudah maju. Aplikasi menampilkan layar P3e: layar detail kejadian Petugas Polres dengan Kotak Info Peringatan "Status kejadian sudah berubah. Status terbaru ditampilkan." Aplikasi memuat ulang **seluruh detail** kejadian dari API; lencana status, linimasa, dan tombol mengikuti status terbaru sesuai FR-001/FR-002 (tanpa tombol bila Pemadaman Selesai atau status akhir; Kotak Info "Menunggu konfirmasi pelapor." bila Pemadaman Selesai). Bila pemuatan ulang gagal, berlaku pesan 4d UC-08: "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi.
- *Selama mengirim (langkah 2 dan 5; clarify 2026-12-02, T-07):* tombol perubahan status nonaktif dengan indikator memuat sampai jawaban API diterima, sehingga ketukan ganda tidak mengirim permintaan kedua.
- **2b/5b.** Sesi berakhir saat mengirim perubahan status (API menjawab 401): berlaku alur sesi berakhir UC-02 ("Sesi Anda telah berakhir. Silakan masuk kembali.", token dihapus, kembali ke layar Masuk); status tidak berubah. *(rujukan UC-02; semula \*a, lalu 2d/5d; dinomori ulang lewat clarify 2026-12-14)*

> **Pengaman, bukan alur alternatif (clarify 2026-12-14):** bila API menjawab 403, aplikasi menampilkan Kotak Info Galat "Anda tidak berwenang mengubah status kejadian ini." dan menyembunyikan tombol perubahan status selama layar detail itu terbuka, tanpa memuat ulang; saat detail dibuka ulang, tombol mengikuti data API (rincian clarify 2026-12-02, T-05). Keadaan ini tidak tercapai lewat alur normal, karena satu kejadian hanya punya satu Petugas Polres dan penugasannya tidak dipindah (P-09, asumsi). Penanganannya tetap ada karena API dapat mengirim 403 (NFR-02).

> Kalimat alur utama sama persis dengan `UC-09.md` v0.7. Alternatif 2a–2c/5a–5c di teks itu disusun ulang lewat clarify 2026-12-14: "status diubah pengguna lain" (409) menjadi rincian kiriman ulang di 2a/5a, "akun tidak berwenang" (403) menjadi pengaman, dan "jaringan tidak tersedia" menjadi 2a/5a. 2b/5b (semula \*a) adalah rujukan UC-02. Semua *Rincian* bertanda *clarify* ditambahkan lewat clarify 2026-12-02 (5 jawaban). Semua temuan `robustness-notes.md` §3 (T-01–T-07) sudah terjawab; tidak ada perilaku lain yang ditebak. Prasyarat/pascakondisi dikoreksi lewat clarify 2026-12-13. Alternatif 1a/4a, 1b, dan 2d/5d (semula \*a), serta prasyarat dan pascakondisi, dirapikan lewat clarify 2026-12-14.

### Pascakondisi

Status kejadian menjadi Pemadaman Berlangsung (in_progress, bila Petugas Polres baru tiba di lokasi) atau Pemadaman Selesai (resolved, tanpa tombol lanjutan), dan detail kejadian menampilkan status terbaru. Bila dibatalkan atau gagal terkirim, status kejadian tidak berubah.

> Aturan bahwa status hanya maju satu tahap tercatat di BR-05.

### Aturan bisnis dan kebutuhan

- **FR-21**: Petugas Polres yang ditugaskan dapat mengubah status Assigned menjadi In Progress saat tiba di lokasi, lalu In Progress menjadi Resolved saat pemadaman selesai.
- **FR-22**: Tindakan perubahan status hanya ditampilkan kepada Petugas Polres yang ditugaskan, sesuai urutan status, dan tidak ditampilkan pada status akhir. Jika API menolak karena status sudah diubah pengguna lain, aplikasi menampilkan status terbaru.
- **BR-05**: Tahapan status pada alur normal: Received → Verified → Assigned → In Progress → Resolved → Closed. Kejadian yang tidak valid berstatus Rejected (hanya dari Received). Status hanya maju satu tahap.
- **BR-06**: In Progress (saat tiba di lokasi) dan Resolved (saat pemadaman selesai) hanya diubah oleh Petugas Polres yang ditugaskan. Admin Polsek dan Petugas Instansi tidak mengubah status.
- **BR-07** *(rujukan)*: Closed dan Rejected adalah status akhir; Resolved belum menutup tiket.
- **BR-16** *(rujukan)*: setelah Resolved, Warga pelapor dapat menyatakan pemadaman selesai; tanpa konfirmasi 3 hari, sistem menutup otomatis (UC-10).
- **BR-17** *(rujukan)*: kejadian yang sudah Resolved atau Closed tidak dibuka ulang.
- **NFR-02**: validasi status dan kewenangan berada di API; kode HTTP 200/201, 401, 403, 409, 422 sesuai kontrak bersama.
- **NFR-08**: teks antarmuka berbahasa Indonesia; nilai status di kode `in_progress`, `resolved`.

## Clarifications

### Session 2026-12-02

- Q: Setelah API menyimpan Pemadaman Berlangsung, apa yang ditampilkan aplikasi, dan apakah P3/P4 layar tersendiri atau layar detail P2 dalam status berbeda? (T-01, T-02) → A: P3/P4 adalah P2 pada status Pemadaman Berlangsung/Pemadaman Selesai. Setelah berhasil, aplikasi tetap di detail dan memuat ulang status: lencana dan linimasa diperbarui, tombol berganti (Pemadaman selesai / tanpa tombol), tampil Kotak Info Sukses "Status diperbarui menjadi {label}." P4 menambah Kotak Info "Menunggu konfirmasi pelapor."
- Q: Apakah aplikasi meminta konfirmasi sebelum mengirim perubahan status saat Petugas Polres menekan Tiba di lokasi · mulai pemadaman atau Pemadaman selesai? (T-03) → A: Ya, untuk kedua tombol: dialog dengan tombol Ya/Batal; Ya mengirim, Batal tidak mengirim apa pun.
- Q: Bila perubahan status gagal terkirim karena jaringan, bagaimana Petugas mengirim ulang, dan apakah batas waktu habis serta galat server diperlakukan sama? (T-06, T-07) → A: Kirim ulang manual. Selama mengirim tombol nonaktif + indikator memuat. Gagal (tidak terhubung, batas waktu, 5xx, respons tak terduga): Kotak Info Galat "Status belum terkirim. Periksa jaringan lalu coba lagi."; status dan tombol tetap; Petugas menekan tombol yang sama lagi (dialog muncul lagi).
- Q: Bila API menolak karena status kejadian sudah diubah pengguna lain (409), pesan apa yang tampil, apa isi layar P3e, dan bagaimana status terbaru dimuat? (T-04) → A: P3e = layar detail dengan Kotak Info Peringatan "Status kejadian sudah berubah. Status terbaru ditampilkan."; seluruh detail dimuat ulang dan lencana, linimasa, tombol mengikuti status terbaru; bila pemuatan ulang gagal berlaku pesan 4d UC-08 + Coba Lagi.
- Q: Bila API menolak karena akun tidak berwenang (403), pesan apa yang tampil, dan apakah aplikasi hanya menyembunyikan tombol atau juga memuat ulang detail kejadian? (T-05) → A: Kotak Info Galat "Anda tidak berwenang mengubah status kejadian ini."; tombol disembunyikan selama layar itu terbuka; status tidak berubah dan detail tidak dimuat ulang; saat dibuka ulang tombol mengikuti data API.

### Session 2026-12-13 (koreksi teks prasyarat/pascakondisi)

- Alasan: Pascakondisi "maju satu tahap" bertentangan dengan alur utama yang memajukan status dua tahap; prasyarat belum mencakup petugas yang membuka aplikasi lagi saat status sudah Pemadaman Berlangsung. Kalimat lama berasal dari `UC-09.md` v0.7. Perilaku aplikasi, kode, dan skenario penerimaan tidak berubah.
- Q: Apakah kalimat prasyarat perlu dikoreksi? → A: Ya. Prasyarat menjadi "Petugas Polres ditugaskan pada kejadian berstatus Petugas Ditugaskan (assigned), atau Pemadaman Berlangsung (in_progress) sehingga alur dimulai dari langkah 4."
- Q: Apakah kalimat pascakondisi perlu dikoreksi? → A: Ya. Pascakondisi menjadi "Status kejadian menjadi Pemadaman Selesai (resolved); setiap perubahan hanya maju satu tahap sesuai urutan."

### Session 2026-12-14 (perapian teks use case; temuan review peneliti)

- Alasan: prasyarat memuat instruksi lompatan alur, Batal tertulis sebagai keterangan di dalam langkah, kode \*a bukan pola R&S (alternatif dinamai menurut kondisi), dan pascakondisi memuat aturan bisnis BR-05. Perilaku aplikasi, kode, dan skenario penerimaan tidak berubah.
- Q: Bagaimana kasus Petugas membuka detail saat status sudah Pemadaman Berlangsung? → A: Menjadi alternatif 1b (lanjut ke langkah 4); prasyarat hanya memuat kondisi awal langkah 1.
- Q: Di mana aksi Batal pada dialog konfirmasi ditulis? → A: Alternatif 1a/4a.
- Q: Bagaimana menomori sesi berakhir (401)? → A: 2d/5d, karena 401 hanya terjadi saat mengirim di langkah 2 dan 5.
- Q: Apa pascakondisinya? → A: "Status kejadian menjadi Pemadaman Selesai (resolved), dan detail kejadian menampilkannya tanpa tombol lanjutan. Bila dibatalkan atau gagal terkirim, status kejadian tidak berubah." Aturan maju satu tahap tetap di BR-05.
- Q: Apakah prasyarat perlu menyebut nama layar? → A: Ya. Prasyarat menyebut "Layar Detail Kejadian Petugas Polres (P2)", sama dengan nama boundary di robustness. Aturan tampilnya tombol tetap di FR-22, tidak di prasyarat.
- Q: Bagaimana bila Petugas menutup layar setelah langkah 3 karena pemadaman masih berjalan? → A: Pascakondisi mencakup kemungkinan itu: status menjadi Pemadaman Berlangsung (bila baru tiba di lokasi) atau Pemadaman Selesai. Kelanjutannya diatur alternatif 1b.
- Q: Apakah 2a/5a "status sudah diubah pengguna lain" (409) dan 2b/5b "akun tidak berwenang" (403) dapat terjadi? → A: Tidak lewat alur normal: satu kejadian hanya punya satu Petugas Polres dan penugasannya tidak dipindah (keputusan peneliti; P-09 asumsi). 409 hanya muncul saat kiriman ulang setelah jawaban sebelumnya hilang, jadi dicatat sebagai rincian 2a/5a (semula 2c/5c). 403 dicatat sebagai pengaman, bukan alur alternatif. Huruf dinomori ulang: 2c/5c → 2a/5a, 2d/5d → 2b/5b. US4 menjadi skenario kiriman ulang yang dijawab 409; US5 tetap sebagai pengaman yang diuji lewat API tiruan.
- Usulan memecah UC-09 menjadi dua *use case* tidak diambil: satu tujuan pengguna (memperbarui status penanganan), sesuai daftar UC Requirements.

## User Scenarios & Testing *(mandatory)*

> Data uji disiapkan lewat API tiruan atau aplikasi web admin. "K-1", "K-2" adalah kejadian contoh; "P" adalah Petugas Polres yang ditugaskan pada kejadian itu. Kondisi batas ditandai *(batas)*.

### User Story 1 - Tiba di lokasi dan mulai pemadaman (Priority: P1)

Petugas Polres yang ditugaskan tiba di lokasi, menekan Tiba di lokasi · mulai pemadaman, dan status kejadian menjadi Pemadaman Berlangsung.

**Why this priority**: FR-21 bagian pertama dan BR-06; tanpa langkah ini kejadian tidak dapat maju dari Petugas Ditugaskan.

**Independent Test**: Masuk sebagai P yang ditugaskan pada K-1 berstatus Petugas Ditugaskan, buka detail K-1, tekan tombol, periksa status di aplikasi dan di API tiruan.

**Acceptance Scenarios**:

1. **Given** P ditugaskan pada K-1 berstatus Petugas Ditugaskan, **When** P membuka detail K-1, **Then** tombol **Tiba di lokasi · mulai pemadaman** tampil, dan tombol Pemadaman selesai tidak tampil. *(prasyarat, langkah 1; FR-22)*
2. **Given** skenario 1, **When** P menekan Tiba di lokasi · mulai pemadaman, **Then** tampil dialog "Tandai tiba di lokasi? Status akan menjadi Pemadaman Berlangsung dan tidak dapat dikembalikan." dengan tombol Ya, mulai pemadaman dan Batal, dan API tiruan belum mencatat permintaan apa pun. *(langkah 1; clarify T-03)*
2a. **Given** dialog skenario 2 tampil, **When** P menekan Ya, mulai pemadaman, **Then** aplikasi mengirim perubahan status `in_progress` untuk K-1 ke API, dan API tiruan mencatat tepat satu permintaan untuk K-1 dengan nilai `in_progress`. *(langkah 2; FR-21; clarify T-03)*
2b. **Given** dialog skenario 2 tampil, **When** P menekan Batal, **Then** dialog tertutup, API tiruan tidak mencatat permintaan, label status tetap "Petugas Ditugaskan", dan tombol Tiba di lokasi · mulai pemadaman tetap tampil. *(1a; clarify T-03)* *(batas: dibatalkan)*
3. **Given** skenario 2a dan API menyimpan status, **When** aplikasi menerima jawaban, **Then** layar detail K-1 tetap terbuka (P3), lencana status menjadi "Pemadaman Berlangsung" (bukan `in_progress`), linimasa menandai Pemadaman Berlangsung sebagai tahap aktif bertanggal, tampil Kotak Info Sukses "Status diperbarui menjadi Pemadaman Berlangsung.", dan tombol **Pemadaman selesai** menggantikan tombol Tiba di lokasi · mulai pemadaman. Foto, keterangan, lokasi, prioritas, dan Buka peta tetap tampil. *(langkah 3; NFR-08; clarify T-01/T-02)*
4. **Given** K-1 sudah Pemadaman Berlangsung, **When** P membuka detail K-1 dari Daftar Tugas, **Then** layar detail tampil dalam keadaan P3 (lencana Pemadaman Berlangsung, tombol Pemadaman selesai) tanpa Kotak Info Sukses, dan tombol Tiba di lokasi · mulai pemadaman tidak tampil. *(1b; BR-05 maju satu tahap; FR-22 sesuai urutan; clarify T-02)*

---

### User Story 2 - Menyatakan pemadaman selesai (Priority: P1)

Setelah pemadaman bersama selesai, Petugas Polres menekan Pemadaman selesai; status menjadi Pemadaman Selesai dan aplikasi menampilkan status terbaru tanpa tombol lanjutan.

**Why this priority**: FR-21 bagian kedua; memicu permintaan konfirmasi pelapor (UC-10).

**Independent Test**: Masuk sebagai P yang ditugaskan pada K-1 berstatus Pemadaman Berlangsung, buka detail, tekan Pemadaman selesai.

**Acceptance Scenarios**:

1. **Given** P ditugaskan pada K-1 berstatus Pemadaman Berlangsung, **When** P membuka detail K-1, **Then** tombol **Pemadaman selesai** tampil, dan tombol Tiba di lokasi · mulai pemadaman tidak tampil. *(1b, langkah 4; FR-22)*
2. **Given** skenario 1, **When** P menekan Pemadaman selesai, **Then** tampil dialog "Nyatakan pemadaman selesai? Pelapor akan diminta mengonfirmasi. Status tidak dapat dikembalikan." dengan tombol Ya, selesai dan Batal; setelah P menekan Ya, selesai, aplikasi mengirim perubahan status `resolved` untuk K-1 ke API, dan API tiruan mencatat tepat satu permintaan untuk K-1 dengan nilai `resolved`. *(langkah 4–5; FR-21; clarify T-03)*
2a. **Given** dialog skenario 2 tampil, **When** P menekan Batal, **Then** dialog tertutup, API tiruan tidak mencatat permintaan, label status tetap "Pemadaman Berlangsung", dan tombol Pemadaman selesai tetap tampil. *(4a; clarify T-03)* *(batas: dibatalkan)*
3. **Given** skenario 2 dan API menyimpan status, **When** aplikasi menerima jawaban, **Then** layar detail K-1 tetap terbuka (P4), lencana status menjadi "Pemadaman Selesai", linimasa diperbarui, tampil Kotak Info Sukses "Status diperbarui menjadi Pemadaman Selesai." dan Kotak Info "Menunggu konfirmasi pelapor.", dan tidak ada tombol perubahan status apa pun. *(langkah 6–7; clarify T-01/T-02)*
4. **Given** K-1 berstatus Pemadaman Selesai, **When** P membuka ulang detail K-1 dari Daftar Tugas, **Then** layar detail tampil dalam keadaan P4 dengan Kotak Info "Menunggu konfirmasi pelapor.", tanpa Kotak Info Sukses, dan tanpa tombol perubahan status. *(langkah 7; FR-22; clarify T-02)*
5. **Given** P menjalankan US1 lalu US2 pada K-1, **When** riwayat status K-1 di API tiruan diperiksa, **Then** urutannya Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai tanpa tahap terlewat. *(pascakondisi; BR-05)*

---

### User Story 3 - Tombol hanya untuk yang berhak dan sesuai urutan (Priority: P1)

Tombol perubahan status hanya tampil bagi Petugas Polres yang ditugaskan, hanya satu tombol sesuai status saat itu, dan tidak tampil pada status lain.

**Why this priority**: FR-22, BR-05, BR-06; kriteria penerimaan UC-09 "Tombol hanya muncul untuk Petugas Polres yang ditugaskan dan sesuai urutan status". Sekaligus menguji UC-08 US4-4 dan US5-1/2 yang ditunda ke BBT UC-09 (clarify UC-08 T-12).

**Independent Test**: Siapkan kejadian dengan setiap status, buka detail dengan akun P, Petugas Polres lain, dan Petugas Instansi; catat tombol yang tampil.

**Acceptance Scenarios**:

1. **Given** P ditugaskan pada kejadian-kejadian dengan status Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, dan Ditolak (sejauh API mengirimnya), **When** P membuka detail masing-masing, **Then** tombol yang tampil: Petugas Ditugaskan → hanya Tiba di lokasi · mulai pemadaman; Pemadaman Berlangsung → hanya Pemadaman selesai; status lain → tidak ada tombol perubahan status. *(FR-22)* *(batas: semua status)*
2. **Given** kejadian berstatus mana pun, **When** detail ditampilkan, **Then** tidak pernah tampil dua tombol perubahan status sekaligus, dan tidak ada tombol yang melompati tahap (mis. Pemadaman selesai pada Petugas Ditugaskan). *(BR-05 maju satu tahap)* *(batas)*
3. **Given** K-1 berstatus Ditutup atau Ditolak, **When** P membuka detail K-1, **Then** tidak ada tombol perubahan status. *(FR-22 "tidak ditampilkan pada status akhir"; BR-07)* *(batas: status akhir)*
4. **Given** K-1 berstatus Petugas Ditugaskan dengan P ditugaskan, **When** Petugas Instansi (Damkar) dan personel Polsek membuka detail K-1, **Then** layar mereka (P2i) tidak memuat tombol perubahan status, sedangkan layar P (P2) memuatnya. *(BR-06; FR-24; UC-08 US4-4)*
5. **Given** UC-09 sudah diterapkan dan P ditugaskan pada K-1 berstatus Petugas Ditugaskan, **When** P membuka detail K-1, **Then** P2 menampilkan tombol perubahan status bersama foto, keterangan, lokasi, prioritas, status, riwayat, dan Buka peta; menekan tombol menjalankan alur US1. *(UC-08 4a; UC-08 US5-1/2)*

---

### User Story 4 - Kiriman ulang ditolak karena status sudah maju (409) (Priority: P2)

Bila kiriman ulang setelah 2a/5a ditolak API karena status kejadian di server sudah maju (kiriman sebelumnya tersimpan tetapi jawabannya tidak sampai), aplikasi menampilkan pesan dan memuat status terbaru. *(rincian kiriman ulang 2a/5a; clarify 2026-12-14)*

**Why this priority**: FR-22 bagian kedua; mencegah tampilan status yang usang di HP setelah kiriman yang jawabannya hilang.

**Independent Test**: Buka detail K-1, lalu ubah status K-1 lewat API tiruan sebelum menekan tombol; atur API tiruan menjawab 409.

**Acceptance Scenarios**:

1. **Given** detail K-1 tampil dengan status Petugas Ditugaskan, lalu status K-1 di API diubah menjadi Pemadaman Berlangsung, **When** P menekan Tiba di lokasi · mulai pemadaman, Ya, mulai pemadaman, dan API menjawab 409, **Then** layar detail (P3e) menampilkan Kotak Info Peringatan "Status kejadian sudah berubah. Status terbaru ditampilkan.", detail dimuat ulang sehingga lencana status menjadi "Pemadaman Berlangsung", linimasa diperbarui, dan tombol Pemadaman selesai tampil menggantikan Tiba di lokasi · mulai pemadaman. *(2a; FR-22; clarify T-04)*
2. **Given** detail K-1 tampil dengan status Pemadaman Berlangsung, lalu K-1 di API sudah Pemadaman Selesai, **When** P menekan Pemadaman selesai, Ya, selesai, dan API menjawab 409, **Then** Kotak Info Peringatan yang sama tampil, lencana menjadi "Pemadaman Selesai", Kotak Info "Menunggu konfirmasi pelapor." tampil, dan tidak ada tombol perubahan status. *(5a; clarify T-04)*
3. **Given** detail K-1 tampil dengan status Petugas Ditugaskan, lalu K-1 di API sudah Ditutup, **When** P mengirim perubahan dan API menjawab 409, **Then** lencana menjadi "Ditutup" dan tidak ada tombol perubahan status. *(2a; FR-22 status akhir)* *(batas: lompat ke status akhir)*
4. **Given** API menjawab 409 lalu pemuatan ulang detail gagal karena jaringan, **When** layar diperbarui, **Then** tampil "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi; setelah jaringan pulih dan Coba Lagi ditekan, detail dengan status terbaru tampil. *(2a/5a; 4d UC-08; clarify T-04)*

---

### User Story 5 - Akun tidak berwenang (403), pengaman (Priority: P3)

Bila API menolak karena akun tidak berwenang mengubah status kejadian itu, aplikasi menampilkan pesan dan menyembunyikan tombol. *(Pengaman, bukan alur alternatif: tidak tercapai lewat alur normal karena penugasan Petugas Polres tidak dipindah; diuji lewat API tiruan; clarify 2026-12-14)*

**Why this priority**: BR-06; kewenangan diputuskan API, aplikasi tidak boleh terus menawarkan tindakan yang ditolak.

**Independent Test**: Tampilkan detail K-1 dengan tombol, lalu cabut penugasan P di API tiruan (atau atur API tiruan menjawab 403) sebelum menekan tombol.

**Acceptance Scenarios**:

1. **Given** detail K-1 menampilkan Tiba di lokasi · mulai pemadaman, **When** P menekan tombol, Ya, mulai pemadaman, dan API menjawab 403, **Then** tampil Kotak Info Galat "Anda tidak berwenang mengubah status kejadian ini." dan tombol perubahan status tidak tampil lagi pada layar itu. *(pengaman 403; clarify T-05)*
2. **Given** detail K-1 menampilkan Pemadaman selesai, **When** P menekan tombol, Ya, selesai, dan API menjawab 403, **Then** Kotak Info Galat yang sama tampil dan tombol tidak tampil lagi. *(pengaman 403)*
3. **Given** skenario 1 atau 2, **When** status K-1 diperiksa di layar, **Then** label status dan linimasa tidak berubah, dan API tiruan tidak menerima permintaan detail ulang. *(kriteria penerimaan UC-09 "perubahan yang ditolak API tidak mengubah tampilan status"; clarify T-05)*
4. **Given** skenario 1 dan API tiruan kemudian mengirim K-1 dengan P masih ditugaskan, **When** P kembali ke Daftar Tugas lalu membuka K-1 lagi, **Then** tombol mengikuti data API (Tiba di lokasi · mulai pemadaman tampil lagi). *(clarify T-05: penyembunyian hanya selama layar terbuka)* *(batas)*

---

### User Story 6 - Jaringan tidak tersedia (Priority: P2)

Bila perubahan status tidak dapat dikirim karena jaringan, aplikasi menampilkan pesan, dan status tidak berubah sampai berhasil terkirim.

**Why this priority**: sinyal di lokasi karhutla Sekadau sering lemah; petugas harus tahu bahwa perubahan belum tercatat.

**Independent Test**: Aktifkan mode pesawat, tekan tombol; matikan mode pesawat, lalu kirim lagi.

**Acceptance Scenarios**:

1. **Given** detail K-1 berstatus Petugas Ditugaskan dan perangkat tanpa jaringan, **When** P menekan Tiba di lokasi · mulai pemadaman lalu Ya, mulai pemadaman, **Then** tampil Kotak Info Galat "Status belum terkirim. Periksa jaringan lalu coba lagi.", label status tetap "Petugas Ditugaskan", tombol Tiba di lokasi · mulai pemadaman tetap tampil dan aktif, dan API tiruan tidak mencatat perubahan. *(2a; clarify T-06)*
2. **Given** detail K-1 berstatus Pemadaman Berlangsung dan perangkat tanpa jaringan, **When** P menekan Pemadaman selesai lalu Ya, selesai, **Then** Kotak Info Galat yang sama tampil, label status tetap "Pemadaman Berlangsung", dan tombol Pemadaman selesai tetap tampil. *(5a)*
3. **Given** skenario 1, **When** jaringan pulih dan P menekan Tiba di lokasi · mulai pemadaman lagi, **Then** dialog konfirmasi muncul kembali, dan setelah Ya ditekan status K-1 menjadi Pemadaman Berlangsung seperti US1-3. *(2a "sampai berhasil terkirim"; clarify T-06)*
4. **Given** jaringan pulih tanpa P menekan tombol lagi, **When** P menunggu di layar detail, **Then** tidak ada perubahan yang terkirim otomatis dan label status tetap "Petugas Ditugaskan". *(clarify T-06: tanpa antrean)* *(batas)*
5. **Given** API tiruan menjawab galat server (5xx) atau tidak menjawab sampai batas waktu, **When** P mengirim perubahan status, **Then** berlaku hasil skenario 1. *(2a/5a; clarify T-06)*
6. **Given** API tiruan diperlambat 5 detik, **When** P menekan Ya lalu mengetuk area tombol berulang kali selama menunggu, **Then** tombol tampil nonaktif dengan indikator memuat, dan API tiruan mencatat tepat satu permintaan. *(clarify T-07)* *(batas: ketukan ganda)*

---

### User Story 7 - Sesi berakhir saat mengirim perubahan (Priority: P3)

Bila sesi kedaluwarsa saat aplikasi mengirim perubahan status, berlaku alternatif 2b/5b (alur sesi berakhir UC-02).

**Why this priority**: rujukan UC-02, bukan perilaku baru.

**Independent Test**: Buat token P kedaluwarsa di API tiruan, lalu tekan tombol perubahan status.

**Acceptance Scenarios**:

1. **Given** token P sudah kedaluwarsa, **When** P menekan tombol perubahan status dan API menjawab 401, **Then** tampil "Sesi Anda telah berakhir. Silakan masuk kembali.", layar Masuk terbuka, dan status K-1 di API tidak berubah. *(2b/5b; rujukan UC-02)*

---

### Edge Cases

- **Setiap status** hanya memunculkan paling banyak satu tombol, dan hanya pada Petugas Ditugaskan atau Pemadaman Berlangsung (US3-1, US3-2).
- **Status akhir** Ditutup dan Ditolak, serta Pemadaman Selesai, tanpa tombol (US2-4, US3-3; BR-07, BR-17).
- **Lompatan tahap** (Petugas Ditugaskan → Pemadaman Selesai) tidak mungkin dari aplikasi (US3-2; BR-05).
- **Status di server sudah maju** (kiriman sebelumnya tersimpan tetapi jawabannya hilang) → kiriman ulang dijawab 409 (US4, rincian 2a/5a).
- **403** hanya pengaman; tidak tercapai lewat alur normal (US5).
- **Tanpa jaringan** pada langkah 2 maupun 5 → status tidak berubah (US6).
- **Dibatalkan pada dialog konfirmasi**: tidak ada permintaan terkirim (US1-2b, US2-2a; clarify T-03).
- **409 ke status akhir** dan **409 lalu pemuatan ulang gagal** (US4-3, US4-4; clarify T-04).
- **403 hanya menyembunyikan tombol selama layar terbuka**; dibuka ulang mengikuti data API (US5-4; clarify T-05).
- **Jaringan pulih tanpa ketukan ulang**: tidak ada kirim otomatis; batas waktu dan 5xx sama dengan jaringan tidak tersedia (US6-4, US6-5; clarify T-06).
- **Ketukan ganda** selama mengirim: tepat satu permintaan (US6-6; clarify T-07).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Detail kejadian Petugas Polres yang ditugaskan MUST menampilkan tombol **Tiba di lokasi · mulai pemadaman** hanya bila status kejadian Petugas Ditugaskan, dan tombol **Pemadaman selesai** hanya bila status kejadian Pemadaman Berlangsung. *(langkah 1, 4; FR-22; BR-05)*
- **FR-002**: Aplikasi MUST NOT menampilkan tombol perubahan status pada status lain (Diterima, Terverifikasi, Pemadaman Selesai, Ditutup, Ditolak), dan MUST NOT menampilkannya kepada pengguna selain Petugas Polres yang ditugaskan. *(langkah 7; FR-22; BR-06, BR-07; FR-24)*
- **FR-002a**: Saat tombol perubahan status ditekan, aplikasi MUST menampilkan dialog konfirmasi (teks dan tombol pada Rujukan langkah 1–2 dan 4–5) sebelum mengirim. Batal MUST menutup dialog tanpa mengirim dan tanpa mengubah tampilan. *(1a/4a; clarify T-03)*
- **FR-003**: Saat Ya, mulai pemadaman ditekan pada dialog langkah 1, aplikasi MUST mengirim perubahan status `in_progress` untuk kejadian itu ke API. *(langkah 2; FR-21)*
- **FR-004**: Saat Ya, selesai ditekan pada dialog langkah 4, aplikasi MUST mengirim perubahan status `resolved` untuk kejadian itu ke API. *(langkah 5; FR-21)*
- **FR-005**: Setelah API menyimpan perubahan status, aplikasi MUST tetap di layar detail kejadian, memuat ulang status sehingga lencana status dan linimasa Riwayat Status diperbarui, menampilkan Kotak Info Sukses "Status diperbarui menjadi {label status}.", dan mengganti tombol sesuai status baru: Pemadaman Berlangsung → Pemadaman selesai; Pemadaman Selesai → tanpa tombol lanjutan. *(langkah 3, 6–7; clarify T-01/T-02)*
- **FR-005a**: P3 Pemadaman Berlangsung dan P4 Pemadaman Selesai MUST berupa layar detail kejadian Petugas Polres (P2) pada status tersebut, dengan isi detail UC-08 tetap tampil. Pada status Pemadaman Selesai, layar MUST menampilkan Kotak Info "Menunggu konfirmasi pelapor." *(clarify T-02)*
- **FR-006**: Bila API menjawab 409, aplikasi MUST menampilkan Kotak Info Peringatan "Status kejadian sudah berubah. Status terbaru ditampilkan." (P3e) dan memuat ulang seluruh detail kejadian dari API, sehingga lencana status, linimasa, dan tombol mengikuti status terbaru (FR-001/FR-002). Bila pemuatan ulang gagal, aplikasi MUST menampilkan pesan 4d UC-08 dengan Coba Lagi. *(2a/5a; FR-22; clarify T-04)*
- **FR-007**: Bila API menjawab 403, aplikasi MUST menampilkan Kotak Info Galat "Anda tidak berwenang mengubah status kejadian ini." dan menyembunyikan tombol perubahan status selama layar detail itu terbuka, tanpa memuat ulang detail dan tanpa menyimpan penanda di perangkat. *(pengaman 403; BR-06; clarify T-05)*
- **FR-008**: Bila perubahan gagal terkirim (tidak terhubung, gagal terhubung ke API, batas waktu habis, galat server/respons tak terduga), aplikasi MUST menampilkan Kotak Info Galat "Status belum terkirim. Periksa jaringan lalu coba lagi.", dan label status, linimasa, serta tombol MUST tetap seperti sebelumnya. Pengiriman ulang MUST manual lewat tombol yang sama (dengan dialog T-03); aplikasi MUST NOT menyimpan atau mengirim perubahan otomatis di latar. *(2a/5a; clarify T-06)*
- **FR-008a**: Selama permintaan perubahan status dikirim, tombol perubahan status MUST nonaktif dengan indikator memuat sampai jawaban API diterima. *(langkah 2, 5; clarify T-07)*
- **FR-009**: Perubahan yang ditolak API (403, 409) atau gagal terkirim MUST NOT mengubah label status yang ditampilkan menjadi status yang diminta. *(kriteria penerimaan UC-09)*
- **FR-010**: Label status MUST memakai teks Indonesia `docs/design.md` §2.3 ("Pemadaman Berlangsung", "Pemadaman Selesai"), bukan nilai kode. *(NFR-08)*
- **FR-011**: Bila API menjawab 401, aplikasi MUST menjalankan alur sesi berakhir UC-02. *(2b/5b; rujukan UC-02)*

### Key Entities *(include if feature involves data)*

- **Kejadian**: tiket tempat status penanganan melekat; satu-satunya objek yang statusnya diubah di UC ini.
- **Status Penanganan**: salah satu dari tujuh status BR-05; UC-09 hanya memindahkan Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai.
- **Riwayat Status**: catatan perubahan status beserta waktu perubahannya; bertambah setiap perubahan disimpan API.
- **Penugasan** dan **Petugas Polres**: menentukan siapa yang berwenang mengubah status (BR-06).
- **Sesi**: identitas Petugas Polres yang sedang masuk.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Petugas Polres dapat mencatat tiba di lokasi dari detail kejadian dengan 2 ketukan (tombol + Ya pada dialog), dan mencatat pemadaman selesai dengan 2 ketukan. *(clarify T-03)*
- **SC-002**: Pada BBT, untuk 100% kombinasi status × peran yang diuji, tombol yang tampil sesuai US3-1 (0 tombol salah tampil, 0 tombol lompat tahap).
- **SC-003**: Pada BBT, 100% perubahan yang ditolak (403/409) atau gagal terkirim tidak mengubah label status menjadi status yang diminta.
- **SC-004**: Pada BBT, setiap kejadian yang diuji dengan US1 lalu US2 memiliki riwayat Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai tanpa tahap terlewat atau ganda.
- **SC-005**: Semua kriteria penerimaan US1–US7 lulus Black Box Testing oleh peneliti.

## Assumptions

- Validasi transisi status, kewenangan, pemberitahuan pelapor, dan permintaan konfirmasi dilakukan API (NFR-02); aplikasi hanya mengirim permintaan dan menampilkan hasil.
- P-09 masih terbuka; asumsi sementara katalog dipakai: satu Petugas Polres per kejadian.
- Tombol perubahan status berada pada layar detail kejadian Petugas Polres milik UC-08 (alternatif 4a); UC-09 menambahkan tombol dan perilakunya (clarify UC-08 T-12).
- Dialog konfirmasi sebelum mengirim tidak disebut teks UC, tetapi ditetapkan peneliti lewat clarify 2026-12-02 (T-03).
- Hal yang tidak dijelaskan teks UC-09 dicatat sebagai temuan T-01–T-07 di `robustness-notes.md` §3 dan sudah diselesaikan lewat `/speckit-clarify` 2026-12-02. Teks pesan dan dialog perlu dicocokkan dengan Figma (P2/P3/P4/P3e) saat *detailed design*.
