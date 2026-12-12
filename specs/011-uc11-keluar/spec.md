# Feature Specification: UC-11 · Keluar dari aplikasi

**Feature Branch**: `nasidfurqon/logout` (folder fitur: `specs/011-uc11-keluar`; implementasi sudah ada dari iterasi UC-02)

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "UC-11 Keluar dari aplikasi. Sumber perilaku: docs/01-requirements/draf-use-case/UC-11.md. Perilaku dipindah dari UC-02 (bagian halaman Akun dan keluar akun, clarify 2026-12-02) pada tahap Code Review and Model Update, karena UC-02 memuat dua tujuan dengan pemicu berbeda. Jangan menambah atau mengubah perilaku. Kode tidak diubah."

## Use Case UC-11 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-11 |
| **Nama** | Keluar dari aplikasi |
| **Tujuan** | Pengguna (Warga atau Petugas) keluar dari Lapor Api sehingga sesinya terhapus dari perangkat. |
| **Aktor** | Warga, Petugas (Petugas Polres, Petugas Instansi termasuk personel Polsek) |
| **Pemicu** | Pengguna menekan tab Akun di navigasi bawah. |
| **Prasyarat** | Pengguna sudah masuk (UC-02). Di *use case diagram*: UC-02 «precedes» UC-11. |
| **Layar storyboard** | S12 Akun dan S3c Keluar dari Akun (dialog). Layar tujuan: S2 Masuk |
| **Rujukan** | NFR-06, NFR-08 · UC-04 FR-004a (draf tidak dihapus) |

### Alur utama (*sunny day*)

1. Pengguna menekan tab Akun di navigasi bawah.
2. Aplikasi mengambil data profil pengguna dari API.
3. Aplikasi menampilkan nama, nomor HP, dan peran. Warga juga melihat alamatnya, sedangkan Petugas Instansi melihat instansi atau Polseknya.
4. Pengguna menekan Keluar.
5. Aplikasi bertanya "Keluar dari akun?".
6. Pengguna menekan Ya.
7. Aplikasi menghapus sesi dari perangkat dan membuka layar Masuk. Draf milik Warga tidak ikut terhapus.

### Alur alternatif (*rainy day*)

- **2a.** Profil gagal dimuat (jaringan tidak tersedia, batas waktu habis, galat server, atau respons tak terduga): aplikasi menampilkan "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi yang meminta ulang profil. Tombol Keluar tetap tampil dan dapat dipakai.
- **3a.** Pengguna menarik halaman Akun ke bawah: aplikasi mengambil profil lagi dari API (kembali ke langkah 2). Berlaku saat profil tampil maupun gagal dimuat. *(clarify 2026-12-12)*
- **6a.** Pengguna menekan Tidak: dialog ditutup dan pengguna tetap di halaman Akun.
- **Sesi berakhir saat mengambil profil** (API menjawab 401): aplikasi menghapus sesi dan kembali ke layar Masuk dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." Perilaku ini sama dengan alur \*a UC-02 (FR-009 UC-02).

> Alur alternatif tanpa nomor langkah ditulis dengan nama kondisinya, mengikuti contoh *alternate courses* Rosenberg dan Stephens (2007, Bab 3).

### Pascakondisi

Sesi terhapus dari perangkat dan pengguna kembali ke layar Masuk.

### Aturan bisnis

- **Kewenangan aktor (constitution prinsip IV; CLAUDE.md §2):** halaman Akun dan tombol Keluar tersedia untuk Warga, Petugas Polres, dan Petugas Instansi.
- **Draf per akun (UC-04 FR-004a):** keluar akun tidak menghapus draf Warga; draf muncul lagi saat pemiliknya masuk kembali.

### Asal perilaku *(riwayat)*

- **2026-11-30 (clarify UC-04):** `/speckit-analyze` UC-04 menemukan bahwa kriteria draf per akun butuh tindakan keluar akun (temuan U1). Tombol Keluar ditambahkan di Beranda Warga sebagai UC-04 FR-004b.
- **2026-12-02 (clarify UC-02):** atas keputusan peneliti, halaman Akun ditambahkan untuk semua peran dan tombol Keluar dipindah ke sana (UC-02 FR-012, FR-013, FR-013a, FR-014). Diimplementasikan di iterasi UC-02 (`specs/002-uc02-masuk/tasks.md` Phase 11, T040–T054).
- **2026-12-12 (Code Review and Model Update):** bagian itu dipisah dari UC-02 menjadi UC-11. Alasannya, UC-02 memuat dua tujuan dengan pemicu berbeda (masuk dan keluar) sehingga melebihi pedoman dua paragraf, dan contoh studi kasus Rosenberg dan Stephens (2007, Gambar 3-6) memodelkan Login dan Logout sebagai dua *use case*. **Kode tidak diubah**; kepemilikan implementasi berpindah dari UC-02 ke UC-11.

## Clarifications

### Session 2026-12-12

