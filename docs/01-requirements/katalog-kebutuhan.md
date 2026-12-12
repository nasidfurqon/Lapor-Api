# Artefak Kebutuhan Aplikasi Mobile Lapor Api (Tahap 0 dan Tahap 1A)

> **Status:** draf untuk ditinjau peneliti, disepakati dengan tim web, lalu dibawa ke *Requirements Review* (Milestone 1) bersama perwakilan Polres Sekadau.
> **Versi:** 0.7 (28 November 2026). Perubahan dari v0.6:
> - **Semua admin ada di aplikasi web**, yaitu Admin Polres dan Admin Polsek (sebelumnya Operator Polsek). Aplikasi *mobile* hanya untuk **Warga, Petugas Polres, dan Petugas Instansi**.
> - **Personel Polsek** memakai akun dengan role Petugas Instansi.
> - Status baru: **Received → Verified → Assigned → In Progress → Resolved → Closed**, atau **Rejected**.
> - Ada **prioritas** (Darurat / Tidak Darurat) yang ditetapkan Admin Polsek.
> - Warga menutup laporan dengan menyatakan pemadaman selesai; tanpa konfirmasi selama 3 hari, laporan ditutup otomatis.
> - Petugas Instansi tidak memiliki tombol konfirmasi.
> - Laporan tidak dibuka ulang.
> - BPMN *to-be* mengikuti `Diagram_Bab_III_Lapor_Api_v12.drawio`.
>
> Riwayat versi sebelumnya: v0.6 mengembalikan Operator Polsek; v0.5 menetapkan aktor dan mengganti Pelapor menjadi Warga; v0.4 mengganti Komandan Polres menjadi Petugas Polres; v0.3 menyerap *requirement* tim web.
>
> **Acuan tim web:** dokumen project `claude/requirements-web-api-tim-web.md`. Kode *requirement* tim web ditulis dengan awalan **W-** (misalnya W-FR-11) agar tidak tertukar dengan kode *mobile*.

**Kode sumber kebutuhan:**

| Kode | Sumber |
|---|---|
| W | Wawancara dengan Kapolres Sekadau, 17 November 2026 (komunikasi pribadi) |
| B | BPMN *to-be* (Gambar 3.5, v12) |
| S | Model status penanganan (Gambar 3.1) |
| RL | Ruang lingkup penelitian (Bab I subbab 1.5) |
| TW | *Requirement* tim web (draft 1) |
| D | Keputusan peneliti, 24–28 November 2026, **perlu dikonfirmasi pada M1** |
| U | Usulan peneliti, **perlu dikonfirmasi pada M1** |

---

## 1. Hasil Analisis Kebutuhan (Tahap 0)

### 1.1 Masalah pada proses saat ini (*as-is*)

1. Informasi kebakaran masuk melalui dua jalur: *hotspot* SiPongi dan laporan masyarakat lewat Call Center 110 atau media lain. Kedua jalur bergantung pada verifikasi manual (W).
2. Laporan tidak disertai foto dan koordinat GPS, sehingga petugas harus menelepon kepala desa, kepala dusun, atau warga untuk memastikan lokasi (W).
3. Lokasi di pedalaman Sekadau sering jauh dan sinyalnya terbatas (W).
4. Warga tidak mendapat kabar tindak lanjut setelah melapor (BPMN *as-is*).
5. Satu titik api bisa dilaporkan banyak warga, tetapi belum ada pengelompokan laporan ganda (W).

### 1.2 Aktor

