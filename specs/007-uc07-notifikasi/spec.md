# Feature Specification: UC-07 · Menerima notifikasi

**Feature Branch**: `nasidfurqon/notification` (folder fitur: `specs/007-uc07-notifikasi`)

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "UC-07 Menerima notifikasi. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-07.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-17, FR-18, FR-19 dan istilah domain model. Fokus: notifikasi push per peran, daftar notifikasi, ketuk → detail yang tepat; izin notifikasi ditolak. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard S11, P0 hanya untuk nama layar."

## Use Case UC-07 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-07 |
| **Nama** | Menerima notifikasi |
| **Tujuan** | Pengguna (Warga atau Petugas) mengetahui peristiwa baru yang relevan baginya dan dapat langsung membuka detail laporan atau kejadian terkait (FR-17, FR-18, FR-19). |
| **Aktor** | Warga, Petugas (Petugas Polres; Petugas Instansi, termasuk personel Polsek) |
| **Pemicu** | API mengirim notifikasi push saat terjadi peristiwa yang relevan bagi pengguna (langkah 1). |
| **Prasyarat** | Pengguna sudah masuk (UC-02). Izin notifikasi diminta sekali per perangkat saat pertama tiba di beranda sesuai peran; bila izin ditolak, berlaku alternatif 1d. |
| **Layar storyboard** | S11 Notifikasi Warga, P0 Notifikasi Petugas. Layar tujuan ketukan dari UC lain: S9 Detail Laporan (UC-05) untuk Warga; P2 Detail Kejadian (Petugas Polres) dan P2i Detail Kejadian (Petugas Instansi) (UC-08) untuk Petugas; P2t Penugasan Ditarik (UC-08) untuk notifikasi penarikan (clarify T-08) |
| **Rujukan** | FR-17, FR-18, FR-19 · BR-06, BR-09, BR-10, BR-11, BR-16, BR-18 · FR-24 · NFR-02, NFR-06, NFR-07, NFR-08 |
| **Use case terkait** | UC-02 (peran pengguna dan alur \*a sesi berakhir), UC-05 (Detail Laporan sebagai tujuan Warga), UC-08 (Detail Kejadian sebagai tujuan Petugas), UC-10 (permintaan konfirmasi Pemadaman Selesai) |

### Alur utama (*sunny day*)

1. API mengirim notifikasi push saat terjadi peristiwa yang relevan bagi pengguna.
2. Aplikasi menampilkan notifikasi di perangkat dan menyimpannya di daftar Notifikasi.
3. Pengguna mengetuk notifikasi.
4. Aplikasi membuka detail laporan atau kejadian terkait.

**Rujukan alur utama** *(dari dokumen yang sudah ada, bukan perilaku baru)*:

- *Langkah 1:* peristiwa yang relevan dan penerimanya ditentukan API, bukan aplikasi (NFR-02; katalog: "Layanan API Lapor Api … mengirim notifikasi"). Jenis peristiwa per peran adalah alternatif 1a–1c.
  *Rincian (clarify 2026-12-01 sesi 2, T-06):* agar API dapat mengirim push, aplikasi mendaftarkan perangkat ke API untuk akun yang sedang masuk setiap kali pengguna berhasil masuk (UC-02) dan setiap kali aplikasi dibuka dengan sesi tersimpan, **apa pun status izin notifikasinya** (izin hanya menentukan tampil di perangkat atau tidak). Perangkat selalu dikaitkan ke akun yang masuk terakhir, sehingga notifikasi akun sebelumnya tidak lagi dikirim ke perangkat itu. Bila pendaftaran gagal (jaringan, galat server), tidak ada pesan kepada pengguna; pendaftaran dicoba lagi pada kesempatan berikutnya (masuk atau aplikasi dibuka). 401 tetap mengikuti \*a. Setiap notifikasi diterima oleh satu Pengguna dan berkaitan dengan satu Kejadian (*domain model*: Notifikasi 0..\* — 1 Pengguna, Notifikasi 0..\* — 1 Kejadian).
- *Langkah 2:* "daftar Notifikasi" adalah layar S11 Notifikasi Warga untuk Warga dan P0 Notifikasi Petugas untuk Petugas. Bagi Warga, layar ini dibuka dari tab **Notifikasi** pada navigasi bawah Warga, yang menurut UC-05 (FR-001, clarify 2026-12-01 T-01) ditambahkan di UC-07.
  *Rincian (clarify 2026-12-01, T-01):* setiap entri daftar berisi **judul** dan **isi** persis seperti yang dikirim API, sama dengan teks notifikasi yang tampil di perangkat, ditambah **waktu notifikasi** berformat `17 Nov 2026 · 10.02 WIB` (`docs/design.md` §9). Aplikasi tidak menyusun teks notifikasi sendiri. Seluruh entri dapat diketuk (langkah 3).
  *Rincian (clarify 2026-12-01 sesi 3, T-04):* tidak ada tanda belum/sudah dibaca; semua entri tampil sama sebelum dan sesudah diketuk, dan tab Notifikasi tidak menampilkan lencana jumlah.
  *Rincian (clarify 2026-12-01, T-12):* Petugas Polres dan Petugas Instansi membuka P0 dari tab **Notifikasi** pada navigasi bawah Petugas yang dibuat di UC-07. Navigasi ini berisi tepat dua tab, **Tugas** (membuka Daftar Tugas P1; isinya diatur UC-08) dan **Notifikasi**; tab Akun menunggu UC yang mengaturnya (`docs/design.md` §7.8). Navigasi bawah Warga setelah UC-07: Beranda, Laporan, Notifikasi.
  *Rincian (clarify 2026-12-01, T-02):* "menyimpannya di daftar Notifikasi" berarti notifikasi tersimpan di API dan muncul di daftar. Daftar diminta dari API setiap layar Notifikasi dibuka dan setiap pengguna menarik daftar ke bawah (tarik-untuk-segarkan), diurutkan menurut waktu notifikasi, terbaru di atas. Aplikasi tidak menyimpan salinan daftar di perangkat. Karena itu daftar tetap lengkap walau izin notifikasi ditolak (1d) dan tidak membawa notifikasi akun lain pada perangkat bersama.
  *Rincian (clarify 2026-12-01 sesi 2, T-07):* "menampilkan notifikasi di perangkat" berlaku juga saat aplikasi sedang dipakai di layar depan: notifikasi tampil di perangkat (bila izin ada) seperti saat aplikasi tertutup dan dapat diketuk seperti biasa. Layar Notifikasi yang sedang terbuka tidak diperbarui otomatis; entri baru muncul saat tarik-untuk-segarkan atau saat layar dibuka lagi (T-02).
- *Langkah 3:* notifikasi dapat diketuk di tempat ia ditampilkan pada langkah 2, yaitu di perangkat dan di daftar Notifikasi.
- *Langkah 4:* "detail laporan" bagi Warga adalah layar Detail Laporan UC-05 (S9) beserta seluruh perilakunya (termasuk 4a gagal memuat detail, 5a, 5b, 5c). "Detail kejadian" bagi Petugas adalah layar Detail Kejadian UC-08 (P2 untuk Petugas Polres, P2i untuk Petugas Instansi); isinya diatur dan diuji di UC-08.
  *Rincian (clarify 2026-12-01, T-08):* notifikasi penugasan dan disposisi membuka Detail Kejadian (P2 atau P2i sesuai peran); notifikasi **penarikan** penugasan (1c) membuka layar **P2t Penugasan Ditarik** (storyboard UC-08). Isi P2, P2i, dan P2t diatur di UC-08; UC-07 tidak membuat layar sementara. Skenario yang membuka layar UC-08 diuji ulang bersama BBT UC-08.
  *Rincian (clarify 2026-12-01 sesi 4, DT-1):* **sampai UC-08 selesai**, ketukan notifikasi Petugas (penugasan, disposisi, maupun penarikan; di perangkat atau di daftar) membuka **Daftar Tugas** (P1, layar UC-02 yang sudah ada). Setelah UC-08 selesai, tujuannya menjadi P2/P2i/P2t seperti di atas. Ketukan Warga tidak terpengaruh.

### Alur alternatif (*rainy day*)

