# Feature Specification: UC-10 · Menyatakan pemadaman selesai

**Feature Branch**: `nasidfurqon/set-resolved` (folder fitur: `specs/010-uc10-nyatakan-selesai`)

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "UC-10 Menyatakan pemadaman selesai. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-10.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-23, BR-16, BR-17 dan istilah domain model. Fokus: tombol hanya pada status resolved, batas 3 hari ditampilkan, dialog konfirmasi, closed, ditutup otomatis oleh API, tidak dibuka ulang. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard S15, S15d, S15c, S15t hanya untuk nama layar."

## Use Case UC-10 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-10 |
| **Nama** | Menyatakan pemadaman selesai |
| **Tujuan** | Warga pelapor menyatakan bahwa api sudah benar-benar padam setelah kejadian berstatus Pemadaman Selesai, sehingga kejadian berstatus Ditutup (status akhir). Bila Warga tidak mengonfirmasi dalam 3 hari, API menutupnya otomatis (FR-23, BR-16). |
| **Aktor** | Warga |
| **Pemicu** | Warga membuka detail laporan berstatus Pemadaman Selesai (langkah 1), lalu menekan **Nyatakan pemadaman selesai** (langkah 3). |
| **Prasyarat** | Warga sudah masuk (UC-02), dan kejadian miliknya berstatus Pemadaman Selesai (resolved). |
| **Layar storyboard** | S15 Detail Pemadaman Selesai, S15d Konfirmasi Selesai, S15c Laporan Ditutup, S15t Ditutup Otomatis |
| **Rujukan** | FR-23 · BR-16, BR-17 (juga BR-05, BR-07, BR-09 sebagai rujukan) · NFR-02, NFR-08 |
| **Use case terkait** | UC-05 (alternatif 5c: laporan Pemadaman Selesai dibuka di layar Detail Laporan yang sama dan berlanjut ke UC-10), UC-07 (notifikasi permintaan konfirmasi membuka Detail Laporan), UC-09 (Petugas Polres mengubah status menjadi Pemadaman Selesai), UC-03 (laporan baru bila api menyala lagi, BR-17), UC-02 (alur sesi berakhir) |

### Alur utama (*sunny day*)

1. Warga membuka detail laporan berstatus Pemadaman Selesai.
2. Aplikasi menampilkan permintaan konfirmasi dan batas waktunya (3 hari sejak Pemadaman Selesai).
3. Warga menekan Nyatakan pemadaman selesai.
4. Aplikasi menampilkan dialog konfirmasi bahwa laporan akan ditutup dan tidak dapat dibuka kembali.
5. Warga menekan Ya, api sudah padam.
6. Aplikasi mengirim perubahan status closed ke API.
7. Aplikasi menampilkan status Ditutup.

**Rujukan alur utama** *(dari dokumen yang sudah ada, bukan perilaku baru)*:

- *Prasyarat dan langkah 1:* detail laporan adalah layar Detail Laporan UC-05 (clarify UC-05 2026-12-01, alternatif 5c: "laporan Pemadaman Selesai dibuka di layar Detail Laporan yang sama"; Kotak Info permintaan konfirmasi dan tombol konfirmasi diatur UC-10). Detail dibuka dari Riwayat Laporan (UC-05) atau dari notifikasi permintaan konfirmasi (UC-07 1a). Isi detail UC-05 (lencana status, Data Laporan, nama Petugas Polres, Riwayat Status) tetap tampil. S15 Detail Pemadaman Selesai adalah keadaan layar Detail Laporan pada status Pemadaman Selesai (UC-05 tabel Layar storyboard).
- *Langkah 1–2:* status yang tampil adalah status kejadian tempat laporan itu berada (BR-09). Waktu Pemadaman Selesai tercatat pada Riwayat Status kejadian (domain model: Riwayat Status.waktu perubahan); data detail dari API memuatnya (`docs/03-api/kebutuhan-api-mobile.md` no. 5).
- *Langkah 2 dan kriteria penerimaan UC-10:* tombol **Nyatakan pemadaman selesai** hanya muncul pada status Pemadaman Selesai, dan batas waktu 3 hari ditampilkan (FR-23).
  *Rincian (clarify 2026-12-02, T-01):* permintaan konfirmasi tampil sebagai Kotak Info: "Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis." Batas = waktu Pemadaman Selesai (dari data detail API) **+ 72 jam**, dihitung aplikasi, ditulis dengan format `20 Nov 2026 · 10.02 WIB` (format tanggal UC-05). Bila batas sudah terlewat tetapi API masih mengirim status Pemadaman Selesai, Kotak Info dan tombol tetap tampil apa adanya tanpa teks tambahan; penutupan otomatis tetap urusan API (NFR-02).
  *Rincian (clarify 2026-12-02, T-07):* "Warga pelapor" yang dapat menyatakan pemadaman selesai adalah **pelapor laporan utama** kejadian. Pada laporan ganda (UC-05 5b, detail memuat nomor laporan utama), tombol **Nyatakan pemadaman selesai tidak tampil**, dan Kotak Info permintaan berbunyi: "Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis." (batas dihitung sama seperti T-01; clarify 2026-12-02, jawaban ke-7). Setelah pelapor utama menutup kejadian, pelapor laporan ganda melihat status Ditutup karena status melekat pada kejadian (BR-09).
- *Langkah 4–5:* tombol dialog yang disebut teks UC adalah **Ya, api sudah padam** (langkah 5) dan **Batal** (alternatif 5a).
- *Langkah 6:* penutupan disimpan dan divalidasi API (NFR-02); hanya pelapor yang boleh menutup dan API menjawab 409 bila kejadian sudah ditutup (`docs/03-api/kebutuhan-api-mobile.md` no. 6). Penutupan oleh Warga tercatat sebagai Konfirmasi Selesai yang menutup Kejadian (domain model).
- *Langkah 7:* label status mengikuti `docs/design.md` §2.3 ("Ditutup", `closed`, "dikonfirmasi warga atau otomatis 3 hari"). Ditutup adalah status akhir (BR-07), sehingga tidak ada lagi tombol konfirmasi (kriteria penerimaan UC-10 "Laporan yang sudah ditutup tidak dapat diubah"; BR-17).
  *Rincian (clarify 2026-12-02, T-04):* S15c Laporan Ditutup adalah **keadaan layar Detail Laporan**, bukan layar tersendiri. Setelah API menyimpan penutupan, aplikasi tetap di layar detail dan memuat ulang seluruh detail dari API. Akibatnya lencana menjadi "Ditutup", tahap Ditutup pada linimasa Riwayat Status bertanggal, serta Kotak Info permintaan konfirmasi dan tombol Nyatakan pemadaman selesai hilang. Selain itu tampil Kotak Info Sukses "Laporan ditutup. Terima kasih atas konfirmasi Anda." Kotak Info Sukses hilang otomatis **4 detik** setelah tampil, atau lebih cepat bila Warga meninggalkan layar, dan tidak tampil saat detail dibuka ulang (clarify 2026-12-02, jawaban ke-8).
  *Rincian (clarify 2026-12-02, DT-1):* bila API sudah menyimpan penutupan tetapi pemuatan ulang detail gagal, dialog tertutup dan berlaku pesan 4a UC-05 "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi**, **tanpa** Kotak Info Sukses. Coba Lagi memuat detail terbaru (lencana "Ditutup"), juga tanpa Kotak Info Sukses.