| Aktor | Jenis | Peran terhadap aplikasi *mobile* |
|---|---|---|
| Warga | Utama | Masyarakat yang memiliki akun. Mendaftar, mengirim laporan, menyimpan draf, memantau status, menyatakan pemadaman selesai, dan menghubungi 110 |
| Petugas Polres | Utama (turunan Petugas) | Personel Polres yang ditugaskan Admin Polres. Menuju lokasi dengan panduan peta, lalu menjadi **satu-satunya pengguna *mobile* yang mengubah status penanganan** (In Progress dan Resolved) |
| Petugas Instansi | Utama (turunan Petugas) | Petugas dari Damkar, BPBD, Manggala Agni, DLH, TNI, **dan personel Polsek**. Akunnya dibuat Admin. Menerima notifikasi penugasan, disposisi, atau penarikan, lalu melihat detail dan lokasi kejadian. **Tidak mengubah status dan tidak memiliki tombol konfirmasi.** |
| Admin Polres | Di luar sistem *mobile* (aplikasi web) | Memverifikasi atau menolak laporan dengan mempertimbangkan prioritas, mendisposisikan kejadian ke seluruh instansi, menugaskan Petugas Polres, dan membuat akun petugas |
| Admin Polsek | Di luar sistem *mobile* (aplikasi web) | Admin Polsek wilayah kejadian. Menerima laporan baru bersamaan dengan Admin Polres, menetapkan prioritas, menugaskan personel Polsek pada kejadian darurat, dan menariknya jika laporan ditolak |
| Layanan API Lapor Api | Sistem eksternal | Menyimpan akun dan laporan, memeriksa wilayah Sekadau, menentukan Polsek, mengelompokkan laporan ganda (≤ 50 m), menyimpan status, menutup laporan otomatis setelah 3 hari, dan mengirim notifikasi |

### 1.3 Aturan bisnis

| Kode | Aturan | Sumber |
|---|---|---|
| BR-01 | Laporan berisi foto, koordinat GPS perangkat beserta akurasinya, waktu lapor, dan keterangan opsional paling banyak 300 karakter. Warga tidak memilih kategori kejadian. | W, RL, TW (W-FR-05) |
| BR-02 | Laporan hanya diterima jika lokasinya berada di Kabupaten Sekadau. Laporan di luar wilayah ditolak dengan arahan untuk menghubungi 110. | TW (W-FR-07) |
| BR-03 | Polsek wilayah ditentukan otomatis oleh API dari kecamatan lokasi laporan. Laporan baru dikirim bersamaan kepada Admin Polres dan Admin Polsek wilayah tersebut. | W, B, TW (W-FR-10, W-FR-14) |
| BR-04 | Laporan yang berjarak paling jauh 50 meter dari laporan utama suatu kejadian yang tiketnya masih terbuka dikaitkan sebagai laporan ganda, berapa pun umur tiket. Laporan ganda tidak membuat kejadian baru, tidak memicu notifikasi baru kepada petugas, dan statusnya mengikuti laporan utama. | W, RL, TW (W-FR-11) |
| BR-05 | Tahapan status pada alur normal: **Received → Verified → Assigned → In Progress → Resolved → Closed**. Kejadian yang tidak valid berstatus **Rejected** (hanya dari Received). Status hanya maju satu tahap. | B, S, D |
| BR-06 | Pihak yang mengubah status: Received oleh sistem; Verified dan Rejected oleh Admin Polres; Assigned oleh Admin Polres saat menugaskan Petugas Polres; In Progress (saat tiba di lokasi) dan Resolved (saat pemadaman selesai) **hanya oleh Petugas Polres** yang ditugaskan; Closed oleh Warga pelapor atau otomatis oleh sistem. Admin Polsek dan Petugas Instansi tidak mengubah status. | B, D |
| BR-07 | **Closed** dan **Rejected** adalah status akhir dan menutup tiket kejadian. Resolved belum menutup tiket. | B, D |
| BR-08 | Saat status Received, Admin Polsek menetapkan **prioritas Darurat atau Tidak Darurat**. Prioritas tidak mengubah status dan menjadi bahan pertimbangan Admin Polres saat verifikasi. | B, D |
| BR-09 | Status penanganan melekat pada kejadian (tiket). Semua pelapor dalam satu kejadian melihat status yang sama. | D, TW (W-FR-11) |
| BR-10 | Jika prioritas Darurat, Admin Polsek dapat menugaskan personel Polsek ke lokasi sebelum verifikasi. Jika laporan kemudian ditolak, personel Polsek ditarik. Jika laporan diverifikasi, personel Polsek ikut memadamkan api bersama Petugas Polres dan instansi; yang belum di lokasi menuju lokasi. | W, B, D |
| BR-11 | Setelah Verified, Admin Polres **selalu** mendisposisikan kejadian kepada **seluruh Petugas Instansi** (termasuk personel Polsek) dan menugaskan Petugas Polres sehingga status menjadi Assigned. | B, D |
| BR-12 | Warga wajib memiliki akun. Pendaftaran berisi nama, nomor HP, alamat, dan kata sandi (minimal 8 karakter), tanpa OTP. Warga masuk dengan nomor HP dan kata sandi. | D, TW (W-NFR-02) |
| BR-13 | Penolakan disertai alasan dari daftar baku (pembakaran sampah atau terkendali, lokasi tidak sesuai, foto tidak jelas atau bukan kebakaran, laporan iseng, lainnya). Alasan ditampilkan kepada pelapor. | TW (W-FR-23, W-FR-16) |
| BR-14 | Aplikasi tidak menampilkan posisi personel secara *real-time* kepada masyarakat. Warga hanya melihat nama petugas yang menangani. | RL, TW (W-FR-16) |
| BR-15 | Laporan, termasuk yang ditolak, dan riwayat status tidak dihapus. | TW (W-NFR-09) |
| BR-16 | Setelah Resolved, Warga pelapor dapat menyatakan pemadaman selesai sehingga status menjadi Closed. Jika dalam **3 hari** tidak ada konfirmasi, sistem mengubah status menjadi Closed secara otomatis. | B, D |
| BR-17 | Laporan yang sudah Resolved atau Closed tidak dibuka ulang. Jika api menyala lagi, warga membuat laporan baru. | B, D |
| BR-18 | Petugas Instansi tidak memiliki tindakan konfirmasi (misalnya "menuju lokasi" atau "sudah di lokasi") pada versi ini. | D |