- **1a.** Warga: notifikasi setiap status kejadiannya berubah, termasuk permintaan konfirmasi saat Pemadaman Selesai.
  *Rujukan:* status melekat pada kejadian (BR-09); label status mengikuti `docs/design.md` §2.3. Permintaan konfirmasi saat Pemadaman Selesai berkaitan dengan BR-16 dan UC-10; ketukannya membuka Detail Laporan, dan bagian konfirmasi diatur UC-10 (sama dengan alternatif 5c UC-05).
  *Rincian (clarify 2026-12-01 sesi 2, T-10; dikirim API, NFR-02):* "setiap status kejadiannya berubah" berarti setiap perubahan **setelah** status awal: Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai (berisi permintaan konfirmasi), Ditutup (oleh Warga maupun otomatis 3 hari), dan Ditolak. Status awal Diterima tidak dinotifikasi (Warga sudah melihat Laporan Terkirim, UC-03). Semua pelapor kejadian, termasuk pelapor laporan ganda (BR-09), menerima notifikasi. Setiap Warga menerima **satu** notifikasi per perubahan, yang membawa nomor laporan **terbaru** milik Warga itu pada kejadian tersebut; ketukannya membuka Detail Laporan bernomor itu.
- **1b.** Petugas Polres: notifikasi saat ditugaskan Admin Polres.
  *Rujukan:* BR-11 (penugasan Petugas Polres sehingga status menjadi Petugas Ditugaskan).
- **1c.** Petugas Instansi: notifikasi saat disposisi, saat personel Polsek ditugaskan pada kejadian darurat, dan saat penugasan ditarik karena laporan ditolak.
  *Rujukan:* BR-10 (penugasan dan penarikan personel Polsek), BR-11 (disposisi kepada seluruh Petugas Instansi). Petugas Instansi tidak memiliki tindakan ubah status atau konfirmasi (BR-06, BR-18, FR-24).
  *Rincian (clarify 2026-12-01 sesi 3, T-09; dikirim API, NFR-02):* notifikasi **penugasan** personel Polsek ke kejadian darurat dan **penarikan** penugasan hanya diterima personel Polsek yang ditugaskan (BR-10). Notifikasi **disposisi** diterima seluruh Petugas Instansi, termasuk personel Polsek (BR-11). Petugas Instansi lain (Damkar, BPBD, Manggala Agni, DLH, TNI) tidak menerima notifikasi penugasan maupun penarikan personel Polsek.
- **1d.** Izin notifikasi ditolak: daftar notifikasi tetap dapat dilihat di dalam aplikasi.
  *Rincian (clarify 2026-12-01, T-05; NFR-07):* izin diminta **sekali per perangkat**, saat pengguna pertama kali tiba di beranda sesuai peran setelah masuk (Beranda Warga atau Daftar Tugas). Aplikasi lebih dulu menampilkan penjelasan singkat "Izinkan notifikasi agar Anda segera tahu perkembangan laporan dan penugasan." dengan tombol **Lanjutkan**, lalu dialog izin sistem. Bila izin ditolak (atau kemudian dimatikan di pengaturan perangkat), setiap kali layar Notifikasi (S11/P0) dibuka tampil Kotak Info Peringatan "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." dengan tombol **Buka Pengaturan** yang membuka pengaturan aplikasi Lapor Api di perangkat; daftar tetap tampil di bawahnya dan dapat diketuk. Bila izin diberikan, Kotak Info ini tidak tampil.
- **2a.** *(clarify 2026-12-01 sesi 2, T-03)* Belum ada notifikasi: layar Notifikasi menampilkan "Belum ada notifikasi." tanpa entri.
- **2b.** *(clarify 2026-12-01 sesi 2, T-03)* Daftar Notifikasi gagal dimuat karena jaringan tidak tersedia (tidak terhubung, gagal terhubung ke API, atau batas waktu habis), galat server, atau respons tak terduga: layar Notifikasi menampilkan "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi** yang meminta ulang daftar (langkah 2). Tidak ada entri dari muatan sebelumnya yang ditampilkan. Bila tarik-untuk-segarkan gagal, berlaku 2b juga.
  Pada 2a dan 2b, Kotak Info izin dimatikan (1d) tetap tampil bila izin tidak diberikan.
- **3a.** *(clarify 2026-12-01 sesi 2, T-11)* Notifikasi di perangkat diketuk saat tidak ada sesi (pengguna sudah keluar atau sesi berakhir) atau saat akun lain sedang masuk di perangkat itu: aplikasi dibuka seperti biasa **tanpa** membuka detail. Tanpa sesi → layar Masuk; akun lain sedang masuk → beranda sesuai peran akun itu. Setelah pengguna masuk, beranda sesuai peran terbuka (UC-02 langkah 6), tidak dilanjutkan ke tujuan notifikasi.
- **\*a.** *(rujukan UC-02, bukan perilaku baru)* API menjawab 401 karena sesi kedaluwarsa pada panggilan API selama UC-07: berlaku alur \*a UC-02 ("Sesi Anda telah berakhir. Silakan masuk kembali.", token dihapus, kembali ke layar Masuk).

> Kalimat alur utama, alternatif 1a–1d, dan pascakondisi sama persis dengan `UC-07.md` v0.7. \*a adalah rujukan UC-02. Semua *Rincian* bertanda *clarify* ditambahkan lewat clarify 2026-12-01 (sesi 1: T-01, T-02, T-05, T-08, T-12; sesi 2: T-03, T-06, T-07, T-10, T-11; lihat Clarifications). Alternatif 2a, 2b, dan 3a berasal dari clarify sesi 2. Jawaban sesi 3: T-04, T-09. Tidak ada lagi temuan terbuka; hal lain yang tidak dijelaskan teks tidak ditebak dan akan dicatat sebagai *temuan* di `robustness-notes.md` §3. Prasyarat/pascakondisi dikoreksi lewat clarify 2026-12-13.

### Pascakondisi

Notifikasi tersimpan di daftar Notifikasi, dan detail laporan atau kejadian terkait terbuka saat notifikasi diketuk.

### Aturan bisnis dan kebutuhan

- **FR-17**: Warga menerima notifikasi setiap kali status kejadiannya berubah, termasuk permintaan konfirmasi saat status Resolved.
- **FR-18**: Petugas Instansi menerima notifikasi ketika: (a) personel Polsek ditugaskan Admin Polsek ke lokasi kejadian darurat, (b) Admin Polres mendisposisikan kejadian, dan (c) personel Polsek ditarik karena laporan ditolak.
- **FR-19**: Petugas Polres menerima notifikasi ketika ditugaskan Admin Polres pada suatu kejadian.
- **FR-24**: Aplikasi tidak menampilkan tindakan perubahan status atau tombol konfirmasi kepada Petugas Instansi (dasar kriteria penerimaan "Petugas Instansi tidak menerima tombol aksi dari notifikasi").
- **BR-09**: Status penanganan melekat pada kejadian (tiket). Semua pelapor dalam satu kejadian melihat status yang sama.
- **BR-10**, **BR-11**: penugasan/penarikan personel Polsek dan disposisi kepada seluruh Petugas Instansi (dasar 1c); penugasan Petugas Polres (dasar 1b).
- **BR-16**: setelah Resolved, Warga pelapor dapat menyatakan pemadaman selesai (dasar permintaan konfirmasi pada 1a).
- **BR-18**: Petugas Instansi tidak memiliki tindakan konfirmasi.
- **NFR-02**: peristiwa, penerima, dan status ditentukan API; aplikasi hanya menampilkan.
- **NFR-07**: izin notifikasi diminta saat pertama kali dibutuhkan, disertai penjelasan singkat (kapan tepatnya: clarify T-05, alternatif 1d).

## Clarifications

### Session 2026-12-01

