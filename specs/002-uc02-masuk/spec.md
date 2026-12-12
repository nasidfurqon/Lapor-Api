# Feature Specification: UC-02 · Masuk dan keluar aplikasi

**Feature Branch**: `nasidfurqon/login` (folder fitur: `specs/002-uc02-masuk`)

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "UC-02 Masuk ke aplikasi. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-02.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-03, FR-04, NFR-06 dan istilah domain model. Fokus: masuk dengan nomor HP dan sandi; menu sesuai peran (Warga/Petugas Polres/Petugas Instansi); akun nonaktif; akun admin ditolak; sesi kedaluwarsa (401). Kriteria penerimaan dapat diuji dengan Black Box Testing. Layar storyboard S2, S2b hanya untuk nama layar."

## Use Case UC-02 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-02 |
| **Nama** | Masuk dan keluar aplikasi |
| **Tujuan** | Pengguna (Warga atau Petugas) masuk ke Lapor Api dan melihat menu sesuai perannya (FR-03, FR-04). |
| **Aktor** | Warga, Petugas (Petugas Polres, Petugas Instansi termasuk personel Polsek) |
| **Pemicu** | Pengguna membuka layar Masuk. |
| **Prasyarat** | Pengguna sudah memiliki akun. Akun Warga dibuat lewat UC-01; akun petugas dibuat Admin di aplikasi web. |
| **Layar storyboard** | S2 Masuk dan S2b Masuk (galat), yaitu keadaan galat dari layar yang sama. Layar tujuan: S3 Beranda Warga (UC-03) dan P1 Daftar Tugas (UC-08) |
| **Rujukan** | FR-03, FR-04 · BR-12 · NFR-02, NFR-06, NFR-08 |

### Alur utama (*sunny day*)

1. Pengguna membuka layar Masuk.
2. Pengguna mengisi nomor HP dan kata sandi, lalu menekan Masuk.
3. Aplikasi mengirim data ke API.
4. API memeriksa akun dan mengembalikan token sesi serta peran pengguna.
5. Aplikasi menyimpan token secara aman.
6. Aplikasi membuka beranda sesuai peran: Warga ke Beranda Warga, Petugas ke Daftar Tugas.

### Alur alternatif (*rainy day*)

- **2a.** Isian nomor HP atau kata sandi kosong: aplikasi menandai isian yang kosong dengan pesan "Isian ini wajib diisi", data tidak dikirim. *(clarify 2026-11-30)*
  *Rincian:* nomor HP yang hanya berisi spasi dianggap kosong; kata sandi dihitung apa adanya (hanya kosong bila tidak ada karakter sama sekali).
- **3a.** Jaringan tidak tersedia: aplikasi menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi." dan pengguna tetap di layar Masuk; kedua isian tetap. *(clarify 2026-11-30)*
  *Rincian:* dikenali (1) sebelum mengirim, jika perangkat tidak terhubung ke jaringan, sehingga data tidak dikirim; atau (2) saat mengirim, jika aplikasi tidak dapat terhubung ke API atau batas waktu habis tanpa respons.
- **4a.** Nomor HP atau kata sandi salah: aplikasi menampilkan pesan tanpa menyebut bagian mana yang salah.
  *Rincian (clarify 2026-11-30):* "Nomor HP atau kata sandi salah."
- **4b.** Akun dinonaktifkan: aplikasi menampilkan pesan untuk menghubungi Admin Polres.
  *Rincian (clarify 2026-11-30):* "Akun Anda dinonaktifkan. Hubungi Admin Polres."
- **4c.** Akun berperan admin: aplikasi menampilkan pesan bahwa admin masuk melalui aplikasi web.
  *Rincian (clarify 2026-11-30):* "Akun admin masuk melalui aplikasi web." Pesan ini tampil baik bila API menolak akun admin maupun bila balikan API berisi peran admin; token tidak disimpan.
- **4d.** Galat server atau respons tak terduga lainnya, termasuk balikan berhasil yang perannya kosong atau tidak dikenal (bukan Warga, Petugas Polres, Petugas Instansi, atau admin), atau tanpa identitas akun `user_id` (clarify 2026-12-01): aplikasi menampilkan "Gagal masuk, coba lagi" dan pengguna tetap di layar Masuk; kedua isian tetap. *(clarify 2026-11-30)*
- **\*a.** Token kedaluwarsa saat aplikasi dipakai (401): aplikasi kembali ke layar Masuk dengan pesan sesi berakhir.
  *Rincian (clarify 2026-11-30):* pesan "Sesi Anda telah berakhir. Silakan masuk kembali."; token tersimpan dihapus. Setelah pengguna masuk ulang, aplikasi membuka beranda sesuai peran (langkah 6).
- **Pemicu lanjutan (clarify 2026-11-30).** Saat aplikasi dibuka dan token sesi masih tersimpan, aplikasi langsung membuka beranda sesuai peran tanpa layar Masuk. Jika token itu ternyata kedaluwarsa, \*a berlaku pada panggilan API pertama.
  *Rincian (clarify 2026-12-01):* sesi tersimpan wajib memuat identitas akun (`userId`, dipakai draf per akun UC-04). Sesi lama tanpa identitas akun dianggap tidak ada sesi: layar Masuk terbuka **tanpa pesan**, dan Warga masuk ulang sekali.