---

## 2. Katalog Kebutuhan Fungsional (FR)

| Kode | Kebutuhan | Sumber | *Use case* |
|---|---|---|---|
| FR-01 | Warga dapat mendaftar dengan mengisi nama, nomor HP, alamat, dan kata sandi minimal 8 karakter. | D (BR-12) | UC-01 |
| FR-02 | Aplikasi menampilkan pesan kesalahan jika data wajib kosong, kata sandi kurang dari 8 karakter, atau nomor HP sudah terdaftar. | TW (W-FR-01) | UC-01 |
| FR-03 | Pengguna dapat masuk dengan nomor HP dan kata sandi. Aplikasi menampilkan pesan jika akun dinonaktifkan, sesi sudah kedaluwarsa, atau akun berperan admin (admin memakai aplikasi web). | D, TW (W-FR-03) | UC-02 |
| FR-04 | Aplikasi menampilkan menu sesuai peran pengguna (Warga, Petugas Polres, atau Petugas Instansi). | RL, D | UC-02 |
| FR-05 | Warga dapat mengambil foto kejadian langsung dari kamera perangkat. | W, RL | UC-03 |
| FR-06 | Aplikasi mengambil koordinat GPS beserta akurasinya secara otomatis saat laporan dibuat, tanpa pengisian lokasi manual. | W, RL, TW (W-FR-05) | UC-03 |
| FR-07 | Warga dapat menuliskan keterangan opsional paling banyak 300 karakter, tanpa memilih kategori. | TW (W-FR-05, W-FR-06) | UC-03 |
| FR-08 | Aplikasi memeriksa adanya foto dan panjang keterangan sebelum laporan dikirim. | U, TW (W-FR-06) | UC-03 |
| FR-09 | Aplikasi mengirim laporan beserta nomor unik perangkat ke layanan API. Setelah tersimpan, aplikasi menampilkan nomor laporan dan status Received. | B, S, TW (W-FR-12, W-FR-13) | UC-03 |
| FR-10 | Jika laporan ditolak karena berada di luar Kabupaten Sekadau, aplikasi menampilkan pesan dan tombol untuk menghubungi 110. | TW (W-FR-07) | UC-03, UC-06 |
| FR-11 | Aplikasi menampilkan keterangan kepada pelapor jika laporannya dikaitkan sebagai laporan ganda, beserta nomor laporan utamanya. | RL, TW (W-FR-11, W-FR-16) | UC-03, UC-05 |
| FR-12 | Jika jaringan tidak tersedia, aplikasi menyimpan laporan sebagai draf di perangkat beserta nomor unik perangkatnya. | W, B, RL | UC-04 |
| FR-13 | Warga dapat melihat draf dan mengirimnya ulang saat jaringan tersedia. Karena memakai nomor unik yang sama, draf yang sudah tersimpan di API tidak tersimpan dua kali. | B, RL, TW (W-FR-13) | UC-04 |
| FR-14 | Warga dapat melihat daftar laporannya, menyaringnya menurut status, dan membuka detail berisi foto, lokasi, keterangan, status, serta riwayat status bertanggal. | RL, S, TW (W-FR-15) | UC-05 |
| FR-15 | Detail laporan menampilkan nama petugas yang menangani, alasan penolakan untuk laporan yang ditolak, dan laporan utama untuk laporan ganda. | TW (W-FR-16) | UC-05 |
| FR-16 | Aplikasi menyediakan pintasan panggilan ke Call Center 110. | W, RL | UC-06 |
| FR-17 | Warga menerima notifikasi setiap kali status kejadiannya berubah, termasuk permintaan konfirmasi saat status Resolved. | B, RL, TW (W-FR-16) | UC-07 |
| FR-18 | Petugas Instansi menerima notifikasi ketika: (a) personel Polsek ditugaskan Admin Polsek ke lokasi kejadian darurat, (b) Admin Polres mendisposisikan kejadian, dan (c) personel Polsek ditarik karena laporan ditolak. | B, D (BR-10, BR-11) | UC-07 |
| FR-19 | Petugas Polres menerima notifikasi ketika ditugaskan Admin Polres pada suatu kejadian. | B, D (BR-11) | UC-07 |
| FR-20 | Petugas dapat melihat daftar dan detail kejadian yang ditugaskan atau didisposisikan kepadanya (foto, lokasi, keterangan, prioritas, status, riwayat), lalu membuka lokasinya pada aplikasi peta sebagai panduan menuju lokasi. | B, D | UC-08 |
| FR-21 | Petugas Polres yang ditugaskan dapat mengubah status Assigned menjadi In Progress saat tiba di lokasi, lalu In Progress menjadi Resolved saat pemadaman selesai. | B, D (BR-06) | UC-09 |
| FR-22 | Tindakan perubahan status hanya ditampilkan kepada Petugas Polres yang ditugaskan, sesuai urutan status, dan tidak ditampilkan pada status akhir. Jika API menolak karena status sudah diubah pengguna lain, aplikasi menampilkan status terbaru. | B, D, TW (W-FR-29, W-NFR-05) | UC-09 |
| FR-23 | Pada kejadian berstatus Resolved, Warga pelapor dapat menyatakan pemadaman selesai sehingga status menjadi Closed. Aplikasi menampilkan batas waktu konfirmasi (3 hari sejak Resolved). | B, D (BR-16) | UC-10 |
| FR-24 | Aplikasi tidak menampilkan tindakan perubahan status atau tombol konfirmasi kepada Petugas Instansi. | D (BR-06, BR-18) | UC-08 |

