# Feature Specification: UC-03 · Mengirim laporan karhutla

**Feature Branch**: `nasidfurqon/send-report` (folder fitur: `specs/003-uc03-kirim-laporan`)

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "UC-03 Mengirim laporan karhutla. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-03.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-05 – FR-11, BR-01 – BR-04, NFR-04, NFR-05, NFR-07 dan istilah domain model. Fokus: foto dari kamera, GPS+akurasi+waktu otomatis, keterangan ≤ 300 tanpa kategori, validasi sebelum kirim, nomor unik perangkat, hasil: tersimpan / di luar Sekadau / laporan ganda. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard S3, S3a, S4, S4b, S5, S5b, S5c hanya untuk nama layar."

## Use Case UC-03 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-03 |
| **Nama** | Mengirim laporan karhutla |
| **Tujuan** | Warga melaporkan titik api dengan foto, lokasi GPS beserta akurasinya, waktu, dan keterangan opsional, lalu mendapat nomor laporan berstatus Diterima (FR-05 – FR-09). |
| **Aktor** | Warga |
| **Pemicu** | Warga membuka Beranda Warga. |
| **Prasyarat** | Warga sudah masuk (UC-02). |
| **Layar storyboard** | S3 Beranda Warga, S3a Izin Kamera dan Lokasi, S4 Isi Laporan, S4b Isian Belum Lengkap (keadaan galat S4), S5 Laporan Terkirim, S5b Di Luar Wilayah, S5c Laporan Ganda |
| **Rujukan** | FR-05 – FR-11 · BR-01 – BR-04 · NFR-04, NFR-05, NFR-07 |
| **Use case terkait** | UC-04 (`<<extend>>`, saat jaringan tidak tersedia, langkah 9a) · UC-06 (tombol Hubungi 110 di popup 3a dan Telepon 110 di 10a) |

### Alur utama (*sunny day*)

1. Warga membuka Beranda Warga.
2. Aplikasi mengambil lokasi Warga, menampilkan koordinat dan akurasinya di atas tombol LAPOR, lalu menanyakan ke API apakah lokasi itu berada di Kabupaten Sekadau.
3. Warga menekan tombol LAPOR di beranda.
4. Aplikasi membuka kamera; warga memotret titik api.
5. Aplikasi mengambil koordinat GPS beserta akurasinya dan waktu secara otomatis.
6. Warga dapat menulis keterangan paling banyak 300 karakter, tanpa memilih kategori.
7. Warga menekan Kirim Laporan.
8. Aplikasi memeriksa foto sudah ada dan keterangan tidak melebihi 300 karakter.
9. Aplikasi memperkecil foto tanpa menghapus EXIF lokasi, lalu mengirim laporan beserta nomor unik perangkat ke API.
10. API menyimpan laporan sebagai kejadian baru berstatus Diterima (received) dan mengembalikan nomor laporan.
11. Aplikasi menampilkan layar Laporan Terkirim dengan nomor laporan dan status Diterima.

**Rincian alur utama** *(clarify 2026-11-30; langkah 1–2: clarify 2026-12-02)*:

- *Langkah 1–2 (clarify 2026-12-02):* lokasi diambil setiap Beranda Warga dibuka dan saat tarik-untuk-segarkan; tidak dipantau terus-menerus. Selama mencari tampil "Mencari lokasi…". Koordinat tampil dengan ikon lokasi, `Mono/S`, 5 desimal, beserta akurasi (contoh "-0.03120, 110.98760 · ±8 m"). Wilayah ditentukan API, bukan aplikasi (FR-016). Lokasi Beranda hanya untuk tampilan dan pemeriksaan wilayah awal; koordinat laporan diambil ulang di langkah 5. Petugas tidak diminta izin lokasi.
- *Langkah 3 (clarify 2026-12-02):* bila lokasi di dalam wilayah, atau wilayah tidak dapat diperiksa karena jaringan/galat, alur laporan berjalan ke langkah 4. Penolakan wilayah tetap ditentukan API saat mengirim (10a), sehingga laporan tanpa jaringan tetap dapat menjadi draf (UC-04).
- *Langkah 4 (clarify 2026-11-30):* setelah memotret, aplikasi menampilkan pratinjau foto dengan pilihan **Ulangi** (kembali ke kamera, foto lama diganti) dan **Lanjutkan**. Layar Isi Laporan baru terbuka setelah Warga menekan Lanjutkan. Satu laporan berisi satu foto.
- *Langkah 6 (clarify 2026-11-30):* isian keterangan menampilkan penghitung "n/300". Ketikan lebih dari 300 karakter tetap dapat masuk (ditolak di 8a). Karakter dihitung apa adanya: spasi ikut dihitung dan tidak dipangkas.
- *Langkah 11 (clarify 2026-11-30):* layar Laporan Terkirim menampilkan "Laporan terkirim", nomor laporan, status Diterima, dan tombol **Kembali ke Beranda**.

### Alur alternatif (*rainy day*)

- **1a.** Warga pertama kali tiba di Beranda Warga setelah masuk: aplikasi menampilkan penjelasan singkat "Izinkan lokasi agar Lapor Api dapat menandai tempat kejadian dan memastikan Anda berada di wilayah Sekadau." dengan tombol **Lanjutkan**, lalu dialog izin lokasi sistem. Penjelasan ini tampil sekali per perangkat, sebelum penjelasan izin notifikasi (UC-07). Izin kamera tetap diminta saat LAPOR ditekan (4a). *(clarify 2026-12-02)*
- **2a.** Izin lokasi belum diberikan: Beranda menampilkan "Izin lokasi belum diberikan." *(clarify 2026-12-02)*
- **2b.** Lokasi tidak didapat (GPS mati atau 30 detik): Beranda menampilkan "Lokasi tidak ditemukan. Aktifkan GPS." *(clarify 2026-12-02)*
- **2c.** API menjawab lokasi di luar Kabupaten Sekadau: lencana **"Di luar wilayah Sekadau"** tampil di samping koordinat. *(clarify 2026-12-02)*
- **2d.** Pemeriksaan wilayah gagal (jaringan tidak tersedia, galat API): koordinat tampil tanpa lencana wilayah. *(clarify 2026-12-02)*
- **3a.** LAPOR ditekan saat API menjawab di luar wilayah: popup berisi "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." (sama dengan layar 10a) dengan tombol **Hubungi 110** (UC-06) dan **Tutup**; alur laporan tidak dimulai. *(clarify 2026-12-02)*
- **3b.** LAPOR ditekan saat lokasi belum didapat: bila lokasi masih dicari, tombol LAPOR menunggu hasil pencarian lalu mengikuti keadaan yang berlaku; bila lokasi tidak didapat, aplikasi mencoba mengambil lokasi sekali lagi; bila tetap gagal, tampil "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi." dan kamera tidak dibuka. Bila izin lokasi ditolak, berlaku 4a. *(clarify 2026-12-02)*
- **4a.** Izin kamera atau lokasi belum diberikan: aplikasi menampilkan penjelasan singkat lalu meminta izin; jika ditolak, laporan tidak dapat dibuat dan aplikasi menjelaskan cara mengaktifkannya.
  *Rincian (clarify 2026-11-30; izin lokasi awal: clarify 2026-12-02):* izin lokasi pertama kali diminta di Beranda Warga (1a); keduanya tetap diperiksa saat LAPOR ditekan, dan kamera tidak dibuka sampai izin ada. Bila izin kamera atau lokasi belum ada, layar Izin Kamera dan Lokasi menampilkan "Lapor Api memerlukan kamera untuk memotret titik api dan lokasi untuk menandai tempat kejadian." dengan tombol Lanjutkan; lalu izin kamera dan lokasi diminta berurutan. Bila salah satu ditolak, layar yang sama menampilkan "Izin kamera dan lokasi diperlukan untuk membuat laporan. Aktifkan lewat Pengaturan > Aplikasi > Lapor Api > Izin." dengan tombol **Buka Pengaturan** dan **Kembali** (ke Beranda Warga). Jika izin sudah ditolak permanen, permintaan sistem tidak muncul lagi dan pesan penolakan langsung tampil.