- **Isian setelah 4a, 4b, 4c (clarify 2026-11-30):** nomor HP tetap di isiannya, kata sandi dikosongkan.
- **Letak pesan (clarify 2026-11-30):** pesan 3a, 4a–4d, dan \*a tampil sebagai pesan umum di layar Masuk; hanya 2a yang ditandai pada isian.

> Alur alternatif diurutkan menurut nomor langkah. Kalimat 4a, 4b, 4c, dan \*a sama dengan UC-02.md v0.7; 2a, 3a, 4d, pemicu lanjutan, dan semua rincian bertanda *clarify* ditambahkan lewat clarify 2026-11-30 (lihat Clarifications).

### Pascakondisi

Pengguna masuk dan melihat menu sesuai perannya.

### Aturan bisnis

- **BR-12**: Warga wajib memiliki akun. … Warga masuk dengan nomor HP dan kata sandi.
- **Kewenangan aktor (constitution prinsip IV; CLAUDE.md §2):** aplikasi *mobile* hanya untuk Warga, Petugas Polres, dan Petugas Instansi. Akun admin (Admin Polres, Admin Polsek) ditolak saat masuk.

### Tambahan hasil clarify: halaman Akun dan keluar akun

*(clarify 2026-12-02; bukan langkah teks UC-02, ditambahkan atas keputusan peneliti. Tab Akun sudah disebut `docs/design.md` §7.8 dan menunggu UC yang mengaturnya.)*

- Navigasi bawah ditambah tab **Akun**: Warga = Beranda, Laporan, Notifikasi, Akun; Petugas Polres dan Petugas Instansi = Tugas, Notifikasi, Akun.
- Tab Akun membuka halaman **Akun** yang menampilkan profil pengguna yang sedang masuk:
  - semua peran: nama, nomor HP, dan peran (Warga, Petugas Polres, atau Petugas Instansi);
  - Warga: ditambah alamat;
  - Petugas Instansi: ditambah nama instansi, atau nama Polsek untuk personel Polsek.
- Profil diminta dari API setiap halaman Akun dibuka. Data profil (nomor HP, alamat) tidak disimpan di perangkat.
- **Gagal dimuat** (jaringan tidak tersedia, batas waktu habis, galat server, atau respons tak terduga): tampil "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol **Coba Lagi** yang meminta ulang profil. Tombol Keluar tetap tampil dan berfungsi. 401 mengikuti \*a.
- Halaman Akun memuat tombol **Keluar** untuk semua peran. Perilakunya sama dengan UC-04 FR-004b: dialog "Keluar dari akun?" dengan Ya dan Tidak. Ya → sesi (token) dihapus dari perangkat dan layar Masuk terbuka tanpa pesan; draf Warga tidak dihapus (UC-04 FR-004a). Tidak → dialog tertutup, pengguna tetap di halaman Akun.
- Tombol Keluar di Beranda Warga (UC-04 FR-004b) **dipindah** ke halaman Akun.

## Clarifications

### Session 2026-11-30

- Q: Saat API menjawab 401, apa yang terjadi pada token tersimpan, dan bagaimana perilaku aplikasi saat dibuka ulang ketika token masih tersimpan? (T-06, T-08) → A: Pada \*a token dihapus. Saat aplikasi dibuka dan token masih tersimpan, langsung ke beranda sesuai peran tanpa masuk ulang. Setelah masuk ulang dari \*a, ke beranda sesuai peran.
- Q: Bagaimana aplikasi menanggapi saat data masuk tidak dapat dikirim karena jaringan, atau API mengalami galat server/respons tak terduga? (T-02) → A: Seperti UC-01. 3a jaringan tidak tersedia (dicek sebelum mengirim, atau gagal terhubung/batas waktu habis saat mengirim): "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi." 4d galat server/respons tak terduga: "Gagal masuk, coba lagi". Pada keduanya pengguna tetap di layar Masuk.
- Q: Apakah aplikasi memeriksa isian kosong sebelum mengirim, dan apa isi isian setelah masuk ditolak atau gagal? (T-03, T-05) → A: Isian nomor HP atau kata sandi yang kosong (nomor HP berisi spasi saja = kosong) ditandai "Isian ini wajib diisi" dan data tidak dikirim. Setelah 4a/4b/4c nomor HP tetap dan kata sandi dikosongkan; setelah 3a/4d kedua isian tetap.
- Q: Apa teks persis pesan 4a, 4b, 4c, dan \*a? (T-01) → A: 4a "Nomor HP atau kata sandi salah." · 4b "Akun Anda dinonaktifkan. Hubungi Admin Polres." · 4c "Akun admin masuk melalui aplikasi web." · \*a "Sesi Anda telah berakhir. Silakan masuk kembali." Semua tampil sebagai pesan umum di layar Masuk.
- Q: Bila balikan masuk berisi peran selain Warga, Petugas Polres, atau Petugas Instansi, apa yang dilakukan aplikasi? (T-04, T-07) → A: Aplikasi ikut memeriksa peran. Peran admin → pesan 4c; peran kosong/tidak dikenal → pesan 4d "Gagal masuk, coba lagi". Pada keduanya token tidak disimpan. Perbedaan menu Petugas Polres/Instansi diatur di UC-08/UC-09; UC-02 hanya menyimpan peran.

