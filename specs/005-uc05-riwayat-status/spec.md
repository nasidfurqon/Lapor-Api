# Feature Specification: UC-05 · Memantau status dan riwayat laporan

**Feature Branch**: `nasidfurqon/monitoring_history` (folder fitur: `specs/005-uc05-riwayat-status`)

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "UC-05 Memantau status dan riwayat laporan. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-05.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-11, FR-14, FR-15, BR-09, BR-13, BR-14 dan istilah domain model. Fokus: daftar laporan + draf, saringan 7 status, detail (foto, keterangan, lokasi, status, Petugas Polres, riwayat bertanggal), alasan penolakan, laporan utama untuk laporan ganda, tanpa posisi petugas. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard S8, S9, S9b, S9c hanya untuk nama layar."

## Use Case UC-05 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-05 |
| **Nama** | Memantau status dan riwayat laporan |
| **Tujuan** | Warga mengetahui perkembangan penanganan laporannya (status, riwayat status bertanggal, dan petugas yang menangani) tanpa melihat posisi petugas (FR-14, FR-15, BR-14). |
| **Aktor** | Warga |
| **Pemicu** | Warga membuka tab Riwayat (atau membuka Beranda Warga, alternatif 1a). |
| **Prasyarat** | Warga sudah masuk (UC-02). |
| **Layar storyboard** | S8 Riwayat Laporan, S9 Detail Laporan. S9b Detail Ditolak dan S9c Detail Laporan Ganda adalah **keadaan** layar S9, bukan layar terpisah (clarify 2026-12-01). Layar UC lain yang dirujuk: S7 Daftar Draf (UC-04 FR-012); S15 Detail Pemadaman Selesai (UC-10) adalah keadaan layar S9 yang sama (alternatif 5c) |
| **Rujukan** | FR-11, FR-14, FR-15 · BR-09, BR-13, BR-14 · NFR-02, NFR-08 |
| **Use case terkait** | UC-03 (laporan yang dipantau; laporan ganda 10b), UC-04 (draf tampil di Riwayat Laporan, FR-012 UC-04), UC-10 (lanjutan alternatif 5c), UC-02 (alur \*a sesi berakhir) |

### Alur utama (*sunny day*)

1. Warga membuka tab Riwayat.
2. Aplikasi meminta daftar laporan milik warga dari API dan menampilkannya, termasuk draf lokal.
3. Warga dapat menyaring daftar menurut status.
4. Warga memilih satu laporan.
5. Aplikasi menampilkan detail: foto, keterangan, lokasi, status, nama Petugas Polres yang menangani, dan riwayat status bertanggal.

**Rujukan alur utama** *(dari dokumen yang sudah ada, bukan perilaku baru)*:

- *Langkah 1 (clarify 2026-12-01):* "tab Riwayat" adalah tab **Laporan** pada navigasi bawah Warga (Design System Mobile v0.7). Tab ini membuka layar berjudul "Riwayat Laporan" (S8). Setelah UC-05, navigasi bawah Warga hanya berisi tab **Beranda** dan **Laporan**; tab Notifikasi ditambah di UC-07, dan tab Akun menunggu UC yang mengaturnya.

- *Langkah 2:* penampilan draf lokal sudah diputuskan di UC-04 (FR-012, clarify 2026-11-30): draf milik Warga yang sedang masuk tampil dengan lencana "Draf", tanpa nomor laporan dan status penanganan; mengetuk kartu draf membuka Daftar Draf (S7). Kartu laporan terkirim menampilkan nomor laporan (`LA-xxxx`) dan status (UC-04 US7-1).
  *Rincian (clarify 2026-12-01, sesi 2):* kartu laporan terkirim berisi foto laporan (mini), lencana status, nomor laporan, dan "Dikirim {tanggal lapor}" (format `17 Nov 2026 · 10.02 WIB`), **tanpa judul**. Judul "Kebakaran lahan · Desa …" pada Figma dihapus.
  *Urutan (clarify sesi 2, T-02):* kartu laporan terkirim dan kartu draf bercampur, diurutkan menurut waktu lapor, terbaru di atas.
- *Langkah 2–5:* status yang tampil adalah status kejadian (tiket) tempat laporan itu berada, sehingga semua pelapor dalam satu kejadian melihat status yang sama (BR-09). Label status di layar mengikuti `docs/design.md` §2.3: Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, Ditolak.
- *Langkah 3:* "menurut status" berarti tujuh status penanganan pada BR-05 (`received`, `verified`, `assigned`, `in_progress`, `resolved`, `closed`, `rejected`).
  *Rincian (clarify 2026-12-01; diperbarui sesi 2, T-02):* saringan berupa chip **Semua**, **Draf**, dan 7 chip status (urutan dan label §2.3), hanya satu chip aktif. **Semua** aktif setiap tab Laporan dibuka dan menampilkan seluruh laporan terkirim beserta draf. Chip **Draf** hanya menampilkan draf; bila tidak ada draf: "Tidak ada draf laporan." (teks UC-04). Chip status hanya menampilkan laporan terkirim berstatus itu, tanpa draf; bila tidak ada hasil: "Tidak ada laporan berstatus {label status}." Urutan dalam setiap chip: waktu lapor terbaru di atas.
- *Pemuatan ulang (clarify sesi 3, T-12):* daftar diminta dari API setiap tab Laporan dibuka (chip kembali ke Semua) dan saat Warga menarik daftar ke bawah (tarik-untuk-segarkan; chip yang aktif tetap). Kembali dari Detail Laporan **tidak** memuat ulang; chip saringan dan posisi gulir tetap seperti sebelum detail dibuka. Bila tarik-untuk-segarkan gagal, berlaku 2b.
- *Langkah 5:* riwayat status adalah catatan perubahan status kejadian beserta waktunya (domain model: Kejadian 1 — 1..* Riwayat Status). Linimasa diurutkan menurut waktu, terlama di atas (`docs/design.md` §7.11).
  *Rincian (clarify 2026-12-01):* semua laporan terkirim, apa pun statusnya, dibuka di **satu** layar Detail Laporan yang mengikuti pola design system Figma "Detail Laporan (Warga)" (UC-05 · UC-10). Isinya:
  1. lencana status dan nomor laporan, tanpa judul (clarify sesi 2);
  2. Kotak Info bila berlaku (5a, 5b; Kotak Info Pemadaman Selesai milik UC-10);
  3. bagian **Data Laporan**: foto, lokasi (koordinat dan akurasi) beserta peta yang menandai titik lokasi laporan, keterangan (bila ada), dan tanggal lapor (format `17 Nov 2026 · 10.02 WIB`). Bila peta gagal dimuat, area peta diganti "Peta tidak dapat dimuat."; koordinat, akurasi, dan bagian lain tetap tampil. Satu laporan berisi satu foto; foto ditampilkan tunggal tanpa penanda urutan (clarify 2026-12-02).
  4. nama Petugas Polres yang menangani. Bagian ini hanya tampil bila kejadian sudah punya Petugas Polres (sejak Petugas Ditugaskan, termasuk Pemadaman Berlangsung, Pemadaman Selesai, Ditutup); pada Diterima, Terverifikasi, dan Ditolak bagian ini disembunyikan (clarify sesi 2);
  5. **Riwayat Status** berupa linimasa: tahap yang sudah terjadi berisi label status dan tanggal-waktunya saja, tanpa nama pengubah (clarify sesi 3, T-07), status terkini ditandai aktif, dan tahap berikutnya pada urutan Diterima → Terverifikasi → Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai → Ditutup tampil redup tanpa tanggal. Pada status akhir (Ditutup atau Ditolak, BR-07) tidak ada tahap redup.

  Peta hanya menandai lokasi laporan, tidak pernah posisi petugas (BR-14).

### Alur alternatif (*rainy day*)

- **1a.** Warga membuka Beranda Warga: aplikasi meminta daftar laporan milik Warga dari API dan menampilkan paling banyak tiga laporan terkirim terbaru di bagian Laporan Terakhir. Bagian ini tidak tampil bila Warga belum punya laporan terkirim atau daftar gagal dimuat. Warga memilih satu laporan di bagian itu, lalu alur berlanjut ke langkah 5.
  *Rincian (clarify 2026-12-01 sesi 2, T-15; sesi 4, DT-1):* kartu sama dengan kartu di Riwayat Laporan, terbaru di atas, dan draf tidak ikut. Mengetuk kartu membuka Detail Laporan; 4a, 5a, 5b, dan 5c tetap berlaku. Kembali dari Detail Laporan ke Beranda termasuk "Beranda dibuka", sehingga bagian ini dimuat ulang. Gagal memuat (jaringan tidak tersedia, batas waktu habis, galat server) tidak menampilkan pesan galat di Beranda; 401 tetap mengikuti \*a UC-02.