- Q: Dari mana isi daftar Notifikasi (S11/P0) diambil, kapan dimuat ulang, dan bagaimana urutannya? (T-02) → A: Diminta dari API setiap layar Notifikasi dibuka dan saat tarik-untuk-segarkan; urutan terbaru di atas; tidak ada salinan daftar di perangkat.
- Q: Saat Petugas mengetuk notifikasi, layar apa yang terbuka, khususnya untuk notifikasi penarikan, dan bagaimana bila layar UC-08 belum dibuat? (T-08) → A: Penugasan dan disposisi → Detail Kejadian (P2 Petugas Polres, P2i Petugas Instansi); penarikan → P2t Penugasan Ditarik. Isi ketiga layar diatur UC-08; skenario tujuan Petugas diuji ulang di BBT UC-08. Tanpa layar sementara.
- Q: Dari mana Petugas Polres dan Petugas Instansi membuka daftar Notifikasi Petugas (P0)? (T-12) → A: UC-07 membuat navigasi bawah Petugas berisi dua tab, Tugas (Daftar Tugas; isi diatur UC-08) dan Notifikasi (P0). Tab Akun menunggu UC yang mengaturnya.
- Q: Kapan aplikasi meminta izin notifikasi, dan apa yang tampil di daftar Notifikasi bila izin ditolak? (T-05) → A: Sekali, saat pengguna pertama kali tiba di beranda sesuai peran setelah masuk (Beranda Warga atau Daftar Tugas): penjelasan singkat dulu, lalu dialog izin sistem. Bila ditolak, layar Notifikasi menampilkan Kotak Info Peringatan "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." dengan tombol Buka Pengaturan; daftar tetap tampil di bawahnya.
- Q: Apa saja yang tampil pada setiap entri daftar Notifikasi, dan siapa yang menyusun teksnya? (T-01) → A: Judul dan isi persis seperti dikirim API (sama dengan teks notifikasi di perangkat), ditambah waktu notifikasi berformat `17 Nov 2026 · 10.02 WIB`. Seluruh entri dapat diketuk.

### Session 2026-12-01 (sesi 2)

- Q: Apa yang tampil di layar Notifikasi bila belum ada notifikasi, dan bila daftar gagal dimuat (jaringan tidak tersedia, batas waktu, galat server)? (T-03) → A: Kosong: "Belum ada notifikasi." Gagal: "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + tombol Coba Lagi yang meminta ulang daftar. Kotak Info izin (T-05) tetap tampil bila berlaku; tidak ada entri lama yang ditampilkan.
- Q: Kapan aplikasi mendaftarkan perangkat ke API, dan apa yang terjadi bila akun lain masuk di perangkat yang sama? (T-06) → A: Setiap berhasil masuk dan setiap aplikasi dibuka dengan sesi tersimpan, apa pun status izinnya; perangkat dikaitkan ke akun yang masuk terakhir sehingga notifikasi akun sebelumnya tidak lagi dikirim ke perangkat itu; gagal mendaftar tanpa pesan, dicoba lagi pada kesempatan berikutnya.
- Q: Perubahan status mana yang dinotifikasi kepada Warga, apakah pelapor laporan ganda ikut menerima, dan Detail Laporan mana yang dibuka bila Warga punya lebih dari satu laporan pada kejadian yang sama? (T-10) → A: Setiap perubahan setelah Diterima (Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai + permintaan konfirmasi, Ditutup manual/otomatis, Ditolak); Diterima awal tidak. Semua pelapor kejadian termasuk laporan ganda menerima. Satu notifikasi per Warga per perubahan, membawa nomor laporan terbaru milik Warga pada kejadian itu; ketukan membuka Detail Laporan bernomor itu.
- Q: Apa yang terjadi bila notifikasi di perangkat diketuk saat tidak ada pengguna yang masuk, atau saat akun lain sedang masuk di perangkat itu? (T-11) → A: Aplikasi dibuka seperti biasa tanpa membuka detail: tanpa sesi → layar Masuk; akun lain sedang masuk → beranda akun itu. Setelah masuk, beranda sesuai peran terbuka (tidak dilanjutkan ke tujuan notifikasi).
- Q: Bila notifikasi tiba saat aplikasi sedang dipakai di layar depan, apakah tetap tampil di perangkat, dan apakah layar Notifikasi yang terbuka ikut diperbarui? (T-07) → A: Tetap tampil di perangkat (bila izin ada) seperti saat aplikasi tertutup dan dapat diketuk seperti biasa; layar Notifikasi yang sedang terbuka tidak diperbarui otomatis (entri baru muncul saat tarik-untuk-segarkan atau saat layar dibuka lagi).

### Session 2026-12-01 (sesi 3)

- Q: Apakah entri daftar Notifikasi ditandai belum/sudah dibaca, dan apakah tab Notifikasi menampilkan lencana jumlah belum dibaca? (T-04) → A: Tidak ada tanda dibaca; semua entri tampil sama; tab Notifikasi tanpa lencana jumlah.
- Q: Siapa yang menerima notifikasi penugasan personel Polsek ke kejadian darurat dan penarikannya: hanya personel Polsek yang ditugaskan, atau seluruh Petugas Instansi? (T-09) → A: Penugasan dan penarikan: hanya personel Polsek yang ditugaskan. Disposisi: seluruh Petugas Instansi termasuk personel Polsek (BR-11). Dikirim API; perlu dikonfirmasi tim web.

### Session 2026-12-01 (sesi 4, dari temuan design DT-1)

- Q: Saat UC-07 sudah dipasang tetapi layar UC-08 (P2/P2i/P2t) belum dibuat, apa yang terjadi bila Petugas mengetuk notifikasinya? (DT-1) → A: Sampai UC-08 selesai, ketukan notifikasi Petugas (di perangkat atau di daftar) membuka Daftar Tugas (P1). Setelah UC-08 selesai, tujuannya P2/P2i/P2t sesuai T-08. BBT UC-07 untuk Petugas memeriksa Daftar Tugas; tujuan akhir diuji di BBT UC-08.

### Session 2026-12-13 (koreksi teks prasyarat/pascakondisi)

- Alasan: Prasyarat "mengizinkan notifikasi" bertentangan dengan alternatif 1d (izin ditolak); pascakondisi "mengetahui" tidak dapat diamati. Kalimat lama berasal dari `UC-07.md` v0.7. Perilaku aplikasi, kode, dan skenario penerimaan tidak berubah.
- Q: Apakah kalimat prasyarat perlu dikoreksi? → A: Ya. Prasyarat menjadi "Pengguna sudah masuk (UC-02). Izin notifikasi diminta sekali per perangkat saat pertama tiba di beranda sesuai peran; bila izin ditolak, berlaku alternatif 1d."
- Q: Apakah kalimat pascakondisi perlu dikoreksi? → A: Ya. Pascakondisi menjadi "Notifikasi tersimpan di daftar Notifikasi, dan detail laporan atau kejadian terkait terbuka saat notifikasi diketuk."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Warga menerima notifikasi perubahan status (Priority: P1)

Saat status kejadian tempat laporan Warga berada berubah, API mengirim notifikasi push. Aplikasi menampilkannya di perangkat dan menyimpannya di daftar Notifikasi. Warga mengetuknya dan Detail Laporan terkait terbuka.

**Why this priority**: FR-17 dan kriteria penerimaan "mengetuk notifikasi membuka layar detail yang tepat". Warga adalah aktor terbanyak.

**Independent Test**: Masuk sebagai Warga yang mengizinkan notifikasi dan punya laporan `LA-0102` berstatus Diterima; dengan API tiruan, ubah status kejadiannya menjadi Terverifikasi lalu kirim notifikasi push.

**Acceptance Scenarios**:

1. **Given** Warga sudah masuk, mengizinkan notifikasi, dan laporannya `LA-0102` berstatus Diterima, **When** API mengubah status kejadiannya menjadi Terverifikasi dan mengirim notifikasi push, **Then** notifikasi tampil di perangkat. *(langkah 1–2; 1a; FR-17)*
2. **Given** skenario 1, **When** Warga membuka daftar Notifikasi (S11), **Then** notifikasi itu ada di daftar. *(langkah 2)*
3. **Given** notifikasi skenario 1 tampil di perangkat, **When** Warga mengetuknya, **Then** layar Detail Laporan `LA-0102` terbuka dengan status Terverifikasi. *(langkah 3–4; kriteria penerimaan UC-07)*
4. **Given** notifikasi skenario 1 ada di daftar Notifikasi, **When** Warga mengetuk entri itu, **Then** layar Detail Laporan `LA-0102` terbuka. *(langkah 3–4)*
5. **Given** Warga punya dua laporan `LA-0102` dan `LA-0110` pada dua kejadian berbeda dan menerima satu notifikasi untuk masing-masing, **When** Warga mengetuk notifikasi `LA-0110`, **Then** Detail Laporan `LA-0110` yang terbuka, bukan `LA-0102`; **When** Warga kembali dan mengetuk notifikasi `LA-0102`, **Then** Detail Laporan `LA-0102` yang terbuka. *(langkah 4; kondisi batas: lebih dari satu notifikasi, tujuan tidak tertukar)*
6. **Given** satu kejadian Warga berubah berturut-turut Diterima → Terverifikasi → Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai → Ditutup, dengan API mengirim notifikasi pada setiap perubahan, **When** daftar Notifikasi dibuka, **Then** ada 5 notifikasi untuk kejadian itu, dan mengetuk masing-masing membuka Detail Laporan yang sama. *(1a "setiap status berubah"; kondisi batas: alur status penuh)*
7. **Given** laporan Warga berstatus Diterima, **When** Admin Polres menolaknya (Ditolak) dan API mengirim notifikasi, **Then** notifikasi tampil, dan mengetuknya membuka Detail Laporan dengan Kotak Info alasan penolakan (UC-05 5a). *(1a; kondisi batas: status akhir Ditolak)*
8. **Given** Warga A dan Warga B masing-masing punya laporan, **When** API mengirim notifikasi perubahan status kejadian Warga A, **Then** notifikasi itu tidak tampil di perangkat maupun di daftar Notifikasi saat Warga B yang masuk. *(langkah 1 "relevan bagi pengguna"; domain model: Notifikasi diterima oleh satu Pengguna)*
9. **Given** Warga A melapor `LA-0100` (laporan utama) dan Warga B melapor `LA-0102` (laporan ganda) pada kejadian yang sama, **When** status kejadian menjadi Terverifikasi dan API mengirim notifikasi, **Then** A menerima notifikasi yang membuka `LA-0100` dan B menerima notifikasi yang membuka `LA-0102`. *(1a; BR-09; clarify T-10)*
10. **Given** Warga punya dua laporan `LA-0102` (10 Nov) dan `LA-0105` (12 Nov) pada kejadian yang sama, **When** status kejadian berubah dan API mengirim notifikasi, **Then** Warga menerima tepat 1 notifikasi untuk perubahan itu, dan mengetuknya membuka Detail Laporan `LA-0105`. *(1a; kondisi batas >1 laporan per kejadian; clarify T-10)*
11. **Given** kejadian berstatus Pemadaman Selesai tanpa konfirmasi selama 3 hari, **When** API menutupnya otomatis (Ditutup) dan mengirim notifikasi, **Then** notifikasi tampil dan mengetuknya membuka Detail Laporan berstatus Ditutup. *(1a; BR-16; clarify T-10)*
12. **Given** Warga baru saja mengirim laporan (status awal Diterima), **When** daftar Notifikasi dibuka, **Then** tidak ada notifikasi untuk status Diterima tersebut. *(1a; kondisi batas status awal; clarify T-10)*
13. **Given** Warga sedang memakai aplikasi di layar Riwayat Laporan dan izin notifikasi diberikan, **When** API mengirim notifikasi perubahan status, **Then** notifikasi tampil di perangkat; **When** Warga mengetuknya, **Then** Detail Laporan terkait terbuka. *(langkah 2–4; clarify sesi 2, T-07)*
14. **Given** layar Notifikasi sedang terbuka berisi 2 entri, **When** API mengirim notifikasi baru N3 dan notifikasi tampil di perangkat, **Then** daftar di layar tetap 2 entri (log API tiruan tidak mencatat permintaan daftar baru); **When** pengguna menarik daftar ke bawah, **Then** N3 tampil paling atas. *(langkah 2; clarify sesi 2, T-07)*

---

### User Story 2 - Warga menerima permintaan konfirmasi Pemadaman Selesai (Priority: P2)

Saat kejadian Warga menjadi Pemadaman Selesai, notifikasi berisi permintaan konfirmasi. Ketukannya membuka Detail Laporan, tempat UC-10 berlaku.

**Why this priority**: Bagian 1a dan FR-17 ("termasuk permintaan konfirmasi saat status Resolved"); pintu masuk UC-10.

**Independent Test**: API tiruan mengubah kejadian laporan `LA-0102` dari Pemadaman Berlangsung menjadi Pemadaman Selesai dan mengirim notifikasi.

**Acceptance Scenarios**:

1. **Given** laporan Warga `LA-0102` berstatus Pemadaman Berlangsung, **When** status kejadiannya menjadi Pemadaman Selesai dan API mengirim notifikasi permintaan konfirmasi, **Then** notifikasi tampil di perangkat dan ada di daftar Notifikasi. *(1a; FR-17; BR-16)*
2. **Given** skenario 1, **When** Warga mengetuk notifikasi itu, **Then** layar Detail Laporan `LA-0102` berstatus Pemadaman Selesai terbuka; bagian konfirmasi di layar itu diatur dan diuji di UC-10. *(langkah 4; 1a; UC-05 5c)*

---

### User Story 3 - Petugas Polres menerima notifikasi penugasan (Priority: P1)

Saat Admin Polres menugaskan Petugas Polres pada suatu kejadian, petugas itu menerima notifikasi; ketukannya membuka Detail Kejadian.

**Why this priority**: FR-19 (1b); tanpa notifikasi ini petugas tidak tahu ia ditugaskan.

**Independent Test**: Masuk sebagai Petugas Polres yang mengizinkan notifikasi; dengan API tiruan, tugaskan petugas itu pada kejadian K-1 dan kirim notifikasi.

**Acceptance Scenarios**:

1. **Given** Petugas Polres P sudah masuk dan mengizinkan notifikasi, **When** Admin Polres menugaskan P pada kejadian K-1 dan API mengirim notifikasi, **Then** notifikasi tampil di perangkat P dan ada di daftar Notifikasi Petugas (P0). *(langkah 1–2; 1b; FR-19)*
2. **Given** skenario 1, **When** P mengetuk notifikasi itu (di perangkat atau di daftar), **Then** layar Detail Kejadian K-1 untuk Petugas Polres (P2, UC-08) terbuka. *(langkah 3–4; kriteria penerimaan UC-07)*
3. **Given** P ditugaskan pada dua kejadian K-1 dan K-2 dan menerima dua notifikasi, **When** P mengetuk notifikasi K-2, **Then** Detail Kejadian K-2 yang terbuka. *(langkah 4; kondisi batas: tujuan tidak tertukar)*
4. **Given** Petugas Polres P dan Q, **When** Admin Polres menugaskan P saja pada K-1, **Then** notifikasi penugasan K-1 tidak tampil di perangkat maupun daftar Notifikasi Q. *(langkah 1 "relevan bagi pengguna"; FR-19)*
5. **Given** layar UC-08 belum tersedia dan notifikasi penugasan K-1 tampil di perangkat P, **When** P mengetuknya (diuji juga dari entri di daftar Notifikasi), **Then** Daftar Tugas (P1) terbuka. *(langkah 4; clarify sesi 4, DT-1; diuji di BBT UC-07)*

---

### User Story 4 - Petugas Instansi menerima notifikasi disposisi, penugasan personel Polsek, dan penarikan (Priority: P1)

Petugas Instansi (Damkar, BPBD, Manggala Agni, DLH, TNI, dan personel Polsek) menerima notifikasi pada tiga peristiwa 1c. Ketukannya membuka Detail Kejadian tanpa tombol aksi.

**Why this priority**: FR-18 dan kriteria penerimaan "Petugas Instansi tidak menerima tombol aksi dari notifikasi" (BR-18, FR-24).

**Independent Test**: Masuk sebagai Petugas Instansi Damkar, lalu sebagai personel Polsek (berperan Petugas Instansi); dengan API tiruan kirim ketiga jenis notifikasi 1c.

**Acceptance Scenarios**:

1. **Given** Petugas Instansi (Damkar) sudah masuk dan mengizinkan notifikasi, **When** Admin Polres mendisposisikan kejadian K-1 dan API mengirim notifikasi kepada petugas itu, **Then** notifikasi tampil di perangkat dan ada di daftar Notifikasi Petugas (P0). *(1c disposisi; FR-18 b; BR-11)*
2. **Given** personel Polsek (berperan Petugas Instansi) sudah masuk, **When** Admin Polsek menugaskan personel Polsek ke kejadian darurat K-2 dan API mengirim notifikasi kepada petugas itu, **Then** notifikasi tampil di perangkat dan ada di daftar Notifikasi. *(1c penugasan personel Polsek; FR-18 a; BR-10)*
3. **Given** skenario 2, **When** laporan K-2 ditolak, penugasan ditarik, dan API mengirim notifikasi penarikan kepada petugas itu, **Then** notifikasi penarikan tampil di perangkat dan ada di daftar Notifikasi. *(1c penarikan; FR-18 c; BR-10)*
4. **Given** notifikasi disposisi skenario 1, **When** petugas mengetuknya, **Then** layar Detail Kejadian K-1 untuk Petugas Instansi (P2i, UC-08) terbuka. *(langkah 3–4)*
5. **Given** notifikasi jenis apa pun dari 1c (diuji ketiganya), **When** notifikasi tampil di perangkat dan di daftar Notifikasi, **Then** notifikasi tidak memuat tombol aksi apa pun (misalnya ubah status, "menuju lokasi", atau konfirmasi); satu-satunya interaksi adalah mengetuknya. *(kriteria penerimaan UC-07; BR-18, FR-24)*
6. **Given** Petugas Instansi mengetuk notifikasi disposisi atau penugasan, **When** layar Detail Kejadian terbuka, **Then** tidak ada tombol ubah status maupun tombol konfirmasi di layar itu. *(kriteria penerimaan UC-07; BR-06, BR-18, FR-24)*
7. **Given** notifikasi penarikan skenario 3, **When** petugas mengetuknya (di perangkat atau di daftar), **Then** layar Penugasan Ditarik (P2t, UC-08) untuk kejadian K-2 terbuka, bukan Detail Kejadian. *(langkah 4; 1c; clarify T-08)*
8. **Given** notifikasi penugasan personel Polsek skenario 2, **When** petugas mengetuknya, **Then** layar Detail Kejadian K-2 untuk Petugas Instansi (P2i) terbuka. *(langkah 4; 1c; clarify T-08)*
9. **Given** personel Polsek S1 ditugaskan ke K-2, sedangkan personel Polsek S2 dan Petugas Instansi Damkar D tidak, **When** penugasan S1 lalu penarikannya dikirim API, **Then** hanya S1 yang menerima kedua notifikasi; S2 dan D tidak menerimanya di perangkat maupun di daftar Notifikasi. *(1c; kondisi batas penerima; clarify sesi 3, T-09)*
10. **Given** K-1 didisposisikan, **When** API mengirim notifikasi disposisi, **Then** Damkar D, personel Polsek S1, dan personel Polsek S2 semuanya menerima notifikasi itu. *(1c; BR-11; clarify sesi 3, T-09)*
11. **Given** layar UC-08 belum tersedia, **When** Petugas Instansi mengetuk notifikasi disposisi, penugasan personel Polsek, atau penarikan (diuji ketiganya; di perangkat dan di daftar), **Then** Daftar Tugas (P1) terbuka. *(langkah 4; clarify sesi 4, DT-1; diuji di BBT UC-07)*

---

### User Story 5 - Membuka daftar Notifikasi (Priority: P2)

Pengguna membuka daftar Notifikasi untuk melihat notifikasi yang sudah diterima dan membuka detailnya dari sana.

**Why this priority**: Langkah 2 ("menyimpannya di daftar Notifikasi") dan dasar alternatif 1d.

**Independent Test**: Masuk sebagai Warga yang sudah menerima 3 notifikasi; buka tab Notifikasi.

**Acceptance Scenarios**:

1. **Given** Warga sudah masuk, **When** navigasi bawah diperiksa, **Then** ada tepat tiga tab: Beranda, Laporan, Notifikasi; **When** tab Notifikasi ditekan, **Then** layar daftar Notifikasi Warga (S11) terbuka. *(langkah 2; UC-05 FR-001 / clarify T-01)*
2. **Given** Warga sudah menerima 3 notifikasi tentang 3 kejadian berbeda, **When** daftar Notifikasi dibuka, **Then** ketiganya ada di daftar. *(langkah 2; kondisi batas: lebih dari satu)*
3. **Given** Warga sudah menerima tepat 1 notifikasi, **When** daftar Notifikasi dibuka, **Then** tepat 1 entri ada di daftar. *(langkah 2; kondisi batas: satu)*
4. **Given** Petugas Polres dan Petugas Instansi masing-masing sudah menerima notifikasi, **When** masing-masing membuka daftar Notifikasi, **Then** layar Notifikasi Petugas (P0) terbuka dan hanya berisi notifikasi milik akun yang sedang masuk. *(langkah 2; domain model)*
5. **Given** Warga A menerima notifikasi lalu Warga B masuk di perangkat yang sama, **When** Warga B membuka daftar Notifikasi, **Then** notifikasi milik Warga A tidak ada di daftar. *(langkah 1–2; domain model: Notifikasi diterima oleh satu Pengguna)*
6. **Given** Warga menerima notifikasi N1 pukul 09.00, N2 pukul 10.00, dan N3 pukul 11.00, **When** daftar Notifikasi dibuka, **Then** urutan dari atas: N3, N2, N1. *(langkah 2; clarify T-02)*
7. **Given** daftar Notifikasi sedang terbuka dan API tiruan menambah notifikasi baru N4 untuk akun itu, **When** pengguna menarik daftar ke bawah, **Then** log API tiruan mencatat permintaan daftar baru dan N4 tampil paling atas. *(langkah 2; clarify T-02)*
8. **Given** pengguna menutup layar Notifikasi lalu API tiruan menambah notifikasi N5, **When** layar Notifikasi dibuka lagi, **Then** daftar diminta ulang dari API dan N5 tampil. *(langkah 2; clarify T-02)*
9. **Given** API tiruan mengirim notifikasi untuk Warga tetapi tidak pernah ada notifikasi yang tampil di perangkat (izin ditolak atau perangkat belum terdaftar), **When** daftar Notifikasi dibuka, **Then** notifikasi itu tetap ada di daftar karena daftar berasal dari API. *(1d; clarify T-02)*
10. **Given** Petugas Polres atau Petugas Instansi (diuji keduanya, termasuk personel Polsek) sudah masuk dan berada di Daftar Tugas, **When** navigasi bawah diperiksa, **Then** ada tepat dua tab, Tugas (aktif) dan Notifikasi, tanpa tab Akun; **When** tab Notifikasi ditekan, **Then** layar Notifikasi Petugas (P0) terbuka; **When** tab Tugas ditekan, **Then** Daftar Tugas terbuka lagi. *(langkah 2; clarify T-12)*
11. **Given** API tiruan mengirim notifikasi berjudul "Status laporan berubah" dengan isi "Laporan LA-0102 kini Terverifikasi." pada 17 Nov 2026 pukul 10.02 WIB, **When** notifikasi tampil di perangkat dan daftar Notifikasi dibuka, **Then** judul dan isi di perangkat dan di entri daftar sama persis dengan yang dikirim, dan entri menampilkan "17 Nov 2026 · 10.02 WIB". *(langkah 2; clarify T-01)*
12. **Given** entri skenario 11, **When** pengguna mengetuk bagian mana pun dari entri (judul, isi, atau waktu), **Then** Detail Laporan `LA-0102` terbuka. *(langkah 3–4; clarify T-01)*
13. **Given** daftar berisi entri yang belum pernah diketuk dan entri yang sudah diketuk, **When** daftar dan navigasi bawah diperiksa, **Then** kedua entri tampil dengan gaya yang sama dan tab Notifikasi tidak memuat lencana angka. *(clarify sesi 3, T-04)*

---

### User Story 6 - Izin notifikasi ditolak (Priority: P2)

Pengguna yang menolak izin notifikasi tidak menerima tampilan notifikasi di perangkat, tetapi tetap dapat melihat daftar Notifikasi di dalam aplikasi.

**Why this priority**: Alternatif 1d dan fokus BBT "izin ditolak tetap bisa melihat daftar".

**Independent Test**: Masuk sebagai Warga, tolak izin notifikasi (atau matikan di pengaturan perangkat), lalu dengan API tiruan ubah status kejadian laporannya dan kirim notifikasi.

**Acceptance Scenarios**:

1. **Given** Warga sudah masuk dan izin notifikasi ditolak, **When** status kejadian laporannya berubah dan API mengirim notifikasi, **Then** daftar Notifikasi tetap dapat dibuka dari tab Notifikasi dan memuat notifikasi tersebut. *(1d)*
2. **Given** skenario 1, **When** Warga mengetuk entri itu di daftar Notifikasi, **Then** Detail Laporan terkait terbuka seperti US1-4. *(1d + langkah 3–4)*
3. **Given** Petugas Polres atau Petugas Instansi dengan izin notifikasi ditolak (diuji keduanya), **When** daftar Notifikasi Petugas dibuka, **Then** daftar dapat dilihat dan memuat notifikasi miliknya. *(1d berlaku untuk semua aktor)*
4. **Given** izin notifikasi ditolak, **When** pengguna memakai fitur lain aplikasi (Warga: Beranda, Laporan; Petugas: Tugas), **Then** tidak ada fitur yang terhalang karena izin notifikasi ditolak. *(1d "tetap dapat dilihat")*
5. **Given** aplikasi baru dipasang dan Warga baru saja masuk, **When** Beranda Warga tampil pertama kali, **Then** penjelasan "Izinkan notifikasi agar Anda segera tahu perkembangan laporan dan penugasan." dengan tombol Lanjutkan tampil; **When** Lanjutkan ditekan, **Then** dialog izin sistem muncul. Hal yang sama berlaku untuk Petugas saat Daftar Tugas tampil pertama kali. *(NFR-07; clarify T-05)*
6. **Given** pengguna sudah menjawab dialog izin (diberikan atau ditolak), **When** pengguna kembali ke beranda, menutup lalu membuka aplikasi, atau keluar lalu masuk lagi di perangkat yang sama, **Then** penjelasan dan dialog izin tidak muncul lagi. *(kondisi batas "sekali per perangkat"; clarify T-05)*
7. **Given** izin notifikasi ditolak, **When** layar Notifikasi dibuka, **Then** Kotak Info Peringatan "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." dan tombol Buka Pengaturan tampil di atas daftar, dan daftar tetap tampil. *(1d; clarify T-05)*
8. **Given** Kotak Info skenario 7 tampil, **When** pengguna menekan Buka Pengaturan, **Then** halaman pengaturan aplikasi Lapor Api di perangkat terbuka. *(1d; clarify T-05)*
9. **Given** izin diberikan, **When** layar Notifikasi dibuka, **Then** Kotak Info Peringatan tidak tampil; **Given** izin itu kemudian dimatikan di pengaturan perangkat, **When** layar Notifikasi dibuka lagi, **Then** Kotak Info Peringatan tampil. *(kondisi batas; clarify T-05)*

---

### User Story 7 - Pendaftaran perangkat dan perangkat bersama (Priority: P2)

*(prasyarat dan langkah 1; clarify 2026-12-01 sesi 2, T-06)*

**Independent Test**: Dengan API tiruan yang mencatat setiap pendaftaran perangkat, masuk dan keluar dengan dua akun Warga di satu perangkat.

**Acceptance Scenarios**:

1. **Given** Warga A belum masuk, **When** A berhasil masuk, **Then** log API tiruan mencatat pendaftaran perangkat untuk akun A. *(T-06)*
2. **Given** A sudah masuk, **When** aplikasi ditutup lalu dibuka lagi (sesi masih tersimpan), **Then** log API tiruan mencatat pendaftaran perangkat lagi untuk akun A. *(T-06)*
3. **Given** izin notifikasi ditolak, **When** A berhasil masuk, **Then** pendaftaran perangkat tetap tercatat; **When** A kemudian mengaktifkan izin di pengaturan perangkat dan API mengirim notifikasi untuk A, **Then** notifikasi tampil di perangkat. *(T-06 apa pun status izin)*
4. **Given** perangkat terdaftar untuk A, **When** Warga B masuk di perangkat yang sama lalu API mengirim notifikasi untuk A dan untuk B, **Then** hanya notifikasi B yang tampil di perangkat. *(T-06 akun masuk terakhir; kondisi batas perangkat bersama)*
5. **Given** perangkat dalam mode pesawat atau API tiruan galat server saat pendaftaran, **When** aplikasi dibuka dengan sesi A tersimpan, **Then** tidak ada pesan galat pendaftaran dan aplikasi dapat dipakai seperti biasa; **When** aplikasi dibuka lagi dengan jaringan tersedia, **Then** pendaftaran tercatat. *(T-06 gagal tanpa pesan)*

---

### User Story 8 - Daftar Notifikasi kosong atau gagal dimuat (Priority: P3)

*(alternatif 2a dan 2b; clarify 2026-12-01 sesi 2, T-03)*

**Independent Test**: Dengan API tiruan, siapkan akun tanpa notifikasi, lalu matikan jaringan atau buat API tiruan mengembalikan galat server.

**Acceptance Scenarios**:

1. **Given** pengguna belum punya notifikasi (API menjawab daftar kosong), **When** layar Notifikasi dibuka, **Then** tampil "Belum ada notifikasi." dan tidak ada entri. *(2a; kondisi batas 0 entri)*
2. **Given** perangkat dalam mode pesawat, **When** layar Notifikasi dibuka, **Then** tampil "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi, dan tidak ada entri. *(2b)*
3. **Given** API tiruan menjawab galat server (5xx) atau tidak menjawab sampai batas waktu, **When** layar Notifikasi dibuka, **Then** pesan 2b dan tombol Coba Lagi tampil. *(2b)*
4. **Given** pesan 2b tampil, **When** jaringan pulih dan pengguna menekan Coba Lagi, **Then** daftar diminta ulang dan entri tampil. *(2b)*
5. **Given** daftar berisi 3 entri sedang tampil lalu perangkat masuk mode pesawat, **When** pengguna menarik daftar ke bawah, **Then** pesan 2b tampil dan ketiga entri lama tidak lagi tampil. *(2b; clarify T-02 tanpa salinan)*
6. **Given** izin notifikasi ditolak, **When** layar Notifikasi dibuka dan daftar kosong (diuji juga saat gagal dimuat), **Then** Kotak Info "Notifikasi dimatikan. …" tetap tampil bersama "Belum ada notifikasi." (atau pesan 2b). *(2a/2b + 1d)*

---

### User Story 9 - Sesi berakhir saat memuat notifikasi atau detail (Priority: P3)

*(rujukan UC-02, bukan perilaku baru)*

**Acceptance Scenarios**:

1. **Given** token sesi pengguna sudah kedaluwarsa, **When** pengguna membuka daftar Notifikasi atau mengetuk notifikasi dan API menjawab 401, **Then** berlaku alur \*a UC-02: layar Masuk terbuka dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." *(\*a)*
2. **Given** Warga A menerima notifikasi di perangkat lalu sesi A berakhir (token dihapus lewat \*a) dan tidak ada yang masuk, **When** notifikasi A diketuk, **Then** layar Masuk terbuka, bukan Detail Laporan. *(3a; clarify T-11)*
3. **Given** skenario 2, **When** A masuk dengan nomor HP dan kata sandi benar, **Then** Beranda Warga terbuka, bukan Detail Laporan tujuan notifikasi. *(3a; clarify T-11)*
4. **Given** notifikasi milik Warga A masih ada di perangkat dan Petugas Polres P kini sedang masuk di perangkat itu, **When** notifikasi A diketuk, **Then** Daftar Tugas milik P terbuka dan Detail Laporan A tidak terbuka. *(3a; privasi; kondisi batas perangkat bersama; clarify T-11)*

---

### Edge Cases

