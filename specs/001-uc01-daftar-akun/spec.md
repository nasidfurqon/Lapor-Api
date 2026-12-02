# Feature Specification: UC-01 · Mendaftar akun warga

**Feature Branch**: `nasidfurqon/regist` (folder fitur: `specs/001-uc01-daftar-akun`)

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-01.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-01, FR-02, BR-12 dan istilah domain model. Fokus: nama, nomor HP, alamat, kata sandi ≥ 8 karakter, tanpa OTP; pesan galat per isian; nomor HP terdaftar (409). Kriteria penerimaan dapat diuji dengan Black Box Testing. Layar storyboard S1, S1b hanya untuk nama layar."

## Use Case UC-01 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-01 |
| **Nama** | Mendaftar akun warga |
| **Tujuan** | Warga memiliki akun di Lapor Api agar dapat masuk ke aplikasi (BR-12: Warga wajib memiliki akun). |
| **Aktor** | Warga |
| **Pemicu** | Warga membuka layar Daftar Akun dari layar Masuk. |
| **Prasyarat** | Warga belum memiliki akun dan membuka aplikasi. |
| **Layar storyboard** | S1 Daftar Akun dan S1b Daftar (galat), yaitu keadaan galat dari layar yang sama; S2 Masuk sebagai layar asal dan tujuan |
| **Rujukan** | FR-01, FR-02 · BR-12 · NFR-02, NFR-06, NFR-08 |

### Alur utama (*sunny day*)

1. Warga membuka layar Daftar Akun dari layar Masuk.
2. Warga mengisi nama, nomor HP, alamat, dan kata sandi.
3. Warga menekan Daftar.
4. Aplikasi memeriksa semua isian wajib terisi dan kata sandi minimal 8 karakter.
5. Aplikasi mengirim data pendaftaran ke API.
6. API menyimpan akun warga.
7. Aplikasi menampilkan pesan bahwa akun berhasil dibuat dan membuka layar Masuk.
   *Rincian (clarify 2026-11-30):* layar Masuk langsung terbuka dan menampilkan pesan "Akun berhasil dibuat. Silakan masuk."

### Alur alternatif (*rainy day*)

- **4a.** Ada isian kosong atau kata sandi kurang dari 8 karakter: aplikasi menandai isian yang salah beserta pesannya, data tidak dikirim.
  *Rincian (clarify 2026-11-30):* isian kosong (termasuk yang hanya berisi spasi) diberi pesan "Isian ini wajib diisi"; kata sandi yang terisi tetapi kurang dari 8 karakter diberi pesan "Kata sandi minimal 8 karakter".
- **5a.** Jaringan tidak tersedia: aplikasi menampilkan pesan dan isian tetap tersimpan di layar.
  *Rincian (clarify 2026-11-30):* kondisi ini dikenali (1) sebelum mengirim, jika perangkat tidak terhubung ke jaringan, sehingga data tidak dikirim; atau (2) saat mengirim, jika aplikasi tidak dapat terhubung ke API atau batas waktu habis tanpa respons. Pesannya: "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi."
- **6a.** Nomor HP sudah terdaftar (API menolak, 409): aplikasi menampilkan pesan "Nomor HP sudah terdaftar" pada isian nomor HP.
  *Rincian (clarify 2026-11-30):* nama, nomor HP, dan alamat tetap di layar; isian kata sandi dikosongkan dan harus diketik ulang.
- **6b.** API menolak karena validasi (422): aplikasi menampilkan pesan dari API pada isian yang disebut API; jika API tidak menyebut isian, pesan ditampilkan sebagai pesan umum di layar; jika API tidak menyebut isian yang dikenal **dan** tidak memberi pesan, aplikasi menampilkan pesan umum "Pendaftaran gagal, coba lagi". Isian tetap di layar. *(clarify 2026-11-30)*
- **6c.** Galat server atau respons tak terduga lainnya: aplikasi menampilkan pesan umum "Pendaftaran gagal, coba lagi". Isian tetap di layar. *(clarify 2026-11-30)*