## 3. Katalog Kebutuhan Nonfungsional (NFR)

| Kode | Kebutuhan | Sumber |
|---|---|---|
| NFR-01 | Aplikasi berjalan sebagai APK Android yang dibangun dengan SvelteKit (*adapter-static*) dan Capacitor. | Bab III |
| NFR-02 | Aplikasi berkomunikasi dengan *backend* hanya melalui REST API tim web melalui HTTPS, dengan format JSON dan kode status HTTP sesuai kontrak bersama (200/201, 401, 403, 409, 422). Logika wilayah, jarak 50 meter, validasi status, dan penutupan otomatis 3 hari berada di API. | Bab III, TW (W-NFR-04, W-NFR-05, W-NFR-06) |
| NFR-03 | Draf laporan tetap tersimpan meskipun aplikasi ditutup atau perangkat dinyalakan ulang. | W (sinyal terbatas) |
| NFR-04 | Aplikasi tidak melacak lokasi di latar belakang. Lokasi hanya diambil saat laporan dibuat. | RL |
| NFR-05 | Foto diperkecil ukurannya sebelum dikirim agar dapat terkirim pada jaringan lemah, **tanpa menghapus metadata EXIF lokasi**, karena API memakainya untuk memeriksa selisih lokasi. | U, TW (W-FR-08) |
| NFR-06 | Token sesi disimpan dengan aman di perangkat. Kata sandi tidak pernah disimpan di perangkat. | U, TW (W-NFR-02) |
| NFR-07 | Izin kamera, lokasi, dan notifikasi diminta saat pertama kali dibutuhkan, disertai penjelasan singkat. | U |
| NFR-08 | Teks antarmuka berbahasa Indonesia, sedangkan nama dalam kode (kelas, atribut, *method*, nilai status) berbahasa Inggris. Nilai status: `received`, `verified`, `assigned`, `in_progress`, `resolved`, `closed`, `rejected`. | U, TW (W-NFR-08) |
| NFR-09 | Nomor HP pelapor hanya ditampilkan kepada pihak yang perlu menghubungi pelapor. | TW (W-NFR-03) |
| NFR-10 | Nomor laporan ditampilkan dengan format `LA-xxxx`. | TW **[sepakati]** |