### Session 2026-12-01

- Q: Apa yang terjadi saat aplikasi dibuka dan sesi lama yang tersimpan belum memuat identitas akun (`userId`, untuk draf per akun UC-04)? (C1, /speckit-analyze UC-04) → A: Sesi lama tanpa identitas akun dianggap tidak ada sesi; layar Masuk terbuka tanpa pesan dan Warga masuk ulang sekali.
- Q: Bila server menjawab masuk berhasil (200) tetapi tanpa identitas akun (`user_id`), apakah aplikasi memperlakukannya sebagai respons tak terduga (4d)? (C1) → A: Ya, 4d: "Gagal masuk, coba lagi", token tidak disimpan, pengguna tetap di layar Masuk, kedua isian tetap.

### Session 2026-12-02

- Q: Data profil apa yang tampil di halaman Akun untuk setiap peran? → A: Semua peran: nama, nomor HP, peran. Warga + alamat; Petugas Instansi + nama instansi (atau Polsek untuk personel Polsek).
- Q: Dari mana data profil diambil saat halaman Akun dibuka? → A: Diminta dari API setiap halaman Akun dibuka; data profil tidak disimpan di perangkat.
- Q: Apa yang tampil di halaman Akun bila data profil gagal dimuat? → A: "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi; tombol Keluar tetap tampil dan berfungsi; 401 mengikuti \*a.
- Q: Bagaimana perilaku Keluar dari halaman Akun untuk semua peran? → A: Sama dengan UC-04 FR-004b: dialog "Keluar dari akun?" Ya/Tidak. Ya → sesi dihapus, layar Masuk tanpa pesan, draf Warga tidak dihapus. Tidak → tetap di halaman Akun. Tombol Keluar di Beranda Warga dipindah ke halaman Akun.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Warga masuk dan tiba di Beranda Warga (Priority: P1)

Warga yang sudah memiliki akun membuka layar Masuk, mengisi nomor HP dan kata sandi yang benar, lalu menekan Masuk. Aplikasi menyimpan token sesi secara aman dan membuka Beranda Warga.

**Why this priority**: Warga harus masuk sebelum dapat mengirim laporan (BR-12). Ini jalur utama UC-02 bagi aktor terbanyak.

**Independent Test**: Masuk memakai akun Warga yang aktif dengan nomor HP dan kata sandi benar. Hasil yang diharapkan: Beranda Warga terbuka.

**Acceptance Scenarios**:

1. **Given** aplikasi dibuka dan pengguna belum masuk, **When** pengguna membuka layar Masuk, **Then** layar Masuk menampilkan isian nomor HP, isian kata sandi, dan tombol Masuk. *(langkah 1–2)*
2. **Given** akun Warga aktif, **When** Warga mengisi nomor HP dan kata sandi yang benar lalu menekan Masuk, **Then** Beranda Warga terbuka. *(langkah 2–6)*
3. **Given** Warga berhasil masuk, **When** penyimpanan data aplikasi di perangkat diperiksa, **Then** kata sandi tidak ditemukan tersimpan di perangkat. *(NFR-06; kriteria penerimaan UC-02)*

---

### User Story 2 - Petugas masuk dan tiba di Daftar Tugas (Priority: P1)

Petugas Polres atau Petugas Instansi (termasuk personel Polsek) yang akunnya dibuat Admin masuk dengan nomor HP dan kata sandi, lalu aplikasi membuka Daftar Tugas, bukan Beranda Warga.

**Why this priority**: Kriteria penerimaan UC-02 menuntut Warga dan petugas diarahkan ke beranda yang berbeda (FR-04).

**Independent Test**: Masuk memakai akun Petugas Polres, lalu akun Petugas Instansi, dan akun personel Polsek (berperan Petugas Instansi). Hasil yang diharapkan: ketiganya tiba di Daftar Tugas.

**Acceptance Scenarios**:

1. **Given** akun Petugas Polres aktif, **When** petugas masuk dengan nomor HP dan kata sandi benar, **Then** Daftar Tugas terbuka, bukan Beranda Warga. *(langkah 6)*
2. **Given** akun Petugas Instansi aktif (misalnya Damkar), **When** petugas masuk dengan nomor HP dan kata sandi benar, **Then** Daftar Tugas terbuka, bukan Beranda Warga. *(langkah 6)*
3. **Given** akun personel Polsek aktif (berperan Petugas Instansi), **When** petugas masuk dengan nomor HP dan kata sandi benar, **Then** Daftar Tugas terbuka. *(langkah 6; CLAUDE.md §2)*
4. **Given** petugas berhasil masuk, **When** penyimpanan data aplikasi di perangkat diperiksa, **Then** kata sandi tidak ditemukan tersimpan di perangkat. *(NFR-06)*

---

### User Story 3 - Masuk ditolak (Priority: P1)

Jika nomor HP atau kata sandi salah, akun dinonaktifkan, atau akun berperan admin, aplikasi menampilkan pesan yang sesuai dan pengguna tidak masuk.

**Why this priority**: FR-03 dan constitution prinsip IV mewajibkan penolakan ini; akun admin yang lolos masuk melanggar batas aplikasi *mobile*.