- **2a.** Belum ada laporan: aplikasi menampilkan keadaan kosong dengan ajakan melapor.
  *Rincian (clarify 2026-12-01):* "belum ada laporan" berarti tidak ada laporan terkirim **dan** tidak ada draf milik Warga yang sedang masuk. Keadaan kosong (pada chip Semua) berisi "Belum ada riwayat laporan." dan tombol **Buat Laporan** yang membuka alur UC-03, sama seperti tombol LAPOR di Beranda Warga. Bila ada draf saja, daftar menampilkan kartu draf tanpa keadaan kosong.
- **2b.** Daftar laporan gagal dimuat karena jaringan tidak tersedia (tidak terhubung, gagal terhubung ke API, atau batas waktu habis) atau galat server/respons tak terduga: Riwayat Laporan menampilkan "Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi** yang meminta ulang daftar (langkah 2). Kartu draf tetap tampil; tidak ada salinan daftar lama yang ditampilkan. Selama 2b, memilih chip apa pun tetap menampilkan pesan 2b: chip Semua/Draf beserta kartu draf, chip status tanpa kartu (clarify sesi 5, U2). *(clarify 2026-12-01)*
- **4a.** Detail laporan gagal dimuat karena sebab yang sama dengan 2b: layar detail menampilkan "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi** yang meminta ulang detail (langkah 4–5). *(clarify 2026-12-01)*
- **5a.** Laporan ditolak: detail menampilkan alasan penolakan dan catatan admin.
  *Rincian (clarify 2026-12-01):* alasan dan catatan admin tampil dalam Kotak Info di layar Detail Laporan (keadaan S9b); bagian lain (Data Laporan, Riwayat Status) tetap tampil. Bila catatan admin kosong, Kotak Info menampilkan "Tidak ada catatan dari admin." di tempat catatan, untuk alasan apa pun termasuk "Lainnya" (clarify sesi 3, T-08).
- **5b.** Laporan ganda: detail menampilkan nomor laporan utama; status mengikuti laporan utama.
  *Rincian (clarify 2026-12-01):* Kotak Info di layar Detail Laporan (keadaan S9c) memuat "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama." (teks S5c UC-03) dan nomor laporan utama sebagai teks yang tidak dapat diketuk (clarify sesi 3, T-11). 5b dapat berlaku bersama 5a atau 5c; kedua Kotak Info tampil.
- **5c.** Status Pemadaman Selesai: lanjut ke UC-10.
  *Rincian (clarify 2026-12-01):* laporan Pemadaman Selesai dibuka di layar Detail Laporan yang sama (UC-10 langkah 1 "Warga membuka detail laporan berstatus Pemadaman Selesai"). Isi UC-05 tetap tampil; Kotak Info permintaan konfirmasi dan tombol konfirmasi diatur dan diuji di UC-10.
- **\*a.** *(rujukan UC-02, bukan perilaku baru)* API menjawab 401 karena sesi kedaluwarsa saat meminta daftar atau detail: berlaku alur \*a UC-02 ("Sesi Anda telah berakhir. Silakan masuk kembali.", token dihapus, kembali ke layar Masuk). Alur \*a UC-02 berlaku untuk setiap panggilan API selama aplikasi dipakai.

> Kalimat alur utama, alternatif 2a, 5a, 5b, 5c, dan pascakondisi sama persis dengan `UC-05.md` v0.7. Alternatif diurutkan menurut nomor langkah. Alternatif 2b dan 4a serta semua *Rincian* bertanda *clarify* ditambahkan lewat clarify 2026-12-01 (lihat Clarifications); \*a adalah rujukan UC-02. Hal lain yang tidak dijelaskan teks **tidak ditebak**; semuanya dicatat sebagai *temuan* di `robustness-notes.md` §3. Prasyarat/pascakondisi dikoreksi lewat clarify 2026-12-13.

> **Penyuntingan 2026-12-13 (bukan perubahan perilaku):** bagian "Tambahan hasil clarify: Laporan Terakhir di Beranda Warga" (clarify 2026-12-01 sesi 2, T-15) dipindah menjadi alternatif **1a**, karena Beranda adalah jalan masuk lain menuju detail laporan. Isi, FR-012c, dan US8 tidak berubah; nomor langkah lain tidak bergeser.

### Pascakondisi

Detail laporan yang dipilih tampil dengan status kejadian, riwayat status bertanggal, dan nama Petugas Polres bila sudah ditugaskan; aplikasi tidak menampilkan posisi petugas.

### Aturan bisnis dan kebutuhan

- **FR-11**: Aplikasi menampilkan keterangan kepada pelapor jika laporannya dikaitkan sebagai laporan ganda, beserta nomor laporan utamanya.
- **FR-14**: Warga dapat melihat daftar laporannya, menyaringnya menurut status, dan membuka detail berisi foto, lokasi, keterangan, status, serta riwayat status bertanggal.
- **FR-15**: Detail laporan menampilkan nama petugas yang menangani, alasan penolakan untuk laporan yang ditolak, dan laporan utama untuk laporan ganda.
- **BR-09**: Status penanganan melekat pada kejadian (tiket). Semua pelapor dalam satu kejadian melihat status yang sama.
- **BR-13**: Penolakan disertai alasan dari daftar baku: pembakaran sampah atau terkendali, lokasi tidak sesuai, foto tidak jelas atau bukan kebakaran, laporan iseng, lainnya. Alasan ditampilkan kepada pelapor.
- **BR-14**: Aplikasi tidak menampilkan posisi personel secara *real-time* kepada masyarakat. Warga hanya melihat nama petugas yang menangani.
- **BR-04** *(diperiksa API)*: laporan ganda statusnya mengikuti laporan utama (dasar alternatif 5b).
- **NFR-02**: status, laporan ganda, dan penolakan ditentukan API; aplikasi hanya menampilkan.

## Clarifications

### Session 2026-12-01

- Q: Bagaimana bentuk saringan status di Riwayat Laporan, dan apa yang terjadi pada kartu draf serta tampilan daftar ketika saringan menghasilkan nol laporan? (T-03) → A: Chip "Semua" (bawaan saat layar dibuka) + 7 chip status, pilih satu. Draf hanya tampil di "Semua". Hasil kosong: "Tidak ada laporan berstatus {label status}."
- Q: Apa yang tampil pada keadaan kosong Riwayat Laporan (2a), ke mana tombol ajakan melapor membawa Warga, dan apakah keadaan kosong tetap tampil bila Warga hanya punya draf? (T-04) → A: Keadaan kosong hanya bila tidak ada laporan terkirim dan tidak ada draf. Teks "Belum ada riwayat laporan." + tombol Buat Laporan yang membuka alur UC-03 (sama dengan tombol LAPOR di Beranda).
- Q: Apa yang terjadi bila daftar atau detail laporan gagal dimuat karena jaringan tidak tersedia, batas waktu habis, atau galat server? (T-05) → A: Daftar gagal (2b): "Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + tombol Coba Lagi; kartu draf tetap tampil. Detail gagal (4a): pesan yang sama di layar detail ("Detail laporan tidak dapat dimuat. …") + Coba Lagi. Tanpa salinan data lama.
- Q: Layar mana yang terbuka untuk laporan berstatus Pemadaman Selesai (5c), dan layar mana yang dipakai bila laporan ganda sekaligus Ditolak atau Pemadaman Selesai? (T-10, T-13) → A: Semua laporan dibuka di satu layar Detail Laporan sesuai pola design system "Detail Laporan (Warga)" (lencana status + nomor, Kotak Info, linimasa Riwayat Status dengan tahap berikutnya redup), ditambah satu bagian Data Laporan berisi foto, lokasi beserta peta, keterangan, dan tanggal lapor. S9b/S9c (dan S15 UC-10) adalah keadaan layar yang sama; Kotak Info yang berlaku dapat tampil bersamaan.
- Q: Teks UC-05 menyebut "tab Riwayat", tetapi navigasi bawah Warga di Design System Mobile v0.7 berisi Beranda · Laporan · Notifikasi · Akun. Tab mana yang membuka Riwayat Laporan, dan tab apa saja yang tampil setelah UC-05? (T-01) → A: Tab Laporan (desain) = "tab Riwayat"; membuka layar berjudul "Riwayat Laporan". Setelah UC-05 navigasi bawah hanya berisi Beranda dan Laporan; Notifikasi ditambah di UC-07, Akun menunggu UC yang mengaturnya.

### Session 2026-12-01 (sesi 2)