> Alur alternatif diurutkan menurut nomor langkah. Kalimat 4a, 5a, dan 6a sama dengan UC-01.md v0.7; 6b dan 6c ditambahkan lewat clarify (lihat Clarifications), dan 6b dirinci lagi setelah converge.

### Pascakondisi

Akun warga tersimpan di API; tidak ada OTP.

### Aturan bisnis

- **BR-12**: Warga wajib memiliki akun. Pendaftaran berisi nama, nomor HP, alamat, dan kata sandi (minimal 8 karakter), tanpa OTP. Warga masuk dengan nomor HP dan kata sandi.

## Clarifications

### Session 2026-11-30

- Q: Bagaimana aplikasi menanggapi penolakan API selain 409 saat pendaftaran (422 dan galat server/lainnya)? (T-05) → A: 422 → pesan dari API pada isian yang disebut API, atau pesan umum di layar jika tidak ada isian; galat server/lainnya → pesan umum "Pendaftaran gagal, coba lagi"; pada keduanya isian tetap di layar.
- Q: Apakah isian yang hanya berisi spasi dianggap kosong, dan apakah spasi dihitung sebagai karakter kata sandi? (T-04) → A: Nama, nomor HP, dan alamat yang hanya berisi spasi dianggap kosong; kata sandi dihitung apa adanya (spasi termasuk karakter, tidak dipangkas).
- Q: Kapan aplikasi menganggap jaringan tidak tersedia (5a), dan apa teks pesannya? (T-02) → A: Keduanya: diperiksa sebelum mengirim (perangkat offline → data tidak dikirim), dan kegagalan koneksi atau batas waktu habis saat mengirim juga diperlakukan sebagai 5a. Pesan: "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi."
- Q: Setelah API menolak karena nomor HP sudah terdaftar (6a), apakah isian lain tetap ada di layar? (T-06) → A: Isian tetap, kecuali kata sandi dikosongkan dan harus diketik ulang.
- Q: Apa teks pesan galat per isian untuk 4a, dan di layar mana pesan "akun berhasil dibuat" tampil beserta teksnya? (T-01, T-03) → A: 4a memakai satu pesan sama "Isian ini wajib diisi" di setiap isian kosong; kata sandi pendek "Kata sandi minimal 8 karakter". Langkah 7: layar Masuk langsung terbuka dan menampilkan "Akun berhasil dibuat. Silakan masuk."
- Q: Bila API menjawab 422 tanpa menyebut isian yang dikenal dan tanpa pesan, apa yang ditampilkan? (temuan converge 6b) → A: Pesan umum gagal "Pendaftaran gagal, coba lagi"; isian tetap di layar.

### Session 2026-12-02

- Q: Bagaimana Warga yang sudah punya akun kembali ke layar Masuk dari layar Daftar Akun tanpa mendaftar? → A: Layar Daftar Akun memuat teks "Sudah punya akun?" dengan tombol Teks **Masuk** di bawah tombol Daftar. Menekannya membuka layar Masuk tanpa mengirim data; isian yang sudah diketik tidak disimpan. (keputusan peneliti)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Warga mendaftar dengan data yang benar (Priority: P1)

Warga yang belum punya akun membuka layar Daftar Akun dari layar Masuk, mengisi nama, nomor HP, alamat, dan kata sandi minimal 8 karakter, lalu menekan Daftar. Akunnya tersimpan, aplikasi memberi tahu bahwa akun berhasil dibuat, lalu membuka layar Masuk. Tidak ada langkah OTP.

**Why this priority**: Tanpa akun, warga tidak dapat masuk dan mengirim laporan (BR-12). Ini jalur utama UC-01.