### Alur alternatif (*rainy day*)

- **5a.** Warga menekan Batal: dialog ditutup, status tidak berubah.
- **\*a.** Tidak ada konfirmasi dalam 3 hari: API menutup laporan secara otomatis; aplikasi menampilkan status Ditutup dengan keterangan otomatis.
  *Rujukan:* BR-16; NFR-02 (penutupan otomatis 3 hari berada di API). Layar S15t Ditutup Otomatis. Notifikasi Ditutup otomatis kepada Warga diatur UC-07 (clarify UC-07 T-10).
  *Rincian (clarify 2026-12-02, T-05):* S15t Ditutup Otomatis adalah keadaan layar Detail Laporan. Penutupan otomatis dikenali dari **data detail API** tentang Konfirmasi Selesai (clarify 2026-12-02, jawaban ke-6): kejadian berstatus Ditutup **tanpa** Konfirmasi Selesai berarti ditutup otomatis, sedangkan yang **memiliki** Konfirmasi Selesai berarti ditutup oleh Warga (domain model: Konfirmasi Selesai 0..1 — 1 Kejadian; tanpa atribut baru). Setiap kali detail kejadian yang ditutup otomatis dibuka, layar menampilkan lencana "Ditutup" dan Kotak Info "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari." Isi detail UC-05 tetap tampil. Kotak Info ini tidak tampil pada kejadian yang ditutup oleh Warga.
- **6a.** Laporan sudah ditutup (409): aplikasi menampilkan status terbaru.
  *Rujukan:* `docs/03-api/kebutuhan-api-mobile.md` no. 6 ("409 jika sudah closed").
  *Rincian (clarify 2026-12-02, T-06):* dialog tertutup dan tampil Kotak Info Peringatan "Laporan ini sudah ditutup. Status terbaru ditampilkan." Aplikasi memuat ulang **seluruh detail** laporan dari API, lalu lencana, linimasa, dan Kotak Info mengikuti status terbaru sesuai FR-006/FR-007: bila status terbaru adalah Ditutup otomatis, Kotak Info ditutup otomatis ikut tampil, dan Kotak Info Sukses tidak tampil. Bila pemuatan ulang gagal, berlaku pesan 4a UC-05: "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi**.
- **6b.** *(clarify 2026-12-02, T-02)* Penutupan gagal terkirim karena perangkat tidak terhubung, gagal terhubung ke API, batas waktu habis, atau galat server/respons tak terduga (cakupan sama dengan UC-05 2b dan UC-09 2c). Dialog tertutup dan tampil Kotak Info Galat "Laporan belum ditutup. Periksa jaringan lalu coba lagi." Lencana status, Kotak Info permintaan konfirmasi, dan tombol Nyatakan pemadaman selesai tetap seperti semula. Pengiriman ulang dilakukan **manual**: Warga menekan Nyatakan pemadaman selesai lagi, lalu dialog konfirmasi muncul kembali. Tidak ada antrean atau pengiriman otomatis di latar.
- **6c.** *(clarify 2026-12-02, T-07)* API menolak karena akun tidak berwenang menutup laporan (403). Dialog tertutup dan tampil Kotak Info Galat "Anda tidak berwenang menutup laporan ini." Tombol Nyatakan pemadaman selesai dan Kotak Info permintaan konfirmasi disembunyikan **selama layar detail itu terbuka**. Lencana status dan linimasa tidak berubah, detail tidak dimuat ulang, dan aplikasi tidak menyimpan penanda di perangkat. Saat detail dibuka ulang, tampilan mengikuti data API seperti biasa (pola UC-09 T-05).
- *Selama mengirim (langkah 6; clarify 2026-12-02, T-03):* dialog tetap terbuka dan tombol **Ya, api sudah padam** nonaktif dengan indikator memuat sampai jawaban API diterima, sehingga ketukan ganda tidak mengirim permintaan kedua.
- *(rujukan UC-02, bukan perilaku baru)* API menjawab 401 karena sesi kedaluwarsa saat memuat detail atau mengirim penutupan: berlaku alur \*a UC-02 ("Sesi Anda telah berakhir. Silakan masuk kembali.", token dihapus, kembali ke layar Masuk); status tidak berubah.

> Kalimat alur utama, alternatif 5a, \*a, 6a, \*b, dan pascakondisi sama persis dengan `UC-10.md` v0.7. Alternatif 6b, 6c, dan semua *Rincian* bertanda *clarify* ditambahkan lewat clarify 2026-12-02. Alternatif \*b dikeluarkan lewat clarify 2026-12-14 karena bukan langkah UC-10 (lihat catatan di bawah). Alur sesi berakhir adalah rujukan UC-02. Semua temuan `robustness-notes.md` §3 (T-01–T-08) sudah terjawab lewat clarify 2026-12-02 (5 jawaban); temuan design DT-1 (`design-notes.md` §5) terjawab lewat clarify 2026-12-02 berikutnya; tidak ada perilaku lain yang ditebak. Prasyarat/pascakondisi dikoreksi lewat clarify 2026-12-13.

> **Bukan alur UC-10 (clarify 2026-12-14; semula alternatif \*b):** bila api menyala lagi setelah laporan Ditutup, Warga membuat laporan baru lewat tombol LAPOR di Beranda Warga (UC-03); laporan yang Ditutup tidak dibuka ulang (BR-17). Layar Detail Laporan berstatus Ditutup (S15c/S15t) **tidak** memuat ajakan atau tombol membuat laporan baru (FR-010; clarify 2026-12-02, T-08).

### Pascakondisi

Kejadian berstatus Ditutup (status akhir).

### Aturan bisnis dan kebutuhan

- **FR-23**: Pada kejadian berstatus Resolved, Warga pelapor dapat menyatakan pemadaman selesai sehingga status menjadi Closed. Aplikasi menampilkan batas waktu konfirmasi (3 hari sejak Resolved).
- **BR-16**: Setelah Resolved, Warga pelapor dapat menyatakan pemadaman selesai sehingga status menjadi Closed. Jika dalam 3 hari tidak ada konfirmasi, sistem mengubah status menjadi Closed secara otomatis.
- **BR-17**: Laporan yang sudah Resolved atau Closed tidak dibuka ulang. Jika api menyala lagi, warga membuat laporan baru.
- **BR-05** *(rujukan)*: status hanya maju satu tahap; Resolved → Closed adalah tahap terakhir alur normal.
- **BR-07** *(rujukan)*: Closed dan Rejected adalah status akhir.
- **BR-09** *(rujukan)*: status melekat pada kejadian; semua pelapor dalam satu kejadian melihat status yang sama.
- **NFR-02**: validasi status, kewenangan, dan penutupan otomatis 3 hari berada di API; kode HTTP 200/201, 401, 403, 409, 422 sesuai kontrak bersama.
- **NFR-08**: teks antarmuka berbahasa Indonesia; nilai status di kode `resolved`, `closed`.