- Q: Kartu laporan dan Detail Laporan di Figma menampilkan judul "Kebakaran lahan · Desa Sungai Ayak", padahal laporan hanya berisi foto, lokasi, waktu, dan keterangan. Dari mana judul diambil, atau dihapus? (T-14) → A: Judul dihapus dari kartu dan detail. Kartu berisi foto laporan (mini), lencana status, nomor laporan, dan "Dikirim {tanggal lapor}".
- Q: Beranda Warga di Figma punya bagian "LAPORAN TERAKHIR", tetapi teks UC-05 tidak menyebutnya. Apakah dibuat di UC-05, dan bagaimana perilakunya? (T-15) → A: Dibuat di UC-05. Beranda menampilkan 3 kartu laporan terkirim dengan waktu lapor terbaru (kartu sama seperti Riwayat Laporan; draf tidak ikut); ketuk → Detail Laporan. Bagian disembunyikan bila belum ada laporan terkirim atau daftar gagal dimuat.
- Q: Pada laporan yang belum punya Petugas Polres (Diterima, Terverifikasi, Ditolak), apa yang tampil di bagian petugas pada Detail Laporan? (T-06) → A: Bagian petugas disembunyikan; tampil sejak Petugas Ditugaskan.
- Q: Bagaimana urutan kartu di Riwayat Laporan (chip Semua), dan di mana posisi kartu draf terhadap laporan terkirim? (T-02) → A: Bercampur, diurutkan menurut waktu lapor, terbaru di atas. Ditambah chip saringan **Draf** (Semua, Draf, 7 status). Ini menggantikan jawaban sesi 1 "draf hanya tampil di Semua": draf kini tampil di Semua dan di chip Draf.
- Q: Di bagian Data Laporan, apa yang tampil bila peta gagal dimuat, dan bagaimana foto ditampilkan bila API mengirim lebih dari satu? (T-09) → A: Peta gagal: area peta diganti "Peta tidak dapat dimuat."; koordinat dan akurasi tetap tampil; bagian lain tidak terpengaruh. Foto > 1: berurutan, dapat digeser, penanda "1 / N".

### Session 2026-12-01 (sesi 3)

- Q: Pada laporan yang ditolak, apa yang tampil di Kotak Info bila admin tidak menulis catatan, dan apakah alasan "Lainnya" wajib disertai catatan? (T-08) → A: Catatan kosong → tampil "Tidak ada catatan dari admin."; alasan "Lainnya" diperlakukan sama.
- Q: Pada linimasa Riwayat Status, apakah setiap tahap hanya berisi label status dan tanggal-waktu, atau juga nama pengubah status? (T-07) → A: Hanya label status + tanggal-waktu; nama pengubah tidak pernah tampil.
- Q: Pada laporan ganda, apakah nomor laporan utama hanya teks, atau dapat diketuk untuk membuka detail laporan utama? (T-11) → A: Hanya teks; tidak dapat diketuk.
- Q: Kapan daftar di Riwayat Laporan dimuat ulang dari API: saat tab Laporan dibuka, saat kembali dari Detail Laporan, dan/atau tarik-untuk-segarkan? (T-12) → A: Saat tab Laporan dibuka + tarik-untuk-segarkan; kembali dari detail tidak memuat ulang (chip saringan dan posisi gulir tetap).

### Session 2026-12-01 (sesi 4, dari temuan design DT-1 / plan P-5)

- Q: Warga membuka Detail Laporan dari kartu Laporan Terakhir di Beranda, lalu menekan Kembali. Apakah Laporan Terakhir dimuat ulang dari API? (DT-1) → A: Ya, dimuat ulang (berlaku "saat Beranda Warga dibuka"); gagal → bagian disembunyikan tanpa pesan.

### Session 2026-12-01 (sesi 5, dari /speckit-analyze U2)

- Q: Saat daftar Riwayat Laporan gagal dimuat (pesan 2b tampil), apa yang terjadi bila Warga memilih chip saringan? (U2) → A: Pesan 2b tetap tampil. Chip status menampilkan pesan 2b + Coba Lagi, bukan "Tidak ada laporan berstatus …". Chip Semua dan Draf menampilkan pesan 2b + kartu draf.

### Session 2026-12-02

- Q: Apakah Detail Laporan / Detail Kejadian menampilkan lebih dari satu foto? → A: Tidak. Satu laporan berisi satu foto (UC-03 rincian langkah 2; API web menyimpan satu foto per laporan). Foto ditampilkan tunggal, tanpa geser dan tanpa penanda "1 / N". Menggantikan jawaban T-09 tentang foto > 1. (keputusan peneliti)

### Session 2026-12-13 (koreksi teks prasyarat/pascakondisi)

- Alasan: Prasyarat "pernah mengirim laporan" bertentangan dengan alternatif 2a dan 1a (Warga belum punya laporan); pascakondisi "mengetahui" tidak dapat diamati. Kalimat lama berasal dari `UC-05.md` v0.7. Perilaku aplikasi, kode, dan skenario penerimaan tidak berubah.
- Q: Apakah kalimat prasyarat perlu dikoreksi? → A: Ya. Prasyarat menjadi "Warga sudah masuk (UC-02)."
- Q: Apakah kalimat pascakondisi perlu dikoreksi? → A: Ya. Pascakondisi menjadi "Detail laporan yang dipilih tampil dengan status kejadian, riwayat status bertanggal, dan nama Petugas Polres bila sudah ditugaskan; aplikasi tidak menampilkan posisi petugas."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Melihat daftar laporan dan draf (Priority: P1)

Warga membuka tab Laporan. Aplikasi meminta daftar laporan milik Warga dari API dan menampilkannya bersama draf lokal milik Warga. Bila Warga belum punya laporan, tampil keadaan kosong dengan ajakan melapor.

**Why this priority**: FR-14 dan pintu masuk semua cerita lain (saringan dan detail).

**Independent Test**: Masuk sebagai Warga yang punya beberapa laporan terkirim dan satu draf (API tiruan), tekan tab Laporan.

**Acceptance Scenarios**:

1. **Given** Warga yang sedang masuk memiliki 3 laporan terkirim di API, **When** Warga menekan tab Laporan di navigasi bawah, **Then** layar berjudul "Riwayat Laporan" tampil berisi tepat 3 kartu laporan, masing-masing dengan nomor laporan `LA-xxxx` dan label status. *(langkah 1–2; FR-14; clarify 2026-12-01)*
2. **Given** Warga A dan Warga B masing-masing memiliki laporan, **When** Warga A membuka tab Laporan, **Then** hanya laporan milik Warga A yang tampil. *(langkah 2 "milik warga")*
3. **Given** Warga memiliki 1 laporan terkirim dan 1 draf, **When** Riwayat Laporan dibuka, **Then** keduanya tampil; kartu draf berlencana "Draf" tanpa nomor laporan dan status, sedangkan kartu laporan terkirim menampilkan nomor laporan dan status. *(langkah 2 "termasuk draf lokal"; UC-04 FR-012 / US7-1)*
4. **Given** kartu draf tampil di Riwayat Laporan, **When** Warga mengetuknya, **Then** layar Daftar Draf terbuka. *(UC-04 FR-012 / US7-2)*
5. **Given** Warga A memiliki draf di perangkat dan Warga B masuk di perangkat yang sama, **When** Warga B membuka Riwayat Laporan, **Then** draf milik Warga A tidak tampil. *(UC-04 FR-004a)*
6. **Given** Warga memiliki tepat 1 laporan terkirim dan tidak punya draf, **When** Riwayat Laporan dibuka, **Then** tampil 1 kartu laporan dan keadaan kosong tidak tampil. *(langkah 2 / 2a; kondisi batas 1 vs 0)*
7. **Given** Warga tidak memiliki laporan terkirim maupun draf, **When** Riwayat Laporan dibuka, **Then** tampil "Belum ada riwayat laporan." dengan tombol Buat Laporan, dan tidak ada kartu. *(2a; clarify 2026-12-01)*
8. **Given** keadaan kosong 2a tampil, **When** Warga menekan Buat Laporan, **Then** alur UC-03 dimulai seperti saat menekan tombol LAPOR di Beranda Warga. *(2a; clarify 2026-12-01)*
9. **Given** Warga tidak memiliki laporan terkirim tetapi memiliki 1 draf, **When** Riwayat Laporan dibuka, **Then** kartu draf tampil dan keadaan kosong tidak tampil. *(2a; kondisi batas 0 laporan + 1 draf; clarify 2026-12-01)*
10. **Given** Warga memiliki 7 laporan, satu untuk setiap status, **When** Riwayat Laporan dibuka, **Then** label status yang tampil berturut-turut Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, dan Ditolak, sesuai kode statusnya. *(langkah 2; NFR-08; `docs/design.md` §2.3)*
11. **Given** laporan Warga dikaitkan sebagai laporan ganda pada kejadian berstatus Petugas Ditugaskan, **When** Riwayat Laporan dibuka, **Then** kartu laporan itu menampilkan status Petugas Ditugaskan, bukan Diterima. *(BR-09, BR-04)*
12. **Given** status kejadian suatu laporan berubah di API dari Diterima menjadi Terverifikasi, **When** Warga membuka tab Laporan lagi, **Then** kartu laporan itu menampilkan Terverifikasi. *(langkah 1–2: daftar diminta dari API setiap tab Laporan dibuka)*
13. **Given** Warga berada di Beranda Warga, **When** navigasi bawah diperiksa, **Then** hanya ada dua tab, Beranda dan Laporan; Beranda aktif. Menekan tab Beranda dari Riwayat Laporan membuka Beranda Warga. *(langkah 1; clarify 2026-12-01)*
14. **Given** laporan `LA-0102` dengan foto F dikirim 17 Nov 2026 pukul 10.02 WIB, **When** Riwayat Laporan dibuka, **Then** kartunya menampilkan foto F (mini), lencana status, `LA-0102`, dan "Dikirim 17 Nov 2026 · 10.02 WIB", tanpa judul. *(langkah 2; clarify 2026-12-01 sesi 2)*
15. **Given** laporan A dikirim 10 Nov, draf D disimpan 12 Nov, dan laporan B dikirim 14 Nov, **When** Riwayat Laporan dibuka (chip Semua), **Then** urutan kartu dari atas: B, D, A. *(langkah 2; clarify sesi 2, T-02)*
16. **Given** Riwayat Laporan tampil dengan chip Ditolak aktif dan sudah digulir ke bawah, **When** Warga membuka detail sebuah laporan lalu kembali, **Then** chip Ditolak masih aktif, posisi gulir sama, dan log API tiruan tidak mencatat permintaan daftar baru. *(clarify sesi 3, T-12)*
17. **Given** status sebuah laporan berubah di API dari Terverifikasi menjadi Petugas Ditugaskan saat Riwayat Laporan terbuka dengan chip Semua, **When** Warga menarik daftar ke bawah, **Then** daftar dimuat ulang, kartu itu menampilkan Petugas Ditugaskan, dan chip Semua tetap aktif. *(clarify sesi 3, T-12)*
18. **Given** chip Terverifikasi aktif, **When** Warga menarik daftar ke bawah, **Then** chip Terverifikasi tetap aktif setelah daftar dimuat ulang. *(clarify sesi 3, T-12)*
19. **Given** Riwayat Laporan tampil lalu perangkat masuk mode pesawat, **When** Warga menarik daftar ke bawah, **Then** pesan 2b tampil dengan tombol Coba Lagi dan kartu draf tetap tampil. *(2b; clarify sesi 3, T-12)*

---

### User Story 2 - Melihat detail laporan dan riwayat status (Priority: P1)

Warga memilih satu laporan. Aplikasi menampilkan Detail Laporan berisi status dan nomor, bagian Data Laporan (foto, lokasi beserta peta, keterangan, tanggal lapor), nama Petugas Polres yang menangani, dan linimasa Riwayat Status, tanpa posisi petugas.

**Why this priority**: FR-14, FR-15, BR-14, dan pascakondisi UC-05. Inti nilai pemantauan.

**Independent Test**: Dengan API tiruan, siapkan laporan berstatus Pemadaman Berlangsung yang punya Petugas Polres dan empat entri riwayat, lalu pilih laporan itu dari Riwayat Laporan.

**Acceptance Scenarios**:

1. **Given** laporan berstatus Pemadaman Berlangsung dengan Petugas Polres bernama "Bripka Andi", **When** Warga memilih laporan itu, **Then** layar Detail Laporan tampil berisi lencana Pemadaman Berlangsung dan nomor laporan, bagian Data Laporan (foto, lokasi beserta peta, keterangan, tanggal lapor), nama "Bripka Andi", dan Riwayat Status. *(langkah 4–5; FR-14, FR-15; clarify 2026-12-01)*
2. **Given** kejadian berubah status Diterima (17 Nov 2026 · 10.02 WIB) → Terverifikasi → Petugas Ditugaskan → Pemadaman Berlangsung, **When** detail dibuka, **Then** Riwayat Status menampilkan 4 tahap bertanggal (label status + tanggal-waktu) urut dari yang terlama di atas dengan Pemadaman Berlangsung ditandai aktif, lalu Pemadaman Selesai dan Ditutup tampil redup tanpa tanggal. *(langkah 5; `docs/design.md` §7.11; clarify 2026-12-01)*
3. **Given** laporan baru berstatus Diterima tanpa perubahan status, **When** detail dibuka, **Then** Riwayat Status berisi tepat 1 tahap bertanggal (Diterima, aktif), diikuti 5 tahap redup tanpa tanggal (Terverifikasi sampai Ditutup). *(langkah 5; kondisi batas riwayat minimum; clarify 2026-12-01)*
4. **Given** keterangan laporan tepat 300 karakter, **When** detail dibuka, **Then** keterangan tampil utuh 300 karakter, tidak terpotong. *(langkah 5; BR-01; kondisi batas)*
5. **Given** keterangan laporan kosong, **When** detail dibuka, **Then** bagian Data Laporan tetap menampilkan foto, lokasi beserta peta, dan tanggal lapor tanpa galat, dan Riwayat Status tetap tampil. *(langkah 5; keterangan opsional BR-01)*
6. **Given** laporan berstatus Petugas Ditugaskan, Pemadaman Berlangsung, atau Pemadaman Selesai, **When** detail dibuka dan seluruh layar diperiksa, **Then** peta hanya menandai satu titik, yaitu lokasi laporan; tidak ada koordinat, jarak, atau penanda posisi petugas, dan yang tampil tentang petugas hanya nama Petugas Polres. *(BR-14; pascakondisi; kriteria penerimaan UC-05)*
7. **Given** Warga A dan Warga B melapor pada kejadian yang sama, **When** status kejadian menjadi Pemadaman Berlangsung dan keduanya membuka detail laporan masing-masing, **Then** keduanya melihat status yang sama. *(BR-09)*
8. **Given** lokasi laporan tersimpan dengan koordinat dan akurasi, **When** detail dibuka, **Then** koordinat dan akurasi di bagian Data Laporan sama dengan lokasi laporan saat dikirim, dan penanda di peta berada di koordinat itu. *(langkah 5; clarify 2026-12-01)*
9. **Given** laporan dikirim dengan waktu lapor 17 Nov 2026 pukul 10.02 WIB, **When** detail dibuka, **Then** bagian Data Laporan menampilkan tanggal "17 Nov 2026 · 10.02 WIB". *(langkah 5; clarify 2026-12-01; format `docs/design.md` §9)*
10. **Given** laporan berstatus Ditutup, **When** detail dibuka, **Then** keenam tahap Diterima sampai Ditutup bertanggal dan tidak ada tahap redup. *(langkah 5; status akhir; clarify 2026-12-01)*
11. **Given** laporan berstatus Diterima, Terverifikasi, atau Ditolak (diuji ketiganya), **When** detail dibuka, **Then** bagian petugas tidak tampil sama sekali (tanpa label maupun teks pengganti). *(langkah 5; clarify sesi 2, T-06)*
12. **Given** laporan berstatus Petugas Ditugaskan atau Ditutup dengan Petugas Polres "Bripka Andi", **When** detail dibuka, **Then** nama "Bripka Andi" tampil. *(langkah 5; kondisi batas status pertama dan terakhir yang menampilkan petugas; clarify sesi 2)*
13. **Given** detail dibuka saat jaringan cukup untuk data laporan tetapi gambar peta tidak dapat dimuat (API tiruan peta diblokir), **When** bagian Data Laporan diperiksa, **Then** tampil "Peta tidak dapat dimuat." di tempat peta, koordinat dan akurasi tetap tampil, dan foto, keterangan, tanggal, petugas, serta Riwayat Status tidak terpengaruh. *(langkah 5; clarify sesi 2, T-09)*
14. **Given** laporan dengan foto, **When** detail dibuka, **Then** satu foto tampil tanpa penanda urutan dan tidak dapat digeser; kartu laporan di daftar menampilkan foto yang sama. *(langkah 5; clarify 2026-12-02, menggantikan T-09)*
15. **Given** Detail Laporan terbuka, **When** bagian Data Laporan diperiksa, **Then** tidak ada penanda "1 / N". *(langkah 5; clarify 2026-12-02)*
16. **Given** tahap Terverifikasi diubah oleh Admin Polsek dan Pemadaman Berlangsung oleh Petugas Polres "Bripka Andi", **When** Riwayat Status diperiksa, **Then** setiap tahap hanya berisi label status dan tanggal-waktu; tidak ada nama admin maupun petugas di linimasa (nama petugas hanya di bagian petugas). *(langkah 5; BR-14; clarify sesi 3, T-07)*