**Independent Test**: Isi keempat isian dengan data sah dan nomor HP yang belum terdaftar, lalu tekan Daftar. Hasil yang diharapkan: layar Masuk terbuka dengan pesan "Akun berhasil dibuat. Silakan masuk."

**Acceptance Scenarios**:

1. **Given** layar Masuk terbuka, **When** Warga memilih untuk mendaftar, **Then** layar Daftar Akun terbuka dengan isian nama, nomor HP, alamat, dan kata sandi. *(langkah 1–2)*
2. **Given** keempat isian terisi, kata sandi tepat 8 karakter, dan nomor HP belum terdaftar, **When** Warga menekan Daftar, **Then** layar Masuk terbuka dan menampilkan "Akun berhasil dibuat. Silakan masuk." *(langkah 3–7, batas bawah yang sah)*
3. **Given** keempat isian terisi, kata sandi 9 karakter, dan nomor HP belum terdaftar, **When** Warga menekan Daftar, **Then** pendaftaran berhasil seperti skenario 2. *(di atas batas)*
4. **Given** pendaftaran berhasil, **When** proses selesai, **Then** tidak ada permintaan kode OTP atau langkah verifikasi tambahan. *(pascakondisi)*

---

### User Story 2 - Isian kosong atau kata sandi terlalu pendek ditandai (Priority: P1)

Jika ada isian wajib yang kosong atau kata sandi kurang dari 8 karakter, aplikasi menandai setiap isian yang salah beserta pesannya dan tidak mengirim data.

**Why this priority**: FR-02 mewajibkan pesan kesalahan. Pemeriksaan di aplikasi mencegah data yang tidak lengkap terkirim.

**Independent Test**: Kosongkan isian satu per satu, atau isi kata sandi 7 karakter, lalu tekan Daftar. Hasil yang diharapkan: isian yang salah ditandai dengan pesannya dan data tidak terkirim.

**Acceptance Scenarios**:

1. **Given** isian nama kosong dan isian lain sah, **When** Warga menekan Daftar, **Then** isian nama ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim. *(4a)*
2. **Given** isian nomor HP kosong dan isian lain sah, **When** Warga menekan Daftar, **Then** isian nomor HP ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim. *(4a)*
3. **Given** isian alamat kosong dan isian lain sah, **When** Warga menekan Daftar, **Then** isian alamat ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim. *(4a)*
4. **Given** isian kata sandi kosong dan isian lain sah, **When** Warga menekan Daftar, **Then** isian kata sandi ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim. *(4a)*
5. **Given** kata sandi 7 karakter dan isian lain sah, **When** Warga menekan Daftar, **Then** isian kata sandi ditandai dengan pesan "Kata sandi minimal 8 karakter" dan data tidak dikirim. *(4a, tepat di bawah batas)*
6. **Given** kata sandi 1 karakter dan isian lain sah, **When** Warga menekan Daftar, **Then** isian kata sandi ditandai dengan pesan "Kata sandi minimal 8 karakter" dan data tidak dikirim. *(4a, nilai terkecil yang tidak kosong)*
7. **Given** isian nama hanya berisi spasi dan isian lain sah, **When** Warga menekan Daftar, **Then** isian nama ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim. Hal yang sama berlaku untuk nomor HP dan alamat. *(4a, isian berisi spasi saja)*
8. **Given** kata sandi 8 karakter yang mengandung spasi (misalnya "abc d123") dan isian lain sah, **When** Warga menekan Daftar, **Then** kata sandi lolos pemeriksaan panjang. *(langkah 4, spasi dihitung)*
9. **Given** kata sandi 7 karakter ditambah satu spasi di akhir (8 karakter) dan isian lain sah, **When** Warga menekan Daftar, **Then** kata sandi lolos pemeriksaan panjang karena spasi tidak dipangkas. *(langkah 4, batas dengan spasi)*
10. **Given** keempat isian kosong, **When** Warga menekan Daftar, **Then** keempat isian ditandai, masing-masing dengan pesan "Isian ini wajib diisi", dan data tidak dikirim. *(4a, beberapa isian salah sekaligus)*