## Clarifications

### Session 2026-12-02

- Q: Bagaimana batas waktu konfirmasi ditampilkan di S15, dari mana nilainya, dan apa yang tampil bila batas sudah terlewat tetapi API masih mengirim Pemadaman Selesai? (T-01) → A: Kotak Info "Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis."; batas = waktu Pemadaman Selesai + 72 jam, dihitung aplikasi, format `20 Nov 2026 · 10.02 WIB`; bila batas terlewat dan status masih Pemadaman Selesai, Kotak Info dan tombol tetap tampil tanpa teks tambahan.
- Q: Setelah laporan ditutup (oleh Warga atau otomatis oleh API), apa yang tampil, dan apakah layar Ditutup memuat ajakan membuat laporan baru? (T-04, T-05, T-08) → A: S15c dan S15t adalah keadaan layar Detail Laporan. Setelah penutupan berhasil, aplikasi tetap di detail dan memuat ulang seluruh detail (lencana Ditutup, linimasa Ditutup bertanggal, Kotak Info permintaan dan tombol hilang), lalu tampil Kotak Info Sukses "Laporan ditutup. Terima kasih atas konfirmasi Anda." hanya sesaat setelah menutup. Penutupan otomatis ditandai data detail API (cara penutupan) dan selalu menampilkan Kotak Info "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari." Tidak ada ajakan membuat laporan baru. *(Cara mengenali penutupan otomatis diperbarui oleh jawaban terakhir sesi ini.)*
- Q: Bila penutupan gagal terkirim (jaringan, batas waktu, galat server), apa yang tampil dan bagaimana Warga mengirim ulang; apakah tombol dinonaktifkan selama mengirim? (T-02, T-03) → A: Selama mengirim, tombol Ya, api sudah padam nonaktif dengan indikator memuat dan dialog tetap terbuka. Bila gagal (tidak terhubung, batas waktu, 5xx, respons tak terduga), dialog tertutup dan tampil Kotak Info Galat "Laporan belum ditutup. Periksa jaringan lalu coba lagi."; status, Kotak Info permintaan, dan tombol tetap. Kirim ulang manual lewat Nyatakan pemadaman selesai (dialog muncul lagi), tanpa antrean atau pengiriman otomatis.
- Q: Bila API menolak penutupan karena laporan sudah ditutup (409), pesan apa yang tampil dan bagaimana status terbaru dimuat? (T-06) → A: Dialog tertutup; Kotak Info Peringatan "Laporan ini sudah ditutup. Status terbaru ditampilkan."; seluruh detail dimuat ulang dari API, dan lencana, linimasa, serta Kotak Info mengikuti status terbaru (Kotak Info ditutup otomatis ikut tampil bila berlaku, tanpa Kotak Info Sukses). Bila pemuatan ulang gagal, berlaku pesan 4a UC-05 dengan Coba Lagi.
- Q: Pada kejadian dengan laporan ganda, pelapor mana yang boleh menyatakan pemadaman selesai, dan apa yang tampil bila API menjawab 403? (T-07) → A: Hanya pelapor laporan utama yang melihat tombol. Pelapor laporan ganda melihat Pemadaman Selesai dengan Kotak Info permintaan dan batas waktu, tanpa tombol. Pada 403: dialog tertutup; Kotak Info Galat "Anda tidak berwenang menutup laporan ini."; tombol dan Kotak Info permintaan disembunyikan selama layar terbuka, tanpa memuat ulang detail dan tanpa penanda di perangkat.
- Q: Apakah atribut "cara penutupan" (oleh warga/otomatis) ditambahkan ke Kejadian di domain model sebagai dasar mengenali penutupan otomatis? (usulan atribut robustness-notes §2) → A: Tidak. Penutupan otomatis dimodelkan sebagai Kejadian Ditutup tanpa Konfirmasi Selesai. API cukup mengirim ada/tidaknya Konfirmasi Selesai pada data detail, dan aplikasi menentukan Kotak Info ditutup otomatis dari situ. Jawaban ini menggantikan "cara penutupan" pada jawaban T-05.
- Q: Teks apa yang tampil di Kotak Info permintaan konfirmasi bagi pelapor laporan ganda, yang tidak punya tombol Nyatakan pemadaman selesai? → A: "Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis." Laporan utama tetap memakai teks T-01.
- Q: Berapa lama Kotak Info Sukses "Laporan ditutup. Terima kasih atas konfirmasi Anda." tetap tampil setelah Warga menutup laporan? → A: Hilang otomatis setelah 4 detik (durasi Toast `docs/design.md`) atau saat layar ditinggalkan; tidak tampil saat detail dibuka ulang.
- Q: Bila API sudah menyimpan penutupan tetapi pemuatan ulang detail sesudahnya gagal, apa yang tampil di layar? (DT-1, langkah 7; temuan `design-notes.md` §5) → A: Dialog tertutup; tampil pesan 4a UC-05 "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi**, tanpa Kotak Info Sukses. Coba Lagi memuat detail terbaru (status Ditutup), juga tanpa Kotak Info Sukses.
- Q: Bila data detail dari API tidak lengkap untuk bagian UC-10 (tanpa id kejadian atau tanpa waktu Pemadaman Selesai pada status Pemadaman Selesai; tanpa keterangan ada/tidaknya Konfirmasi Selesai pada status Ditutup), apa yang tampil? (keputusan plan 2026-12-02) → A: Longgar: detail UC-05 tetap tampil tanpa bagian UC-10. Pada Pemadaman Selesai, Kotak Info permintaan dan tombol tidak tampil; pada Ditutup, Kotak Info ditutup otomatis hanya tampil bila API menyatakan secara eksplisit bahwa tidak ada Konfirmasi Selesai.

### Session 2026-12-13 (koreksi teks prasyarat/pascakondisi)

- Alasan: Prasyarat belum menyebut Warga sudah masuk, berbeda dengan UC Warga lainnya. Kalimat lama berasal dari `UC-10.md` v0.7. Perilaku aplikasi, kode, dan skenario penerimaan tidak berubah.
- Q: Apakah kalimat prasyarat perlu dikoreksi? → A: Ya. Prasyarat menjadi "Warga sudah masuk (UC-02), dan kejadian miliknya berstatus Pemadaman Selesai (resolved)."

### Session 2026-12-14 (alternatif \*b dikeluarkan)