**Independent Test**: Coba masuk dengan (a) kata sandi salah, (b) nomor HP yang tidak terdaftar, (c) akun yang dinonaktifkan, (d) akun Admin Polres dan Admin Polsek.

**Acceptance Scenarios**:

1. **Given** nomor HP terdaftar dan kata sandi salah, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan pesan umum "Nomor HP atau kata sandi salah.", pengguna tetap di layar Masuk, nomor HP tetap di isiannya, dan isian kata sandi kosong. *(4a)*
2. **Given** nomor HP tidak terdaftar dan kata sandi apa pun, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan pesan **yang sama persis**, "Nomor HP atau kata sandi salah.", seperti skenario 1. *(4a, tidak membocorkan bagian yang salah)*
3. **Given** kata sandi berbeda satu karakter dari kata sandi yang benar (kondisi batas), **When** pengguna menekan Masuk, **Then** hasilnya sama dengan skenario 1. *(4a)*
4. **Given** akun dinonaktifkan dan nomor HP serta kata sandi benar, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan "Akun Anda dinonaktifkan. Hubungi Admin Polres.", pengguna tetap di layar Masuk, nomor HP tetap, dan isian kata sandi kosong. *(4b)*
5. **Given** akun Admin Polres dengan nomor HP dan kata sandi benar, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan "Akun admin masuk melalui aplikasi web.", pengguna tidak masuk, nomor HP tetap, dan isian kata sandi kosong. *(4c)*
6. **Given** akun Admin Polsek dengan nomor HP dan kata sandi benar, **When** pengguna menekan Masuk, **Then** hasilnya sama dengan skenario 5. *(4c)*
7. **Given** salah satu penolakan 4a, 4b, atau 4c terjadi, **When** pesan tampil, **Then** Beranda Warga maupun Daftar Tugas tidak terbuka. *(pascakondisi hanya berlaku pada alur utama)*
8. **Given** API tiruan diatur menjawab berhasil dengan token dan peran admin, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan "Akun admin masuk melalui aplikasi web.", token tidak tersimpan, dan saat aplikasi dibuka ulang layar Masuk yang terbuka. *(4c, penolakan oleh aplikasi)*
9. **Given** API tiruan diatur menjawab berhasil dengan token dan peran kosong atau tidak dikenal, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan "Gagal masuk, coba lagi", token tidak tersimpan, dan kedua isian tetap. *(4d, peran tidak dikenal)*
10. **Given** API tiruan diatur menjawab berhasil dengan token dan peran sah tetapi tanpa `user_id`, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan "Gagal masuk, coba lagi", tidak ada token yang tersimpan, dan kedua isian tetap. *(4d; clarify 2026-12-01)*

---

### User Story 4 - Sesi berakhir saat aplikasi dipakai (Priority: P2)

Jika token sesi sudah kedaluwarsa dan API menolak dengan 401 saat aplikasi dipakai, aplikasi menghapus token, kembali ke layar Masuk, dan menampilkan pesan sesi berakhir. Selama token masih tersimpan, membuka ulang aplikasi langsung menuju beranda sesuai peran.

**Why this priority**: FR-03 menyebut pesan sesi kedaluwarsa. Jalur ini terjadi setelah masuk berhasil, jadi bergantung pada US1/US2.

**Independent Test**: Masuk dengan akun sah, lalu buat token tidak berlaku (API tiruan diatur menjawab 401, atau token dicabut di sisi API), kemudian lakukan tindakan yang memanggil API.

**Acceptance Scenarios**:

1. **Given** Warga sudah masuk dan tokennya kedaluwarsa, **When** Warga melakukan tindakan yang memanggil API dan API menjawab 401, **Then** layar Masuk terbuka dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." *(\*a)*
2. **Given** petugas sudah masuk dan tokennya kedaluwarsa, **When** petugas melakukan tindakan yang memanggil API dan API menjawab 401, **Then** layar Masuk terbuka dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." *(\*a)*
3. **Given** layar Masuk terbuka karena sesi berakhir, **When** pengguna masuk lagi dengan nomor HP dan kata sandi benar, **Then** beranda sesuai peran terbuka seperti alur utama. *(\*a lalu langkah 2–6)*
4. **Given** layar Masuk terbuka karena sesi berakhir, **When** aplikasi ditutup lalu dibuka lagi tanpa masuk, **Then** layar Masuk yang terbuka, bukan beranda, karena token sudah dihapus. *(\*a, token dihapus)*
5. **Given** Warga sudah masuk dan tokennya masih berlaku, **When** aplikasi ditutup lalu dibuka lagi, **Then** Beranda Warga langsung terbuka tanpa layar Masuk. *(pemicu lanjutan)*
6. **Given** petugas sudah masuk dan tokennya masih berlaku, **When** aplikasi ditutup lalu dibuka lagi, **Then** Daftar Tugas langsung terbuka tanpa layar Masuk. *(pemicu lanjutan)*
7. **Given** pengguna sudah masuk dan tokennya kedaluwarsa selagi aplikasi tertutup, **When** aplikasi dibuka lagi, **Then** beranda sesuai peran terbuka, lalu pada panggilan API pertama yang dijawab 401 layar Masuk terbuka dengan pesan sesi berakhir. *(pemicu lanjutan lalu \*a)*
8. **Given** sesi tersimpan dari versi aplikasi sebelumnya (tanpa identitas akun), **When** aplikasi dibuka, **Then** layar Masuk terbuka tanpa pesan apa pun; setelah masuk dengan nomor HP dan kata sandi benar, beranda sesuai peran terbuka. *(FR-009b; clarify 2026-12-01)*