---

### User Story 3 - Menyaring daftar menurut status (Priority: P2)

Warga menyaring daftar Riwayat Laporan menurut salah satu dari tujuh status penanganan.

**Why this priority**: FR-14 dan kriteria penerimaan UC-05 "Saringan status menampilkan laporan yang sesuai". Daftar tetap bermanfaat tanpa saringan, jadi P2.

**Independent Test**: Siapkan Warga dengan tujuh laporan, satu untuk setiap status, ditambah satu laporan ganda; pilih setiap saringan bergantian.

**Acceptance Scenarios**:

1. **Given** Warga memiliki tujuh laporan, satu untuk setiap status, **When** Warga memilih saringan status S (diuji untuk ketujuh status: Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, Ditolak), **Then** hanya kartu laporan berstatus S yang tampil, tepat satu kartu. *(langkah 3; FR-14; kriteria penerimaan UC-05)*
2. **Given** Warga memiliki 2 laporan berstatus Ditolak dan 1 laporan berstatus Diterima, **When** saringan Ditolak dipilih, **Then** tepat 2 kartu tampil dan keduanya berstatus Ditolak. *(langkah 3; kondisi batas jumlah > 1)*
3. **Given** Warga tidak memiliki laporan berstatus Ditutup, **When** saringan Ditutup dipilih, **Then** tidak ada kartu yang tampil dan muncul "Tidak ada laporan berstatus Ditutup." *(langkah 3; kondisi batas 0 hasil; clarify 2026-12-01)*
4. **Given** laporan ganda Warga mengikuti kejadian berstatus Pemadaman Berlangsung, **When** saringan Pemadaman Berlangsung dipilih, **Then** laporan ganda itu ikut tampil; **When** saringan Diterima dipilih, **Then** laporan ganda itu tidak tampil. *(langkah 3; BR-09, BR-04)*
5. **Given** saringan Ditolak aktif, **When** Warga memilih salah satu kartu yang tampil, **Then** detail laporan itu terbuka seperti US4. *(langkah 3–4)*
6. **Given** Warga membuka Riwayat Laporan, **When** layar tampil, **Then** chip Semua aktif, diikuti chip Draf dan 7 chip status (Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, Ditolak), dan hanya satu chip aktif. *(langkah 3; clarify 2026-12-01, sesi 2)*
7. **Given** Warga memiliki 1 laporan berstatus Diterima dan 1 draf, **When** saringan Diterima dipilih, **Then** hanya kartu laporan tampil (draf tidak); **When** chip Draf dipilih, **Then** hanya kartu draf tampil; **When** chip Semua dipilih kembali, **Then** laporan dan draf tampil lagi. *(langkah 3; clarify 2026-12-01, sesi 2)*
8. **Given** saringan Ditolak aktif, **When** Warga memilih chip Terverifikasi, **Then** chip Ditolak tidak lagi aktif dan daftar hanya berisi laporan Terverifikasi. *(langkah 3; pilih satu; clarify 2026-12-01)*
9. **Given** Warga hanya memiliki draf (tanpa laporan terkirim), **When** saringan status apa pun dipilih, **Then** tidak ada kartu dan muncul "Tidak ada laporan berstatus {label status}." *(langkah 3; kondisi batas; clarify 2026-12-01)*
10. **Given** Warga memiliki 2 draf dan 3 laporan terkirim, **When** chip Draf dipilih, **Then** tepat 2 kartu draf tampil, terbaru di atas, masing-masing berlencana "Draf"; mengetuk kartu draf membuka Daftar Draf. *(langkah 3; clarify sesi 2; UC-04 FR-012)*
11. **Given** Warga memiliki laporan terkirim tetapi tidak punya draf, **When** chip Draf dipilih, **Then** tidak ada kartu dan muncul "Tidak ada draf laporan." *(langkah 3; kondisi batas 0 draf; clarify sesi 2)*

---

### User Story 4 - Detail laporan ditolak (Priority: P2)

Bila laporan ditolak, detail menampilkan alasan penolakan dari daftar baku dan catatan admin.

**Why this priority**: Alternatif 5a, FR-15, BR-13, dan kriteria penerimaan UC-05 "Detail laporan ditolak menampilkan alasan baku".

**Independent Test**: API tiruan menyediakan lima laporan berstatus Ditolak, masing-masing dengan satu alasan baku dan catatan admin.

**Acceptance Scenarios**:

1. **Given** laporan berstatus Ditolak dengan alasan "Foto tidak jelas atau bukan kebakaran" dan catatan admin "Foto hanya menampilkan asap dapur", **When** Warga memilih laporan itu, **Then** layar Detail Laporan tampil dengan lencana Ditolak dan Kotak Info berisi alasan "Foto tidak jelas atau bukan kebakaran" serta catatan admin tersebut (keadaan S9b). *(5a; FR-15, BR-13; clarify 2026-12-01)*
2. **Given** lima laporan ditolak dengan alasan berbeda, **When** detail masing-masing dibuka, **Then** alasan yang tampil berturut-turut sesuai daftar baku: pembakaran sampah atau terkendali, lokasi tidak sesuai, foto tidak jelas atau bukan kebakaran, laporan iseng, lainnya. *(5a; BR-13; kondisi batas: kelima nilai)*
3. **Given** laporan ditolak, **When** riwayat status di detail diperiksa, **Then** tahap terakhir adalah Ditolak beserta tanggalnya dan tidak ada tahap redup. *(langkah 5 + 5a; BR-07, BR-15; clarify 2026-12-01)*
4. **Given** laporan ditolak, **When** Riwayat Laporan dibuka, **Then** kartu laporan itu tetap tampil dengan status Ditolak. *(langkah 2; BR-15 laporan yang ditolak tidak dihapus)*
5. **Given** laporan ditolak, **When** detail dibuka, **Then** bagian Data Laporan (foto, lokasi beserta peta, keterangan, tanggal lapor) tetap tampil bersama Kotak Info alasan. *(5a; clarify 2026-12-01)*
6. **Given** laporan ditolak dengan alasan "Laporan iseng" tanpa catatan admin, **When** detail dibuka, **Then** Kotak Info menampilkan alasan "Laporan iseng" dan "Tidak ada catatan dari admin." *(5a; kondisi batas catatan kosong; clarify sesi 3, T-08)*
7. **Given** laporan ditolak dengan alasan "Lainnya" tanpa catatan admin, **When** detail dibuka, **Then** Kotak Info menampilkan alasan "Lainnya" dan "Tidak ada catatan dari admin." *(5a; clarify sesi 3)*

---

### User Story 5 - Detail laporan ganda (Priority: P2)

Bila laporan Warga dikaitkan sebagai laporan ganda, detail menampilkan nomor laporan utama, dan status laporan mengikuti laporan utama.

**Why this priority**: Alternatif 5b dan FR-11, FR-15.

**Independent Test**: API tiruan menyediakan laporan Warga `LA-0102` yang menjadi laporan ganda dari laporan utama `LA-0100`.

**Acceptance Scenarios**:

1. **Given** laporan Warga `LA-0102` adalah laporan ganda dari laporan utama `LA-0100` yang berstatus Terverifikasi, **When** Warga memilih `LA-0102`, **Then** layar Detail Laporan tampil dengan nomor laporan Warga `LA-0102`, lencana Terverifikasi, dan Kotak Info berisi "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama." serta nomor laporan utama `LA-0100` (keadaan S9c). *(5b; FR-11, FR-15; clarify 2026-12-01)*
2. **Given** skenario 1, **When** status laporan utama berubah menjadi Petugas Ditugaskan lalu detail dibuka lagi, **Then** status `LA-0102` juga Petugas Ditugaskan. *(5b "status mengikuti laporan utama"; BR-09)*
3. **Given** skenario 1, **When** layar diperiksa, **Then** nomor laporan utama berbeda dari nomor laporan Warga. *(5b; kondisi batas)*
4. **Given** laporan yang bukan laporan ganda, **When** detailnya dibuka, **Then** Kotak Info laporan ganda dan nomor laporan utama tidak tampil. *(langkah 5 vs 5b)*
5. **Given** laporan ganda yang kejadiannya Ditolak, **When** detail dibuka, **Then** Kotak Info alasan penolakan (5a) dan Kotak Info laporan ganda dengan nomor laporan utama (5b) tampil bersamaan. *(5a + 5b; kondisi batas kombinasi; clarify 2026-12-01)*
6. **Given** skenario 1, **When** Warga mengetuk nomor laporan utama `LA-0100`, **Then** tidak terjadi apa-apa; layar tetap Detail Laporan `LA-0102`. *(5b; privasi pelapor lain; clarify sesi 3, T-11)*