---

### User Story 3 - Pendaftaran ditolak API (Priority: P2)

Jika API menolak karena nomor HP sudah terdaftar, aplikasi menampilkan pesan "Nomor HP sudah terdaftar" pada isian nomor HP. Jika API menolak karena validasi (422) atau terjadi galat server, aplikasi menampilkan pesannya dan isian tetap di layar.

**Why this priority**: FR-02 menuntut pesan ini, dan warga masuk memakai nomor HP (BR-12). Penolakan berasal dari API, jadi skenario ini bergantung pada jalur P1.

**Independent Test**: Daftar memakai nomor HP yang sudah dipakai akun lain, dengan isian lain sah. Respons 422 dan galat server diuji dengan API tiruan yang diatur mengembalikan respons tersebut.

**Acceptance Scenarios**:

1. **Given** nomor HP yang diisi sudah dipakai akun lain dan isian lain sah, **When** Warga menekan Daftar, **Then** aplikasi menampilkan pesan "Nomor HP sudah terdaftar" pada isian nomor HP; nama, nomor HP, dan alamat tetap ada, sedangkan isian kata sandi kosong. *(6a)*
2. **Given** isian lolos pemeriksaan aplikasi tetapi API menolak dengan 422 yang menyebut isian tertentu, **When** Warga menekan Daftar, **Then** pesan dari API tampil pada isian itu dan semua isian tetap di layar. *(6b)*
3. **Given** API menolak dengan 422 tanpa menyebut isian, **When** Warga menekan Daftar, **Then** pesan dari API tampil sebagai pesan umum di layar dan semua isian tetap di layar. *(6b)*
5. **Given** API menolak dengan 422 tanpa menyebut isian yang dikenal dan tanpa pesan, **When** Warga menekan Daftar, **Then** aplikasi menampilkan pesan umum "Pendaftaran gagal, coba lagi" dan semua isian tetap di layar. *(6b, tanpa pesan API)*
4. **Given** API mengalami galat server, **When** Warga menekan Daftar, **Then** aplikasi menampilkan "Pendaftaran gagal, coba lagi" dan semua isian tetap di layar. *(6c)*

---

### User Story 4 - Jaringan tidak tersedia saat mendaftar (Priority: P3)

Jika jaringan tidak tersedia saat data pendaftaran dikirim, aplikasi menampilkan pesan, dan isian yang sudah diketik tetap ada di layar.

**Why this priority**: Wilayah Sekadau banyak bersinyal lemah, dan warga tidak perlu mengetik ulang. Jalur ini melengkapi P1.

**Independent Test**: Matikan data seluler dan Wi-Fi perangkat (mode pesawat), isi isian dengan data sah, lalu tekan Daftar. Ulangi dengan perangkat yang terhubung ke Wi-Fi tanpa akses internet.

**Acceptance Scenarios**:

1. **Given** keempat isian sah dan perangkat tanpa jaringan, **When** Warga menekan Daftar, **Then** aplikasi tidak mengirim data, menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.", dan nama, nomor HP, alamat, serta kata sandi yang diketik tetap ada di isiannya. *(5a, diperiksa sebelum mengirim)*
2. **Given** keempat isian sah dan perangkat terhubung ke jaringan tetapi API tidak dapat dijangkau (misalnya sinyal ada tanpa akses data), **When** Warga menekan Daftar, **Then** setelah pengiriman gagal atau batas waktu habis, aplikasi menampilkan pesan yang sama dan semua isian tetap ada. *(5a, kegagalan saat mengirim)*

---

### User Story 5 - Kembali ke layar Masuk dari Daftar Akun (Priority: P3)

Warga yang ternyata sudah punya akun kembali ke layar Masuk tanpa mendaftar. *(clarify 2026-12-02)*