- **Tujuan tidak tertukar:** bila ada lebih dari satu notifikasi tentang kejadian berbeda, setiap notifikasi membuka detail kejadian/laporannya sendiri (US1-5, US3-3).
- **Beberapa notifikasi untuk satu kejadian** (alur status penuh) semuanya membuka detail yang sama (US1-6).
- **Status akhir** Ditolak dan Ditutup tetap menghasilkan notifikasi bagi Warga dan ketukannya membuka detail dengan keadaan UC-05 (US1-6, US1-7).
- **Penerima:** notifikasi hanya tampil untuk akun penerima yang sedang masuk; akun lain di perangkat yang sama tidak melihatnya (US1-8, US3-4, US5-5).
- **Petugas Instansi** tidak pernah mendapat tombol aksi, baik pada notifikasi maupun pada detail yang dibuka (US4-5, US4-6).
- **Izin ditolak:** daftar Notifikasi tetap dapat dibuka dan diketuk untuk semua peran, dengan Kotak Info Peringatan + Buka Pengaturan di atasnya (US6; clarify T-05).
- **Permintaan izin** hanya sekali per perangkat, saat pertama tiba di beranda sesuai peran; tidak berulang setelah keluar/masuk atau ganti akun (US6-5, US6-6).
- **Detail gagal dimuat** setelah notifikasi diketuk (Warga): berlaku alternatif 4a UC-05 di layar Detail Laporan. Untuk Petugas, perilaku Detail Kejadian diatur UC-08.
- **Sumber daftar (clarify T-02):** daftar selalu diminta dari API saat layar Notifikasi dibuka dan saat tarik-untuk-segarkan, terbaru di atas, tanpa salinan di perangkat (US5-6 sampai US5-9).
- **Teks entri (clarify T-01):** judul dan isi dari API ditampilkan apa adanya; aplikasi tidak menyusun teks (US5-11).
- **Daftar kosong (2a) dan gagal dimuat (2b)** (clarify sesi 2, T-03): 0 entri → "Belum ada notifikasi."; gagal → pesan + Coba Lagi tanpa entri lama; Kotak Info izin tetap tampil bila berlaku (US8).
- **Pendaftaran perangkat** (clarify sesi 2, T-06): setiap masuk dan setiap aplikasi dibuka, apa pun status izin; perangkat milik akun yang masuk terakhir; gagal tanpa pesan (US7).
- **Cakupan peristiwa Warga** (clarify sesi 2, T-10): Diterima awal tidak dinotifikasi; Ditutup otomatis dinotifikasi; pelapor laporan ganda ikut menerima; >1 laporan pada satu kejadian → 1 notifikasi, membuka laporan terbaru (US1-9 sampai US1-12).
- **Ketukan tanpa sesi yang cocok (3a)** (clarify sesi 2, T-11): tanpa sesi → Masuk; akun lain → berandanya; detail tidak pernah dibuka; setelah masuk → beranda (US9-2 sampai US9-4).
- **Notifikasi saat aplikasi terbuka** (clarify sesi 2, T-07): tetap tampil di perangkat; layar Notifikasi yang terbuka tidak dimuat ulang otomatis (US1-13, US1-14).
- **Tanda dibaca** (clarify sesi 3, T-04): tidak ada; entri tidak berubah setelah diketuk; tab tanpa lencana (US5-13).
- **Penerima 1c** (clarify sesi 3, T-09): penugasan/penarikan personel Polsek hanya ke personel yang ditugaskan; disposisi ke seluruh Petugas Instansi (US4-9, US4-10).
- **Tujuan penarikan (clarify T-08):** notifikasi penarikan membuka P2t Penugasan Ditarik, bukan Detail Kejadian (US4-7).
- **Sebelum UC-08 selesai (clarify sesi 4, DT-1):** semua ketukan notifikasi Petugas membuka Daftar Tugas (US3-5, US4-11); skenario tujuan P2/P2i/P2t diuji di BBT UC-08.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Untuk pengguna yang sedang masuk dan mengizinkan notifikasi, aplikasi MUST dapat menerima notifikasi push yang dikirim API untuk akun tersebut. *(langkah 1; prasyarat)*
- **FR-001a**: Aplikasi MUST mendaftarkan perangkat ke API untuk akun yang sedang masuk setiap kali pengguna berhasil masuk dan setiap kali aplikasi dibuka dengan sesi tersimpan, apa pun status izin notifikasinya. Pendaftaran MUST mengaitkan perangkat ke akun yang masuk terakhir, sehingga notifikasi akun sebelumnya tidak lagi dikirim ke perangkat itu. Bila pendaftaran gagal karena jaringan atau galat server, aplikasi MUST NOT menampilkan pesan dan MUST mencoba lagi pada kesempatan berikutnya (masuk atau aplikasi dibuka); pemakaian aplikasi lain MUST NOT terhalang. *(langkah 1; prasyarat; clarify sesi 2, T-06)*
- **FR-002**: Saat notifikasi push untuk akun yang sedang masuk diterima, aplikasi MUST menampilkannya di perangkat, termasuk saat aplikasi sedang dipakai di layar depan (clarify T-07), dan notifikasi itu MUST muncul di daftar Notifikasi akun tersebut saat daftar dimuat (FR-003a; penyimpanan ada di API, clarify T-02). *(langkah 2)*
- **FR-003**: Aplikasi MUST menyediakan daftar Notifikasi: layar Notifikasi Warga (S11) untuk Warga, dibuka dari tab Notifikasi di navigasi bawah Warga (tepat tiga tab: Beranda, Laporan, Notifikasi), dan layar Notifikasi Petugas (P0) untuk Petugas Polres dan Petugas Instansi, dibuka dari tab Notifikasi di navigasi bawah Petugas. Navigasi bawah Petugas MUST berisi tepat dua tab, Tugas (membuka Daftar Tugas P1) dan Notifikasi; tab Akun MUST NOT ditampilkan sampai UC yang mengaturnya dikerjakan (clarify T-12). Daftar MUST hanya memuat notifikasi milik akun yang sedang masuk. *(langkah 2; 1d; UC-05 FR-001 / clarify T-01; domain model)*
- **FR-003a**: Aplikasi MUST meminta daftar Notifikasi dari API setiap layar Notifikasi dibuka dan setiap pengguna melakukan tarik-untuk-segarkan, dan MUST menampilkannya urut menurut waktu notifikasi, terbaru di atas. Aplikasi MUST NOT menyimpan salinan daftar Notifikasi di perangkat; daftar yang tampil selalu berasal dari jawaban API terakhir. Notifikasi yang tiba saat layar Notifikasi sedang terbuka MUST NOT memuat ulang daftar secara otomatis (clarify sesi 2, T-07). *(langkah 2; 1d; clarify 2026-12-01, T-02)*
- **FR-003b**: Setiap entri daftar Notifikasi MUST menampilkan judul dan isi notifikasi persis seperti dikirim API (sama dengan teks notifikasi di perangkat) dan waktu notifikasi berformat `17 Nov 2026 · 10.02 WIB`. Aplikasi MUST NOT menyusun atau mengubah teks notifikasi sendiri. Seluruh entri MUST dapat diketuk (FR-004). Aplikasi MUST NOT menampilkan tanda belum/sudah dibaca pada entri maupun lencana jumlah pada tab Notifikasi. *(langkah 2–3; NFR-02; clarify T-01; sesi 3, T-04)*
- **FR-003c**: Jika API menjawab daftar Notifikasi kosong, layar Notifikasi MUST menampilkan "Belum ada notifikasi." tanpa entri. *(2a; clarify sesi 2, T-03)*
- **FR-003d**: Jika daftar Notifikasi gagal dimuat karena jaringan tidak tersedia (tidak terhubung, gagal terhubung ke API, atau batas waktu habis), galat server, atau respons tak terduga, termasuk saat tarik-untuk-segarkan, layar Notifikasi MUST menampilkan "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dan tombol Coba Lagi yang meminta ulang daftar, dan MUST NOT menampilkan entri dari muatan sebelumnya. 401 tidak memakai pesan ini, tetapi FR-011. Pada FR-003c dan FR-003d, Kotak Info FR-009b tetap tampil bila berlaku. *(2b; clarify sesi 2, T-03)*
- **FR-004**: Saat pengguna mengetuk notifikasi, di perangkat maupun di daftar Notifikasi, aplikasi MUST membuka detail yang terkait dengan notifikasi itu sesuai peran: Warga → layar Detail Laporan (UC-05) untuk laporan Warga pada kejadian tersebut; Petugas Polres → Detail Kejadian Petugas Polres (P2, UC-08); Petugas Instansi → Detail Kejadian Petugas Instansi (P2i, UC-08), kecuali notifikasi penarikan penugasan yang MUST membuka layar Penugasan Ditarik (P2t, UC-08). Aplikasi MUST NOT membuat layar tujuan sementara; isi P2, P2i, dan P2t diatur UC-08. Sampai layar UC-08 tersedia, ketukan notifikasi Petugas MUST membuka Daftar Tugas (P1). *(langkah 3–4; kriteria penerimaan UC-07; clarify T-08; sesi 4, DT-1)*
- **FR-005**: Bagi Warga, notifikasi perubahan status kejadian (termasuk permintaan konfirmasi saat Pemadaman Selesai) MUST ditampilkan dan dapat diketuk sesuai FR-002 dan FR-004. Detail Laporan yang dibuka dari permintaan konfirmasi MUST berupa layar Detail Laporan yang sama dengan UC-05; bagian konfirmasi diatur UC-10. *(1a; FR-17; BR-16; UC-05 5c)*
- **FR-004a**: Jika notifikasi di perangkat diketuk saat tidak ada sesi tersimpan, aplikasi MUST membuka layar Masuk; jika notifikasi itu milik akun lain dari akun yang sedang masuk, aplikasi MUST membuka beranda sesuai peran akun yang sedang masuk. Pada kedua keadaan, aplikasi MUST NOT membuka detail laporan atau kejadian dari notifikasi itu, dan setelah masuk MUST membuka beranda sesuai peran, bukan tujuan notifikasi. *(3a; privasi; clarify sesi 2, T-11)*
- **FR-005a**: Ketukan notifikasi Warga MUST membuka Detail Laporan bernomor laporan yang dibawa notifikasi (nomor laporan terbaru milik Warga pada kejadian itu, ditentukan API). Aplikasi MUST NOT memilih laporan lain. Cakupan peristiwa Warga yang disepakati: setiap perubahan setelah Diterima (Terverifikasi, Petugas Ditugaskan, Pemadaman Berlangsung, Pemadaman Selesai, Ditutup manual/otomatis, Ditolak), satu notifikasi per Warga per perubahan, termasuk pelapor laporan ganda; aplikasi menampilkan apa yang dikirim API (FR-010). *(1a; BR-09; clarify sesi 2, T-10)*
- **FR-006**: Bagi Petugas Polres, notifikasi penugasan oleh Admin Polres MUST ditampilkan dan dapat diketuk sesuai FR-002 dan FR-004. *(1b; FR-19)*
- **FR-007**: Bagi Petugas Instansi (termasuk personel Polsek), notifikasi disposisi, penugasan personel Polsek pada kejadian darurat, dan penarikan penugasan karena laporan ditolak MUST ditampilkan dan dapat diketuk sesuai FR-002 dan FR-004. Penerima yang disepakati (ditentukan API, FR-010): penugasan dan penarikan personel Polsek hanya untuk personel Polsek yang ditugaskan; disposisi untuk seluruh Petugas Instansi. *(1c; FR-18; BR-10, BR-11; clarify sesi 3, T-09)*
- **FR-008**: Notifikasi bagi Petugas Instansi MUST NOT memuat tombol aksi, dan layar yang dibuka dari notifikasi MUST NOT menampilkan tombol ubah status maupun tombol konfirmasi kepada Petugas Instansi. *(kriteria penerimaan UC-07; BR-06, BR-18, FR-24)*
- **FR-009**: Bila izin notifikasi ditolak, daftar Notifikasi MUST tetap dapat dibuka dan memuat notifikasi milik akun yang sedang masuk, dan entrinya MUST tetap dapat diketuk sesuai FR-004. Penolakan izin MUST NOT menghalangi fitur lain aplikasi. *(1d)*
- **FR-009a**: Aplikasi MUST meminta izin notifikasi sekali per perangkat, saat pengguna pertama kali tiba di beranda sesuai peran setelah masuk (Beranda Warga atau Daftar Tugas), dengan lebih dulu menampilkan penjelasan "Izinkan notifikasi agar Anda segera tahu perkembangan laporan dan penugasan." dan tombol Lanjutkan, lalu dialog izin sistem. Aplikasi MUST NOT meminta izin lagi pada kunjungan beranda berikutnya. *(prasyarat; NFR-07; clarify T-05)*
- **FR-009b**: Selama izin notifikasi tidak diberikan, layar Notifikasi (S11/P0) MUST menampilkan Kotak Info Peringatan "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." dengan tombol Buka Pengaturan yang membuka pengaturan aplikasi Lapor Api di perangkat, di atas daftar. Bila izin diberikan, Kotak Info ini MUST NOT tampil. *(1d; clarify T-05)*
- **FR-010**: Aplikasi MUST NOT menentukan sendiri peristiwa yang memicu notifikasi maupun penerimanya; keduanya ditentukan API. Status yang tampil di detail MUST mengikuti jawaban API. *(NFR-02; BR-09)*
- **FR-011**: Jika API menjawab 401 pada panggilan API selama UC-07, aplikasi MUST menjalankan alur \*a UC-02. *(\*a; rujukan UC-02)*
- **FR-012**: Nomor HP, token sesi, dan token perangkat untuk notifikasi MUST NOT ditulis ke log. Teks antarmuka MUST berbahasa Indonesia. *(CLAUDE.md §6.9; NFR-06; NFR-08; batasan, bukan perilaku baru)*

