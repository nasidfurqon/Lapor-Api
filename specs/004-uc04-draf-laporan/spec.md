# Feature Specification: UC-04 · Menyimpan dan mengirim ulang draf laporan

**Feature Branch**: `nasidfurqon/resend-draft` (folder fitur: `specs/004-uc04-draf-laporan`)

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "UC-04 Menyimpan dan mengirim ulang draf laporan. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-04.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-12, FR-13, NFR-03 dan istilah domain model. Fokus: simpan draf saat jaringan tidak tersedia, draf bertahan setelah aplikasi ditutup/HP dinyalakan ulang, kirim ulang dengan nomor unik yang sama, tidak tersimpan dua kali. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard S6, S7 hanya untuk nama layar."

## Use Case UC-04 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-04 |
| **Nama** | Menyimpan dan mengirim ulang draf laporan |
| **Tujuan** | Laporan yang gagal dikirim karena jaringan tidak tersedia tidak hilang: laporan disimpan sebagai draf di perangkat, lalu dapat dikirim ulang oleh Warga tanpa tersimpan dua kali di API (FR-12, FR-13, NFR-03). |
| **Aktor** | Warga |
| **Pemicu** | Pengiriman laporan pada UC-03 gagal karena jaringan tidak tersedia (UC-03 alternatif 9a). |
| **Prasyarat** | Warga sedang mengirim laporan (UC-03) dan jaringan tidak tersedia. UC ini memperluas (`<<extend>>`) UC-03. |
| **Layar storyboard** | S6 Disimpan sebagai Draf, S7 Daftar Draf; dialog S3c Keluar dari Akun di atas S3 Beranda Warga (clarify 2026-11-30; usulan storyboard, diputuskan 2026-12-01). Hasil kirim ulang memakai layar UC-03: S5 Laporan Terkirim, S5b Di Luar Wilayah, S5c Laporan Ganda |
| **Rujukan** | FR-12, FR-13 · NFR-03 · BR-02, BR-04 (lewat UC-03 10a/10b) |
| **Use case terkait** | UC-03 (`<<extend>>` dari langkah 9a; hasil kirim ulang mengikuti langkah 11, 10a, 10b) |

### Alur utama (*sunny day*)

1. Aplikasi mendeteksi pengiriman gagal karena jaringan tidak tersedia.
2. Aplikasi menyimpan laporan sebagai draf di perangkat beserta foto, lokasi, waktu, keterangan, dan nomor unik perangkat.
3. Aplikasi menampilkan layar Disimpan sebagai Draf.
4. Saat jaringan tersedia, warga membuka Daftar Draf dan menekan Kirim ulang.
5. Aplikasi mengirim draf ke API dengan nomor unik yang sama.
6. API menyimpan laporan, atau mengembalikan laporan yang sudah pernah tersimpan dengan nomor unik tersebut.
7. Aplikasi menghapus draf dari perangkat dan menampilkan hasil seperti UC-03 langkah 11.

**Rujukan alur utama** *(dari spec UC-03 yang sudah FIX, bukan perilaku baru)*:

- *Langkah 1:* "jaringan tidak tersedia" pada UC-03 alternatif 9a mencakup perangkat tidak terhubung sebelum mengirim, aplikasi gagal terhubung ke API, atau batas waktu habis tanpa respons (`specs/003-uc03-kirim-laporan/spec.md` rincian 9a).
- *Langkah 2:* "lokasi" adalah koordinat GPS beserta akurasinya (BR-01); "waktu" adalah waktu lapor = waktu foto diambil (UC-03 rincian langkah 5). Nomor unik perangkat adalah nomor yang sama yang dipakai pada kiriman UC-03 yang gagal.
- *Langkah 3 (clarify 2026-11-30):* layar Disimpan sebagai Draf menampilkan "Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia." dengan tombol **Lihat Daftar Draf** (membuka Daftar Draf) dan **Kembali ke Beranda**.
- *Langkah 4 (clarify 2026-11-30):* Daftar Draf dibuka dari tombol Lihat Daftar Draf di layar Disimpan sebagai Draf, atau dari bagian **Draf Laporan** di Beranda Warga (tautan **Lihat Semua** atau mengetuk kartu draf; clarify 2026-12-02). Setiap draf tampil sebagai kartu berisi foto mini, waktu lapor, potongan keterangan (bila ada), dan tombol **Kirim ulang**, terbaru di atas. Bila Warga tidak punya draf, Daftar Draf menampilkan "Tidak ada draf laporan."
- *Langkah 4, Beranda (clarify 2026-12-02):* Beranda Warga menampilkan bagian **Draf Laporan** tepat di bawah bagian Laporan Terakhir (UC-05), menggantikan tombol Draf. Bagian ini berisi paling banyak **3** kartu draf terbaru milik Warga yang sedang masuk (isi kartu sama dengan Daftar Draf: foto mini, waktu lapor, potongan keterangan bila ada, tombol Kirim ulang) dan tautan **Lihat Semua** yang membuka Daftar Draf. Mengetuk kartu di luar tombol Kirim ulang membuka Daftar Draf. Bila Warga tidak punya draf, bagian tetap tampil dengan teks "Tidak ada draf laporan." Isi bagian dimuat ulang dari perangkat setiap Beranda Warga dibuka.
- *Langkah 5 (clarify 2026-11-30; Beranda: clarify 2026-12-02):* Kirim ulang dapat ditekan di Daftar Draf maupun di bagian Draf Laporan Beranda; alurnya sama (langkah 5–7, 5a, 6a, 6b, \*a). Selama kiriman berjalan, tombol Kirim ulang pada draf yang dikirim berubah menjadi "Mengirim…" dan semua tombol Kirim ulang di layar itu nonaktif sampai hasil keluar. Satu draf dikirim dalam satu waktu.
- *Langkah 7:* UC-03 langkah 11 = layar Laporan Terkirim berisi "Laporan terkirim", nomor laporan, status Diterima, dan tombol Kembali ke Beranda (UC-03 rincian langkah 11).
- *Keluar akun (clarify 2026-11-30):* Beranda Warga menyediakan tombol **Keluar**. Menekannya membuka dialog "Keluar dari akun?" dengan tombol **Ya** dan **Tidak**. Ya → sesi (token) dihapus dari perangkat dan layar Masuk terbuka; draf **tidak** dihapus (FR-004a). Tidak → dialog tertutup, Warga tetap di Beranda Warga. Tombol ini menjadi cara keluar akun untuk kriteria draf per akun (US2-5 sampai US2-7).

### Alur alternatif (*rainy day*)

- **2a.** Draf gagal disimpan di perangkat (misalnya memori penuh): aplikasi menampilkan "Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi."; Warga tetap di layar Isi Laporan dengan isian (foto, lokasi, keterangan) utuh, dan layar Disimpan sebagai Draf tidak tampil. *(clarify 2026-11-30)*
- **5a.** Jaringan masih belum tersedia: draf tetap tersimpan dan aplikasi menampilkan pesan.
  *Rincian (clarify 2026-11-30):* "belum tersedia" memakai definisi 9a UC-03: perangkat tidak terhubung, gagal terhubung ke API, atau batas waktu habis tanpa respons. Pesan di layar tempat Kirim ulang ditekan (Daftar Draf, atau bagian Draf Laporan di Beranda; clarify 2026-12-02): "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti."