---

## 4. Daftar *Use Case*

| Kode | *Use case* | Aktor | FR | Catatan |
|---|---|---|---|---|
| UC-01 | Mendaftar akun warga | Warga | FR-01, FR-02 | Tanpa OTP |
| UC-02 | Masuk ke aplikasi | Warga, Petugas | FR-03, FR-04 | Akun petugas dibuat Admin |
| UC-03 | Mengirim laporan karhutla | Warga | FR-05 – FR-11 | Status Received. Dasar bagi hampir semua UC lain |
| UC-04 | Menyimpan dan mengirim ulang draf laporan | Warga | FR-12, FR-13 | `<<extend>>` UC-03 saat jaringan tidak tersedia |
| UC-05 | Memantau status dan riwayat laporan | Warga | FR-11, FR-14, FR-15 | Status mengikuti kejadian (BR-09) |
| UC-06 | Menghubungi Call Center 110 | Warga | FR-10, FR-16 | Tautan `tel:110` |
| UC-07 | Menerima notifikasi | Warga, Petugas | FR-17, FR-18, FR-19 | Bergantung konfigurasi notifikasi dari tim web |
| UC-08 | Melihat kejadian yang ditugaskan | Petugas | FR-20, FR-24 | Termasuk panduan lokasi; Petugas Instansi hanya melihat |
| UC-09 | Memperbarui status penanganan | Petugas Polres | FR-21, FR-22 | Assigned → In Progress → Resolved |
| UC-10 | Menyatakan pemadaman selesai | Warga | FR-23 | Resolved → Closed; otomatis setelah 3 hari |
| UC-11 | Keluar dari aplikasi | Warga, Petugas | — (NFR-06) | Ditambahkan 2026-12-12: dipisah dari UC-02 saat *Code Review and Model Update*; halaman Akun lalu keluar akun; UC-02 «precedes» UC-11 |

"Petugas" adalah aktor induk. Petugas Polres dan Petugas Instansi (termasuk personel Polsek) adalah turunannya, sehingga keduanya dapat menjalankan UC-02, UC-07, UC-08, dan UC-11.

UC yang dihapus dari v0.6: "Melihat laporan baru di wilayah" dan "Mencatat pengerahan personel" (pindah ke Admin Polsek di web), serta "Mengonfirmasi disposisi" (penugasan kini dilakukan Admin Polres di web).

**Usulan urutan pengembangan:** UC-01 → UC-02 → UC-03 → UC-04 → UC-05 → UC-07 → UC-08 → UC-09 → UC-10 → UC-06.