**Acceptance Scenarios**:

1. **Given** layar Daftar Akun terbuka, **When** Warga menekan "Masuk" pada teks "Sudah punya akun?", **Then** layar Masuk terbuka dan tidak ada data yang dikirim ke API. *(clarify 2026-12-02)*
2. **Given** sebagian isian Daftar Akun sudah terisi, **When** Warga menekan "Masuk", **Then** layar Masuk terbuka tanpa pesan apa pun. *(clarify 2026-12-02)*

---

### Edge Cases

- **Batas panjang kata sandi:** 7 karakter ditolak (4a); 8 dan 9 karakter diterima.
- **Beberapa isian salah sekaligus:** setiap isian yang salah ditandai dengan pesannya sendiri (4a).
- **Isian kosong dan kata sandi pendek bersamaan:** keduanya ditandai dan data tidak dikirim (4a).
- **Isian yang hanya berisi spasi:** nama, nomor HP, dan alamat yang hanya berisi spasi dianggap kosong (4a).
- **Spasi pada kata sandi:** dihitung sebagai karakter dan tidak dipangkas, jadi 8 karakter termasuk spasi lolos pemeriksaan panjang.
- **Format nomor HP** (panjang, awalan `08` atau `+62`, huruf): UC-01 hanya mewajibkan isian terisi, jadi aplikasi tidak menambah pemeriksaan format.
- **Respons API 422 dan galat server:** ditangani sesuai 6b dan 6c; isian tetap di layar.
- **422 tanpa isian yang dikenal dan tanpa pesan:** pesan umum "Pendaftaran gagal, coba lagi" (6b).
- **Isian setelah 409:** nama, nomor HP, dan alamat tetap; kata sandi dikosongkan (6a). Pada 5a, 6b, dan 6c semua isian tetap, termasuk kata sandi.
- **Batas waktu habis tanpa respons:** diperlakukan sebagai jaringan tidak tersedia (5a), bukan galat server (6c).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Aplikasi MUST menyediakan jalan dari layar Masuk ke layar Daftar Akun. *(langkah 1)*
- **FR-002**: Layar Daftar Akun MUST memuat isian nama, nomor HP, alamat, dan kata sandi, serta tombol Daftar. *(langkah 2–3; FR-01, BR-12)*
- **FR-003**: Saat Daftar ditekan, aplikasi MUST memeriksa bahwa keempat isian terisi dan kata sandi minimal 8 karakter, sebelum mengirim data. *(langkah 4; FR-01)*
- **FR-003a**: Dalam pemeriksaan FR-003, nama, nomor HP, dan alamat yang hanya berisi spasi MUST dianggap kosong; panjang kata sandi MUST dihitung apa adanya, termasuk spasi, tanpa pemangkasan. *(langkah 4; clarify 2026-11-30)*
- **FR-004**: Jika pemeriksaan FR-003 gagal, aplikasi MUST menandai setiap isian yang salah beserta pesannya pada isian itu, dan MUST NOT mengirim data. Isian kosong diberi pesan "Isian ini wajib diisi"; kata sandi yang terisi tetapi kurang dari 8 karakter diberi pesan "Kata sandi minimal 8 karakter". *(4a; FR-02; clarify 2026-11-30)*
- **FR-005**: Jika pemeriksaan FR-003 lolos, aplikasi MUST mengirim nama, nomor HP, alamat, dan kata sandi ke API. *(langkah 5)*
- **FR-006**: Jika API menyimpan akun, aplikasi MUST langsung membuka layar Masuk dan menampilkan pesan "Akun berhasil dibuat. Silakan masuk." di layar itu. *(langkah 6–7; clarify 2026-11-30)*
- **FR-007**: Jika API menolak karena nomor HP sudah terdaftar (409), aplikasi MUST menampilkan pesan "Nomor HP sudah terdaftar" pada isian nomor HP, MUST mempertahankan isian nama, nomor HP, dan alamat, dan MUST mengosongkan isian kata sandi. *(6a; FR-02; clarify 2026-11-30)*
- **FR-007a**: Jika API menolak karena validasi (422), aplikasi MUST menampilkan pesan dari API pada isian yang disebut API, atau sebagai pesan umum di layar bila tidak ada isian yang disebut; bila tidak ada isian yang dikenal dan API tidak memberi pesan, aplikasi MUST menampilkan pesan umum "Pendaftaran gagal, coba lagi"; dan MUST mempertahankan semua isian. *(6b)*
- **FR-007b**: Jika terjadi galat server atau respons tak terduga lainnya, aplikasi MUST menampilkan pesan umum "Pendaftaran gagal, coba lagi" dan MUST mempertahankan semua isian. *(6c)*
- **FR-008**: Sebelum mengirim, aplikasi MUST memeriksa apakah perangkat terhubung ke jaringan; jika tidak, data MUST NOT dikirim. Jika perangkat tidak terhubung, atau pengiriman gagal terhubung ke API, atau batas waktu habis tanpa respons, aplikasi MUST menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi." dan MUST mempertahankan semua isian di layar. *(5a; clarify 2026-11-30)*
- **FR-009**: Pendaftaran MUST NOT meminta OTP. *(pascakondisi; BR-12)*
- **FR-010**: Kata sandi MUST NOT disimpan di perangkat, dan nomor HP MUST NOT ditulis ke log. *(NFR-06; constitution prinsip VI. Ini batasan, bukan perilaku baru.)*
- **FR-011**: Teks antarmuka MUST berbahasa Indonesia. *(NFR-08)*
- **FR-012**: Layar Daftar Akun MUST memuat "Sudah punya akun?" dengan tombol Masuk yang membuka layar Masuk tanpa mengirim data dan tanpa pesan. *(clarify 2026-12-02)*