- Q: Apakah \*b "Api menyala lagi setelah ditutup: warga membuat laporan baru (UC-03)" termasuk alur UC-10? → A: Tidak. Isinya awal UC-03 dan aturan BR-17, bukan langkah menyatakan pemadaman selesai; kode bintang juga bukan pola R&S, dan teks alur tidak boleh merujuk UC lain. \*b dikeluarkan dari teks; aturannya tetap di BR-17 dan FR-010. `CitizenHomePage`, `ReportService`, dan pesan `startReport()` dikeluarkan dari sequence dan class UC-10. Perilaku aplikasi tidak berubah.

## User Scenarios & Testing *(mandatory)*

> Data uji disiapkan lewat API tiruan atau aplikasi web admin. "W" adalah Warga pelapor; `LA-0102` adalah laporan contoh milik W. "T₀" adalah waktu kejadian berubah menjadi Pemadaman Selesai, dan "T₀ + 3 hari" (= T₀ + 72 jam, clarify T-01) adalah batas konfirmasi. W2 adalah Warga pelapor laporan ganda pada kejadian yang sama. Kondisi batas ditandai *(batas)*.

### User Story 1 - Menyatakan pemadaman selesai (Priority: P1)

Warga membuka detail laporan berstatus Pemadaman Selesai, melihat permintaan konfirmasi dan batas waktunya, menekan Nyatakan pemadaman selesai, menyetujui dialog, dan status kejadian menjadi Ditutup.

**Why this priority**: inti FR-23 dan BR-16; satu-satunya cara Warga menutup kejadian.

**Independent Test**: Masuk sebagai W, siapkan `LA-0102` berstatus Pemadaman Selesai sejak T₀, buka detailnya, jalankan langkah 3–5, lalu periksa status di aplikasi dan di API tiruan.

**Acceptance Scenarios**:

1. **Given** kejadian `LA-0102` berstatus Pemadaman Selesai sejak T₀, **When** W membuka detail `LA-0102` dari Riwayat Laporan, **Then** layar Detail Laporan tampil dengan lencana "Pemadaman Selesai", Kotak Info "Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum {T₀ + 72 jam}. Tanpa konfirmasi, laporan ditutup otomatis.", dan tombol **Nyatakan pemadaman selesai**; isi detail UC-05 (Data Laporan, nama Petugas Polres, Riwayat Status) tetap tampil. Contoh: T₀ = 17 Nov 2026 · 10.02 WIB → batas tertulis "20 Nov 2026 · 10.02 WIB". *(langkah 1–2; FR-23; clarify T-01)*
1a. **Given** T₀ = 30 Nov 2026 · 23.30 WIB, **When** detail dibuka, **Then** batas tertulis "3 Des 2026 · 23.30 WIB" (72 jam, melewati pergantian bulan). *(clarify T-01)* *(batas: pergantian bulan)*
2. **Given** skenario 1 tetapi detail dibuka dengan mengetuk notifikasi permintaan konfirmasi (UC-07), **When** layar tampil, **Then** isinya sama dengan skenario 1. *(langkah 1; UC-07 US2-2)*
3. **Given** skenario 1, **When** W menekan Nyatakan pemadaman selesai, **Then** tampil dialog yang menyatakan laporan akan ditutup dan tidak dapat dibuka kembali, dengan tombol **Ya, api sudah padam** dan **Batal**, dan API tiruan belum mencatat permintaan penutupan. *(langkah 3–4)*
4. **Given** dialog skenario 3 tampil, **When** W menekan Ya, api sudah padam, **Then** aplikasi mengirim penutupan (status `closed`) untuk kejadian `LA-0102` ke API, dan API tiruan mencatat tepat satu permintaan penutupan untuk kejadian itu. *(langkah 5–6; FR-23)*
5. **Given** skenario 4 dan API menyimpan penutupan, **When** aplikasi menerima jawaban, **Then** layar Detail Laporan `LA-0102` tetap terbuka (S15c) dan detailnya dimuat ulang dari API. Lencana menjadi "Ditutup" (bukan `closed`), tahap Ditutup pada linimasa bertanggal, dan tampil Kotak Info Sukses "Laporan ditutup. Terima kasih atas konfirmasi Anda.". Kotak Info permintaan konfirmasi dan tombol Nyatakan pemadaman selesai tidak tampil lagi. API tiruan mencatat satu permintaan detail ulang setelah penutupan. *(langkah 7; NFR-08; clarify T-04)*
5a. **Given** skenario 5, **When** W tetap di layar tanpa menyentuh apa pun, **Then** Kotak Info Sukses masih tampil pada detik ke-3 dan sudah hilang pada detik ke-5, sementara lencana "Ditutup" tetap tampil. *(clarify jawaban ke-8)* *(batas: 4 detik)*
5b. **Given** skenario 4, API menyimpan penutupan, dan API tiruan diatur gagal (tidak terhubung) untuk permintaan detail ulang berikutnya, **When** aplikasi menerima jawaban penutupan, **Then** dialog tertutup dan tampil pesan "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi**; Kotak Info Sukses tidak tampil. **When** API tiruan dipulihkan dan W menekan Coba Lagi, **Then** detail `LA-0102` tampil dengan lencana "Ditutup", tanpa tombol konfirmasi dan tanpa Kotak Info Sukses, dan API tiruan tetap mencatat tepat satu permintaan penutupan. *(langkah 7; UC-05 4a; clarify DT-1)*
6. **Given** skenario 5, **When** W kembali ke Riwayat Laporan lalu membuka `LA-0102` lagi, **Then** detail menampilkan status "Ditutup" tanpa tombol konfirmasi, tanpa Kotak Info Sukses, dan tanpa Kotak Info ditutup otomatis. Riwayat Status menampilkan tahap Ditutup bertanggal sebagai tahap terakhir. *(pascakondisi; BR-07; UC-05 FR-008; clarify T-04)*

---

### User Story 2 - Tombol hanya pada Pemadaman Selesai; laporan Ditutup tidak dapat diubah (Priority: P1)

Tombol Nyatakan pemadaman selesai dan permintaan konfirmasi hanya tampil pada status Pemadaman Selesai. Laporan yang sudah Ditutup tidak menampilkan tindakan apa pun untuk mengubah atau membuka ulang.

**Why this priority**: kriteria penerimaan UC-10 ("Tombol hanya muncul pada status Pemadaman Selesai", "Laporan yang sudah ditutup tidak dapat diubah"); BR-17.

**Independent Test**: Siapkan tujuh laporan W, satu untuk setiap status, buka detail masing-masing, dan catat apakah tombol dan permintaan konfirmasi tampil.

**Acceptance Scenarios**:

1. **Given** W memiliki laporan berstatus Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, dan Ditolak, **When** W membuka detail masing-masing, **Then** tombol Nyatakan pemadaman selesai dan permintaan konfirmasi beserta batas waktunya **hanya** tampil pada laporan Pemadaman Selesai. *(kriteria penerimaan UC-10; FR-23)* *(batas: semua status)*
2. **Given** laporan berstatus Pemadaman Berlangsung (satu tahap sebelum Pemadaman Selesai), **When** detail dibuka, **Then** tombol tidak tampil. *(batas: status tepat sebelum resolved)*
3. **Given** laporan berstatus Ditutup (satu tahap sesudah Pemadaman Selesai), baik ditutup oleh Warga maupun otomatis, **When** detail dibuka, **Then** tidak ada tombol Nyatakan pemadaman selesai, dan tidak ada tindakan lain untuk mengubah status atau membuka ulang laporan. *(kriteria penerimaan UC-10; BR-17; BR-07)* *(batas: status tepat sesudah resolved)*
4. **Given** laporan ganda `LA-0105` milik W2 yang kejadiannya (laporan utama `LA-0102`) berstatus Pemadaman Selesai, **When** W2 membuka detail `LA-0105`, **Then** Kotak Info laporan ganda dengan nomor laporan utama dan Kotak Info "Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai {T₀ + 72 jam}. Tanpa konfirmasi, laporan ditutup otomatis." tampil, teks "Konfirmasi bahwa api sudah benar-benar padam …" tidak tampil, dan tombol Nyatakan pemadaman selesai **tidak** tampil. *(UC-05 US6-3; clarify T-07, jawaban ke-7)* *(batas: pelapor laporan ganda)*
5. **Given** skenario 4, **When** W (pelapor laporan utama) membuka detail `LA-0102`, **Then** tombol Nyatakan pemadaman selesai tampil. Setelah W menutup kejadian (US1) dan W2 membuka `LA-0105` lagi, lencana tampil "Ditutup" tanpa Kotak Info ditutup otomatis. *(BR-09; clarify T-07)*
6. **Given** data detail API untuk laporan utama berstatus Pemadaman Selesai tidak memuat id kejadian atau waktu Pemadaman Selesai, **When** W membuka detailnya, **Then** isi detail UC-05 dan lencana "Pemadaman Selesai" tampil tanpa Kotak Info permintaan, tanpa tombol Nyatakan pemadaman selesai, dan tanpa pesan galat. *(FR-014)* *(batas: data tidak lengkap)*
7. **Given** data detail API untuk laporan berstatus Ditutup tidak menyatakan ada/tidaknya Konfirmasi Selesai, **When** W membuka detailnya, **Then** lencana "Ditutup" tampil tanpa Kotak Info ditutup otomatis dan tanpa tindakan apa pun. *(FR-014, FR-007)* *(batas: data tidak lengkap)*

---

### User Story 3 - Membatalkan pada dialog konfirmasi (Priority: P2)

Warga yang menekan Batal pada dialog tidak menutup laporan.

**Why this priority**: alternatif 5a; mencegah penutupan tidak sengaja pada status yang tidak dapat dibuka kembali.

**Independent Test**: Buka detail laporan Pemadaman Selesai, tekan tombol, lalu Batal; periksa API tiruan.

**Acceptance Scenarios**:

1. **Given** dialog konfirmasi tampil untuk `LA-0102`, **When** W menekan Batal, **Then** dialog tertutup, layar Detail Laporan tetap menampilkan status "Pemadaman Selesai", permintaan konfirmasi, batas waktu, dan tombol Nyatakan pemadaman selesai, dan API tiruan tidak mencatat permintaan penutupan. *(5a)*
2. **Given** skenario 1, **When** W menekan Nyatakan pemadaman selesai lagi, **Then** dialog konfirmasi tampil kembali. *(5a lalu langkah 3–4)*

---

### User Story 4 - Ditutup otomatis setelah 3 hari (Priority: P2)

Bila Warga tidak mengonfirmasi dalam 3 hari, API menutup laporan otomatis; aplikasi menampilkan status Ditutup dengan keterangan otomatis.

**Why this priority**: alternatif \*a dan BR-16; penutupan otomatis ada di API (NFR-02), aplikasi hanya menampilkannya.

**Independent Test**: Di API tiruan, ubah `LA-0102` dari Pemadaman Selesai menjadi Ditutup sebagai penutupan otomatis (tanpa konfirmasi Warga), lalu buka detailnya.

**Acceptance Scenarios**:

1. **Given** kejadian `LA-0102` ditutup otomatis oleh API tanpa konfirmasi W, **When** W membuka detail `LA-0102`, **Then** layar Detail Laporan (S15t) menampilkan lencana "Ditutup" dan Kotak Info "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari.", tanpa tombol Nyatakan pemadaman selesai. Isi detail UC-05 dan linimasa dengan tahap Ditutup bertanggal tetap tampil. *(\*a; BR-16; clarify T-05)*
2. **Given** kejadian `LA-0103` ditutup oleh konfirmasi W (US1), sehingga data detail API memuat Konfirmasi Selesai, **When** W membuka detail `LA-0103`, **Then** Kotak Info ditutup otomatis **tidak** tampil. *(\*a pembeda; clarify T-05)*
2a. **Given** skenario 1, **When** W keluar dari detail lalu membukanya lagi, **Then** Kotak Info ditutup otomatis tetap tampil. *(clarify T-05: tampil setiap kali dibuka)*
3. **Given** waktu sekarang sebelum T₀ + 3 hari dan API masih mengirim status Pemadaman Selesai, **When** W membuka detail, **Then** tombol Nyatakan pemadaman selesai tampil dan status tetap "Pemadaman Selesai". *(BR-16)* *(batas: sesaat sebelum batas waktu)*
4. **Given** waktu sekarang sudah melewati T₀ + 3 hari, **When** W membuka detail, **Then** status yang tampil adalah status yang dikirim API; aplikasi tidak menutup atau mengubah status kejadian sendiri. Bila API masih mengirim Pemadaman Selesai, Kotak Info (dengan batas yang sudah lewat) dan tombol Nyatakan pemadaman selesai tetap tampil tanpa teks tambahan. *(NFR-02; clarify T-01)* *(batas: batas waktu terlewat)*

---

### User Story 5 - Laporan sudah ditutup saat mengirim (409) (Priority: P2)

Bila API menolak penutupan karena kejadian sudah ditutup, aplikasi menampilkan status terbaru.

**Why this priority**: alternatif 6a; misalnya API sudah menutup otomatis saat Warga menekan Ya, api sudah padam, atau kejadian sudah ditutup dari perangkat atau pelapor lain.

**Independent Test**: Buka detail `LA-0102` berstatus Pemadaman Selesai, lalu tutup kejadiannya di API tiruan sebelum menekan Ya, api sudah padam; atur API tiruan menjawab 409.

**Acceptance Scenarios**:

1. **Given** detail `LA-0102` tampil dengan status Pemadaman Selesai, lalu kejadiannya ditutup di API, **When** W menekan Nyatakan pemadaman selesai, Ya, api sudah padam, dan API menjawab 409, **Then** dialog tertutup, tampil Kotak Info Peringatan "Laporan ini sudah ditutup. Status terbaru ditampilkan.", dan detail dimuat ulang dari API. Lencana menjadi "Ditutup", linimasa memuat tahap Ditutup bertanggal, tombol Nyatakan pemadaman selesai dan Kotak Info permintaan tidak tampil lagi, dan Kotak Info Sukses tidak tampil. *(6a; clarify T-06)*
2. **Given** skenario 1 dengan kejadian ditutup otomatis oleh API (lewat T₀ + 72 jam), **When** API menjawab 409, **Then** Kotak Info Peringatan yang sama tampil bersama Kotak Info "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari." dan lencana "Ditutup". *(6a + \*a; clarify T-06)* *(batas: konfirmasi tepat setelah batas waktu)*
3. **Given** API menjawab 409 lalu pemuatan ulang detail gagal karena jaringan, **When** layar diperbarui, **Then** tampil "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi. Setelah jaringan pulih dan Coba Lagi ditekan, detail dengan status "Ditutup" tampil. *(6a; UC-05 4a; clarify T-06)*

---

### User Story 6 - Api menyala lagi setelah ditutup (Priority: P3)

Laporan yang sudah Ditutup tidak dibuka ulang; bila api menyala lagi, Warga membuat laporan baru lewat UC-03.

**Why this priority**: BR-17 dan FR-010; tidak ada perilaku baru selain memastikan laporan Ditutup tidak dibuka ulang.

**Independent Test**: Buka detail laporan berstatus Ditutup; lalu buat laporan baru lewat tombol LAPOR di Beranda Warga.

**Acceptance Scenarios**:

1. **Given** `LA-0102` berstatus Ditutup, **When** W memeriksa layar Detail Laporan, **Then** tidak ada tindakan untuk membuka ulang laporan atau mengubah statusnya, dan tidak ada ajakan atau tombol membuat laporan baru. *(BR-17; clarify T-08)*
2. **Given** `LA-0102` berstatus Ditutup, **When** W membuat laporan baru lewat alur UC-03, **Then** laporan baru terkirim dengan nomor laporan baru, dan status `LA-0102` tetap "Ditutup". *(BR-17; hasil kaitan laporan ganda bergantung pada P-15)*

---

### User Story 7 - Sesi berakhir (Priority: P3)

Bila sesi kedaluwarsa saat memuat detail atau mengirim penutupan, berlaku alur \*a UC-02.

**Why this priority**: rujukan UC-02, bukan perilaku baru.

**Independent Test**: Buat token W kedaluwarsa di API tiruan, lalu tekan Ya, api sudah padam.

**Acceptance Scenarios**:

1. **Given** token W sudah kedaluwarsa, **When** W menekan Ya, api sudah padam dan API menjawab 401, **Then** tampil "Sesi Anda telah berakhir. Silakan masuk kembali.", layar Masuk terbuka, dan status kejadian di API tetap Pemadaman Selesai. *(rujukan \*a UC-02)*

---

### User Story 8 - Penutupan gagal terkirim (Priority: P2)

Bila penutupan tidak dapat dikirim, aplikasi menampilkan pesan, status tidak berubah, dan Warga mengirim ulang secara manual.

**Why this priority**: alternatif 6b (clarify T-02/T-03). Sinyal di lokasi karhutla Sekadau sering lemah, jadi Warga harus tahu bahwa laporannya belum ditutup.

**Independent Test**: Aktifkan mode pesawat lalu tekan Ya, api sudah padam. Matikan mode pesawat, lalu kirim lagi. Ulangi dengan API tiruan yang diperlambat.

**Acceptance Scenarios**:

1. **Given** detail `LA-0102` berstatus Pemadaman Selesai dan perangkat tanpa jaringan, **When** W menekan Nyatakan pemadaman selesai lalu Ya, api sudah padam, **Then** dialog tertutup dan tampil Kotak Info Galat "Laporan belum ditutup. Periksa jaringan lalu coba lagi.". Lencana tetap "Pemadaman Selesai", Kotak Info permintaan dan tombol Nyatakan pemadaman selesai tetap tampil dan aktif, dan API tiruan tidak mencatat penutupan. *(6b; clarify T-02)*
2. **Given** skenario 1, **When** jaringan pulih dan W menekan Nyatakan pemadaman selesai lagi, **Then** dialog konfirmasi muncul kembali, dan setelah Ya, api sudah padam ditekan, hasilnya sama seperti US1-5. *(6b; clarify T-02)*
3. **Given** jaringan pulih tanpa W menekan tombol lagi, **When** W menunggu di layar detail, **Then** tidak ada penutupan yang terkirim otomatis dan lencana tetap "Pemadaman Selesai". *(clarify T-02: tanpa antrean)* *(batas)*
4. **Given** API tiruan menjawab galat server (5xx) atau tidak menjawab sampai batas waktu habis, **When** W menekan Ya, api sudah padam, **Then** hasilnya sama seperti skenario 1. *(6b; clarify T-02)*
5. **Given** API tiruan diperlambat 5 detik, **When** W menekan Ya, api sudah padam lalu mengetuk area tombol berulang kali selama menunggu, **Then** dialog tetap terbuka, tombol Ya, api sudah padam tampil nonaktif dengan indikator memuat, dan API tiruan mencatat tepat satu permintaan penutupan. *(clarify T-03)* *(batas: ketukan ganda)*

---

### User Story 9 - Akun tidak berwenang (403) (Priority: P3)

Bila API menolak penutupan karena akun tidak berwenang, aplikasi menampilkan pesan dan menyembunyikan tombol.

**Why this priority**: alternatif 6c (clarify T-07). Kewenangan diputuskan API (NFR-02), sehingga aplikasi tidak boleh terus menawarkan tindakan yang sudah ditolak.

**Independent Test**: Tampilkan detail `LA-0102` dengan tombol, lalu atur API tiruan menjawab 403 untuk penutupan.

**Acceptance Scenarios**:

1. **Given** detail `LA-0102` menampilkan tombol Nyatakan pemadaman selesai, **When** W menekan tombol itu, lalu Ya, api sudah padam, dan API menjawab 403, **Then** dialog tertutup, tampil Kotak Info Galat "Anda tidak berwenang menutup laporan ini.", tombol dan Kotak Info permintaan konfirmasi tidak tampil lagi, lencana tetap "Pemadaman Selesai", dan API tiruan tidak menerima permintaan detail ulang. *(6c; clarify T-07)*
2. **Given** skenario 1 dan API tiruan kemudian mengirim `LA-0102` sebagai laporan utama milik W, **When** W kembali ke Riwayat Laporan lalu membuka `LA-0102` lagi, **Then** tampilan mengikuti data API (Kotak Info permintaan dan tombol tampil lagi). *(clarify T-07: penyembunyian hanya selama layar terbuka)* *(batas)*

---

### Edge Cases