---

### User Story 5 - Jaringan tidak tersedia atau galat server saat masuk (Priority: P3)

Jika data masuk tidak dapat dikirim karena jaringan, atau API mengalami galat server, aplikasi menampilkan pesannya dan pengguna tetap di layar Masuk.

**Why this priority**: Wilayah Sekadau banyak bersinyal lemah. Jalur ini melengkapi P1 dan tidak membuat pengguna masuk.

**Independent Test**: Aktifkan mode pesawat lalu tekan Masuk; ulangi dengan Wi-Fi tanpa akses internet; galat server diuji dengan API tiruan yang diatur menjawab galat 5xx.

**Acceptance Scenarios**:

1. **Given** perangkat tanpa jaringan, **When** pengguna menekan Masuk, **Then** data tidak dikirim, aplikasi menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.", pengguna tetap di layar Masuk, dan nomor HP serta kata sandi yang diketik tetap ada. *(3a, sebelum mengirim)*
2. **Given** perangkat terhubung ke jaringan tetapi API tidak dapat dijangkau, **When** pengguna menekan Masuk, **Then** setelah pengiriman gagal atau batas waktu habis, aplikasi menampilkan pesan yang sama dan pengguna tetap di layar Masuk. *(3a, saat mengirim)*
3. **Given** API mengalami galat server, **When** pengguna menekan Masuk, **Then** aplikasi menampilkan "Gagal masuk, coba lagi", pengguna tetap di layar Masuk, dan kedua isian tetap ada. *(4d)*
4. **Given** salah satu kondisi 3a atau 4d terjadi, **When** pesan tampil, **Then** tidak ada token yang tersimpan dan Beranda Warga maupun Daftar Tugas tidak terbuka. *(3a, 4d)*

---

### User Story 6 - Isian kosong ditandai sebelum dikirim (Priority: P2)

Jika nomor HP atau kata sandi kosong saat Masuk ditekan, aplikasi menandai isian yang kosong dan tidak mengirim data.

**Why this priority**: Mencegah pengiriman yang pasti gagal di jaringan lemah dan memberi tahu pengguna isian mana yang belum diisi.

**Independent Test**: Kosongkan isian satu per satu atau keduanya, lalu tekan Masuk.

**Acceptance Scenarios**:

1. **Given** isian nomor HP kosong dan kata sandi terisi, **When** pengguna menekan Masuk, **Then** isian nomor HP ditandai "Isian ini wajib diisi" dan data tidak dikirim. *(2a)*
2. **Given** isian kata sandi kosong dan nomor HP terisi, **When** pengguna menekan Masuk, **Then** isian kata sandi ditandai "Isian ini wajib diisi" dan data tidak dikirim. *(2a)*
3. **Given** kedua isian kosong, **When** pengguna menekan Masuk, **Then** kedua isian ditandai, masing-masing "Isian ini wajib diisi", dan data tidak dikirim. *(2a)*
4. **Given** isian nomor HP hanya berisi spasi dan kata sandi terisi, **When** pengguna menekan Masuk, **Then** isian nomor HP ditandai "Isian ini wajib diisi" dan data tidak dikirim. *(2a, kondisi batas spasi)*
5. **Given** nomor HP terisi dan kata sandi hanya berisi satu spasi, **When** pengguna menekan Masuk, **Then** isian kata sandi tidak ditandai kosong dan data dikirim ke API (hasilnya ditentukan API, misalnya 4a). *(2a, kata sandi dihitung apa adanya)*
6. **Given** isian kosong dan perangkat tanpa jaringan, **When** pengguna menekan Masuk, **Then** yang tampil tanda "Isian ini wajib diisi", bukan pesan jaringan. *(2a diperiksa sebelum 3a)*

---

### User Story 7 - Melihat profil dan keluar akun dari halaman Akun (Priority: P2)

Warga dan Petugas membuka tab Akun untuk melihat data akunnya dan keluar dari aplikasi. *(clarify 2026-12-02)*

**Why this priority**: Petugas belum punya cara keluar akun. Tanpa ini, perangkat bersama tidak bisa dipakai bergantian dengan aman.

**Independent Test**: Masuk dengan setiap peran, buka tab Akun, periksa isi profil, lalu Keluar.

**Acceptance Scenarios**:

1. **Given** Warga masuk, **When** Warga mengetuk tab Akun, **Then** halaman Akun menampilkan nama, nomor HP, peran "Warga", dan alamat Warga itu. *(clarify 2026-12-02)*
2. **Given** Petugas Polres masuk, **When** ia mengetuk tab Akun di navigasi Petugas (Tugas, Notifikasi, Akun), **Then** halaman Akun menampilkan nama, nomor HP, dan peran "Petugas Polres". *(clarify 2026-12-02)*
3. **Given** Petugas Instansi (mis. BPBD) masuk, **When** ia membuka tab Akun, **Then** halaman Akun menampilkan nama, nomor HP, peran "Petugas Instansi", dan nama instansinya; untuk personel Polsek tampil nama Polseknya. *(clarify 2026-12-02)*
4. **Given** data profil di server berubah setelah pengguna masuk, **When** halaman Akun dibuka lagi, **Then** data yang tampil adalah data terbaru dari API. *(clarify 2026-12-02)*
5. **Given** perangkat dalam mode pesawat, **When** pengguna membuka tab Akun, **Then** tampil "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi, dan tombol Keluar tetap tampil. *(clarify 2026-12-02)*
6. **Given** skenario 5, **When** jaringan dinyalakan lalu pengguna menekan Coba Lagi, **Then** profil tampil. *(clarify 2026-12-02)*
7. **Given** halaman Akun terbuka (profil tampil atau gagal dimuat), **When** pengguna menekan Keluar, **Then** dialog "Keluar dari akun?" tampil dengan Ya dan Tidak. *(clarify 2026-12-02; pola UC-04 FR-004b)*
8. **Given** dialog Keluar tampil, **When** pengguna menekan Tidak, **Then** dialog tertutup dan halaman Akun tetap tampil; pengguna masih masuk. *(clarify 2026-12-02)*
9. **Given** Petugas Polres di dialog Keluar, **When** ia menekan Ya, **Then** layar Masuk tampil tanpa pesan, dan membuka ulang aplikasi menampilkan layar Masuk. *(clarify 2026-12-02)*
10. **Given** Warga punya draf, **When** Warga keluar lewat halaman Akun lalu masuk lagi dengan akun yang sama, **Then** draf masih ada. *(clarify 2026-12-02; UC-04 FR-004a)*
11. **Given** Warga di Beranda Warga, **When** Beranda diperiksa, **Then** tidak ada tombol Keluar di Beranda; keluar hanya lewat halaman Akun. *(clarify 2026-12-02)*
12. **Given** token sudah kedaluwarsa, **When** pengguna membuka tab Akun, **Then** berlaku \*a: layar Masuk dengan "Sesi Anda telah berakhir. Silakan masuk kembali." *(\*a; clarify 2026-12-02)*

---

### Edge Cases