- Q: Halaman Akun di kode dapat ditarik ke bawah untuk meminta ulang profil, tetapi perilaku ini belum ada di spec. Apakah perilaku itu bagian dari UC-11? (`/speckit-converge` F1) → A: Ya. Dicatat sebagai alternatif 3a dan FR-009: menarik halaman Akun ke bawah meminta ulang profil dari API, sama seperti Coba Lagi. Kode tidak berubah.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Melihat profil di halaman Akun (Priority: P1)

Warga dan Petugas membuka tab Akun dan melihat data akunnya sebelum keluar.

**Why this priority**: Halaman Akun adalah jalan masuk ke tombol Keluar bagi semua peran.

**Independent Test**: Masuk dengan setiap peran (Warga, Petugas Polres, Petugas Instansi, personel Polsek), lalu buka tab Akun.

**Acceptance Scenarios**:

1. **Given** Warga masuk, **When** Warga mengetuk tab Akun, **Then** halaman Akun menampilkan nama, nomor HP, peran "Warga", dan alamat Warga itu. *(langkah 1–3)*
2. **Given** Petugas Polres masuk, **When** ia mengetuk tab Akun di navigasi Petugas (Tugas, Notifikasi, Akun), **Then** halaman Akun menampilkan nama, nomor HP, dan peran "Petugas Polres". *(langkah 1–3)*
3. **Given** Petugas Instansi (misalnya BPBD) masuk, **When** ia membuka tab Akun, **Then** halaman Akun menampilkan nama, nomor HP, peran "Petugas Instansi", dan nama instansinya; untuk personel Polsek tampil nama Polseknya. *(langkah 3)*
4. **Given** data profil di server berubah setelah pengguna masuk, **When** halaman Akun dibuka lagi, **Then** data yang tampil adalah data terbaru dari API. *(langkah 2)*
5. **Given** halaman Akun menampilkan profil dan data profil di server sudah berubah, **When** pengguna menarik halaman ke bawah, **Then** profil diminta lagi dan data terbaru tampil. *(3a; clarify 2026-12-12)*

---

### User Story 2 - Keluar akun (Priority: P1)

Pengguna menekan Keluar di halaman Akun, mengonfirmasi, lalu kembali ke layar Masuk.

**Why this priority**: Ini tujuan utama UC-11. Petugas yang berbagi perangkat membutuhkan cara keluar akun yang aman.

**Independent Test**: Masuk dengan setiap peran, buka tab Akun, tekan Keluar, lalu Ya.

**Acceptance Scenarios**:

1. **Given** halaman Akun terbuka (profil tampil atau gagal dimuat), **When** pengguna menekan Keluar, **Then** dialog "Keluar dari akun?" tampil dengan Ya dan Tidak. *(langkah 4–5)*
2. **Given** Petugas Polres di dialog Keluar, **When** ia menekan Ya, **Then** layar Masuk tampil tanpa pesan, dan membuka ulang aplikasi menampilkan layar Masuk. *(langkah 6–7)*
3. **Given** Warga punya draf, **When** Warga keluar lewat halaman Akun lalu masuk lagi dengan akun yang sama, **Then** draf masih ada. *(langkah 7; UC-04 FR-004a)*
4. **Given** Warga di Beranda Warga, **When** Beranda diperiksa, **Then** tidak ada tombol Keluar di Beranda; keluar hanya lewat halaman Akun. *(FR-005)*

---

### User Story 3 - Profil gagal dimuat, batal keluar, atau sesi berakhir (Priority: P2)

Jika profil gagal dimuat, pengguna tetap dapat keluar. Jika pengguna menekan Tidak, ia tetap di halaman Akun. Jika sesi sudah berakhir, aplikasi kembali ke layar Masuk.

**Why this priority**: Jalur ini melengkapi P1 dan memastikan keluar akun tidak bergantung pada jaringan.

**Independent Test**: Aktifkan mode pesawat lalu buka tab Akun; tekan Keluar lalu Tidak; atur API tiruan menjawab 401 untuk permintaan profil.

**Acceptance Scenarios**:

1. **Given** perangkat dalam mode pesawat, **When** pengguna membuka tab Akun, **Then** tampil "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi, dan tombol Keluar tetap tampil. *(2a)*
2. **Given** skenario 1, **When** jaringan dinyalakan lalu pengguna menekan Coba Lagi, **Then** profil tampil. *(2a)*
3. **Given** skenario 1, **When** pengguna menekan Keluar lalu Ya, **Then** layar Masuk tampil tanpa pesan. *(2a, langkah 4–7)*
4. **Given** dialog Keluar tampil, **When** pengguna menekan Tidak, **Then** dialog tertutup dan halaman Akun tetap tampil; pengguna masih masuk. *(6a)*
5. **Given** token sudah kedaluwarsa, **When** pengguna membuka tab Akun, **Then** layar Masuk terbuka dengan "Sesi Anda telah berakhir. Silakan masuk kembali." *(sesi berakhir)*

---

### Edge Cases