- **Setiap status**: tombol dan permintaan konfirmasi hanya pada Pemadaman Selesai (US2-1); status tepat sebelum (Pemadaman Berlangsung) dan sesudah (Ditutup) tanpa tombol (US2-2, US2-3).
- **Batas waktu 3 hari** (= 72 jam, clarify T-01): batas melewati pergantian bulan (US1-1a); sebelum batas tombol tampil (US4-3); sesudah batas status mengikuti API, Kotak Info dan tombol tetap tampil selama API mengirim Pemadaman Selesai (US4-4); konfirmasi tepat setelah API menutup otomatis → 409 (US5-2).
- **Dibatalkan pada dialog**: tidak ada permintaan terkirim (US3-1).
- **Ditutup oleh Warga vs otomatis**: Kotak Info ditutup otomatis hanya tampil bila kejadian Ditutup tanpa Konfirmasi Selesai pada data API, dan tetap tampil setiap kali detail dibuka. Kotak Info Sukses hanya tampil setelah Warga menutup dan hilang setelah 4 detik atau saat layar ditinggalkan (US1-5, US1-5a, US1-6, US4-1, US4-2, US4-2a; clarify T-04/T-05).
- **Laporan ganda Pemadaman Selesai**: Kotak Info laporan ganda dan Kotak Info "Menunggu konfirmasi pelapor utama …" tampil tanpa tombol; hanya pelapor laporan utama yang melihat tombol (US2-4, US2-5; clarify T-07).
- **Tidak dibuka ulang**: laporan Ditutup tanpa tindakan apa pun (US2-3, US6-1).
- **Gagal terkirim** (tidak terhubung, batas waktu, 5xx): status tidak berubah, kirim ulang manual, tanpa kirim otomatis (US8-1 sampai US8-4; clarify T-02).
- **Ketukan ganda** selama mengirim: tepat satu permintaan (US8-5; clarify T-03).
- **409 ke Ditutup otomatis** dan **409 lalu pemuatan ulang gagal** (US5-2, US5-3; clarify T-06).
- **Penutupan tersimpan lalu pemuatan ulang gagal**: pesan 4a UC-05 + Coba Lagi, tanpa Kotak Info Sukses; tidak ada pengiriman penutupan kedua (US1-5b; clarify DT-1).
- **Data detail API tidak lengkap**: detail UC-05 tampil tanpa bagian UC-10; tidak ada pesan galat tambahan (US2-6, US2-7; FR-014; keputusan plan 2026-12-02).
- **Tidak berwenang (403)**: tombol dan Kotak Info permintaan disembunyikan hanya selama layar terbuka; saat dibuka ulang, tampilan mengikuti data API (US9-1, US9-2; clarify T-07).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Layar Detail Laporan MUST menampilkan tombol **Nyatakan pemadaman selesai** hanya bila status kejadian laporan itu Pemadaman Selesai (`resolved`) **dan** laporan itu adalah laporan utama kejadian. Tombol MUST NOT tampil pada status lain maupun pada laporan ganda; pada laporan ganda berstatus Pemadaman Selesai, Kotak Info permintaan tetap tampil dengan teks laporan ganda FR-002. *(langkah 2–3; kriteria penerimaan UC-10; FR-23; clarify T-07)*
- **FR-002**: Pada status Pemadaman Selesai, layar Detail Laporan MUST menampilkan, bersama isi detail UC-05, Kotak Info "Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis." Tanggal-jam batas MUST sama dengan waktu Pemadaman Selesai dari data detail API ditambah 72 jam, dengan format `20 Nov 2026 · 10.02 WIB`. Bila batas sudah terlewat tetapi status masih Pemadaman Selesai, Kotak Info dan tombol MUST tetap tampil tanpa teks tambahan. Pada laporan ganda, Kotak Info MUST berbunyi "Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis." dengan batas yang sama. *(langkah 2; FR-23; clarify T-01, jawaban ke-7)*
- **FR-003**: Saat Nyatakan pemadaman selesai ditekan, aplikasi MUST menampilkan dialog konfirmasi yang menyatakan laporan akan ditutup dan tidak dapat dibuka kembali, dengan tombol **Ya, api sudah padam** dan **Batal**, dan MUST NOT mengirim apa pun sebelum Ya, api sudah padam ditekan. *(langkah 4)*
- **FR-004**: Saat Batal ditekan, aplikasi MUST menutup dialog tanpa mengirim apa pun dan tanpa mengubah status yang tampil. *(5a)*
- **FR-005**: Saat Ya, api sudah padam ditekan, aplikasi MUST mengirim penutupan (status `closed`) untuk kejadian laporan itu ke API. *(langkah 6; FR-23)*
- **FR-005a**: Selama permintaan penutupan dikirim, dialog MUST tetap terbuka dan tombol Ya, api sudah padam MUST nonaktif dengan indikator memuat sampai jawaban API diterima. *(langkah 6; clarify T-03)*
- **FR-005b**: Bila penutupan gagal terkirim (tidak terhubung, gagal terhubung ke API, batas waktu habis, galat server/respons tak terduga), aplikasi MUST menutup dialog dan menampilkan Kotak Info Galat "Laporan belum ditutup. Periksa jaringan lalu coba lagi.". Lencana status, Kotak Info permintaan, dan tombol MUST tetap seperti sebelumnya. Pengiriman ulang MUST manual lewat tombol Nyatakan pemadaman selesai (dengan dialog), dan aplikasi MUST NOT menyimpan atau mengirim penutupan otomatis di latar. *(6b; clarify T-02)*
- **FR-006**: Setelah API menyimpan penutupan, aplikasi MUST tetap di layar Detail Laporan dan memuat ulang seluruh detail dari API. Lencana MUST menjadi "Ditutup" dan tahap Ditutup pada linimasa MUST bertanggal. Aplikasi MUST menampilkan Kotak Info Sukses "Laporan ditutup. Terima kasih atas konfirmasi Anda." dan MUST NOT lagi menampilkan tombol Nyatakan pemadaman selesai maupun Kotak Info permintaan konfirmasi. Kotak Info Sukses MUST hilang otomatis 4 detik setelah tampil (atau saat layar ditinggalkan) dan MUST NOT tampil saat detail dibuka ulang. Bila pemuatan ulang detail gagal, aplikasi MUST menampilkan pesan 4a UC-05 "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi dan MUST NOT menampilkan Kotak Info Sukses, baik saat gagal maupun setelah Coba Lagi berhasil. *(langkah 7; clarify T-04, jawaban ke-8, DT-1)*
- **FR-007**: Bila kejadian berstatus Ditutup dan data detail API menyatakan kejadian **tidak** memiliki Konfirmasi Selesai (FR-014), layar Detail Laporan MUST menampilkan lencana "Ditutup" dan Kotak Info "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari." setiap kali detail dibuka. Kotak Info ini MUST NOT tampil bila data API memuat Konfirmasi Selesai. *(\*a; BR-16; clarify T-05 dan jawaban ke-6)*
- **FR-008**: Bila API menjawab 409 saat penutupan dikirim, aplikasi MUST menutup dialog, menampilkan Kotak Info Peringatan "Laporan ini sudah ditutup. Status terbaru ditampilkan.", dan memuat ulang seluruh detail dari API. Lencana, linimasa, dan Kotak Info MUST mengikuti status terbaru sesuai FR-001/FR-002/FR-007, tanpa Kotak Info Sukses. Bila pemuatan ulang gagal, aplikasi MUST menampilkan pesan 4a UC-05 dengan tombol Coba Lagi. *(6a; clarify T-06)*
- **FR-009**: Aplikasi MUST NOT mengubah atau menutup status kejadian sendiri; status yang tampil MUST berasal dari API, termasuk setelah batas 3 hari terlewat. *(NFR-02; BR-16)*
- **FR-010**: Laporan berstatus Ditutup MUST NOT menampilkan tindakan untuk membuka ulang atau mengubah status, dan MUST NOT menampilkan ajakan atau tombol membuat laporan baru. *(BR-17; kriteria penerimaan UC-10; clarify T-08)*
- **FR-011**: Label status MUST memakai teks Indonesia `docs/design.md` §2.3 ("Pemadaman Selesai", "Ditutup"), bukan nilai kode. *(NFR-08)*
- **FR-012**: Bila API menjawab 401, aplikasi MUST menjalankan alur \*a UC-02. *(rujukan UC-02)*
- **FR-013**: Bila API menjawab 403 saat penutupan dikirim, aplikasi MUST menutup dialog, menampilkan Kotak Info Galat "Anda tidak berwenang menutup laporan ini.", dan menyembunyikan tombol serta Kotak Info permintaan selama layar detail itu terbuka. Aplikasi MUST NOT memuat ulang detail, MUST NOT mengubah lencana atau linimasa, dan MUST NOT menyimpan penanda di perangkat. *(6c; clarify T-07)*
- **FR-014**: Bila data detail API pada status Pemadaman Selesai tidak memuat id kejadian atau waktu Pemadaman Selesai, layar Detail Laporan MUST menampilkan isi detail UC-05 tanpa Kotak Info permintaan dan tanpa tombol Nyatakan pemadaman selesai. Pada status Ditutup, Kotak Info ditutup otomatis MUST tampil hanya bila data API menyatakan secara eksplisit bahwa kejadian tidak memiliki Konfirmasi Selesai; bila keterangan itu tidak ada, hanya lencana "Ditutup" yang tampil. *(keputusan plan 2026-12-02)*