### Key Entities *(include if feature involves data)*

- **Notifikasi** (*domain model*): pemberitahuan kepada pengguna tentang penugasan, disposisi, penarikan, atau perubahan status. Diterima oleh satu Pengguna dan tentang satu Kejadian. Yang ditampilkan: judul, isi, dan waktu notifikasi dari API (clarify T-01; usulan atribut di `robustness-notes.md` §2). Disimpan di API, bukan di perangkat (clarify T-02).
- **Pengguna** (*domain model*) dan turunannya **Warga**, **Petugas Polres**, **Petugas Instansi**: penerima notifikasi; peran menentukan detail yang dibuka (FR-004).
- **Kejadian** (*domain model*): tiket yang menjadi pokok notifikasi; status melekat di sini (BR-09).
- **Laporan** (*domain model*): laporan Warga pada kejadian tersebut; tujuan ketukan Warga (Detail Laporan).
- **Status Penanganan** (*domain model*): status kejadian yang berubah (1a).
- **Penugasan**, **Disposisi** (*domain model*): peristiwa 1b dan 1c.
- **Sesi** (*domain model*): akun yang sedang masuk; menentukan notifikasi milik siapa yang tampil.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1–US9 lulus di perangkat Android fisik. Skenario yang bergantung pada layar UC-08 (US3-2, US3-3, US4-4, US4-6, US4-7, US4-8) dan UC-10 (bagian konfirmasi US2-2) diuji ulang bersama BBT UC-08; sebelum UC-08 selesai, BBT UC-07 memakai US3-5 dan US4-11 (tujuan Daftar Tugas, clarify DT-1) dan UC-10.
- **SC-002**: Pada 100% percobaan mengetuk notifikasi (di perangkat dan di daftar), layar detail yang terbuka adalah detail laporan/kejadian yang dimaksud notifikasi (0 tujuan salah).
- **SC-003**: 0 notifikasi atau layar yang dibuka dari notifikasi menampilkan tombol aksi kepada Petugas Instansi.
- **SC-004**: Pada 100% percobaan dengan izin notifikasi ditolak, daftar Notifikasi dapat dibuka dan memuat notifikasi milik pengguna.
- **SC-005**: Dari notifikasi yang tampil di perangkat, pengguna mencapai detail terkait dengan 1 ketukan.

## Assumptions

- Sumber perilaku adalah teks `UC-07.md` v0.7, ditambah keputusan yang sudah ada: tab Notifikasi Warga ditambahkan di UC-07 (UC-05 clarify T-01), layar Detail Laporan UC-05 sebagai tujuan Warga, dan alur \*a UC-02 yang berlaku global; serta jawaban clarify 2026-12-01 sesi 1 (T-01, T-02, T-05, T-08, T-12) sesi 2 (T-03, T-06, T-07, T-10, T-11), dan sesi 3 (T-04, T-09). Hal yang tidak diatur dicatat sebagai temuan di `robustness-notes.md` §3, bukan diasumsikan di sini (CLAUDE.md §6.2).
- Nama layar S11 Notifikasi Warga dan P0 Notifikasi Petugas diambil dari storyboard; layar tujuan S9 (UC-05) dan P2/P2i (UC-08).
- Peristiwa, penerima, dan isi notifikasi disiapkan API (`docs/03-api/kebutuhan-api-mobile.md` butir 10 dan 11). Penyedia layanan push dan konfigurasinya menunggu P-08 dengan tim web; sampai kontrak final ada, dipakai API tiruan.
- UC-08 belum dispesifikasikan. Skenario tujuan Petugas menguji bahwa layar Detail Kejadian kejadian yang benar terbuka; isi layar itu diuji di UC-08.