**Usulan kelompok *Requirements Review*:**
- Kelompok A, sisi warga: UC-01 sampai UC-06 dan UC-10.
- Kelompok B, sisi petugas: UC-07 sampai UC-09.

*Use case diagram* makro: lihat `use-case-diagram.puml` dan halaman "Use Case Makro" pada `Diagram_Bab_IV_Requirements.drawio`.

---

## 5. *Domain Model* Awal

*Domain model* awal disusun dari kata benda pada hasil wawancara, BPMN *to-be*, aturan bisnis, dan *requirement* tim web. Sesuai ICONIX, model ini hanya memuat nama kelas dan hubungannya. Atribut ditambahkan bertahap saat *robustness analysis* dan *detailed design*.

| Kelas | Arti |
|---|---|
| Pengguna | Orang yang memakai sistem Lapor Api. Merupakan induk dari Warga, Petugas, dan Admin |
| Warga | Masyarakat yang memiliki akun (nama, nomor HP, alamat) dan mengirim laporan |
| Petugas | Petugas lapangan yang bertugas di satu instansi. Meliputi Petugas Polres dan Petugas Instansi |
| Petugas Polres | Petugas yang bertugas di Polres. Ditugaskan pada kejadian dan memperbarui status penanganan |
| Petugas Instansi | Petugas dari Damkar, BPBD, Manggala Agni, DLH, TNI, atau personel Polsek. Menerima penugasan atau disposisi tanpa mengubah status |
| Admin | Pengguna aplikasi web. Meliputi Admin Polres dan Admin Polsek |
| Admin Polres | Memverifikasi, menolak, mendisposisikan kejadian, dan menugaskan Petugas Polres |
| Admin Polsek | Menetapkan prioritas dan menugaskan atau menarik personel Polsek di wilayahnya |
| Instansi | Lembaga asal petugas dan admin, yaitu Polres, Polsek, Damkar, BPBD, Manggala Agni, DLH, atau TNI |
| Polres | Instansi kepolisian tingkat kabupaten yang membawahi Polsek |
| Polsek | Instansi kepolisian yang membawahi satu wilayah |
| Wilayah | Wilayah hukum Polsek (kumpulan kecamatan), dipakai untuk menentukan Polsek yang menerima laporan |
| Laporan | Kiriman pelapor berisi foto, lokasi, waktu, dan keterangan, dengan nomor laporan unik |
| Draf Laporan | Laporan yang tersimpan di perangkat karena belum dapat dikirim |
| Foto | Bukti visual kejadian yang melekat pada laporan |
| Lokasi | Koordinat GPS tempat kejadian beserta akurasinya |
| Kejadian | Tiket yang mengelompokkan satu laporan utama dan laporan ganda yang berjarak ≤ 50 m. Status dan prioritas melekat di sini |
| Prioritas | Tingkat kedaruratan kejadian: Darurat atau Tidak Darurat |
| Disposisi | Penerusan kejadian yang sudah diverifikasi dari Admin Polres kepada seluruh Petugas Instansi |
| Penugasan | Penunjukan petugas ke lokasi kejadian: Petugas Polres oleh Admin Polres, atau personel Polsek oleh Admin Polsek (dapat ditarik) |
| Status Penanganan | Salah satu dari tujuh status pada BR-05 |
| Riwayat Status | Catatan perubahan status beserta waktu dan pengguna yang mengubahnya (kosong jika oleh sistem) |
| Konfirmasi Selesai | Pernyataan Warga pelapor bahwa pemadaman sudah selesai, yang menutup kejadian |
| Notifikasi | Pemberitahuan kepada pengguna tentang penugasan, disposisi, penarikan, atau perubahan status |