- **Pesan 4a seragam:** nomor HP salah dan kata sandi salah menghasilkan pesan yang identik (US3-1, US3-2).
- **Kata sandi hampir benar:** beda satu karakter tetap 4a; aplikasi hanya memeriksa kata sandi terisi (2a), tidak memeriksa panjang atau formatnya (batas 8 karakter BR-12 milik pendaftaran).
- **Dua jenis admin:** Admin Polres dan Admin Polsek sama-sama ditolak (4c).
- **Admin lolos dari API:** jika API keliru mengembalikan token dengan peran admin, aplikasi tetap menolak dengan pesan 4c dan tidak menyimpan token (US3-8).
- **Peran kosong atau tidak dikenal:** diperlakukan sebagai respons tak terduga (4d); token tidak disimpan (US3-9).
- **Balikan tanpa identitas akun (`user_id`):** diperlakukan sebagai 4d; token tidak disimpan (US3-10; clarify 2026-12-01).
- **Personel Polsek:** memakai peran Petugas Instansi, jadi tiba di Daftar Tugas, bukan ditolak sebagai admin.
- **401 hanya setelah masuk:** \*a berlaku saat aplikasi dipakai dengan token; penolakan saat menekan Masuk ditangani 4a–4c.
- **Sesi lama tanpa identitas akun** (setelah pembaruan aplikasi): dianggap tidak ada token; layar Masuk tanpa pesan, masuk ulang sekali (FR-009b; clarify 2026-12-01).
- **Token kedaluwarsa saat aplikasi tertutup:** aplikasi tetap membuka beranda dari token tersimpan; \*a baru terjadi pada panggilan API pertama yang dijawab 401 (US4-7).
- **Isian berisi spasi:** nomor HP berisi spasi saja dianggap kosong (2a); kata sandi tidak dipangkas, jadi satu spasi tidak dianggap kosong.
- **Urutan pemeriksaan:** isian kosong (2a) diperiksa sebelum jaringan (3a).
- **Isian setelah gagal:** 4a/4b/4c → nomor HP tetap, kata sandi dikosongkan; 3a/4d → kedua isian tetap.
- **Batas waktu habis tanpa respons:** diperlakukan sebagai jaringan tidak tersedia (3a), bukan galat server (4d).
- **Setelah \*a:** token sudah dihapus, jadi membuka ulang aplikasi menampilkan layar Masuk (US4-4).
- **Keluar tanpa jaringan:** keluar akun tidak memerlukan API, jadi tetap berhasil walau profil gagal dimuat (US7-5, US7-7; clarify 2026-12-02).
- **Data profil tidak disimpan:** setiap halaman Akun dibuka, profil diminta ulang; tanpa jaringan profil tidak tampil (clarify 2026-12-02).
- **Personel Polsek:** halaman Akun menampilkan nama Polsek, bukan instansi (US7-3; clarify 2026-12-02).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Layar Masuk MUST memuat isian nomor HP, isian kata sandi, dan tombol Masuk. *(langkah 1–2; BR-12)*
- **FR-001a**: Saat Masuk ditekan, aplikasi MUST memeriksa bahwa nomor HP dan kata sandi terisi sebelum mengirim; nomor HP yang hanya berisi spasi MUST dianggap kosong, sedangkan kata sandi dihitung apa adanya. Isian yang kosong MUST ditandai dengan pesan "Isian ini wajib diisi" dan data MUST NOT dikirim. *(2a; clarify 2026-11-30)*
- **FR-002**: Jika pemeriksaan FR-001a dan FR-007a lolos, aplikasi MUST mengirim nomor HP dan kata sandi ke API. *(langkah 3)*
- **FR-003**: Jika API menerima akun dan mengembalikan token sesi serta peran Warga, Petugas Polres, atau Petugas Instansi, aplikasi MUST menyimpan token sesi beserta perannya secara aman di perangkat. *(langkah 4–5; NFR-06)*
- **FR-003a**: Aplikasi MUST memeriksa peran pada balikan API sebelum menyimpan token. Peran admin (Admin Polres, Admin Polsek) MUST ditangani sebagai 4c; peran kosong atau tidak dikenal MUST ditangani sebagai 4d. Pada keduanya token MUST NOT disimpan. *(4c, 4d; constitution IV; clarify 2026-11-30)*
- **FR-003b**: Balikan masuk berhasil tanpa identitas akun (`user_id`) MUST ditangani sebagai 4d ("Gagal masuk, coba lagi"); token MUST NOT disimpan. *(4d; clarify 2026-12-01; dibutuhkan UC-04 FR-004a)*
- **FR-004**: Setelah token tersimpan, aplikasi MUST membuka Beranda Warga untuk peran Warga, dan Daftar Tugas untuk peran Petugas Polres maupun Petugas Instansi. *(langkah 6; FR-04)*
- **FR-005**: Jika API menyatakan nomor HP atau kata sandi salah, aplikasi MUST menampilkan pesan umum "Nomor HP atau kata sandi salah." yang sama untuk nomor HP salah dan kata sandi salah, tanpa menyebut bagian mana yang salah. *(4a; FR-03; clarify 2026-11-30)*
- **FR-006**: Jika API menyatakan akun dinonaktifkan, aplikasi MUST menampilkan pesan umum "Akun Anda dinonaktifkan. Hubungi Admin Polres." *(4b; FR-03; clarify 2026-11-30)*
- **FR-007**: Jika akun berperan admin (Admin Polres atau Admin Polsek), aplikasi MUST menampilkan pesan umum "Akun admin masuk melalui aplikasi web.", dan MUST NOT membuka Beranda Warga atau Daftar Tugas. *(4c; FR-03; constitution IV)*
- **FR-007a**: Sebelum mengirim, aplikasi MUST memeriksa apakah perangkat terhubung ke jaringan; jika tidak, data MUST NOT dikirim. Jika perangkat tidak terhubung, atau pengiriman gagal terhubung ke API, atau batas waktu habis tanpa respons, aplikasi MUST menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi." dan pengguna tetap di layar Masuk. *(3a; clarify 2026-11-30)*
- **FR-007b**: Jika terjadi galat server atau respons tak terduga lainnya, aplikasi MUST menampilkan "Gagal masuk, coba lagi" dan pengguna tetap di layar Masuk. *(4d; clarify 2026-11-30)*
- **FR-008**: Pada 2a, 3a, 4a, 4b, 4c, dan 4d pengguna MUST NOT dianggap masuk. *(pascakondisi hanya untuk alur utama)*
- **FR-008a**: Setelah 4a, 4b, atau 4c, aplikasi MUST mempertahankan nomor HP di isiannya dan MUST mengosongkan isian kata sandi. Setelah 3a atau 4d, aplikasi MUST mempertahankan kedua isian. *(clarify 2026-11-30)*
- **FR-009**: Jika API menjawab 401 karena token kedaluwarsa saat aplikasi dipakai, aplikasi MUST menghapus token tersimpan, kembali ke layar Masuk, dan menampilkan pesan umum "Sesi Anda telah berakhir. Silakan masuk kembali." Setelah masuk ulang, aplikasi MUST membuka beranda sesuai peran seperti FR-004. *(\*a; FR-03; clarify 2026-11-30)*
- **FR-009a**: Saat aplikasi dibuka dan token sesi masih tersimpan, aplikasi MUST langsung membuka beranda sesuai peran (FR-004) tanpa menampilkan layar Masuk; jika tidak ada token tersimpan, aplikasi MUST membuka layar Masuk. *(pemicu lanjutan; clarify 2026-11-30)*
- **FR-009b**: Sesi tersimpan MUST memuat identitas akun (`userId`). Saat aplikasi dibuka, sesi tersimpan tanpa identitas akun MUST diperlakukan seperti tidak ada token: layar Masuk terbuka tanpa pesan. *(pemicu lanjutan; clarify 2026-12-01; dibutuhkan UC-04 FR-004a)*
- **FR-010**: Kata sandi MUST NOT disimpan di perangkat; nomor HP dan token MUST NOT ditulis ke log. *(NFR-06; constitution VI. Batasan, bukan perilaku baru.)*
- **FR-011**: Teks antarmuka MUST berbahasa Indonesia. *(NFR-08)*
- **FR-012**: Navigasi bawah MUST memuat tab Akun: Warga = Beranda, Laporan, Notifikasi, Akun; Petugas Polres dan Petugas Instansi = Tugas, Notifikasi, Akun. *(clarify 2026-12-02)*
- **FR-013**: Halaman Akun MUST menampilkan profil pengguna yang sedang masuk: nama, nomor HP, dan peran untuk semua peran; ditambah alamat untuk Warga; ditambah nama instansi (atau nama Polsek untuk personel Polsek) untuk Petugas Instansi. Profil MUST diminta dari API setiap halaman Akun dibuka, dan data profil MUST NOT disimpan di perangkat. *(clarify 2026-12-02; constitution VI)*
- **FR-013a**: Jika profil gagal dimuat (jaringan tidak tersedia, batas waktu habis, galat server, atau respons tak terduga), halaman Akun MUST menampilkan "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi yang meminta ulang profil; tombol Keluar MUST tetap tampil dan berfungsi. Jawaban 401 MUST mengikuti FR-009 (\*a). *(clarify 2026-12-02)*
- **FR-014**: Halaman Akun MUST memuat tombol Keluar untuk semua peran. Menekannya MUST menampilkan dialog "Keluar dari akun?" dengan Ya dan Tidak. Ya MUST menghapus sesi (token) dari perangkat dan membuka layar Masuk tanpa pesan, tanpa menghapus draf Warga (UC-04 FR-004a); Tidak MUST menutup dialog dan tetap di halaman Akun. Beranda Warga MUST NOT lagi memuat tombol Keluar. *(clarify 2026-12-02; menggantikan letak tombol UC-04 FR-004b)*