- **4b.** Warga membatalkan kamera sebelum ada foto: aplikasi kembali ke Beranda Warga; laporan tidak dibuat. *(clarify 2026-11-30)*
- **5a.** GPS gagal didapat: aplikasi menampilkan pesan untuk mengaktifkan GPS dan mencoba lagi (aturan pemakaian koordinat EXIF menunggu P-13).
  *Rincian (clarify 2026-11-30):* lokasi mulai diambil saat layar Isi Laporan terbuka (setelah Lanjutkan); selama mencari tampil "Mencari lokasi…". Jika lokasi tidak didapat dalam 30 detik, atau layanan lokasi perangkat mati, aplikasi menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." dengan tombol **Coba Lagi** yang mengulang pencarian. Tanpa lokasi, laporan tidak dapat dikirim (lihat rincian 8a). Akurasi dicatat dan dikirim apa adanya, tanpa ambang. Waktu lapor = waktu foto diambil.
- **6a.** Warga keluar dari layar Isi Laporan sebelum menekan Kirim Laporan: aplikasi menampilkan konfirmasi "Batalkan laporan?"; bila disetujui, isian dibuang dan Warga kembali ke Beranda Warga; bila tidak, Warga tetap di layar Isi Laporan dengan isian utuh. *(clarify 2026-11-30)*
- **8a.** Foto belum ada atau keterangan lebih dari 300 karakter: aplikasi menampilkan pesan pada bagian yang salah, laporan tidak dikirim.
  *Rincian (clarify 2026-11-30):* karena layar Isi Laporan hanya terbuka setelah foto dilanjutkan, "foto belum ada" tetap diperiksa sebagai pengaman tetapi tidak dapat dicapai dari antarmuka biasa; kasus uji 8a yang dapat dicapai adalah keterangan > 300 karakter, dengan pesan "Keterangan paling banyak 300 karakter." pada isian keterangan. Langkah 8 juga memeriksa lokasi sudah didapat; jika belum, pesan 5a tampil dan laporan tidak dikirim. *(clarify 2026-11-30)*
- **9a.** Jaringan tidak tersedia: lanjut ke UC-04.
  *Rincian (clarify 2026-11-30):* dikenali jika perangkat tidak terhubung sebelum mengirim, jika aplikasi gagal terhubung ke API, atau jika batas waktu habis tanpa respons. Ketiganya lanjut ke UC-04; nomor unik perangkat yang sama mencegah laporan tersimpan dua kali (FR-13).
- **10a.** Lokasi di luar Kabupaten Sekadau: API tidak menyimpan laporan; aplikasi menampilkan pesan dan tombol Telepon 110.
  *Rincian (clarify 2026-11-30):* layar Di Luar Wilayah menampilkan "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." dengan tombol **Telepon 110** dan **Kembali ke Beranda**; isian laporan dibuang.
- **10b.** Lokasi ≤ 50 m dari kejadian yang masih terbuka: API mengaitkannya sebagai laporan ganda; aplikasi menampilkan nomor laporan utama dan status yang diikuti.
  *Rincian (clarify 2026-11-30):* layar Laporan Ganda menampilkan "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama.", nomor laporan Warga, nomor laporan utama, status yang diikuti, dan tombol **Kembali ke Beranda**.