**Hubungan utama:**
- Warga, Petugas, dan Admin adalah jenis Pengguna. Petugas Polres dan Petugas Instansi adalah jenis Petugas. Admin Polres dan Admin Polsek adalah jenis Admin.
- Polres dan Polsek adalah jenis Instansi. Polres membawahi banyak Polsek, dan setiap Polsek membawahi satu Wilayah.
- Petugas bertugas di satu Instansi. Admin Polres bertugas di Polres dan Admin Polsek di Polsek wilayahnya (cukup dicatat sebagai teks pada tahap ini).
- Warga membuat banyak Laporan dan dapat menyimpan banyak Draf Laporan. Draf Laporan menjadi Laporan setelah terkirim.
- Laporan memiliki satu atau lebih Foto dan satu Lokasi.
- Banyak Laporan dikelompokkan dalam satu Kejadian, yaitu satu laporan utama dan nol atau lebih laporan ganda. Kejadian berada di satu Wilayah dan memiliki nol atau satu Prioritas.
- Admin Polsek menetapkan Prioritas. Admin Polres membuat satu Disposisi untuk Kejadian yang sudah diverifikasi, yang diberitahukan ke seluruh Petugas Instansi.
- Kejadian memiliki banyak Penugasan. Setiap Penugasan menunjuk satu Petugas dan dibuat oleh satu Admin.
- Kejadian memiliki banyak Riwayat Status. Setiap entri menunjuk satu Status Penanganan.
- Kejadian memiliki nol atau satu Konfirmasi Selesai dari Warga pelapor.
- Notifikasi diterima oleh satu Pengguna dan berkaitan dengan satu Kejadian.

Diagram: lihat `domain-model.puml` dan halaman "Domain Model Awal" pada `Diagram_Bab_IV_Requirements.drawio`.

---

## 6. Pertanyaan Terbuka

| Kode | Pertanyaan | Ditujukan ke | Status |
|---|---|---|---|
| P-01 | Bagaimana warga masuk? | — | **Terjawab** (BR-12) |
| P-02 | Status melekat pada tiket atau laporan? | — | **Terjawab** (BR-09) |
| P-03 | Apakah alur darurat Polsek mengubah status? | — | **Terjawab** (BR-08, BR-10): tidak; yang ditetapkan adalah prioritas dan penugasan personel |
| P-04 | Siapa yang memperbarui status jika banyak instansi terlibat? | — | **Terjawab** (BR-06): hanya Petugas Polres yang ditugaskan |
| P-05 | Apakah Polsek wilayah ditentukan otomatis? | — | **Terjawab** (BR-03, dari W-FR-10) |
| P-06 | Berapa jumlah dan ukuran maksimal foto per laporan? | Polres (M1), tim web | Terbuka. Tim web menyebut "foto" tanpa jumlah |
| P-07 | Apakah tiket ditutup saat status akhir? | — | **Terjawab** (BR-07): saat Closed atau Rejected |
| P-08 | Apakah notifikasi *push* memakai Firebase Cloud Messaging, dan siapa yang menyediakan konfigurasinya? | Tim web | Terbuka |
| P-09 | Apakah Admin Polres menugaskan satu atau beberapa Petugas Polres pada satu kejadian? Jika beberapa, apakah semuanya boleh mengubah status? | Polres (M1), tim web | Terbuka. Asumsi sementara: satu Petugas Polres |
| P-10 | Siapa yang menerima laporan baru sebelum verifikasi? | — | **Terjawab** (BR-03): Admin Polres dan Admin Polsek wilayah, keduanya di web |
| P-11 | Bagaimana warga mengganti kata sandi jika lupa, karena tidak ada OTP? | Tim web | Terbuka |
| P-12 | Apakah pencatatan kegiatan perlu ada di aplikasi *mobile*? | — | **Terjawab**: tidak; prioritas dan penugasan personel Polsek dilakukan Admin Polsek di web |
| P-13 | Jika GPS perangkat tidak berhasil didapat, apakah laporan tetap boleh dikirim agar API memakai koordinat EXIF foto (W-FR-09)? | Peneliti, tim web | Terbuka **[sepakati]** |
| P-14 | Jika satu kejadian memiliki beberapa pelapor (laporan ganda), siapa yang boleh menyatakan pemadaman selesai: hanya pelapor laporan utama, atau pelapor mana pun? | Polres (M1) | Terbuka. Asumsi sementara: pelapor mana pun, konfirmasi pertama menutup kejadian |
| P-15 | Kejadian berstatus Resolved belum ditutup. Jika api menyala lagi dan warga melapor dalam radius 50 m, laporan akan dikaitkan sebagai laporan ganda (BR-04), padahal BR-17 meminta laporan baru. Apakah laporan ganda hanya dikaitkan ke kejadian yang belum Resolved? | Tim web, Polres (M1) | Terbuka **[sepakati]** |
| P-16 | Label status di antarmuka: tetap bahasa Inggris (Received, Verified, dst.) atau diterjemahkan (misalnya Diterima, Diverifikasi)? | Tim web, Polres (M1) | Terbuka |