### Key Entities *(include if feature involves data)*

- **Pengguna** (*domain model*, abstrak): orang yang masuk dengan nomor HP dan kata sandi. Jenisnya **Warga**, **Petugas** (**Petugas Polres**, **Petugas Instansi**), dan **Admin** (**Admin Polres**, **Admin Polsek**). Peran yang dikembalikan API menentukan jenis Pengguna dan beranda yang dibuka; jenis Admin ditolak.
- **Sesi** (*usulan objek baru*, belum ada di `domain-model.puml`; ada di peta §0.4 `docs/aturan-diagram.md` sebagai `Session`): token sesi dari API beserta peran pengguna, disimpan aman di perangkat dan menjadi bukti pengguna sudah masuk. Sesi bertahan saat aplikasi ditutup dan dibuka lagi (peran dipakai untuk memilih beranda), dan dihapus saat API menjawab 401 (\*a).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1–US7 lulus di perangkat Android fisik.
- **SC-002**: Dari setiap peran yang diuji (Warga, Petugas Polres, Petugas Instansi, personel Polsek), 100% tiba di beranda yang benar: Warga di Beranda Warga, petugas di Daftar Tugas.
- **SC-003**: 0 dari percobaan masuk dengan akun Admin Polres atau Admin Polsek berhasil masuk ke aplikasi.
- **SC-004**: Pesan untuk nomor HP salah dan kata sandi salah identik pada 100% percobaan, sehingga penguji tidak dapat menebak bagian yang salah.
- **SC-005**: Pada pemeriksaan penyimpanan perangkat setelah masuk, kata sandi ditemukan 0 kali.
- **SC-006**: Untuk setiap peran yang diuji (Warga, Petugas Polres, Petugas Instansi, personel Polsek), 100% dapat membuka halaman Akun dengan isi profil sesuai FR-013 dan keluar akun lewat halaman itu. *(clarify 2026-12-02)*

## Assumptions

- Sumber perilaku adalah teks UC-02.md v0.7 ditambah jawaban clarify sesi 2026-11-30 (bagian Clarifications). Hal yang tidak diatur dicatat sebagai temuan di `robustness-notes.md`, bukan diasumsikan di sini (CLAUDE.md §6.2).
- S2b "Masuk (galat)" adalah keadaan galat dari layar Masuk (S2), bukan layar terpisah.
- Pemeriksaan akun (kecocokan nomor HP dan kata sandi, status nonaktif, peran) dikerjakan API tim web (NFR-02). Aplikasi menampilkan hasilnya.
- Cara API membedakan 4a, 4b, dan 4c (kode HTTP dan isi balikan) mengikuti kontrak API yang belum final. Sampai kontrak itu ada, dipakai API tiruan sesuai `docs/03-api/kebutuhan-api-mobile.md` (`POST /auth/login`, "admin ditolak").
- Isi Beranda Warga dan Daftar Tugas, termasuk perbedaan tindakan antara Petugas Polres dan Petugas Instansi, diatur UC-03 dan UC-08/UC-09 (FR-24). UC-02 hanya menyimpan peran dan membuka layar tujuannya (clarify 2026-11-30).
- Lupa kata sandi (P-11) di luar cakupan UC-02. Keluar (*logout*) masuk cakupan UC-02 lewat halaman Akun (clarify 2026-12-02); sebelumnya tombol Keluar di Beranda Warga diatur UC-04 FR-004b.
- Profil diambil dari endpoint pengguna yang sedang masuk (API web `GET /api/auth/me`); balikan masuk tidak disimpan sebagai profil.