---

### User Story 6 - Laporan berstatus Pemadaman Selesai (Priority: P3)

Bila laporan yang dipilih berstatus Pemadaman Selesai, layar Detail Laporan yang sama terbuka dan alur berlanjut ke UC-10.

**Why this priority**: Alternatif 5c. Perilaku konfirmasi diatur UC-10 (langkah 1: "Warga membuka detail laporan berstatus Pemadaman Selesai"), sehingga UC-05 hanya menjadi pintu masuknya.

**Independent Test**: API tiruan menyediakan laporan berstatus Pemadaman Selesai; pilih laporan itu dari Riwayat Laporan.

**Acceptance Scenarios**:

1. **Given** laporan berstatus Pemadaman Selesai, **When** Warga memilihnya dari Riwayat Laporan, **Then** layar Detail Laporan terbuka dengan lencana Pemadaman Selesai, bagian Data Laporan, nama Petugas Polres, dan Riwayat Status (Pemadaman Selesai aktif, Ditutup redup), lalu alur UC-10 berlaku di layar ini. *(5c; clarify 2026-12-01; bagian konfirmasi diuji pada BBT UC-10)*
2. **Given** laporan berstatus selain Pemadaman Selesai, **When** Warga memilihnya, **Then** bagian konfirmasi UC-10 tidak tampil. *(5c; kondisi batas status)*
3. **Given** laporan ganda yang kejadiannya Pemadaman Selesai, **When** detail dibuka, **Then** Kotak Info laporan ganda dengan nomor laporan utama tetap tampil di layar Detail Laporan bersama bagian UC-10. *(5b + 5c; clarify 2026-12-01)*

---

### User Story 7 - Gagal memuat atau sesi berakhir saat memantau (Priority: P3)

Bila daftar atau detail gagal dimuat (jaringan tidak tersedia, batas waktu habis, galat server), aplikasi menampilkan pesan dengan tombol Coba Lagi; draf tetap tampil. Bila API menjawab 401, berlaku alur \*a UC-02.

**Why this priority**: Alternatif 2b dan 4a (clarify 2026-12-01) melindungi Warga di daerah bersinyal lemah; \*a adalah rujukan alur global UC-02.

**Independent Test**: Aktifkan mode pesawat atau atur API tiruan agar tidak dapat dijangkau / tidak menjawab / galat server / 401 pada permintaan daftar, lalu pada permintaan detail.

**Acceptance Scenarios**:

1. **Given** perangkat dalam mode pesawat dan Warga memiliki 1 draf, **When** Warga membuka tab Laporan, **Then** tampil "Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi, dan kartu draf tetap tampil. *(2b; clarify 2026-12-01)*
2. **Given** API tiruan tidak dapat dijangkau, tidak menjawab sampai batas waktu habis, atau menjawab galat server, **When** Warga membuka tab Laporan, **Then** hasilnya sama dengan skenario 1. *(2b; clarify 2026-12-01)*
3. **Given** daftar pernah berhasil dimuat lalu perangkat masuk mode pesawat, **When** Warga membuka tab Laporan lagi, **Then** pesan 2b tampil dan tidak ada kartu laporan terkirim dari muatan sebelumnya. *(2b "tanpa salinan data lama"; clarify 2026-12-01)*
4. **Given** pesan 2b tampil, **When** jaringan kembali tersedia dan Warga menekan Coba Lagi, **Then** daftar laporan tampil seperti US1-1 dan pesan hilang. *(2b lalu langkah 2; clarify 2026-12-01)*
5. **Given** daftar sudah tampil lalu jaringan terputus, **When** Warga memilih satu laporan, **Then** tampil "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi. *(4a; clarify 2026-12-01)*
6. **Given** pesan 4a tampil, **When** jaringan kembali tersedia dan Warga menekan Coba Lagi, **Then** detail laporan tampil seperti US2-1. *(4a lalu langkah 5; clarify 2026-12-01)*
7. **Given** sesi Warga kedaluwarsa, **When** Warga membuka tab Laporan dan API menjawab 401, **Then** layar Masuk terbuka dengan "Sesi Anda telah berakhir. Silakan masuk kembali.", bukan pesan 2b. *(\*a; UC-02)*
8. **Given** sesi Warga kedaluwarsa, **When** Warga memilih laporan dan API menjawab 401, **Then** hasilnya sama dengan skenario 7, bukan pesan 4a. *(\*a; UC-02)*
9. **Given** pesan 2b tampil dan Warga memiliki 1 draf, **When** Warga memilih chip Ditolak, **Then** pesan 2b dan tombol Coba Lagi tetap tampil, tanpa kartu dan tanpa "Tidak ada laporan berstatus Ditolak."; **When** Warga memilih chip Draf atau Semua, **Then** pesan 2b tampil beserta kartu draf. *(2b; clarify sesi 5, U2)*

---

### User Story 8 - Laporan Terakhir di Beranda Warga (Priority: P3)

Beranda Warga menampilkan paling banyak tiga laporan terkirim terbaru, sehingga Warga dapat memantau laporan tanpa membuka tab Laporan. *(alternatif 1a; clarify 2026-12-01 sesi 2, T-15)*

**Why this priority**: Alternatif 1a (semula tambahan hasil clarify di luar langkah); mempercepat akses, tetapi Riwayat Laporan tetap jalur utamanya.

**Independent Test**: Dengan API tiruan, siapkan Warga dengan 0, 1, 3, dan 4 laporan terkirim (serta 1 draf), lalu buka Beranda Warga.

**Acceptance Scenarios**:

1. **Given** Warga memiliki 4 laporan terkirim dengan waktu lapor berbeda, **When** Beranda Warga dibuka, **Then** bagian Laporan Terakhir menampilkan tepat 3 kartu, yaitu 3 laporan dengan waktu lapor terbaru, terbaru di atas; laporan tertua tidak tampil. *(kondisi batas 4 → 3)*
2. **Given** Warga memiliki tepat 3 laporan terkirim, **When** Beranda dibuka, **Then** ketiganya tampil. *(kondisi batas = 3)*
3. **Given** Warga memiliki 1 laporan terkirim dan 1 draf, **When** Beranda dibuka, **Then** bagian Laporan Terakhir menampilkan tepat 1 kartu laporan terkirim; draf tidak tampil di bagian ini. *(kondisi batas 1; draf tidak ikut)*
4. **Given** Warga belum memiliki laporan terkirim (dengan atau tanpa draf), **When** Beranda dibuka, **Then** bagian Laporan Terakhir tidak tampil. *(kondisi batas 0)*
5. **Given** perangkat dalam mode pesawat atau API tiruan galat server, **When** Beranda dibuka, **Then** bagian Laporan Terakhir tidak tampil, tanpa pesan galat, dan tombol LAPOR tetap dapat dipakai. *(gagal memuat)*
6. **Given** bagian Laporan Terakhir tampil, **When** Warga mengetuk salah satu kartu, **Then** layar Detail Laporan laporan itu terbuka seperti US2. *(langkah 4–5)*
7. **Given** kartu di Laporan Terakhir, **When** dibandingkan dengan kartu laporan yang sama di Riwayat Laporan, **Then** isinya sama: foto mini, lencana status, nomor laporan, dan "Dikirim {tanggal lapor}". *(FR-002)*
8. **Given** sesi Warga kedaluwarsa, **When** Beranda dibuka dan API menjawab 401, **Then** berlaku alur \*a UC-02 seperti US7-7. *(\*a)*
9. **Given** Warga membuka Detail Laporan dari kartu Laporan Terakhir dan status laporan itu berubah di API, **When** Warga menekan Kembali ke Beranda, **Then** Laporan Terakhir dimuat ulang dari API (log API tiruan mencatat permintaan daftar baru) dan kartu menampilkan status terbaru. *(clarify sesi 4, DT-1)*

---

### Edge Cases