### Key Entities *(include if feature involves data)*

- **Kejadian**: tiket tempat status melekat (BR-09); objek yang ditutup di UC ini. Tidak ada atribut "cara penutupan" (clarify 2026-12-02, jawaban ke-6).
- **Status Penanganan**: UC-10 hanya memindahkan Pemadaman Selesai (`resolved`) → Ditutup (`closed`).
- **Riwayat Status**: catatan perubahan status beserta waktu perubahan; waktu Pemadaman Selesai menjadi dasar batas 3 hari, dan tahap Ditutup bertambah setelah penutupan.
- **Konfirmasi Selesai**: pernyataan Warga yang menutup Kejadian (domain model: Warga 1 — 0..* Konfirmasi Selesai; Konfirmasi Selesai 0..1 — 1 Kejadian). Kejadian yang ditutup otomatis tidak memiliki Konfirmasi Selesai; data detail API memuat ada/tidaknya Konfirmasi Selesai, dan dari situ aplikasi mengenali penutupan otomatis (clarify T-05 dan jawaban ke-6).
- **Laporan**: laporan milik Warga yang dibuka detailnya; menunjuk ke Kejadian. Laporan utama dibedakan dari laporan ganda lewat nomor laporan utama kejadian (domain model: Kejadian.nomor laporan utama). Hanya pelapor laporan utama yang dapat menutup (clarify T-07).
- **Warga** dan **Sesi**: pelapor yang sedang masuk.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Warga dapat menutup laporan berstatus Pemadaman Selesai dari layar detailnya dengan 2 ketukan (Nyatakan pemadaman selesai + Ya, api sudah padam).
- **SC-002**: Pada BBT, untuk 100% dari tujuh status yang diuji, tombol dan permintaan konfirmasi tampil hanya pada Pemadaman Selesai (0 tampil salah).
- **SC-003**: Pada BBT, 100% laporan berstatus Pemadaman Selesai menampilkan tanggal-jam batas yang sama persis dengan waktu Pemadaman Selesai + 72 jam.
- **SC-004**: Pada BBT, 0 permintaan penutupan terkirim saat Batal ditekan, dan tepat 1 permintaan terkirim untuk setiap Ya, api sudah padam.
- **SC-005**: Pada BBT, 0 laporan berstatus Ditutup menampilkan tindakan membuka ulang atau mengubah status.
- **SC-006**: Semua kriteria penerimaan US1–US9 lulus Black Box Testing oleh peneliti; UC-05 US6 dan UC-07 US2-2 (bagian konfirmasi) diuji bersama BBT UC-10.

## Assumptions

- Penutupan otomatis 3 hari, validasi transisi, dan kewenangan pelapor dilakukan API (NFR-02); aplikasi hanya mengirim permintaan dan menampilkan hasil.
- Bagian konfirmasi UC-10 berada pada layar Detail Laporan UC-05 (alternatif 5c, clarify UC-05 2026-12-01); S15, S15c, dan S15t adalah keadaan layar Detail Laporan (clarify T-04/T-05), sedangkan S15d adalah dialog di atas layar itu.
- Data detail API memuat waktu Pemadaman Selesai (`resolved_at`, `docs/03-api/kebutuhan-api-mobile.md` no. 5) dan ada/tidaknya Konfirmasi Selesai pada kejadian yang Ditutup. Data Konfirmasi Selesai belum tercantum di daftar kebutuhan API dan perlu disepakati dengan tim web (clarify T-05 dan jawaban ke-6).
- Status dan isi detail diambil dari API saat detail dibuka (pola UC-05); UC-10 tidak menambah pemuatan ulang otomatis selama layar terbuka.
- P-15 (kaitan laporan ganda ke kejadian yang sudah Pemadaman Selesai) masih terbuka di katalog; US6-2 hanya memeriksa bahwa laporan Ditutup tidak berubah.
- Hanya pelapor laporan utama yang dapat menutup (clarify T-07). Kebutuhan API no. 6 menyebut "hanya pelapor"; penegasan "pelapor laporan utama" perlu disepakati dengan tim web.
- Hal yang tidak dijelaskan teks UC-10 dicatat sebagai temuan T-01–T-08 di `robustness-notes.md` §3 dan sudah diselesaikan lewat `/speckit-clarify` 2026-12-02. Teks pesan dan dialog perlu dicocokkan dengan Figma (S15/S15d/S15c/S15t) saat *detailed design*.