- **6a.** Hasilnya di luar wilayah atau laporan ganda: aplikasi mengikuti alternatif 10a atau 10b pada UC-03.
  *Rincian (clarify 2026-11-30):* pada 8a maupun 8b, aplikasi menghapus draf dari perangkat (sama seperti langkah 7), lalu menampilkan layar Di Luar Wilayah atau Laporan Ganda.
- **6b.** API menolak isi kiriman (validasi), mengalami galat server, atau memberi respons tak terduga: aplikasi menampilkan pesan "Gagal mengirim laporan, coba lagi" di layar tempat Kirim ulang ditekan (Daftar Draf atau bagian Draf Laporan di Beranda); draf tetap tersimpan tanpa perubahan. *(clarify 2026-11-30; tempat pesan: clarify 2026-12-02; setara UC-03 10c)*
- **\*a.** API menjawab 401 karena sesi kedaluwarsa saat kirim ulang: berlaku alur \*a UC-02 (token dihapus, kembali ke layar Masuk dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali."); draf tetap tersimpan di perangkat. *(clarify 2026-11-30)*

> Kalimat alur utama, alternatif 5a dan 6a, serta pascakondisi sama persis dengan `UC-04.md` v0.7. Alternatif 2a, 6b, dan \*a serta rincian bertanda *clarify* ditambahkan lewat clarify 2026-11-30 (lihat Clarifications). Bagian lain yang tidak dijelaskan teks **tidak ditebak**; semuanya dicatat sebagai *temuan* di `robustness-notes.md` §3.

### Pascakondisi

Draf terkirim tanpa tersimpan dua kali di API.

> Pencegahan simpan ganda berdasarkan nomor unik perangkat dikerjakan API (langkah 6, FR-13, NFR-02). Aplikasi menjamin nomor yang dikirim ulang sama dengan nomor yang tersimpan di draf.

### Aturan bisnis dan kebutuhan

- **FR-12**: Jika jaringan tidak tersedia, aplikasi menyimpan laporan sebagai draf di perangkat beserta nomor unik perangkatnya.
- **FR-13**: Warga dapat melihat draf dan mengirimnya ulang saat jaringan tersedia. Karena memakai nomor unik yang sama, draf yang sudah tersimpan di API tidak tersimpan dua kali.
- **NFR-03**: Draf laporan tetap tersimpan meskipun aplikasi ditutup atau perangkat dinyalakan ulang.
- **BR-01**: Isi draf sama dengan isi laporan: foto, koordinat GPS beserta akurasinya, waktu lapor, dan keterangan opsional ≤ 300 karakter.
- **BR-02, BR-04** *(diperiksa API)*: berlaku pada hasil kirim ulang lewat alternatif 6a (UC-03 10a dan 10b).

## Clarifications

### Session 2026-11-30

- Q: Jika draf yang dikirim ulang berada di luar Kabupaten Sekadau (UC-03 8a) atau digabung sebagai laporan ganda (UC-03 8b), apakah draf dihapus dari perangkat? (T-05) → A: Ya, draf dihapus pada 8a maupun 8b, sama seperti langkah 7.
- Q: Apa isi dan tombol layar Disimpan sebagai Draf (S6), dan dari mana Warga membuka Daftar Draf (S7)? (T-01, T-02) → A: S6 menampilkan "Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia." dengan tombol Lihat Daftar Draf dan Kembali ke Beranda. Beranda Warga menyediakan tombol/kartu Draf yang membuka S7.
- Q: Saat Kirim ulang, bagaimana jika API menolak isi kiriman, galat server, respons tak terduga, atau 401 sesi berakhir? (T-06) → A: Galat validasi/server/tak terduga (6b): pesan "Gagal mengirim laporan, coba lagi" di Daftar Draf, draf tetap. 401 (\*a): alur \*a UC-02, draf tetap tersimpan di perangkat.
- Q: Pesan apa yang tampil pada 5a, dan apakah "belum tersedia" mencakup gagal terhubung dan batas waktu habis seperti 7a UC-03? (T-04) → A: Ya, definisi 7a UC-03 berlaku penuh. Pesan di Daftar Draf: "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti."
- Q: Apa yang terjadi pada draf ketika Warga keluar akun, atau akun Warga lain masuk di perangkat yang sama? (T-09) → A: Draf disimpan per akun: Daftar Draf dan tombol/kartu Draf di Beranda hanya menampilkan draf milik Warga yang sedang masuk. Keluar akun tidak menghapus draf; draf muncul lagi saat pemiliknya masuk kembali.
- Q: Apa yang ditampilkan untuk setiap draf di Daftar Draf (S7), bagaimana urutannya, dan apa yang tampil bila tidak ada draf? (T-03) → A: Kartu berisi foto mini, waktu lapor, potongan keterangan (bila ada), dan tombol Kirim ulang; terbaru di atas. Bila kosong: "Tidak ada draf laporan."
- Q: Selain Kirim ulang, apakah Warga dapat menghapus atau mengubah draf, dan apakah draf dikirim otomatis saat jaringan kembali? (T-08) → A: Tidak. Hanya Kirim ulang manual per draf; tanpa kirim otomatis, hapus, atau ubah draf.
- Q: Apa yang terjadi jika draf gagal disimpan di perangkat, dan apakah ada batas jumlah draf? (T-10) → A: Tanpa batas jumlah draf. Gagal simpan (2a): "Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi."; Warga tetap di layar Isi Laporan dengan isian utuh.
- Q: Apa yang terlihat di Daftar Draf selama kiriman ulang berjalan, dan bolehkah Kirim ulang ditekan lagi sebelum hasil keluar? (T-11) → A: Tombol draf yang dikirim menjadi "Mengirim…" dan semua tombol Kirim ulang nonaktif sampai hasil keluar; satu draf dikirim dalam satu waktu.
- Q: Apakah draf ikut tampil di Riwayat Laporan (S8, UC-05) dengan penanda khusus, atau cukup terpisah di Daftar Draf (S7)? (T-07) → A: Draf ikut tampil di Riwayat Laporan dengan lencana "Draf", tanpa nomor laporan dan status; mengetuk kartu draf membuka Daftar Draf. Diuji penuh saat UC-05.
- Q: Aplikasi tidak punya tombol keluar akun (*logout* di luar cakupan UC-02). Apa arti "keluar akun" di US2-5 sampai US2-7 dan FR-004a? (U1, /speckit-analyze) → A: Tambahkan tombol Keluar di Beranda Warga sebagai bagian UC-04.
- Q: Saat Warga menekan tombol Keluar di Beranda Warga, apakah ada konfirmasi dan apa yang terjadi sesudahnya? → A: Dialog "Keluar dari akun?" dengan tombol Ya / Tidak. Ya → sesi (token) dihapus dari perangkat, layar Masuk terbuka, draf tidak dihapus. Tidak → tetap di Beranda Warga.

### Session 2026-12-01

- Q: Skenario US1-4 meminta Daftar Draf menampilkan koordinat beserta akurasi, padahal kartu draf (T-03) hanya berisi foto mini, waktu lapor, potongan keterangan, dan Kirim ulang. Bagaimana koordinat dan akurasi dibuktikan tersimpan utuh? (T057, /speckit-converge) → A: Kartu tetap sesuai T-03. Foto, waktu lapor, dan keterangan dicek di kartu; koordinat dan akurasi dibuktikan dari kiriman ulang (nilai lintang, bujur, akurasi sama dengan kiriman awal).

### Session 2026-12-02

- Catatan lintas UC (clarify UC-02 2026-12-02; diperbarui 2026-12-12): tombol Keluar Warga dipindah dari Beranda Warga ke halaman Akun, yang kini diatur UC-11 FR-004 dan FR-005 (semula UC-02 FR-014). Perilaku dialog "Keluar dari akun?" dan FR-004a (draf tidak dihapus) tidak berubah; US2-5 sampai US2-9 dijalankan lewat halaman Akun.

- Q: Berapa kartu draf yang tampil di bagian Draf Laporan di Beranda, dan bagaimana Warga membuka Daftar Draf lengkap? → A: Paling banyak 3 draf terbaru; tautan Lihat Semua membuka Daftar Draf.
- Q: Apa yang tampil di Beranda bila Warga tidak punya draf? → A: Bagian Draf Laporan tetap tampil dengan teks "Tidak ada draf laporan."
- Q: Saat Kirim ulang ditekan pada kartu draf di Beranda, apakah alurnya sama dengan di Daftar Draf, dan di mana pesan 5a/6b tampil? → A: Alur sama (langkah 5–7, 5a, 6a, 6b, \*a; "Mengirim…", semua Kirim ulang di Beranda nonaktif, satu kiriman dalam satu waktu); pesan 5a/6b tampil di bagian Draf Laporan di Beranda.
- Q: Apa yang terjadi bila Warga mengetuk kartu draf di Beranda di luar tombol Kirim ulang? → A: Daftar Draf terbuka (sama seperti kartu draf di Riwayat Laporan, FR-012).
- Q: Bagaimana nasib tombol Draf lama di Beranda, dan kapan bagian Draf Laporan dimuat ulang? → A: Tombol Draf dihapus, diganti bagian Draf Laporan; bagian dimuat ulang dari perangkat setiap Beranda Warga dibuka.

### Session 2026-12-12

- Q: Letak tombol Keluar (FR-004b) kini diatur *use case* mana? (pemisahan UC-11 dari UC-02, Code Review and Model Update) → A: UC-11 FR-004 (semula UC-02 FR-014). Perilaku dialog "Keluar dari akun?" dan FR-004a (draf tidak dihapus saat keluar) tetap.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Laporan disimpan sebagai draf saat jaringan tidak tersedia (Priority: P1)

Saat Warga mengirim laporan (UC-03) dan jaringan tidak tersedia, aplikasi menyimpan laporan sebagai draf di perangkat lengkap dengan foto, lokasi, waktu, keterangan, dan nomor unik perangkat, lalu menampilkan layar Disimpan sebagai Draf.

**Why this priority**: FR-12. Tanpa ini laporan dari daerah bersinyal lemah hilang; semua cerita lain bergantung pada adanya draf.

**Independent Test**: Masuk sebagai Warga, buat laporan lengkap, aktifkan mode pesawat, lalu tekan Kirim Laporan. Atau pakai API tiruan yang tidak dapat dijangkau / tidak menjawab sampai batas waktu habis.

**Acceptance Scenarios**:

1. **Given** laporan valid di layar Isi Laporan dan perangkat dalam mode pesawat, **When** Warga menekan Kirim Laporan, **Then** layar Disimpan sebagai Draf tampil dengan "Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia.", tombol Lihat Daftar Draf, dan tombol Kembali ke Beranda. *(langkah 1–3; FR-12; clarify 2026-11-30)*
2. **Given** perangkat terhubung ke jaringan tetapi API tidak dapat dijangkau, **When** Warga menekan Kirim Laporan, **Then** hasilnya sama dengan skenario 1. *(langkah 1; definisi 9a UC-03)*
3. **Given** API tiruan tidak menjawab sampai batas waktu kirim UC-03 habis, **When** Warga menekan Kirim Laporan, **Then** hasilnya sama dengan skenario 1. *(langkah 1; definisi 9a UC-03; kondisi batas waktu)*
4. **Given** draf baru saja tersimpan, **When** draf dibuka di Daftar Draf, **Then** foto, waktu lapor, dan keterangan di kartu draf sama dengan isian laporan yang gagal dikirim; koordinat beserta akurasi dibuktikan saat draf dikirim ulang, yaitu nilai lintang, bujur, dan akurasi yang diterima API sama dengan kiriman awal yang gagal. *(langkah 2; FR-12, BR-01; clarify 2026-12-01)*
5. **Given** keterangan laporan kosong, **When** laporan disimpan sebagai draf, **Then** draf tersimpan dengan keterangan kosong. *(langkah 2; keterangan opsional BR-01)*
6. **Given** keterangan laporan tepat 300 karakter, **When** laporan disimpan sebagai draf, **Then** keterangan di draf tetap 300 karakter, tidak terpotong. *(langkah 2; kondisi batas)*
7. **Given** layar Disimpan sebagai Draf tampil, **When** Warga menekan Lihat Daftar Draf, **Then** Daftar Draf terbuka dan draf yang baru tersimpan ada di dalamnya. *(langkah 3–4; clarify 2026-11-30)*
8. **Given** layar Disimpan sebagai Draf tampil, **When** Warga menekan Kembali ke Beranda, **Then** Beranda Warga tampil. *(langkah 3; clarify 2026-11-30)*
9. **Given** pengiriman UC-03 gagal karena alasan selain jaringan (10a di luar wilayah, 10c galat API, \*a sesi berakhir), **When** Daftar Draf diperiksa, **Then** tidak ada draf baru. *(prasyarat: draf hanya lewat 9a UC-03)*
10. **Given** ruang penyimpanan perangkat penuh sehingga draf tidak dapat disimpan, **When** Warga menekan Kirim Laporan tanpa jaringan, **Then** tampil "Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi.", layar Disimpan sebagai Draf tidak tampil, dan Warga tetap di layar Isi Laporan dengan foto, lokasi, serta keterangan utuh. *(2a; clarify 2026-11-30)*
11. **Given** 2a terjadi, **When** Warga mengosongkan ruang penyimpanan lalu menekan Kirim Laporan lagi tanpa jaringan, **Then** draf tersimpan dan layar Disimpan sebagai Draf tampil. *(2a lalu langkah 2–3; clarify 2026-11-30)*

---

### User Story 2 - Draf bertahan setelah aplikasi ditutup dan perangkat dinyalakan ulang (Priority: P1)

Draf yang sudah tersimpan tetap ada dan isinya utuh meskipun aplikasi ditutup paksa atau perangkat dinyalakan ulang.

**Why this priority**: NFR-03 dan kriteria penerimaan UC-04 yang eksplisit. Warga di lapangan bisa kehabisan baterai sebelum mendapat sinyal.

**Independent Test**: Buat satu draf (US1), tutup paksa aplikasi, buka lagi, periksa Daftar Draf; lalu nyalakan ulang perangkat dan periksa lagi.

**Acceptance Scenarios**:

1. **Given** ada satu draf, **When** aplikasi ditutup paksa lalu dibuka lagi, **Then** Daftar Draf tetap menampilkan draf tersebut dengan isi yang sama. *(NFR-03; kriteria penerimaan UC-04)*
2. **Given** ada satu draf, **When** perangkat dinyalakan ulang lalu aplikasi dibuka, **Then** Daftar Draf tetap menampilkan draf tersebut dengan isi yang sama. *(NFR-03; kriteria penerimaan UC-04)*
3. **Given** draf bertahan setelah perangkat dinyalakan ulang, **When** draf itu dikirim ulang dan log API tiruan diperiksa, **Then** nomor unik perangkat yang diterima sama dengan nomor pada kiriman awal yang gagal. *(NFR-03, FR-13)*
4. **Given** ada dua draf, **When** perangkat dinyalakan ulang, **Then** kedua draf tetap ada (jumlah draf tidak berubah). *(NFR-03; kondisi batas jumlah)*
5. **Given** Warga A memiliki satu draf, **When** Warga A menekan Keluar di Beranda Warga, memilih Ya, lalu masuk kembali, **Then** draf tersebut masih ada di Daftar Draf dengan isi yang sama. *(clarify 2026-11-30, T-09)*
6. **Given** Warga A memiliki satu draf dan Warga B tidak memiliki draf, **When** Warga A keluar (Keluar → Ya) lalu Warga B masuk di perangkat yang sama dan membuka Daftar Draf, **Then** draf milik Warga A tidak tampil. *(clarify 2026-11-30, T-09; privasi)*
7. **Given** skenario 6, **When** Warga B keluar (Keluar → Ya) dan Warga A masuk kembali, **Then** draf milik Warga A tampil lagi dengan isi yang sama. *(clarify 2026-11-30, T-09)*
8. **Given** Warga berada di Beranda Warga, **When** Warga menekan Keluar, **Then** dialog "Keluar dari akun?" tampil dengan tombol Ya dan Tidak. *(clarify 2026-11-30)*
9. **Given** dialog "Keluar dari akun?" tampil, **When** Warga menekan Tidak, **Then** dialog tertutup dan Beranda Warga tetap tampil; Warga masih masuk. *(clarify 2026-11-30)*
10. **Given** dialog "Keluar dari akun?" tampil, **When** Warga menekan Ya, **Then** layar Masuk terbuka; setelah aplikasi ditutup paksa dan dibuka lagi, layar Masuk tetap tampil (sesi sudah dihapus). *(clarify 2026-11-30)*

---

### User Story 3 - Mengirim ulang draf saat jaringan tersedia (Priority: P1)

Saat jaringan tersedia, Warga membuka Daftar Draf dan menekan Kirim ulang. Aplikasi mengirim draf dengan nomor unik yang sama; setelah API menyimpan laporan, draf dihapus dari perangkat dan layar Laporan Terkirim tampil.

**Why this priority**: FR-13; inti nilai UC-04.

**Independent Test**: Buat draf (US1), matikan mode pesawat, buka Daftar Draf, tekan Kirim ulang; periksa layar hasil, Daftar Draf, dan log API tiruan.

**Acceptance Scenarios**:

1. **Given** ada draf dan jaringan tersedia, **When** Warga mengetuk Lihat Semua pada bagian Draf Laporan di Beranda Warga, **Then** Daftar Draf terbuka dan draf tersebut tampil dengan tombol Kirim ulang. *(langkah 4; FR-13; titik masuk: clarify 2026-11-30, 2026-12-02)*
2. **Given** ada draf dengan foto, waktu lapor T, dan keterangan, **When** Daftar Draf dibuka, **Then** kartu draf menampilkan foto mini, waktu lapor T, potongan keterangan, dan tombol Kirim ulang. *(langkah 4; clarify 2026-11-30)*
3. **Given** draf dengan keterangan kosong, **When** Daftar Draf dibuka, **Then** kartu draf tampil tanpa potongan keterangan. *(langkah 4; clarify 2026-11-30)*
4. **Given** dua draf dengan waktu lapor berbeda, **When** Daftar Draf dibuka, **Then** draf dengan waktu lapor terbaru tampil paling atas. *(langkah 4; clarify 2026-11-30)*
5. **Given** Warga tidak punya draf (termasuk setelah draf terakhir terkirim), **When** Daftar Draf dibuka, **Then** tampil "Tidak ada draf laporan." *(langkah 4; clarify 2026-11-30)*
6. **Given** Daftar Draf terbuka dan jaringan tersedia, **When** Warga menekan Kirim ulang, **Then** kiriman yang diterima API memuat foto, koordinat, akurasi, waktu lapor, keterangan, dan nomor unik perangkat yang sama dengan draf. *(langkah 5; FR-13)*
7. **Given** API menyimpan laporan dari draf, **When** jawaban API diterima, **Then** layar Laporan Terkirim tampil dengan "Laporan terkirim", nomor laporan, status Diterima, dan tombol Kembali ke Beranda. *(langkah 6–7; UC-03 langkah 11)*
8. **Given** layar Laporan Terkirim tampil setelah kirim ulang, **When** Warga membuka Daftar Draf lagi, **Then** draf tersebut sudah tidak ada. *(langkah 7)*
9. **Given** ada dua draf dan Warga mengirim ulang salah satunya sampai berhasil, **When** Daftar Draf dibuka, **Then** draf yang lain masih ada dan isinya tidak berubah. *(langkah 7; hanya draf yang terkirim yang dihapus)*
10. **Given** dua draf berasal dari dua laporan berbeda, **When** keduanya dikirim ulang, **Then** API menerima dua nomor unik perangkat yang berbeda dan menyimpan dua laporan. *(langkah 2, 5; nomor unik per laporan)*
11. **Given** ada draf dan jaringan kembali tersedia, **When** Warga membuka aplikasi tanpa menekan Kirim ulang, **Then** draf tidak terkirim (log API tiruan kosong) dan tetap ada di Daftar Draf. *(langkah 4; clarify 2026-11-30, T-08)*
12. **Given** Daftar Draf terbuka, **When** Warga memeriksa kartu draf, **Then** tidak ada tombol hapus maupun ubah draf; satu-satunya tindakan adalah Kirim ulang. *(langkah 4; clarify 2026-11-30, T-08)*
13. **Given** ada dua draf dan Warga menekan Kirim ulang pada draf pertama, **When** kiriman masih berjalan (API tiruan menunda jawaban), **Then** tombol draf pertama menampilkan "Mengirim…" dan tombol Kirim ulang pada kedua draf tidak dapat ditekan. *(langkah 5; clarify 2026-11-30, T-11)*
14. **Given** skenario 9, **When** hasil keluar (misalnya 5a), **Then** tombol Kirim ulang aktif kembali, dan log API tiruan hanya mencatat satu kiriman selama tombol nonaktif. *(langkah 5; clarify 2026-11-30, T-11)*
15. **Given** Warga punya 5 draf, **When** Beranda Warga dibuka, **Then** bagian Draf Laporan tampil di bawah bagian Laporan Terakhir dengan 3 kartu draf terbaru (terbaru di atas) dan tautan Lihat Semua, dan tidak ada tombol Draf terpisah. *(langkah 4; clarify 2026-12-02)*
16. **Given** Warga tidak punya draf, **When** Beranda Warga dibuka, **Then** bagian Draf Laporan tampil dengan "Tidak ada draf laporan." *(langkah 4; clarify 2026-12-02)*
17. **Given** bagian Draf Laporan di Beranda menampilkan sebuah draf, **When** Warga mengetuk kartu itu di luar tombol Kirim ulang, **Then** Daftar Draf terbuka. *(langkah 4; clarify 2026-12-02)*
18. **Given** bagian Draf Laporan di Beranda menampilkan dua draf dan jaringan tersedia, **When** Warga menekan Kirim ulang pada salah satunya, **Then** tombol itu menampilkan "Mengirim…", tombol Kirim ulang draf lain tidak dapat ditekan, dan setelah API menyimpan laporan, layar Laporan Terkirim tampil. *(langkah 5–7; clarify 2026-12-02)*
19. **Given** skenario 18 selesai, **When** Warga menekan Kembali ke Beranda, **Then** bagian Draf Laporan dimuat ulang dan hanya menampilkan draf yang tersisa. *(langkah 7; clarify 2026-12-02)*
20. **Given** perangkat dalam mode pesawat, **When** Warga menekan Kirim ulang di bagian Draf Laporan di Beranda, **Then** "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti." tampil di bagian Draf Laporan dan draf tetap ada. *(5a; clarify 2026-12-02)*

---

### User Story 4 - Draf tidak tersimpan dua kali (Priority: P1)

Bila laporan dengan nomor unik yang sama sudah pernah tersimpan di API (misalnya kiriman awal sebenarnya sampai tetapi jawabannya tidak), kirim ulang tidak membuat laporan kedua; API mengembalikan laporan yang sudah tersimpan.

**Why this priority**: FR-13, pascakondisi UC-04, dan kriteria penerimaan "draf yang dikirim ulang dua kali tidak membuat dua laporan".

**Independent Test**: Atur API tiruan menyimpan laporan tetapi menahan jawabannya sampai batas waktu habis (draf terbentuk), lalu kirim ulang draf itu. Ulangi dengan menekan Kirim ulang dua kali pada draf yang sama.

**Acceptance Scenarios**:

1. **Given** API sudah menyimpan laporan dengan nomor unik X tetapi jawabannya tidak sampai sehingga draf dengan nomor X terbentuk, **When** Warga mengirim ulang draf itu, **Then** API mengembalikan laporan yang sudah tersimpan, layar Laporan Terkirim menampilkan nomor laporan tersebut, dan di API hanya ada **satu** laporan bernomor unik X. *(langkah 6; FR-13; kondisi batas)*
2. **Given** draf dengan nomor unik X, **When** draf itu dikirim ulang dua kali (kiriman pertama tersimpan di API, jawabannya tidak sampai, lalu Kirim ulang ditekan lagi), **Then** di API hanya ada satu laporan bernomor unik X dan nomor laporan yang ditampilkan sama dengan nomor laporan yang tersimpan pertama kali. *(langkah 5–6; kriteria penerimaan UC-04)*
3. **Given** skenario 1 atau 2 selesai, **When** Daftar Draf dibuka, **Then** draf bernomor unik X sudah tidak ada. *(langkah 7; pascakondisi)*

---

### User Story 5 - Jaringan masih belum tersedia saat kirim ulang (Priority: P2)

Bila Warga menekan Kirim ulang tetapi jaringan masih belum tersedia, draf tetap tersimpan dan aplikasi menampilkan pesan.

**Why this priority**: Alternatif 5a. Melindungi draf dari terhapus saat sinyal masih buruk.

**Independent Test**: Buat draf, biarkan mode pesawat aktif, buka Daftar Draf, tekan Kirim ulang.

**Acceptance Scenarios**:

1. **Given** ada draf dan perangkat dalam mode pesawat, **When** Warga menekan Kirim ulang, **Then** Daftar Draf menampilkan "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti." dan draf tetap ada dengan isi yang sama. *(5a; clarify 2026-11-30)*
2. **Given** perangkat terhubung tetapi API tidak dapat dijangkau, atau API tiruan tidak menjawab sampai batas waktu habis, **When** Warga menekan Kirim ulang, **Then** hasilnya sama dengan skenario 1, bukan pesan 6b. *(5a; definisi 9a UC-03; clarify 2026-11-30)*
3. **Given** 5a terjadi, **When** log API tiruan diperiksa, **Then** tidak ada laporan yang tersimpan dari draf tersebut. *(5a)*
4. **Given** 5a sudah terjadi, **When** jaringan tersedia lalu Warga menekan Kirim ulang lagi, **Then** hasilnya sama dengan US3 skenario 3 dan nomor unik perangkat yang dikirim tetap sama. *(5a lalu langkah 5–7; FR-13)*
5. **Given** 5a sudah terjadi, **When** aplikasi ditutup paksa lalu dibuka lagi, **Then** draf tetap ada. *(5a, NFR-03)*

---

### User Story 6 - Hasil kirim ulang di luar wilayah atau laporan ganda (Priority: P2)

Bila API menilai draf yang dikirim ulang berada di luar Kabupaten Sekadau atau merupakan laporan ganda, aplikasi mengikuti alternatif 10a atau 10b UC-03.

**Why this priority**: Alternatif 6a; BR-02 dan BR-04 tetap berlaku pada laporan yang tertunda.

**Independent Test**: Atur API tiruan menjawab kirim ulang dengan "di luar wilayah", lalu dengan "laporan ganda".

**Acceptance Scenarios**:

1. **Given** API menolak draf karena lokasinya di luar Kabupaten Sekadau, **When** Warga menekan Kirim ulang, **Then** layar Di Luar Wilayah tampil seperti UC-03 10a: "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110.", tombol Telepon 110, dan tombol Kembali ke Beranda. *(6a → UC-03 10a)*
2. **Given** layar Di Luar Wilayah tampil setelah kirim ulang, **When** daftar laporan Warga di API diperiksa, **Then** laporan tersebut tidak tersimpan. *(6a → UC-03 10a; BR-02)*
3. **Given** API mengaitkan draf sebagai laporan ganda, **When** Warga menekan Kirim ulang, **Then** layar Laporan Ganda tampil seperti UC-03 10b: "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama.", nomor laporan Warga, nomor laporan utama, status yang diikuti, dan tombol Kembali ke Beranda. *(6a → UC-03 10b; BR-04)*
4. **Given** layar Di Luar Wilayah tampil setelah kirim ulang (skenario 1), **When** Daftar Draf dibuka, **Then** draf tersebut sudah tidak ada. *(6a → 8a; clarify 2026-11-30)*
5. **Given** layar Laporan Ganda tampil setelah kirim ulang (skenario 3), **When** Daftar Draf dibuka, **Then** draf tersebut sudah tidak ada. *(6a → 8b; clarify 2026-11-30)*
6. **Given** ada dua draf dan salah satunya berakhir di 8a atau 8b, **When** Daftar Draf dibuka, **Then** draf yang lain masih ada dan isinya tidak berubah. *(6a; clarify 2026-11-30)*

---

### User Story 6b - Kirim ulang ditolak API atau sesi berakhir (Priority: P3)

Jika API menolak isi kiriman, galat server, atau menjawab di luar dugaan, aplikasi menampilkan pesan umum dan draf tetap tersimpan. Jika sesi sudah berakhir (401), berlaku alur \*a UC-02 dan draf tetap tersimpan.

**Why this priority**: Melengkapi jalur galat agar draf tidak hilang; hasil clarify 2026-11-30.

**Independent Test**: API tiruan diatur menjawab kirim ulang dengan galat validasi, lalu galat server, lalu 401.

**Acceptance Scenarios**:

1. **Given** API tiruan menolak kiriman dengan galat validasi, **When** Warga menekan Kirim ulang, **Then** pesan "Gagal mengirim laporan, coba lagi" tampil di Daftar Draf dan draf tetap ada dengan isi yang sama. *(6b)*
2. **Given** API tiruan menjawab galat server, **When** Warga menekan Kirim ulang, **Then** hasilnya sama dengan skenario 1. *(6b)*
3. **Given** pesan 6b tampil, **When** API kini menyimpan laporan dan Warga menekan Kirim ulang lagi, **Then** layar Laporan Terkirim tampil, draf terhapus, dan nomor unik perangkat yang dikirim sama dengan kiriman sebelumnya. *(6b lalu langkah 5–7; FR-13)*
4. **Given** sesi Warga kedaluwarsa, **When** Warga menekan Kirim ulang dan API menjawab 401, **Then** layar Masuk terbuka dengan "Sesi Anda telah berakhir. Silakan masuk kembali." *(\*a; UC-02)*
5. **Given** \*a terjadi, **When** Warga masuk kembali dengan akun yang sama dan membuka Daftar Draf, **Then** draf tersebut masih ada dengan isi yang sama. *(\*a; clarify 2026-11-30)*

---

### User Story 7 - Draf dibedakan dari laporan terkirim (Priority: P3)

Di layar Riwayat Laporan (S8), draf ikut tampil dengan lencana "Draf", tanpa nomor laporan dan status, sehingga dibedakan dari laporan terkirim. Mengetuk kartu draf membuka Daftar Draf. *(clarify 2026-11-30)*

**Why this priority**: Kriteria penerimaan UC-04 yang eksplisit, tetapi layar Riwayat Laporan (S8) dibangun di UC-05, sehingga pengujian penuhnya bergantung pada UC-05.

**Independent Test**: Miliki satu laporan terkirim dan satu draf, lalu buka Riwayat Laporan (setelah UC-05 tersedia).

**Acceptance Scenarios**:

1. **Given** Warga memiliki satu laporan terkirim dan satu draf, **When** Riwayat Laporan dibuka, **Then** kartu draf menampilkan lencana "Draf" tanpa nomor laporan `LA-xxxx` maupun status penanganan, sedangkan kartu laporan terkirim menampilkan nomor laporan dan status. *(kriteria penerimaan UC-04; clarify 2026-11-30)*
2. **Given** kartu draf tampil di Riwayat Laporan, **When** Warga mengetuknya, **Then** Daftar Draf terbuka. *(clarify 2026-11-30)*
3. **Given** draf terkirim lewat langkah 7, **When** Riwayat Laporan dibuka lagi, **Then** kartu berlencana "Draf" untuk draf itu sudah tidak ada. *(langkah 7; clarify 2026-11-30)*

---

### Edge Cases

- **Definisi jaringan tidak tersedia:** mengikuti UC-03 9a (tidak terhubung, gagal terhubung, batas waktu habis), baik saat menyimpan draf (langkah 1) maupun saat kirim ulang (5a; clarify 2026-11-30). Batas waktu habis saat kirim ulang aman karena kiriman berikutnya memakai nomor unik yang sama (US4).
- **Kiriman awal sebenarnya sampai:** batas waktu habis padahal API sudah menyimpan; draf tetap terbentuk, dan kirim ulang mengembalikan laporan yang sama (US4-1). Ini kondisi batas utama FR-13.
- **Kirim ulang dua kali:** hanya satu laporan di API (US4-2). Selama kiriman berjalan, Kirim ulang tidak dapat ditekan lagi (US3-13, US3-14; clarify 2026-11-30), jadi kirim ulang dua kali hanya terjadi setelah hasil sebelumnya keluar.
- **Nomor unik tidak berubah:** setelah aplikasi ditutup, perangkat dinyalakan ulang, atau 5a berulang kali, nomor yang dikirim tetap sama (US2-3, US5-3).
- **Lebih dari satu draf:** setiap draf punya nomor unik sendiri; menghapus satu draf yang terkirim tidak mengubah draf lain (US3-9, US3-10). Jumlah draf tidak dibatasi (clarify 2026-11-30).
- **Batas keterangan:** keterangan 0 dan 300 karakter tersimpan utuh di draf (US1-5, US1-6). Keterangan > 300 tidak pernah sampai ke draf karena ditolak lebih dulu di UC-03 8a.
- **Draf gagal disimpan:** laporan tidak hilang; Warga tetap di Isi Laporan dengan isian utuh dan dapat mencoba lagi (US1-10, US1-11; clarify 2026-11-30).
- **Draf hanya dari 9a:** pembatalan (UC-03 4b, 6a), di luar wilayah (10a), galat API (10c), dan sesi berakhir (\*a) tidak membuat draf (US1-7).
- **Aplikasi tidak menentukan wilayah atau laporan ganda:** hasil 6a diambil dari API (NFR-02).
- **Draf pada 6a dihapus:** di luar wilayah (8a) maupun laporan ganda (8b) menghapus draf, sehingga draf yang ditolak wilayah tidak dapat dikirim ulang terus (US6-4, US6-5; clarify 2026-11-30).
- **Galat lain saat kirim ulang tidak menghapus draf:** 6b (validasi/server/tak terduga) dan \*a (401) mempertahankan draf; hanya langkah 7 dan 6a yang menghapus (US6b; clarify 2026-11-30).
- **Draf per akun:** keluar akun (tombol Keluar → Ya, atau sesi berakhir \*a) tidak menghapus draf; akun lain di perangkat yang sama tidak melihatnya (US2-5 sampai US2-7; clarify 2026-11-30).
- **Daftar Draf kosong:** menampilkan "Tidak ada draf laporan.", termasuk setelah draf terakhir terkirim atau dihapus pada 6a (US3-5; clarify 2026-11-30). Bagian Draf Laporan di Beranda menampilkan teks yang sama (US3-16; clarify 2026-12-02).
- **Draf lebih dari 3:** Beranda hanya menampilkan 3 draf terbaru; sisanya dapat dibuka lewat Lihat Semua (US3-15; clarify 2026-12-02).
- **Hanya kirim ulang manual:** draf tidak dikirim otomatis saat jaringan kembali, dan Warga tidak dapat menghapus atau mengubah draf. Draf hanya hilang lewat langkah 7 atau 6a (clarify 2026-11-30).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Saat pengiriman laporan UC-03 gagal karena jaringan tidak tersedia (UC-03 9a: tidak terhubung, gagal terhubung ke API, atau batas waktu habis), aplikasi MUST menjalankan UC-04. *(langkah 1)*
- **FR-002**: Aplikasi MUST menyimpan laporan sebagai draf di perangkat berisi foto, lokasi (koordinat dan akurasi), waktu lapor, keterangan, dan nomor unik perangkat yang sama dengan kiriman yang gagal. *(langkah 2; FR-12, BR-01)*
- **FR-002a**: Jika draf gagal disimpan di perangkat, aplikasi MUST menampilkan "Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi.", MUST NOT menampilkan layar Disimpan sebagai Draf, dan MUST mempertahankan Warga di layar Isi Laporan dengan isian utuh. Aplikasi MUST NOT membatasi jumlah draf. *(2a; clarify 2026-11-30, T-10)*
- **FR-003**: Setelah draf tersimpan, aplikasi MUST menampilkan layar Disimpan sebagai Draf berisi "Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia.", tombol Lihat Daftar Draf (membuka Daftar Draf), dan tombol Kembali ke Beranda. *(langkah 3; clarify 2026-11-30)*
- **FR-004**: Draf MUST tetap tersimpan, dengan isi dan nomor unik yang sama, setelah aplikasi ditutup (termasuk ditutup paksa) dan setelah perangkat dinyalakan ulang. *(NFR-03)*
- **FR-004a**: Draf MUST disimpan per akun Warga. Daftar Draf dan bagian Draf Laporan di Beranda Warga MUST hanya menampilkan draf milik Warga yang sedang masuk. Keluar akun (tombol Keluar → Ya, FR-004b; atau sesi berakhir, \*a) MUST NOT menghapus draf; draf MUST tampil lagi saat pemiliknya masuk kembali. *(clarify 2026-11-30, T-09; domain model Warga 1 — 0..* Draf Laporan)*
- **FR-004b**: *(letak tombol dipindah ke halaman Akun oleh UC-02 FR-014, clarify 2026-12-02; sejak 2026-12-12 diatur UC-11 FR-004; perilaku dialog tetap)* Beranda Warga MUST menyediakan tombol Keluar. Menekannya MUST menampilkan dialog "Keluar dari akun?" dengan tombol Ya dan Tidak. Ya MUST menghapus sesi (token) dari perangkat dan membuka layar Masuk, tanpa menghapus draf; Tidak MUST menutup dialog dan tetap di Beranda Warga. *(clarify 2026-11-30, temuan analyze U1)*
- **FR-005**: Aplikasi MUST menyediakan layar Daftar Draf yang menampilkan draf milik Warga yang sedang masuk, masing-masing sebagai kartu berisi foto mini, waktu lapor, potongan keterangan (bila ada), dan tombol Kirim ulang, diurutkan dari waktu lapor terbaru. Bila tidak ada draf, layar MUST menampilkan "Tidak ada draf laporan." Daftar Draf MUST dapat dibuka dari tombol Lihat Daftar Draf (layar Disimpan sebagai Draf) dan dari bagian Draf Laporan di Beranda Warga (tautan Lihat Semua atau ketukan kartu, FR-005b). *(langkah 4; FR-13; titik masuk dan isi kartu: clarify 2026-11-30, 2026-12-02)*
- **FR-005b**: Beranda Warga MUST menampilkan bagian Draf Laporan tepat di bawah bagian Laporan Terakhir (UC-05), berisi paling banyak 3 kartu draf terbaru milik Warga yang sedang masuk (isi kartu sama dengan FR-005, termasuk tombol Kirim ulang) dan tautan Lihat Semua yang membuka Daftar Draf. Mengetuk kartu di luar tombol Kirim ulang MUST membuka Daftar Draf. Bila tidak ada draf, bagian MUST tetap tampil dengan "Tidak ada draf laporan." Isi bagian MUST dimuat ulang dari perangkat setiap Beranda Warga dibuka. Beranda MUST NOT lagi menampilkan tombol Draf terpisah. *(langkah 4; clarify 2026-12-02)*
- **FR-005a**: Draf MUST hanya dikirim ulang ketika Warga menekan Kirim ulang pada draf tersebut. Aplikasi MUST NOT mengirim draf secara otomatis, dan MUST NOT menyediakan tombol hapus atau ubah draf. *(clarify 2026-11-30, T-08; teks UC-04 langkah 4)*
- **FR-006**: Saat Kirim ulang ditekan, aplikasi MUST mengirim isi draf ke API dengan nomor unik perangkat yang tersimpan di draf, tanpa membuat nomor baru. *(langkah 5; FR-13)*
- **FR-006a**: Kirim ulang dari bagian Draf Laporan di Beranda MUST mengikuti alur yang sama dengan Daftar Draf (FR-006 sampai FR-010b). Selama kiriman ulang berjalan, aplikasi MUST menampilkan "Mengirim…" pada tombol draf yang dikirim dan MUST menonaktifkan semua tombol Kirim ulang di layar tempat kiriman dimulai sampai hasil keluar; hanya satu draf MUST dikirim dalam satu waktu. *(langkah 5; clarify 2026-11-30, T-11; Beranda: clarify 2026-12-02)*
- **FR-007**: Jika API menyimpan laporan atau mengembalikan laporan yang sudah pernah tersimpan dengan nomor unik tersebut, aplikasi MUST menghapus draf itu dari perangkat dan MUST menampilkan layar Laporan Terkirim seperti UC-03 langkah 11 dengan nomor laporan dan status dari jawaban API. *(langkah 6–7)*
- **FR-008**: Penghapusan pada FR-007 MUST hanya mengenai draf yang dikirim ulang; draf lain MUST tidak berubah. *(langkah 7)*
- **FR-009**: Jika jaringan masih belum tersedia saat Kirim ulang (perangkat tidak terhubung, gagal terhubung ke API, atau batas waktu habis tanpa respons), aplikasi MUST tetap menyimpan draf tanpa perubahan dan MUST menampilkan "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti." di layar tempat Kirim ulang ditekan (Daftar Draf atau bagian Draf Laporan di Beranda). *(5a; clarify 2026-11-30, 2026-12-02)*
- **FR-010**: Jika API menolak draf karena di luar wilayah, aplikasi MUST menampilkan layar Di Luar Wilayah seperti UC-03 10a; jika API mengaitkannya sebagai laporan ganda, aplikasi MUST menampilkan layar Laporan Ganda seperti UC-03 10b. Pada kedua hasil itu aplikasi MUST menghapus draf yang dikirim ulang (hanya draf itu, seperti FR-008). *(6a; BR-02, BR-04; penghapusan: clarify 2026-11-30)*
- **FR-010a**: Jika API menolak isi kiriman ulang (validasi), mengalami galat server, atau memberi respons tak terduga, aplikasi MUST menampilkan "Gagal mengirim laporan, coba lagi" di layar tempat Kirim ulang ditekan (Daftar Draf atau bagian Draf Laporan di Beranda) dan MUST mempertahankan draf tanpa perubahan. *(6b; clarify 2026-11-30, 2026-12-02)*
- **FR-010b**: Jika API menjawab 401 saat kirim ulang, aplikasi MUST menjalankan alur \*a UC-02 dan MUST mempertahankan draf di perangkat. *(\*a; clarify 2026-11-30)*
- **FR-011**: Aplikasi MUST NOT menentukan sendiri wilayah Sekadau, jarak 50 m, maupun apakah laporan sudah pernah tersimpan; ketiganya MUST diambil dari jawaban API. *(NFR-02; CLAUDE.md §1)*
- **FR-012**: Di layar Riwayat Laporan (S8), draf milik Warga yang sedang masuk MUST tampil dengan lencana "Draf", tanpa nomor laporan dan status penanganan; mengetuk kartu draf MUST membuka Daftar Draf. *(kriteria penerimaan UC-04; clarify 2026-11-30, T-07; layar S8 dibangun di UC-05)*
- **FR-013**: Aplikasi MUST NOT membuat draf dari kegagalan selain jaringan tidak tersedia (UC-03 4b, 6a, 10a, 10c, \*a). *(prasyarat UC-04)*
- **FR-014**: Nomor HP dan token MUST NOT ditulis ke log, termasuk saat menyimpan dan mengirim ulang draf. *(CLAUDE.md §6.9; batasan, bukan perilaku baru)*
- **FR-015**: Teks antarmuka MUST berbahasa Indonesia; label status mengikuti `docs/design.md` §2.3. *(NFR-08)*

### Key Entities *(include if feature involves data)*

- **Warga** (*domain model*): pemilik draf ("Warga 1 — 0..* Draf Laporan : menyimpan"). Draf hanya tampil bagi pemiliknya yang sedang masuk (clarify 2026-11-30).
- **Draf Laporan** (*domain model*): laporan yang tersimpan di perangkat karena belum dapat dikirim. Berisi foto, lokasi beserta akurasi, waktu lapor, keterangan, dan nomor unik perangkat. Bertahan setelah aplikasi ditutup dan perangkat dinyalakan ulang; dihapus setelah terkirim ("Draf Laporan ..> Laporan : dikirim menjadi").
- **Laporan** (*domain model*): hasil draf yang terkirim; memiliki nomor laporan (`LA-xxxx`) dari API. Nomor unik perangkat menjadi kunci agar tidak tersimpan dua kali.
- **Foto**, **Lokasi** (*domain model*): isi draf, sama dengan isi laporan UC-03.
- **Kejadian**, **Status Penanganan** (*domain model*): ditampilkan pada hasil kirim ulang (status Diterima, atau status kejadian yang diikuti laporan ganda).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1–US6b lulus di perangkat Android fisik; US7 lulus pada BBT UC-05 (layar Riwayat Laporan dibangun di UC-05).
- **SC-002**: 0 laporan hilang: pada 100% percobaan pengiriman tanpa jaringan, draf terbentuk dengan isi yang sama dengan isian laporan.
- **SC-003**: 100% draf masih ada dengan isi utuh setelah aplikasi ditutup paksa dan setelah perangkat dinyalakan ulang.
- **SC-004**: Pada 100% percobaan kirim ulang ganda (dua kali kirim, atau kiriman awal sampai tetapi jawabannya hilang), API hanya menyimpan satu laporan per nomor unik perangkat.
- **SC-005**: Warga dapat mengirim ulang draf dari Daftar Draf sampai layar Laporan Terkirim tanpa mengisi ulang foto, lokasi, atau keterangan.

## Assumptions

- Sumber perilaku adalah teks `UC-04.md` v0.7 ditambah perilaku UC-03 yang sudah FIX dan dirujuk langsung oleh teks UC-04 (9a, langkah 11, 10a, 10b), ditambah jawaban clarify sesi 2026-11-30. Hal yang tidak diatur dicatat sebagai temuan di `robustness-notes.md`, bukan diasumsikan di sini (CLAUDE.md §6.2).
- Nama layar S6 "Disimpan sebagai Draf" dan S7 "Daftar Draf" diambil dari storyboard. Isi dan tombol S6 serta titik masuk S7 ditetapkan lewat clarify 2026-11-30. Isi kartu draf, urutan, dan keadaan kosong S7 juga ditetapkan lewat clarify 2026-11-30. Bagian Draf Laporan di Beranda Warga (FR-005b, clarify 2026-12-02) perlu ditambahkan ke storyboard S3, di bawah Laporan Terakhir.
- Nomor unik perangkat dibuat di UC-03 (design-notes UC-03, keputusan T-08: dibuat sekali per laporan) dan dipakai ulang tanpa diubah oleh UC-04.
- Pengenalan laporan yang sudah pernah tersimpan berdasarkan nomor unik perangkat dikerjakan API (FR-13, `docs/03-api/kebutuhan-api-mobile.md`, katalog Bagian 7 butir 10). Sampai kontrak final ada, dipakai API tiruan yang dapat diatur menyimpan laporan tetapi menahan jawabannya.
- Layar Riwayat Laporan (S8) dibangun di UC-05. Penampilan draf di S8 (FR-012, US7) diputuskan di UC-04 lewat clarify 2026-11-30, tetapi diuji penuh pada BBT UC-05; lencana mengikuti varian "Draf (lokal)" di `docs/design.md`. Spec UC-05 nantinya harus merujuk FR-012 ini.
- Draf disimpan di perangkat yang sama tempat laporan dibuat; sinkronisasi antarperangkat tidak termasuk cakupan.
- Tombol Keluar (FR-004b) ditambahkan di UC-04 atas keputusan peneliti (clarify 2026-11-30), walaupun *logout* semula di luar cakupan UC-02. Pengosongan sesi memakai penyimpanan aman yang sama dengan UC-02.