- **10c.** API menolak isi kiriman (validasi, misalnya berkas bukan gambar), galat server, atau respons tak terduga: aplikasi menampilkan pesan umum "Gagal mengirim laporan, coba lagi"; Warga tetap di layar Isi Laporan dan isian (foto, lokasi, keterangan) tetap ada. *(clarify 2026-11-30)*
- **\*a.** API menjawab 401 karena sesi kedaluwarsa saat mengirim: berlaku alur \*a UC-02 (token dihapus, kembali ke layar Masuk dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali."). *(clarify 2026-11-30)*

> Kalimat alur utama 3–11 dan alternatif 4a–10b sama dengan UC-03.md v0.7 (di sana bernomor 1–9 dan 2a–8b). Langkah 1–2 dan alternatif 1a, 2a–2d, 3a, 3b berasal dari bagian "Lokasi dan wilayah di Beranda Warga" (clarify 2026-12-02). Alternatif 4b, 6a, 10c, \*a, rincian alur utama, dan semua *Rincian* bertanda *clarify* ditambahkan lewat clarify 2026-11-30 (lihat Clarifications).

> **Penyuntingan 2026-12-13 (bukan perubahan perilaku):** bagian "Lokasi dan wilayah di Beranda Warga" (clarify 2026-12-02) dimasukkan ke alur sebagai langkah 1–2 dan alternatif 1a, 2a–2d, 3a, 3b, sehingga nomor langkah lama bergeser. Perilaku, teks pesan, FR, dan kriteria penerimaan tidak berubah. Rujukan nomor di bagian Clarifications tetap memakai nomor lama.
>
> | Lama | Baru | Lama | Baru |
> |---|---|---|---|
> | Beranda: pertama tiba, izin lokasi | 1a | 2a | 4a |
> | Beranda: tampil koordinat, cek wilayah | 1–2 | 2b | 4b |
> | Beranda: keadaan lain | 2a–2d | 3a | 5a |
> | Beranda: LAPOR ditekan | 3a, 3b | 4a | 6a |
> | 1 | 3 | 6a | 8a |
> | 2 | 4 | 7a | 9a |
> | 3 | 5 | 8a | 10a |
> | 4 | 6 | 8b | 10b |
> | 5 | 7 | 8c | 10c |
> | 6 | 8 | \*a | \*a |
> | 7 | 9 | | |
> | 8 | 10 | | |
> | 9 | 11 | | |

### Pascakondisi

Laporan tersimpan di API dan dikirim bersamaan ke Admin Polres serta Admin Polsek wilayah, atau dikaitkan sebagai laporan ganda.

> Pengiriman ke Admin Polres dan Admin Polsek wilayah dikerjakan API (BR-03, NFR-02); aplikasi *mobile* tidak menjalankannya dan tidak dapat mengamatinya.

### Aturan bisnis

- **BR-01**: Laporan berisi foto, koordinat GPS perangkat beserta akurasinya, waktu lapor, dan keterangan opsional paling banyak 300 karakter. Warga tidak memilih kategori kejadian.
- **BR-02**: Laporan hanya diterima jika lokasinya berada di Kabupaten Sekadau. Laporan di luar wilayah ditolak dengan arahan untuk menghubungi 110. *(diperiksa API)*
- **BR-03**: Polsek wilayah ditentukan otomatis oleh API dari kecamatan lokasi laporan. Laporan baru dikirim bersamaan kepada Admin Polres dan Admin Polsek wilayah tersebut. *(dikerjakan API)*
- **BR-04**: Laporan yang berjarak paling jauh 50 meter dari laporan utama suatu kejadian yang tiketnya masih terbuka dikaitkan sebagai laporan ganda, berapa pun umur tiket. Laporan ganda tidak membuat kejadian baru, tidak memicu notifikasi baru kepada petugas, dan statusnya mengikuti laporan utama. *(diperiksa API)*

## Clarifications

### Session 2026-11-30

- Q: Bagaimana aplikasi menanggapi kiriman yang gagal karena batas waktu habis, 401, 422 validasi, atau galat server? (T-07, T-09) → A: Batas waktu habis atau gagal terhubung = 7a (lanjut ke UC-04). 401 = \*a UC-02. 422 validasi, galat server, atau respons tak terduga = 8c: pesan umum "Gagal mengirim laporan, coba lagi", Warga tetap di layar Isi Laporan, isian tetap.
- Q: Apa yang terjadi bila Warga membatalkan kamera, ingin mengganti foto, atau keluar dari layar Isi Laporan sebelum Kirim? (T-06, T-13) → A: LAPOR → kamera → pratinjau foto (Ulangi / Lanjutkan) → layar Isi Laporan. Satu laporan satu foto; Ulangi mengganti foto. Kamera dibatalkan → Beranda Warga. Keluar dari Isi Laporan → konfirmasi "Batalkan laporan?"; disetujui = isian dibuang, kembali ke Beranda Warga. Pemeriksaan foto di 6a tetap sebagai pengaman.
- Q: Kapan lokasi GPS diambil, apa yang terjadi bila gagal, dan bolehkah laporan dikirim tanpa lokasi? (T-03, T-04, T-05) → A: Lokasi diambil saat layar Isi Laporan terbuka; "Mencari lokasi…" selama mencari; gagal 30 detik atau layanan lokasi mati → "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." + tombol Coba Lagi. Langkah 6 memeriksa lokasi; tanpa lokasi tidak dikirim. Waktu lapor = waktu foto diambil. Akurasi dikirim apa adanya tanpa ambang.
- Q: Kapan izin kamera dan lokasi diminta, dan ke mana Warga diarahkan bila ditolak? (T-02) → A: Saat LAPOR ditekan; layar Izin Kamera dan Lokasi dengan penjelasan + Lanjutkan, lalu izin kamera dan lokasi diminta berurutan. Salah satu ditolak (atau ditolak permanen) → pesan "Izin kamera dan lokasi diperlukan untuk membuat laporan. Aktifkan lewat Pengaturan > Aplikasi > Lapor Api > Izin." + tombol Buka Pengaturan dan Kembali (ke Beranda Warga).
- Q: Apa isi dan tombol layar hasil, serta bagaimana keterangan dihitung dan pesan 6a ditulis? (T-01, T-11, T-12) → A: Penghitung "n/300"; ketikan > 300 tetap masuk lalu 6a "Keterangan paling banyak 300 karakter."; spasi dihitung, tidak dipangkas. S5: "Laporan terkirim", nomor laporan, status Diterima, Kembali ke Beranda. S5b: "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." + Telepon 110 + Kembali ke Beranda; isian dibuang. S5c: "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama." + nomor laporan Warga + nomor laporan utama + status yang diikuti + Kembali ke Beranda.

### Session 2026-12-02

- Q: Kapan izin lokasi diminta, apa yang tampil di Beranda, dan bagaimana wilayah diperiksa? (keputusan peneliti) → A: Izin lokasi diminta saat Warga pertama tiba di Beranda Warga (penjelasan + dialog sistem, sebelum izin notifikasi); kamera tetap saat LAPOR; Petugas tidak diminta. Beranda menampilkan koordinat di atas LAPOR. Wilayah diperiksa lewat endpoint API baru (bukan di aplikasi); di luar wilayah → lencana "Di luar wilayah Sekadau" di samping koordinat dan LAPOR menampilkan popup berisi Hubungi 110 + Tutup tanpa memulai laporan.
- Q: Bagaimana koordinat ditampilkan di atas tombol LAPOR? → A: Ikon lokasi + `Mono/S` 5 desimal + akurasi, contoh "-0.03120, 110.98760 · ±8 m"; lencana wilayah di sampingnya.
- Q: Kapan lokasi Beranda dan status wilayahnya diperbarui? → A: Setiap Beranda Warga dibuka dan saat tarik-untuk-segarkan; tidak dipantau terus-menerus.
- Q: Apa yang terjadi bila izin lokasi ditolak, GPS gagal, atau wilayah tidak dapat diperiksa? → A: LAPOR diblokir bila izin ditolak (minta izin lagi) atau lokasi tidak didapat (pesan aktifkan GPS). Bila wilayah tidak dapat diperiksa karena jaringan/galat, LAPOR tetap berjalan agar draf UC-04 dapat dibuat; API tetap menolak di akhir (8a).
- Q: Koordinat laporan diambil dari Beranda atau diambil ulang? → A: Diambil ulang saat layar Isi Laporan terbuka (3a tetap); lokasi Beranda hanya untuk tampilan dan cek wilayah awal.
- Q: Teks popup di luar wilayah? → A: Sama dengan layar 8a: "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." Teks status lain: lencana "Di luar wilayah Sekadau", "Izin lokasi belum diberikan.", "Lokasi tidak ditemukan. Aktifkan GPS."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Warga mengirim laporan lengkap dan mendapat nomor laporan (Priority: P1)

Warga yang sudah masuk menekan LAPOR, memotret titik api, aplikasi mengisi lokasi GPS, akurasi, dan waktu secara otomatis, warga boleh menulis keterangan, lalu menekan Kirim Laporan. Laporan tersimpan dan aplikasi menampilkan layar Laporan Terkirim dengan nomor laporan dan status Diterima.

**Why this priority**: Ini inti aplikasi dan dasar hampir semua UC lain (katalog §4). Tanpa jalur ini tidak ada kejadian yang ditangani.

**Independent Test**: Masuk sebagai Warga di perangkat dengan kamera, GPS aktif, dan jaringan, berada (atau memakai API tiruan yang menganggap lokasi) di Kabupaten Sekadau dan > 50 m dari kejadian terbuka; kirim laporan dengan foto dan keterangan pendek.

**Acceptance Scenarios**:

1. **Given** Warga sudah masuk dan berada di Beranda Warga, **When** Warga menekan tombol LAPOR, **Then** kamera perangkat terbuka. *(langkah 3–4; FR-05)*
2. **Given** kamera terbuka, **When** Warga memotret titik api, **Then** pratinjau foto tampil dengan pilihan Ulangi dan Lanjutkan. *(langkah 4; FR-05; clarify 2026-11-30)*
3. **Given** pratinjau foto tampil, **When** Warga menekan Ulangi lalu memotret lagi, **Then** pratinjau menampilkan foto baru, bukan foto lama. *(langkah 4; clarify 2026-11-30)*
4. **Given** pratinjau foto tampil, **When** Warga menekan Lanjutkan, **Then** layar Isi Laporan terbuka dengan foto tersebut sebagai satu-satunya foto laporan. *(langkah 4; clarify 2026-11-30)*
5. **Given** GPS perangkat aktif, **When** laporan dibuat, **Then** koordinat, akurasi, dan waktu terisi otomatis dan Warga tidak diminta mengisi lokasi secara manual. *(langkah 5; FR-06, BR-01)*
6. **Given** layar Isi Laporan terbuka, **When** Warga memeriksa isian, **Then** tidak ada pilihan kategori kejadian. *(langkah 6; FR-07, BR-01)*
7. **Given** foto ada, lokasi terisi, dan keterangan kosong, **When** Warga menekan Kirim Laporan, **Then** laporan terkirim (keterangan bersifat opsional). *(langkah 6–9; FR-07)*
8. **Given** laporan lengkap di dalam Kabupaten Sekadau dan bukan laporan ganda, **When** Warga menekan Kirim Laporan, **Then** layar Laporan Terkirim tampil dengan nomor laporan dan status Diterima. *(langkah 7–11; FR-09; kriteria penerimaan UC-03)*
9. **Given** laporan tersimpan, **When** data yang diterima API diperiksa (log API tiruan), **Then** kiriman memuat foto, koordinat, akurasi, waktu, keterangan, dan nomor unik perangkat. *(langkah 9; FR-09, BR-01)*
10. **Given** foto asli memuat EXIF lokasi, **When** foto yang diterima API diperiksa, **Then** ukuran berkasnya lebih kecil dari foto asli dan EXIF lokasinya masih ada. *(langkah 9; NFR-05)*

---

### User Story 2 - Isian diperiksa sebelum dikirim (Priority: P1)

Saat Warga menekan Kirim Laporan, aplikasi memeriksa bahwa foto ada dan keterangan tidak melebihi 300 karakter. Jika ada yang salah, pesan tampil pada bagian yang salah dan laporan tidak dikirim.

**Why this priority**: FR-08 dan kondisi batas 300/301 karakter adalah kriteria penerimaan UC-03 yang eksplisit.

**Independent Test**: Isi keterangan 299, 300, lalu 301 karakter (termasuk variasi spasi). Amati pesan dan apakah ada kiriman ke API (log API tiruan).

**Acceptance Scenarios**:

1. **Given** foto ada dan keterangan **tepat 300 karakter**, **When** Warga menekan Kirim Laporan, **Then** laporan dikirim ke API. *(langkah 8; kondisi batas, diterima)*
2. **Given** foto ada dan keterangan **301 karakter**, **When** Warga menekan Kirim Laporan, **Then** isian keterangan ditandai "Keterangan paling banyak 300 karakter." dan laporan tidak dikirim. *(8a; kondisi batas, ditolak)*
3. **Given** foto ada dan keterangan 299 karakter, **When** Warga menekan Kirim Laporan, **Then** laporan dikirim. *(langkah 8; di bawah batas)*
4. **Given** layar Isi Laporan dibuka melalui alur apa pun (termasuk setelah Ulangi), **When** Warga memeriksa layar, **Then** foto selalu ada, sehingga pesan "foto belum ada" tidak dapat dipicu dari antarmuka. *(8a pengaman; clarify 2026-11-30)*
5. **Given** keterangan 301 karakter, **When** pesan 8a tampil, **Then** foto, lokasi, dan keterangan yang sudah diketik tetap ada. *(8a)*
6. **Given** kondisi 8a terjadi, **When** log API tiruan diperiksa, **Then** tidak ada kiriman laporan. *(8a)*
7. **Given** keterangan berisi 300 karakter, **When** Warga mengetik satu karakter lagi, **Then** karakter ke-301 tetap masuk dan penghitung menampilkan "301/300". *(langkah 6; clarify 2026-11-30)*
8. **Given** keterangan terdiri atas 298 huruf diapit satu spasi di awal dan satu di akhir (total 300), **When** Warga menekan Kirim Laporan, **Then** laporan dikirim; dengan dua spasi di akhir (total 301), 8a tampil. *(langkah 6; spasi dihitung, kondisi batas)*

---

### User Story 2b - Membatalkan kamera atau keluar dari layar Isi Laporan (Priority: P2)

Warga yang membatalkan kamera kembali ke Beranda Warga. Warga yang keluar dari layar Isi Laporan sebelum mengirim diminta konfirmasi, lalu isian dibuang.

**Why this priority**: Mencegah laporan hilang tanpa sengaja; hasil clarify 2026-11-30.

**Independent Test**: Tekan LAPOR lalu batalkan kamera; ulangi sampai layar Isi Laporan lalu tekan tombol kembali, pilih batal dan lanjut.

**Acceptance Scenarios**:

1. **Given** kamera terbuka dan belum ada foto, **When** Warga membatalkan kamera, **Then** Beranda Warga tampil dan tidak ada laporan yang dibuat. *(4b)*
2. **Given** layar Isi Laporan terbuka, **When** Warga menekan kembali, **Then** konfirmasi "Batalkan laporan?" tampil. *(6a)*
3. **Given** konfirmasi tampil, **When** Warga menyetujui pembatalan, **Then** Beranda Warga tampil, isian dibuang, dan tidak ada kiriman ke API maupun draf. *(6a)*
4. **Given** konfirmasi tampil, **When** Warga menolak pembatalan, **Then** Warga tetap di layar Isi Laporan dan foto, lokasi, serta keterangan tetap ada. *(6a)*

---

### User Story 3 - Laporan di luar Kabupaten Sekadau (Priority: P1)

Jika lokasi laporan berada di luar Kabupaten Sekadau, API tidak menyimpan laporan; aplikasi menampilkan pesan dan tombol Telepon 110.

**Why this priority**: BR-02 dan FR-10; kriteria penerimaan UC-03 yang eksplisit. Warga di luar wilayah tetap harus diarahkan ke saluran darurat.

**Independent Test**: Kirim laporan dari lokasi di luar Kabupaten Sekadau (atau API tiruan diatur menolak dengan alasan di luar wilayah).

**Acceptance Scenarios**:

1. **Given** lokasi laporan di luar Kabupaten Sekadau, **When** Warga menekan Kirim Laporan, **Then** layar Di Luar Wilayah tampil dengan "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110.", tombol Telepon 110, dan tombol Kembali ke Beranda. *(10a; FR-10)*
2. **Given** layar Di Luar Wilayah tampil, **When** daftar laporan Warga di API diperiksa, **Then** laporan tersebut tidak ada (tidak tersimpan). *(10a; BR-02)*
3. **Given** layar Di Luar Wilayah tampil, **When** Warga menekan tombol Telepon 110, **Then** aplikasi panggilan perangkat terbuka dengan nomor 110. *(10a; UC-06, FR-16)*
4. **Given** layar Di Luar Wilayah tampil, **When** Warga memeriksa layar, **Then** tidak ada nomor laporan yang ditampilkan. *(10a)*
5. **Given** layar Di Luar Wilayah tampil, **When** Warga menekan Kembali ke Beranda lalu LAPOR lagi, **Then** foto dan keterangan sebelumnya tidak muncul (isian sudah dibuang) dan tidak ada draf. *(10a; clarify 2026-11-30)*

---

### User Story 4 - Laporan ganda (Priority: P2)

Jika lokasi laporan paling jauh 50 m dari kejadian yang masih terbuka, API mengaitkannya sebagai laporan ganda; aplikasi menampilkan nomor laporan utama dan status yang diikuti.

**Why this priority**: BR-04 dan FR-11; kriteria penerimaan UC-03. Bergantung pada adanya kejadian terbuka hasil US1.

**Independent Test**: Buat kejadian terbuka (laporan pertama), lalu kirim laporan kedua dari titik berjarak ≤ 50 m; ulangi dari titik > 50 m. Atau API tiruan diatur mengembalikan hasil laporan ganda.

**Acceptance Scenarios**:

1. **Given** ada kejadian terbuka dan lokasi laporan baru berjarak ≤ 50 m dari laporan utamanya, **When** Warga menekan Kirim Laporan, **Then** layar Laporan Ganda tampil dengan "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama.", nomor laporan Warga, nomor laporan utama, status kejadian yang diikuti, dan tombol Kembali ke Beranda. *(10b; FR-11; kriteria penerimaan UC-03)*
2. **Given** jarak tepat 50 m dari laporan utama kejadian terbuka (kondisi batas, ditentukan API), **When** laporan dikirim, **Then** hasilnya laporan ganda seperti skenario 1. *(10b; BR-04 "paling jauh 50 meter")*
3. **Given** jarak lebih dari 50 m (misalnya 51 m) dari laporan utama, **When** laporan dikirim, **Then** layar Laporan Terkirim tampil seperti US1 skenario 8, bukan Laporan Ganda. *(langkah 10–11; BR-04)*
4. **Given** kejadian terbuka berstatus selain Diterima (misalnya Verified), **When** laporan ganda dikirim, **Then** status yang ditampilkan adalah status kejadian tersebut, bukan Diterima. *(10b; BR-04 "statusnya mengikuti laporan utama")*
5. **Given** layar Laporan Ganda tampil, **When** Warga memeriksa layar, **Then** nomor laporan Warga berbeda dari nomor laporan utama. *(10b; clarify 2026-11-30)*

---

### User Story 5 - Izin kamera dan lokasi (Priority: P2)

Jika izin kamera atau lokasi belum diberikan, aplikasi menampilkan penjelasan singkat lalu meminta izin. Jika ditolak, laporan tidak dapat dibuat dan aplikasi menjelaskan cara mengaktifkannya.

**Why this priority**: NFR-07; tanpa izin, US1 tidak dapat berjalan. Biasanya hanya terjadi pada pemakaian pertama.

**Independent Test**: Pasang ulang aplikasi (atau cabut izin kamera/lokasi di pengaturan), masuk sebagai Warga, lalu tekan LAPOR; uji dengan memberi izin, menolak salah satu, dan menolak permanen.

**Acceptance Scenarios**:

1. **Given** izin kamera dan lokasi belum pernah diberikan, **When** Warga menekan LAPOR, **Then** layar Izin Kamera dan Lokasi menampilkan "Lapor Api memerlukan kamera untuk memotret titik api dan lokasi untuk menandai tempat kejadian." dan tombol Lanjutkan, sebelum permintaan izin sistem muncul. *(4a; NFR-07)*
2. **Given** penjelasan tampil, **When** Warga menekan Lanjutkan lalu memberi izin kamera dan lokasi, **Then** kamera terbuka seperti alur utama langkah 4. *(4a lalu langkah 4)*
3. **Given** permintaan izin muncul, **When** Warga menolak izin kamera (izin lokasi diberikan), **Then** layar Izin Kamera dan Lokasi menampilkan "Izin kamera dan lokasi diperlukan untuk membuat laporan. Aktifkan lewat Pengaturan > Aplikasi > Lapor Api > Izin." dengan tombol Buka Pengaturan dan Kembali, dan kamera tidak terbuka. *(4a)*
4. **Given** permintaan izin muncul, **When** Warga memberi izin kamera tetapi menolak izin lokasi, **Then** hasilnya sama dengan skenario 3. *(4a)*
5. **Given** pesan penolakan tampil, **When** Warga menekan Kembali, **Then** Beranda Warga tampil dan tidak ada laporan yang dibuat. *(4a)*
6. **Given** pesan penolakan tampil, **When** Warga menekan Buka Pengaturan, **Then** halaman pengaturan izin aplikasi Lapor Api di perangkat terbuka. *(4a)*
7. **Given** izin sudah ditolak permanen ("jangan tanya lagi"), **When** Warga menekan LAPOR, **Then** permintaan izin sistem tidak muncul dan pesan penolakan langsung tampil. *(4a)*
8. **Given** izin kamera dan lokasi sudah diberikan sebelumnya, **When** Warga menekan LAPOR, **Then** layar Izin Kamera dan Lokasi tidak tampil dan kamera langsung terbuka. *(NFR-07 "saat pertama kali dibutuhkan")*

---

### User Story 6 - GPS gagal didapat (Priority: P3)

Jika koordinat GPS tidak berhasil didapat, aplikasi menampilkan pesan untuk mengaktifkan GPS dan mencoba lagi.

**Why this priority**: Wilayah Sekadau dapat bersinyal GPS lemah; namun aturan lanjutannya (pemakaian EXIF) masih menunggu P-13.

**Independent Test**: Matikan layanan lokasi perangkat (izin tetap diberikan), lalu buat laporan.

**Acceptance Scenarios**:

1. **Given** layanan lokasi perangkat mati, **When** layar Isi Laporan terbuka, **Then** aplikasi menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." dengan tombol Coba Lagi. *(5a)*
2. **Given** pesan 5a tampil, **When** Warga mengaktifkan GPS lalu menekan Coba Lagi, **Then** "Mencari lokasi…" tampil, lalu koordinat dan akurasi terisi seperti langkah 5. *(5a lalu langkah 5)*
3. **Given** layanan lokasi aktif tetapi lokasi tidak didapat, **When** 30 detik berlalu sejak pencarian dimulai, **Then** pesan 5a tampil; sebelum 30 detik pesan 5a belum tampil dan "Mencari lokasi…" masih tampil. *(5a; kondisi batas waktu)*
4. **Given** lokasi belum didapat (sedang mencari atau 5a), **When** Warga menekan Kirim Laporan, **Then** laporan tidak dikirim dan pesan 5a tampil. *(rincian 8a; tidak ada kiriman di log API tiruan)*
5. **Given** foto diambil pada pukul T dan lokasi baru didapat beberapa detik kemudian, **When** kiriman di API tiruan diperiksa, **Then** waktu lapor sama dengan T. *(langkah 5; waktu lapor = waktu foto)*
6. **Given** akurasi lokasi rendah (misalnya ±200 m), **When** Warga menekan Kirim Laporan, **Then** laporan tetap dikirim dengan nilai akurasi tersebut, tanpa pesan peringatan. *(langkah 5; tanpa ambang akurasi)*

---

### User Story 7 - Jaringan tidak tersedia (Priority: P3)

Jika jaringan tidak tersedia saat laporan dikirim, alur berlanjut ke UC-04 (menyimpan draf laporan).

**Why this priority**: Perilaku rincinya milik UC-04; UC-03 hanya menyerahkan alurnya.

**Independent Test**: Aktifkan mode pesawat setelah memotret, lalu tekan Kirim Laporan.

**Acceptance Scenarios**:

1. **Given** foto dan keterangan valid dan perangkat tanpa jaringan, **When** Warga menekan Kirim Laporan, **Then** alur UC-04 dimulai dan layar Laporan Terkirim, Di Luar Wilayah, maupun Laporan Ganda tidak tampil. *(9a)*
2. **Given** perangkat terhubung ke jaringan tetapi API tidak dapat dijangkau atau tidak menjawab sampai batas waktu habis, **When** Warga menekan Kirim Laporan, **Then** alur UC-04 dimulai seperti skenario 1. *(9a; clarify 2026-11-30)*
3. **Given** API tiruan diatur menyimpan laporan tetapi jawabannya tidak sampai sebelum batas waktu habis, **When** draf yang terbentuk dikirim ulang lewat UC-04, **Then** di API hanya ada satu laporan dengan nomor unik perangkat tersebut. *(9a; FR-13)*

---

### User Story 8 - Kiriman ditolak API atau sesi berakhir (Priority: P3)

Jika API menolak isi kiriman, mengalami galat server, atau menjawab dengan respons tak terduga, aplikasi menampilkan pesan umum dan Warga tetap di layar Isi Laporan dengan isian utuh. Jika sesi sudah kedaluwarsa (401), berlaku alur \*a UC-02.

**Why this priority**: Melengkapi jalur galat agar laporan tidak hilang; hasil clarify 2026-11-30.

**Independent Test**: API tiruan diatur menjawab 422 validasi, lalu galat 5xx, lalu 401.

**Acceptance Scenarios**:

1. **Given** API tiruan diatur menolak kiriman dengan galat validasi (misalnya berkas bukan gambar), **When** Warga menekan Kirim Laporan, **Then** aplikasi menampilkan "Gagal mengirim laporan, coba lagi", Warga tetap di layar Isi Laporan, dan foto, lokasi, serta keterangan tetap ada. *(10c)*
2. **Given** API tiruan diatur menjawab galat server, **When** Warga menekan Kirim Laporan, **Then** hasilnya sama dengan skenario 1 dan tidak ada draf yang dibuat. *(10c)*
3. **Given** pesan 10c tampil, **When** Warga menekan Kirim Laporan lagi dan API kini menyimpan laporan, **Then** layar Laporan Terkirim tampil seperti US1 skenario 8. *(10c lalu langkah 7–11)*
4. **Given** sesi Warga kedaluwarsa, **When** Warga menekan Kirim Laporan dan API menjawab 401, **Then** layar Masuk terbuka dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." *(\*a; UC-02)*

---

### User Story 9 - Lokasi dan wilayah di Beranda Warga (Priority: P2)

Warga melihat koordinatnya di Beranda dan langsung tahu bila berada di luar Kabupaten Sekadau, sebelum memotret. *(clarify 2026-12-02)*

**Why this priority**: mencegah Warga memotret dan mengisi laporan yang pasti ditolak (10a), dan meminta izin lokasi lebih awal.

**Independent Test**: Pasang ulang aplikasi, masuk sebagai Warga; uji memberi izin, menolak izin, mematikan GPS, memalsukan lokasi di luar Sekadau (emulator), dan mode pesawat.

**Acceptance Scenarios**:

1. **Given** Warga pertama kali tiba di Beranda Warga setelah pemasangan, **When** Beranda tampil, **Then** penjelasan izin lokasi dengan tombol Lanjutkan tampil, lalu dialog izin lokasi sistem; penjelasan izin notifikasi tampil sesudahnya. *(1a; clarify 2026-12-02)*
2. **Given** izin lokasi diberikan dan GPS aktif di dalam Sekadau, **When** Beranda dibuka, **Then** di atas LAPOR tampil koordinat 5 desimal dan akurasi (mis. "-0.03120, 110.98760 · ±8 m") tanpa lencana wilayah. *(langkah 1–2; clarify 2026-12-02)*
3. **Given** lokasi perangkat di luar Kabupaten Sekadau, **When** Beranda dibuka, **Then** lencana "Di luar wilayah Sekadau" tampil di samping koordinat. *(2c; clarify 2026-12-02; wilayah dari API)*
4. **Given** skenario 3, **When** Warga menekan LAPOR, **Then** popup berisi "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." dengan tombol Hubungi 110 dan Tutup tampil, dan kamera tidak dibuka. *(3a; clarify 2026-12-02)*
5. **Given** popup skenario 4, **When** Warga menekan Hubungi 110, **Then** aplikasi telepon terbuka berisi 110 (UC-06); **When** Warga menekan Tutup, **Then** popup tertutup dan Beranda tetap tampil. *(3a; clarify 2026-12-02)*
6. **Given** izin lokasi ditolak, **When** Beranda dibuka, **Then** tampil "Izin lokasi belum diberikan."; **When** Warga menekan LAPOR, **Then** layar Izin Kamera dan Lokasi tampil untuk meminta izin lagi dan kamera tidak dibuka. *(2a, 4a; clarify 2026-12-02)*
7. **Given** GPS perangkat mati, **When** Beranda dibuka, **Then** tampil "Lokasi tidak ditemukan. Aktifkan GPS."; **When** Warga menekan LAPOR dan lokasi tetap tidak didapat, **Then** tampil "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi." dan kamera tidak dibuka. *(2b, 3b; clarify 2026-12-02)*
8. **Given** izin lokasi ada tetapi perangkat dalam mode pesawat, **When** Beranda dibuka, **Then** koordinat tampil tanpa lencana wilayah; **When** Warga menekan LAPOR, **Then** alur laporan berjalan dan, saat dikirim, laporan menjadi draf (UC-04). *(2d, 9a; clarify 2026-12-02)*
9. **Given** Beranda menampilkan koordinat, **When** Warga berpindah tempat lalu menarik Beranda ke bawah, **Then** koordinat dan status wilayah diperbarui. *(langkah 2; clarify 2026-12-02)*
10. **Given** Warga di dalam Sekadau menekan LAPOR, **When** layar Isi Laporan terbuka, **Then** lokasi diambil ulang ("Mencari lokasi…", 5a) dan koordinat laporan berasal dari pengambilan ini. *(clarify 2026-12-02)*

---

### Edge Cases

- **Wilayah tidak dapat diperiksa:** tanpa jaringan atau saat API galat, lencana wilayah tidak tampil dan LAPOR tidak diblokir; API tetap menentukan 10a saat mengirim (US9-8; clarify 2026-12-02).
- **Lokasi Beranda bukan lokasi laporan:** koordinat laporan diambil ulang di Isi Laporan (US9-10; clarify 2026-12-02).
- **Batas keterangan:** 300 karakter diterima, 301 ditolak (US2-1, US2-2). Keterangan kosong diterima (opsional, BR-01). Ketikan ke-301 tidak dipotong; penolakan terjadi di 8a (US2-7). Spasi ikut dihitung (US2-8).
- **Foto selalu ada di layar Isi Laporan:** layar itu hanya terbuka setelah Lanjutkan pada pratinjau; pemeriksaan "foto belum ada" (8a) tetap ada sebagai pengaman (US2-4).
- **Satu foto per laporan:** Ulangi mengganti foto lama, tidak menambah foto (P-06 tetap terbuka untuk revisi jumlah foto).
- **Batas waktu GPS:** pesan 5a tampil tepat setelah 30 detik tanpa lokasi (US6-3); laporan tanpa lokasi tidak pernah dikirim sampai P-13 diputuskan.
- **Waktu lapor:** waktu foto diambil, bukan waktu lokasi didapat atau waktu mengirim (US6-5).
- **Pembatalan tidak membuat draf:** 4b dan 6a membuang laporan; draf hanya lewat 9a.
- **Pemeriksaan sebelum kirim:** 8a diperiksa sebelum pengiriman (langkah 9), sehingga isian yang salah tidak pernah sampai ke API.
- **Batas 50 m:** tepat 50 m = laporan ganda; lebih dari 50 m = kejadian baru. Jaraknya dihitung API, bukan aplikasi (NFR-02).
- **Status laporan ganda:** mengikuti kejadian, jadi bisa selain Diterima (US4-4).
- **Di luar wilayah:** tidak ada nomor laporan karena laporan tidak tersimpan (US3-4); isian dibuang, bukan disimpan sebagai draf (US3-5).
- **Laporan ganda:** menampilkan dua nomor, nomor laporan Warga dan nomor laporan utama (US4-5).
- **Izin sudah ada:** penjelasan 4a tidak diulang (US5-8).
- **Satu izin ditolak:** kamera atau lokasi saja yang ditolak sudah cukup untuk menghentikan laporan (US5-3, US5-4).
- **Izin ditolak permanen:** pesan penolakan langsung tampil tanpa permintaan sistem (US5-7).
- **Lokasi tidak dilacak di latar belakang:** lokasi hanya diambil saat laporan dibuat (NFR-04); setelah layar hasil tampil, aplikasi tidak lagi mengambil lokasi.
- **Batas waktu habis:** diperlakukan sebagai jaringan tidak tersedia (9a, ke UC-04), bukan galat 10c; aman karena nomor unik perangkat sama (US7-3).
- **Galat 10c tidak membuat draf:** draf hanya dibuat lewat 9a.
- **Hal yang masih terbuka:** saat nomor unik perangkat dibuat (T-08) dan ukuran target foto (T-10) dicatat di `robustness-notes.md` untuk *detailed design*/plan; temuan lain sudah dijawab lewat clarify 2026-11-30.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Beranda Warga MUST menyediakan tombol LAPOR untuk memulai laporan. *(langkah 3)*
- **FR-002**: Setelah LAPOR ditekan dan izin tersedia, aplikasi MUST membuka kamera perangkat agar Warga memotret titik api. *(langkah 4; FR-05)*
- **FR-002a**: Setelah memotret, aplikasi MUST menampilkan pratinjau foto dengan pilihan Ulangi dan Lanjutkan. Ulangi MUST membuka kamera lagi dan mengganti foto lama; Lanjutkan MUST membuka layar Isi Laporan. Satu laporan MUST berisi tepat satu foto. *(langkah 4; clarify 2026-11-30)*
- **FR-002b**: Jika Warga membatalkan kamera sebelum ada foto, aplikasi MUST kembali ke Beranda Warga tanpa membuat laporan. *(4b; clarify 2026-11-30)*
- **FR-002c**: Jika Warga keluar dari layar Isi Laporan sebelum Kirim Laporan, aplikasi MUST menampilkan konfirmasi "Batalkan laporan?". Bila disetujui, isian MUST dibuang dan Beranda Warga dibuka; bila ditolak, isian MUST tetap. *(6a; clarify 2026-11-30)*
- **FR-003**: Aplikasi MUST mengambil koordinat GPS perangkat beserta akurasinya dan waktu secara otomatis saat laporan dibuat, tanpa pengisian lokasi manual. Pengambilan lokasi MUST dimulai saat layar Isi Laporan terbuka; waktu lapor MUST sama dengan waktu foto diambil; akurasi MUST dikirim apa adanya tanpa ambang. *(langkah 5; FR-06, BR-01; clarify 2026-11-30)*
- **FR-004**: Aplikasi MUST NOT mengambil lokasi di latar belakang; lokasi hanya diambil saat Beranda Warga dibuka atau ditarik untuk disegarkan (FR-019) dan saat laporan dibuat. *(NFR-04; clarify 2026-12-02)*
- **FR-005**: Layar Isi Laporan MUST menyediakan isian keterangan opsional dengan penghitung "n/300" dan MUST NOT menyediakan pilihan kategori kejadian. Isian MUST NOT memotong ketikan di atas 300 karakter; karakter dihitung apa adanya (spasi dihitung, tidak dipangkas). *(langkah 6; FR-07, BR-01; clarify 2026-11-30)*
- **FR-006**: Saat Kirim Laporan ditekan, aplikasi MUST memeriksa bahwa foto sudah ada, lokasi sudah didapat, dan keterangan tidak melebihi 300 karakter. *(langkah 7–8; FR-08; pemeriksaan lokasi: clarify 2026-11-30)*
- **FR-007**: Jika foto belum ada atau keterangan lebih dari 300 karakter, aplikasi MUST menampilkan pesan pada bagian yang salah (foto, keterangan, atau keduanya) dan MUST NOT mengirim laporan. Pesan keterangan: "Keterangan paling banyak 300 karakter." *(8a; FR-08; teks: clarify 2026-11-30)*
- **FR-008**: Jika pemeriksaan FR-006 lolos, aplikasi MUST memperkecil ukuran foto tanpa menghapus metadata EXIF lokasi. *(langkah 9; NFR-05)*
- **FR-009**: Aplikasi MUST mengirim laporan (foto, koordinat, akurasi, waktu, keterangan) beserta nomor unik perangkat ke API. *(langkah 9; FR-09)*
- **FR-010**: Jika API menyimpan laporan sebagai kejadian baru, aplikasi MUST menampilkan layar Laporan Terkirim berisi "Laporan terkirim", nomor laporan, status Diterima, dan tombol Kembali ke Beranda. *(langkah 10–11; FR-09; clarify 2026-11-30)*
- **FR-011**: Saat LAPOR ditekan dan izin kamera atau lokasi belum ada, aplikasi MUST menampilkan layar Izin Kamera dan Lokasi dengan penjelasan "Lapor Api memerlukan kamera untuk memotret titik api dan lokasi untuk menandai tempat kejadian." dan tombol Lanjutkan, lalu meminta izin kamera dan lokasi berurutan. *(4a; NFR-07; clarify 2026-11-30)*
- **FR-011a**: Jika salah satu izin ditolak (termasuk ditolak permanen, tanpa permintaan sistem), laporan MUST NOT dapat dibuat dan aplikasi MUST menampilkan "Izin kamera dan lokasi diperlukan untuk membuat laporan. Aktifkan lewat Pengaturan > Aplikasi > Lapor Api > Izin." dengan tombol Buka Pengaturan (membuka pengaturan izin aplikasi) dan Kembali (ke Beranda Warga). *(4a; clarify 2026-11-30)*
- **FR-012**: Selama lokasi dicari, aplikasi MUST menampilkan "Mencari lokasi…". Jika lokasi tidak didapat dalam 30 detik atau layanan lokasi mati, aplikasi MUST menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." dengan tombol Coba Lagi yang mengulang pencarian. Jika Kirim Laporan ditekan sebelum lokasi didapat, laporan MUST NOT dikirim dan pesan yang sama MUST tampil. *(5a; clarify 2026-11-30)*
- **FR-013**: Jika perangkat tidak terhubung sebelum mengirim, aplikasi gagal terhubung ke API, atau batas waktu habis tanpa respons, aplikasi MUST melanjutkan ke UC-04. *(9a; rincian di UC-04; clarify 2026-11-30)*
- **FR-013a**: Jika API menolak isi kiriman (validasi), mengalami galat server, atau memberi respons tak terduga, aplikasi MUST menampilkan pesan umum "Gagal mengirim laporan, coba lagi", MUST tetap di layar Isi Laporan, dan MUST mempertahankan foto, lokasi, dan keterangan. *(10c; clarify 2026-11-30)*
- **FR-013b**: Jika API menjawab 401 saat mengirim, aplikasi MUST menjalankan alur \*a UC-02 (FR-009 UC-02). *(\*a; clarify 2026-11-30)*
- **FR-014**: Jika API menolak laporan karena lokasi di luar Kabupaten Sekadau, aplikasi MUST menampilkan layar Di Luar Wilayah berisi "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110.", tombol Telepon 110, dan tombol Kembali ke Beranda, serta MUST membuang isian laporan. *(10a; FR-10, BR-02; clarify 2026-11-30)*
- **FR-015**: Jika API mengaitkan laporan sebagai laporan ganda, aplikasi MUST menampilkan layar Laporan Ganda berisi "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama.", nomor laporan Warga, nomor laporan utama, status yang diikuti, dan tombol Kembali ke Beranda. *(10b; FR-11, BR-04; clarify 2026-11-30)*
- **FR-016**: Aplikasi MUST NOT menentukan sendiri wilayah Sekadau maupun jarak 50 m; keduanya MUST diambil dari hasil API (termasuk pemeriksaan wilayah di Beranda, FR-020). *(NFR-02; CLAUDE.md §1)*
- **FR-019**: Saat Warga pertama kali tiba di Beranda Warga setelah masuk, aplikasi MUST menampilkan penjelasan izin lokasi dengan tombol Lanjutkan lalu meminta izin lokasi, sekali per perangkat dan sebelum penjelasan izin notifikasi (UC-07). Bila izin ada, Beranda MUST menampilkan koordinat (5 desimal) dan akurasi di atas LAPOR; lokasi MUST diambil setiap Beranda dibuka dan saat tarik-untuk-segarkan. Izin ditolak MUST menampilkan "Izin lokasi belum diberikan."; lokasi tidak didapat MUST menampilkan "Lokasi tidak ditemukan. Aktifkan GPS." *(1a; clarify 2026-12-02)*
- **FR-020**: Setelah koordinat Beranda didapat, aplikasi MUST menanyakan wilayah ke API; bila di luar Kabupaten Sekadau, lencana "Di luar wilayah Sekadau" MUST tampil di samping koordinat. Pemeriksaan yang gagal (jaringan, galat API) MUST NOT menampilkan lencana. *(langkah 2, 2c, 2d; clarify 2026-12-02)*
- **FR-021**: Saat LAPOR ditekan: izin lokasi ditolak MUST membuka layar Izin Kamera dan Lokasi (FR-011); lokasi tidak didapat MUST dicoba sekali lagi lalu, bila gagal, menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi." tanpa membuka kamera; di luar wilayah menurut API MUST menampilkan popup "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." dengan tombol Hubungi 110 dan Tutup tanpa memulai laporan; wilayah yang tidak dapat diperiksa MUST NOT menghalangi laporan. *(3a, 3b; clarify 2026-12-02)*
- **FR-017**: Nomor HP dan token MUST NOT ditulis ke log. *(constitution VI; batasan, bukan perilaku baru)*
- **FR-018**: Teks antarmuka MUST berbahasa Indonesia; label status mengikuti `docs/design.md` §2.3 (`received` → "Diterima"). *(NFR-08)*

### Key Entities *(include if feature involves data)*

- **Warga** (*domain model*): pengguna yang sudah masuk dan membuat Laporan.
- **Laporan** (*domain model*): kiriman Warga berisi Foto, Lokasi, waktu lapor, keterangan opsional (≤ 300 karakter), dan nomor unik perangkat; setelah tersimpan memiliki nomor laporan (format `LA-xxxx`, NFR-10).
- **Foto** (*domain model*): bukti visual dari kamera, tepat satu per laporan pada UC-03 (clarify 2026-11-30); diperkecil sebelum dikirim tanpa menghapus EXIF lokasi.
- **Lokasi** (*domain model*): koordinat GPS perangkat beserta akurasinya, diambil otomatis saat layar Isi Laporan terbuka; wajib ada sebelum laporan dikirim (clarify 2026-11-30).
- **Kejadian** (*domain model*): tiket yang dibuat API untuk laporan baru (status Diterima), atau kejadian terbuka yang menjadi tempat laporan ganda dikaitkan; status melekat di sini (BR-09).
- **Status Penanganan** (*domain model*): status yang ditampilkan pada hasil (Diterima, atau status kejadian yang diikuti laporan ganda).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1–US8 (termasuk US2b) lulus di perangkat Android fisik.
- **SC-002**: Pada uji batas keterangan, 300 karakter diterima dan 301 karakter ditolak pada 100% percobaan.
- **SC-003**: 0 laporan dengan lokasi di luar Kabupaten Sekadau tersimpan; 100% di antaranya menampilkan tombol Telepon 110.
- **SC-004**: 100% laporan berjarak ≤ 50 m dari laporan utama kejadian terbuka menampilkan nomor laporan utama, bukan nomor kejadian baru.
- **SC-005**: Warga dapat menyelesaikan pengiriman laporan dari menekan LAPOR sampai layar Laporan Terkirim tanpa mengetik lokasi atau memilih kategori.
- **SC-006**: Pada 100% foto yang diuji, berkas yang diterima API lebih kecil dari foto asli dan masih memuat EXIF lokasi.

## Assumptions

- Pemeriksaan wilayah di Beranda (FR-020) membutuhkan endpoint API baru yang diminta ke tim web (`docs/03-api/permintaan-ke-tim-web.md`). Sampai tersedia, dipakai API tiruan; di mode live tanpa endpoint itu, pemeriksaan dianggap gagal sehingga lencana tidak tampil dan LAPOR tidak diblokir (clarify 2026-12-02).

- Sumber perilaku adalah teks UC-03.md v0.7 ditambah jawaban clarify sesi 2026-11-30 (bagian Clarifications). Hal yang tidak diatur dicatat sebagai temuan di `robustness-notes.md`, bukan diasumsikan di sini (CLAUDE.md §6.2).
- S4b "Isian Belum Lengkap" adalah keadaan galat dari layar Isi Laporan (S4), bukan layar terpisah.
- Pratinjau foto (rincian langkah 4) dan konfirmasi "Batalkan laporan?" (6a) belum punya layar di storyboard; perlu ditambahkan ke storyboard (dicatat di `robustness-notes.md`).
- Pemeriksaan wilayah Sekadau, jarak ≤ 50 m, pembuatan kejadian, penentuan Polsek, dan pengiriman ke Admin Polres serta Admin Polsek dikerjakan API tim web (NFR-02, BR-02 – BR-04). Aplikasi hanya menampilkan hasilnya.
- Bentuk balikan API (nomor `LA-xxxx`, status, penanda laporan ganda, nomor laporan utama, penolakan di luar wilayah) mengikuti `docs/03-api/kebutuhan-api-mobile.md` butir 3, yang belum final. Sampai kontrak final, dipakai API tiruan.
- Kriteria penerimaan yang bergantung pada data API (jarak 50 m, wilayah, isi kiriman) diuji dengan API tiruan atau data uji di server tim web.
- Label status "Diterima" diambil dari teks UC-03 dan `docs/design.md` §2.3; P-16 (bahasa label status) tetap terbuka di katalog.
- Perilaku penyimpanan draf saat jaringan tidak tersedia milik UC-04; tombol Telepon 110 milik UC-06.
- Jumlah dan ukuran maksimum foto (P-06) dan pemakaian koordinat EXIF saat GPS gagal (P-13) masih terbuka dan tidak diputuskan di UC-03.