### Key Entities *(include if feature involves data)*

- **Warga** (jenis **Pengguna** dalam *domain model*): masyarakat yang memiliki akun. Data pendaftarannya nama, nomor HP, alamat, dan kata sandi. Nomor HP dipakai untuk masuk (BR-12), dan API menolak nomor HP yang sudah terdaftar (409). Kata sandi hanya dikirim ke API dan tidak disimpan di perangkat.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1–US4 lulus di perangkat Android fisik.
- **SC-002**: Pada setiap percobaan dengan isian yang salah, semua isian yang salah ditandai beserta pesannya dalam satu kali tekan Daftar, dan tidak ada data yang terkirim ke API.
- **SC-003**: Warga dengan data sah dan nomor HP baru selesai mendaftar tanpa langkah verifikasi tambahan (0 langkah OTP) dan tiba di layar Masuk.
- **SC-004**: Pada percobaan tanpa jaringan, semua isian yang sudah diketik masih ada setelah pesan tampil, sehingga warga tidak perlu mengetik ulang.

## Assumptions

- Sumber perilaku adalah teks UC-01.md v0.7 ditambah jawaban clarify sesi 2026-11-30 (bagian Clarifications). Hal lain yang tidak diatur dicatat sebagai temuan di `robustness-notes.md`, bukan diasumsikan di sini.
- S1b "Daftar (galat)" adalah keadaan galat dari layar Daftar Akun (S1), bukan layar terpisah.
- Penyimpanan akun, keunikan nomor HP, dan penolakan 409 dikerjakan API tim web (NFR-02). Aplikasi tidak memeriksa keunikan nomor HP sendiri.
- Kontrak API final belum ada. Sampai kontrak itu ada, dipakai API tiruan yang mengikuti `docs/03-api/kebutuhan-api-mobile.md`.
- Aplikasi tidak masuk otomatis setelah pendaftaran. Warga masuk lewat UC-02.
- Lupa kata sandi (P-11) di luar cakupan UC-01.