- **Daftar kosong (2a)** hanya berlaku bila tidak ada laporan terkirim dan tidak ada draf (US1-7). Satu draf saja sudah cukup untuk meniadakan keadaan kosong (US1-9; clarify 2026-12-01). Keadaan kosong 2a berbeda dengan pesan saringan tanpa hasil (US3-3).
- **Satu laporan** (US1-6) adalah batas antara keadaan kosong dan daftar.
- **Status laporan ganda** selalu mengikuti kejadian/laporan utama, baik di kartu, detail, maupun saringan (US1-11, US3-4, US5-2; BR-09).
- **Saringan tanpa hasil** (US3-3, US3-9, US3-11): chip status → "Tidak ada laporan berstatus {label status}."; chip Draf → "Tidak ada draf laporan." Draf tampil di chip Semua dan Draf, tidak pernah di chip status (US3-7; clarify 2026-12-01, sesi 2).
- **Peta gagal dimuat** tidak menggagalkan detail; foto 1 dan > 1 diuji (US2-13 sampai US2-15; clarify sesi 2).
- **Pemuatan ulang:** tab Laporan dibuka (chip kembali ke Semua) dan tarik-untuk-segarkan (chip tetap) meminta ulang daftar; kembali dari detail tidak (US1-16 sampai US1-19; clarify sesi 3).
- **Urutan campuran** laporan terkirim dan draf menurut waktu lapor, terbaru di atas (US1-15).
- **Riwayat minimum** 1 entri (Diterima) dan riwayat penuh sampai status akhir (Ditutup atau Ditolak) (US2-3, US4-3).
- **Keterangan** 0 dan 300 karakter (US2-4, US2-5).
- **Lima alasan baku penolakan** semuanya diuji (US4-2); catatan admin kosong menampilkan "Tidak ada catatan dari admin." (US4-6, US4-7).
- **Posisi petugas** tidak pernah tampil pada status apa pun (US2-6; BR-14).
- **Bagian petugas** disembunyikan pada Diterima, Terverifikasi, dan Ditolak; tampil sejak Petugas Ditugaskan sampai Ditutup (US2-11, US2-12; clarify sesi 2).
- **Kotak Info bersamaan:** laporan ganda yang Ditolak menampilkan dua Kotak Info (US5-5); laporan ganda yang Pemadaman Selesai tetap menampilkan Kotak Info laporan ganda bersama bagian UC-10 (US6-3) (clarify 2026-12-01).
- **Linimasa:** status awal (1 tahap bertanggal + 5 redup), status tengah, dan status akhir Ditutup/Ditolak tanpa tahap redup (US2-2, US2-3, US2-10, US4-3).
- **Gagal memuat** daftar (2b) atau detail (4a) karena jaringan tidak tersedia, batas waktu habis, atau galat server: pesan + Coba Lagi; draf tetap tampil karena tersimpan di perangkat; laporan terkirim dari muatan sebelumnya tidak ditampilkan (US7-1 sampai US7-6; clarify 2026-12-01). 401 tidak memakai pesan ini, tetapi alur \*a UC-02 (US7-7, US7-8).
- **Aplikasi tidak menentukan status, laporan ganda, atau penolakan**; semuanya dari API (NFR-02).
- **Laporan Terakhir di Beranda:** 0 laporan → bagian disembunyikan; 1–3 → semua tampil; > 3 → hanya 3 terbaru; gagal memuat → disembunyikan tanpa pesan; draf tidak pernah ikut (1a, US8; clarify sesi 2).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Aplikasi MUST menyediakan navigasi bawah Warga berisi tepat dua tab, **Beranda** dan **Laporan**. Tab Laporan ("tab Riwayat" pada teks UC) MUST membuka layar berjudul "Riwayat Laporan"; tab Beranda MUST membuka Beranda Warga. Tab Notifikasi dan Akun MUST NOT ditampilkan sampai UC yang mengaturnya dikerjakan. *(langkah 1; clarify 2026-12-01, T-01)*
- **FR-002**: Setiap kali tab Laporan dibuka dan setiap kali Warga melakukan tarik-untuk-segarkan pada daftar, aplikasi MUST meminta daftar laporan milik Warga yang sedang masuk dari API dan MUST menampilkan hanya laporan milik Warga tersebut. Setiap kartu laporan terkirim MUST menampilkan foto laporan (mini), label status, nomor laporan, dan "Dikirim {tanggal lapor}", dan MUST NOT menampilkan judul. *(langkah 2; FR-14; UC-04 US7-1; clarify 2026-12-01 sesi 2, T-14)*
- **FR-002a**: Kembali dari Detail Laporan ke Riwayat Laporan MUST NOT meminta ulang daftar; chip saringan dan posisi gulir MUST tetap. Tarik-untuk-segarkan MUST mempertahankan chip yang aktif; bila gagal, berlaku FR-012a. *(clarify sesi 3, T-12)*
- **FR-003**: Riwayat Laporan MUST menampilkan draf lokal milik Warga yang sedang masuk sesuai UC-04 FR-012: lencana "Draf", tanpa nomor laporan dan status penanganan; mengetuk kartu draf MUST membuka Daftar Draf. Draf milik akun lain MUST NOT tampil. *(langkah 2; UC-04 FR-012, FR-004a)*
- **FR-004**: Status yang ditampilkan di kartu, detail, dan saringan MUST berupa status kejadian tempat laporan berada, sebagaimana dikirim API, dengan label `docs/design.md` §2.3. *(BR-09, NFR-02, NFR-08)*
- **FR-005**: Jika Warga yang sedang masuk tidak memiliki laporan terkirim maupun draf, Riwayat Laporan MUST menampilkan "Belum ada riwayat laporan." dan tombol Buat Laporan yang membuka alur UC-03 (sama dengan tombol LAPOR di Beranda Warga). Jika ada setidaknya satu draf, keadaan kosong MUST NOT tampil. *(2a; clarify 2026-12-01, T-04)*
- **FR-006**: Riwayat Laporan MUST menyediakan saringan berupa chip Semua, chip Draf, dan tujuh chip status (Diterima, Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup, Ditolak), dengan tepat satu chip aktif. Chip Semua MUST aktif setiap tab Laporan dibuka dan menampilkan seluruh laporan terkirim beserta draf. Chip Draf MUST hanya menampilkan draf; bila tidak ada draf MUST tampil "Tidak ada draf laporan." Saat chip status S aktif, daftar MUST hanya menampilkan laporan terkirim berstatus S dan MUST NOT menampilkan draf; bila tidak ada hasil MUST tampil "Tidak ada laporan berstatus {label status}." Di setiap chip, kartu MUST diurutkan menurut waktu lapor, terbaru di atas, dengan laporan terkirim dan draf bercampur. *(langkah 2–3; FR-14; clarify 2026-12-01, T-03; sesi 2, T-02)*
- **FR-007**: Saat Warga memilih satu laporan terkirim, apa pun statusnya, aplikasi MUST meminta detailnya dari API dan menampilkan satu layar Detail Laporan (pola design system "Detail Laporan (Warga)") berisi: lencana status dan nomor laporan; Kotak Info bila berlaku (FR-010, FR-011); bagian Data Laporan berisi foto, lokasi (koordinat dan akurasi) beserta peta yang menandai titik lokasi laporan, keterangan bila ada, dan tanggal lapor (`17 Nov 2026 · 10.02 WIB`); nama Petugas Polres yang menangani (hanya bila kejadian sudah punya Petugas Polres; disembunyikan pada Diterima, Terverifikasi, dan Ditolak); dan Riwayat Status. *(langkah 4–5; FR-14, FR-15; clarify 2026-12-01; bagian petugas: clarify sesi 2, T-06)*
- **FR-007a**: Bila peta di bagian Data Laporan gagal dimuat, area peta MUST diganti teks "Peta tidak dapat dimuat." dan koordinat, akurasi, serta bagian lain Detail Laporan MUST tetap tampil. Foto MUST ditampilkan tunggal (satu laporan satu foto), tanpa penanda urutan (clarify 2026-12-02). *(langkah 5; clarify sesi 2, T-09)*
- **FR-008**: Riwayat Status MUST berupa linimasa urut dari yang terlama di atas: setiap tahap yang sudah terjadi menampilkan label status dan tanggal-waktunya dan MUST NOT menampilkan nama pengubah status (clarify sesi 3, T-07), status terkini ditandai aktif, dan tahap berikutnya pada urutan Diterima → Terverifikasi → Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai → Ditutup MUST tampil redup tanpa tanggal. Pada status Ditutup atau Ditolak MUST NOT ada tahap redup. *(langkah 5; `docs/design.md` §7.11; BR-07; clarify 2026-12-01)*
- **FR-009**: Aplikasi MUST NOT menampilkan posisi, koordinat, atau jarak petugas, dan peta di Detail Laporan MUST hanya menandai lokasi laporan. Informasi petugas yang boleh tampil hanya nama Petugas Polres yang menangani. *(BR-14; pascakondisi; clarify 2026-12-01)*
- **FR-010**: Jika laporan berstatus Ditolak, layar Detail Laporan MUST menampilkan Kotak Info berisi alasan penolakan dari daftar baku BR-13 dan catatan admin, sebagaimana dikirim API (keadaan S9b); bila catatan admin kosong, Kotak Info MUST menampilkan "Tidak ada catatan dari admin." untuk alasan apa pun, termasuk "Lainnya" (clarify sesi 3, T-08); bagian lain FR-007 tetap tampil. *(5a; FR-15, BR-13; clarify 2026-12-01)*
- **FR-011**: Jika laporan adalah laporan ganda, layar Detail Laporan MUST menampilkan Kotak Info berisi "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama." dan nomor laporan utama (keadaan S9c), dengan status yang mengikuti laporan utama. Nomor laporan utama MUST berupa teks yang tidak dapat diketuk; aplikasi MUST NOT membuka detail laporan utama (milik pelapor lain) (clarify sesi 3, T-11). Kotak Info ini MUST tetap tampil bila FR-010 atau FR-012 juga berlaku. *(5b; FR-11, FR-15, BR-04; clarify 2026-12-01)*
- **FR-012**: Jika laporan yang dipilih berstatus Pemadaman Selesai, aplikasi MUST membuka layar Detail Laporan yang sama (FR-007) dan alur UC-10 berlaku di layar itu; bagian konfirmasi diatur UC-10. *(5c; UC-10 langkah 1; clarify 2026-12-01)*
- **FR-012a**: Jika daftar gagal dimuat karena jaringan tidak tersedia (tidak terhubung, gagal terhubung ke API, atau batas waktu habis), galat server, atau respons tak terduga, Riwayat Laporan MUST menampilkan "Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dan tombol Coba Lagi yang meminta ulang daftar; kartu draf MUST tetap tampil; aplikasi MUST NOT menampilkan salinan daftar laporan dari muatan sebelumnya. Selama keadaan 2b, memilih chip MUST tetap menampilkan pesan 2b (chip Semua/Draf beserta kartu draf; chip status tanpa kartu) dan MUST NOT menampilkan "Tidak ada laporan berstatus …". *(2b; clarify 2026-12-01, T-05; sesi 5, U2)*
- **FR-012b**: Jika detail gagal dimuat karena sebab yang sama, aplikasi MUST menampilkan "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dan tombol Coba Lagi yang meminta ulang detail. *(4a; clarify 2026-12-01, T-05)*
- **FR-012c**: Saat Beranda Warga dibuka, aplikasi MUST meminta daftar laporan milik Warga dari API dan menampilkan bagian Laporan Terakhir berisi paling banyak 3 kartu laporan terkirim dengan waktu lapor terbaru (terbaru di atas), memakai kartu yang sama dengan FR-002; draf MUST NOT ditampilkan di bagian ini. Mengetuk kartu MUST membuka Detail Laporan (FR-007). Kembali dari Detail Laporan ke Beranda MUST memuat ulang bagian ini (clarify sesi 4, DT-1). Bagian ini MUST disembunyikan, tanpa pesan galat, bila Warga belum punya laporan terkirim atau daftar gagal dimuat. *(1a; clarify 2026-12-01 sesi 2, T-15)*
- **FR-013**: Jika API menjawab 401 saat meminta daftar atau detail, termasuk untuk Laporan Terakhir, aplikasi MUST menjalankan alur \*a UC-02. *(\*a; rujukan UC-02)*
- **FR-014**: Aplikasi MUST NOT menentukan sendiri status, laporan ganda, maupun penolakan; ketiganya MUST diambil dari jawaban API. Warga MUST NOT dapat mengubah status dari layar UC-05. *(NFR-02; aktor Warga di CLAUDE.md §2)*
- **FR-015**: Nomor HP dan token MUST NOT ditulis ke log. Teks antarmuka MUST berbahasa Indonesia. *(CLAUDE.md §6.9; NFR-08; batasan, bukan perilaku baru)*