---

## 7. Perbedaan dengan *Requirement* Tim Web yang Harus Disepakati

| No | Topik | Keputusan *mobile* | *Requirement* tim web yang terdampak |
|---|---|---|---|
| 1 | Peran | Peran sistem: **Warga, Admin Polres, Admin Polsek, Petugas Polres, Petugas Instansi** (personel Polsek memakai role Petugas Instansi). Kedua admin hanya di web | W-NFR-01 (Pelapor menjadi Warga; Operator Polsek menjadi Admin Polsek; ditambah Petugas Polres sehingga lima peran), W-FR-04 (akun personel Polsek berperan Petugas Instansi) |
| 2 | Model status | Received → Verified → Assigned → In Progress → Resolved → Closed, atau Rejected (BR-05). Closed dan Rejected status akhir | W-FR-12, W-FR-21, W-FR-23, W-FR-29, W-FR-30 (nama status dan status akhir Penanganan Selesai) |
| 3 | Pengubah status | Assigned oleh Admin Polres; In Progress dan Resolved hanya oleh Petugas Polres; Closed oleh Warga atau otomatis 3 hari (BR-06, BR-16) | W-FR-27, W-FR-30 (Petugas Instansi mengubah status), fitur baru penutupan oleh warga dan penutupan otomatis |
| 4 | Prioritas dan personel Polsek | Admin Polsek menetapkan prioritas dan menugaskan atau menarik personel Polsek (BR-08, BR-10), bukan mencatat kegiatan | W-FR-22, W-FR-24, W-FR-28 (kegiatan Operator Polsek) |
| 5 | Tujuan disposisi | Selalu ke **seluruh Petugas Instansi** ditambah penugasan Petugas Polres (BR-11) | W-FR-25 (instansi dipilih admin), W-FR-17 (Petugas Instansi hanya melihat yang diteruskan), W-FR-26 (penanda belum direspons berdasarkan konfirmasi instansi) |
| 6 | Konfirmasi instansi | Petugas Instansi tidak memiliki tombol konfirmasi (BR-18) | W-FR-27, W-FR-26 |
| 7 | Data akun warga | Nama, nomor HP, **alamat**, kata sandi, **tanpa email**. Masuk dengan nomor HP (BR-12) | W-FR-01 (memakai email, tanpa alamat), W-FR-02 (masuk dengan HP atau email) |
| 8 | Laporan ganda pada kejadian Resolved | Lihat P-15 | W-FR-11 |
| 9 | Nomor laporan | Setuju memakai format `LA-xxxx` | — |
| 10 | Kiriman ulang draf | Setuju memakai nomor unik perangkat (W-FR-13) | — |
| 11 | Kode status HTTP | Setuju dengan W-NFR-05 | — |

---

## 8. Dampak terhadap Naskah Bab I–III

Diterapkan pada `Skripsi_Khoirul_Bab_I-III_Revisi31.docx`:
- **Bab I 1.5 Ruang lingkup:** aplikasi *mobile* dipakai oleh Warga, Petugas Polres, dan Petugas Instansi (termasuk personel Polsek); fungsi admin (Admin Polres dan Admin Polsek) berada di aplikasi web.
- **Bab III:** model status (Gambar 3.1 dan teks), BPMN *to-be* (Gambar 3.5 dan teks 3.3.1), serta kalimat kewenangan status pada bagian pengujian.