- **Keluar tanpa jaringan:** keluar akun tidak memerlukan API, jadi tetap berhasil walau profil gagal dimuat (US3-3).
- **Data profil tidak disimpan:** setiap halaman Akun dibuka, profil diminta ulang; tanpa jaringan profil tidak tampil (US1-4, US3-1).
- **Personel Polsek:** halaman Akun menampilkan nama Polsek, bukan instansi (US1-3).
- **Setelah keluar:** sesi sudah dihapus, jadi membuka ulang aplikasi menampilkan layar Masuk (US2-2).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Navigasi bawah MUST memuat tab Akun: Warga = Beranda, Laporan, Notifikasi, Akun; Petugas Polres dan Petugas Instansi = Tugas, Notifikasi, Akun. *(langkah 1; dari UC-02 FR-012)*
- **FR-002**: Halaman Akun MUST menampilkan profil pengguna yang sedang masuk: nama, nomor HP, dan peran untuk semua peran; ditambah alamat untuk Warga; ditambah nama instansi (atau nama Polsek untuk personel Polsek) untuk Petugas Instansi. Profil MUST diminta dari API setiap halaman Akun dibuka, dan data profil MUST NOT disimpan di perangkat. *(langkah 2–3; constitution VI; dari UC-02 FR-013)*
- **FR-003**: Jika profil gagal dimuat (jaringan tidak tersedia, batas waktu habis, galat server, atau respons tak terduga), halaman Akun MUST menampilkan "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi yang meminta ulang profil; tombol Keluar MUST tetap tampil dan berfungsi. *(2a; dari UC-02 FR-013a)*
- **FR-004**: Halaman Akun MUST memuat tombol Keluar untuk semua peran. Menekannya MUST menampilkan dialog "Keluar dari akun?" dengan Ya dan Tidak. Ya MUST menghapus sesi (token) dari perangkat dan membuka layar Masuk tanpa pesan, tanpa menghapus draf Warga (UC-04 FR-004a); Tidak MUST menutup dialog dan tetap di halaman Akun. *(langkah 4–7, 6a; dari UC-02 FR-014)*
- **FR-005**: Beranda Warga MUST NOT memuat tombol Keluar; keluar akun hanya lewat halaman Akun. *(dari UC-02 FR-014; menggantikan letak tombol UC-04 FR-004b)*
- **FR-006**: Jika API menjawab 401 saat profil diminta, aplikasi MUST menghapus sesi, kembali ke layar Masuk, dan menampilkan "Sesi Anda telah berakhir. Silakan masuk kembali." *(sesi berakhir; sama dengan UC-02 FR-009)*
- **FR-007**: Nomor HP dan token MUST NOT ditulis ke log. *(NFR-06; constitution VI. Batasan, bukan perilaku baru.)*
- **FR-008**: Teks antarmuka MUST berbahasa Indonesia. *(NFR-08)*
- **FR-009**: Menarik halaman Akun ke bawah MUST meminta ulang profil dari API, sama seperti Coba Lagi, baik saat profil tampil maupun saat gagal dimuat; tidak berlaku selama profil sedang dimuat. *(3a; clarify 2026-12-12)*

### Key Entities *(include if feature involves data)*

- **Pengguna** (*domain model*): orang yang sedang masuk. Profilnya (nama, nomor HP, peran, alamat Warga, instansi atau Polsek Petugas Instansi) diambil dari API dan hanya ditampilkan.
- **Sesi** (*domain model*): token sesi beserta peran yang disimpan aman di perangkat. UC-11 membaca sesi untuk meminta profil dan menghapusnya saat keluar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1–US3 lulus di perangkat Android fisik.
- **SC-002**: Untuk setiap peran yang diuji (Warga, Petugas Polres, Petugas Instansi, personel Polsek), 100% dapat membuka halaman Akun dengan isi profil sesuai FR-002 dan keluar akun lewat halaman itu.
- **SC-003**: Pada 100% percobaan keluar akun tanpa jaringan, pengguna tetap kembali ke layar Masuk.
- **SC-004**: Pada 100% percobaan, draf Warga masih ada setelah Warga keluar lalu masuk kembali dengan akun yang sama.

## Assumptions

- Sumber perilaku adalah `docs/01-requirements/draf-use-case/UC-11.md`, yang isinya sama dengan bagian halaman Akun dan keluar akun di `specs/002-uc02-masuk/spec.md` (clarify 2026-12-02). Tidak ada perilaku baru.
- **Implementasi sudah tersedia** dari iterasi UC-02 (`specs/002-uc02-masuk/tasks.md` Phase 11, T040–T054; slice `src/features/view-profile/`, `src/pages/akun/`, tab Akun di `src/shared/ui/BottomNav/`). Iterasi UC-11 tidak menulis kode baru; kesesuaian kode diperiksa dengan `/speckit-converge` dan *Black Box Testing* terhadap spec ini.
- Profil diambil dari endpoint pengguna yang sedang masuk (API web `GET /api/auth/me`).
- Teks UC-11 belum melalui *Requirements Review* (M1) karena dipisah setelah implementasi. Perilakunya sudah ada di spec UC-02 sejak clarify 2026-12-02.