### Key Entities *(include if feature involves data)*

- **Warga** (*domain model*): pemilik laporan dan draf yang ditampilkan ("Warga 1 — 0..* Laporan : membuat", "Warga 1 — 0..* Draf Laporan : menyimpan").
- **Laporan** (*domain model*): laporan terkirim milik Warga, bernomor `LA-xxxx`, berisi foto, lokasi, waktu, dan keterangan.
- **Draf Laporan** (*domain model*): laporan yang belum terkirim; tampil di Riwayat Laporan sesuai UC-04 FR-012.
- **Foto**, **Lokasi** (*domain model*): isi laporan yang ditampilkan di detail. Lokasi adalah lokasi laporan, bukan lokasi petugas.
- **Kejadian** (*domain model*): tiket yang mengelompokkan satu laporan utama dan laporan ganda. Status melekat di sini (BR-09). Nomor laporan utama untuk 5b diambil dari laporan utama kejadian ini.
- **Status Penanganan** (*domain model*): salah satu dari tujuh status; dasar saringan.
- **Riwayat Status** (*domain model*): entri perubahan status kejadian beserta waktunya.
- **Penugasan**, **Petugas Polres** (*domain model*): sumber nama Petugas Polres yang menangani. Hanya nama yang ditampilkan (BR-14).
- **Alasan Penolakan** (*domain model*, ditambah lewat *object discovery* UC-05, 2026-12-01): salah satu alasan baku BR-13 yang dipakai saat kejadian ditolak ("Kejadian 0..* — 0..1 Alasan Penolakan : ditolak dengan"). **Catatan admin** adalah teks bebas yang menyertai penolakan, yaitu atribut Kejadian di *domain model* (disetujui 2026-12-01).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1–US5, US7, dan US8 lulus di perangkat Android fisik; US6 lulus bersama BBT UC-10. US1-3 sampai US1-5 sekaligus menutup US7 UC-04.
- **SC-002**: Pada 100% percobaan saringan untuk ketujuh status, daftar hanya berisi laporan berstatus yang dipilih (0 laporan salah status).
- **SC-003**: Pada 100% laporan yang ditolak, detail menampilkan alasan yang sama dengan alasan baku yang dikirim API.
- **SC-004**: 0 layar UC-05 yang menampilkan posisi, peta, koordinat, atau jarak petugas.
- **SC-005**: Warga dapat mengetahui status terkini dan petugas yang menangani satu laporan dengan paling banyak 2 ketukan dari tab Laporan (buka tab, pilih laporan).

## Assumptions

- Sumber perilaku adalah teks `UC-05.md` v0.7, ditambah keputusan UC-04 yang sudah FIX tentang draf di Riwayat Laporan (FR-012 UC-04) dan alur \*a UC-02 yang berlaku global. Hal yang tidak diatur dicatat sebagai temuan di `robustness-notes.md` §3, bukan diasumsikan di sini (CLAUDE.md §6.2).
- Nama layar S8 Riwayat Laporan dan S9 Detail Laporan diambil dari storyboard. S9b Detail Ditolak dan S9c Detail Laporan Ganda diperlakukan sebagai keadaan S9 (clarify 2026-12-01).
- Acuan tampilan adalah Figma page **Design System Mobile · v0.7** (bingkai "Detail Laporan (Warga)", Kartu Laporan Warga, Navigasi Bawah Warga), sesuai arahan peneliti 2026-12-01. Perbedaan dengan Figma yang diputuskan peneliti dan perlu diterapkan ke Figma: bagian Data Laporan (foto, lokasi + peta, keterangan, tanggal) di Detail Laporan; foto laporan di Kartu Laporan Warga; judul "Kebakaran lahan · Desa …" dihapus dari kartu dan detail. Desain tidak menambah perilaku di luar spec ini.
- Label status Indonesia memakai `docs/design.md` §2.3. Pertanyaan terbuka P-16 (label Inggris atau Indonesia) dianggap terjawab oleh design.md; bila M1 memutuskan lain, label diubah lewat clarify.
- Data daftar dan detail (status, riwayat, nama Petugas Polres, alasan penolakan, catatan admin, nomor laporan utama) dikirim API (`docs/03-api/kebutuhan-api-mobile.md` butir 4 dan 5). Sampai kontrak final ada, dipakai API tiruan.
- Asumsi P-09 katalog (satu Petugas Polres per kejadian) dipakai; bila satu kejadian bisa punya beberapa Petugas Polres, tampilan nama diubah lewat clarify.
- UC-10 belum dispesifikasikan. Alternatif 5c hanya memastikan laporan Pemadaman Selesai terbuka di layar Detail Laporan yang sama; bagian konfirmasi diuji di UC-10.
