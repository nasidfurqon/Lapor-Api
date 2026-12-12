# Panduan Membaca Robustness dan Class Diagram Lapor Api

Dokumen ini menjelaskan cara membaca robustness diagram dan class diagram untuk setiap use case dari 11 use case aplikasi mobile.
Isi per use case disusun langsung dari berkas `robustness.puml`, `class-UC-xx.puml`, dan `teks-use-case.md`.
Acuan teori adalah Rosenberg dan Stephens (2007).

## Cara umum membaca robustness diagram

### Arti simbol

| Simbol | Arti |
| --- | --- |
| Aktor (orang kecil) | Pengguna atau sistem luar yang memulai atau menerima alur. |
| Boundary (lingkaran dengan garis tegak di kiri) | Penghubung sistem dengan dunia luar, misalnya layar, dialog, GPS, kamera, atau API Lapor Api (hlm. 103). |
| Control (lingkaran dengan panah di atas) | Pengatur logika, yaitu satu langkah kerja seperti "validasi data" atau "kirim laporan". |
| Entity (lingkaran dengan garis di bawah) | Objek data domain, misalnya Laporan atau Sesi. Entity bukan tabel database (hlm. 29). |
| Catatan teks use case | Teks skenario yang menjadi sumber diagram. |

API Lapor Api digambar sebagai boundary karena aplikasi mobile tidak menyentuh database secara langsung.
Database berada di belakang server dan tidak muncul di diagram aplikasi mobile.

### Arti label pada panah

- Angka saja (misalnya `3`) berarti langkah alur utama nomor 3.
- Angka dengan huruf (misalnya `3a`) berarti alur alternatif dari langkah 3, dan hanya satu cabang yang terjadi.
- Beberapa angka (misalnya `5, 6`) berarti panah itu dipakai pada beberapa langkah.
- Label berawalan bintang (misalnya `*a sesi berakhir`) berarti alternatif yang bisa terjadi di langkah mana pun.
- Label berawalan nama bagian (misalnya `Beranda`, `Laporan Terakhir`, `LAPOR`, `prasyarat izin`) berarti panah itu menggambarkan paragraf bernama sama di bawah alur alternatif pada teks use case, bukan langkah bernomor.
- Beberapa panah berlabel sama dari satu elemen berarti langkah yang sama dan terjadi berurutan, bukan paralel. Urutan pastinya terlihat di sequence diagram.
- Panah berlabel berbeda dari satu elemen berarti percabangan, dan hanya satu yang dijalankan.

### Aturan sambungan (R&S Bab 5)

- Aktor hanya terhubung ke boundary.
- Boundary dan entity hanya terhubung lewat control.
- Boundary tidak terhubung langsung ke boundary lain.

### Langkah praktis membaca

1. Baca teks use case di catatan.
2. Mulai dari aktor, ikuti panah berlabel `1`, lalu `2`, dan seterusnya.
3. Setelah alur utama selesai, kembali ke elemen tempat cabang keluar dan ikuti panah alternatif.
4. Cocokkan setiap langkah dengan kalimat di teks use case.

## Cara umum membaca class diagram

### Stereotype

- `<<boundary>>` adalah kelas layar atau penghubung keluar, misalnya halaman dan `ApiClient`.
- `<<control>>` adalah kelas yang mengatur alur, biasanya berakhiran `Service` atau `Controller`.
- `<<entity>>` adalah objek data domain.
- `interface` adalah kontrak yang harus diwujudkan kelas lain.

### Jenis garis

| Garis | Arti |
| --- | --- |
| Garis lurus dengan panah terbuka `-->` | Asosiasi berarah: kelas asal menyimpan rujukan ke kelas tujuan. |
| Garis putus-putus dengan panah terbuka `..>` | Ketergantungan: kelas asal memakai atau memanggil kelas tujuan saat berjalan. |
| Garis putus-putus dengan segitiga kosong `..|>` | Realisasi: kelas mewujudkan interface. |
| Garis lurus dengan segitiga kosong `--|>` | Generalisasi: kelas turunan dari kelas induk. |
| Belah ketupat hitam `*--` | Komposisi: bagian ikut hilang bila keseluruhan hilang. |
| Belah ketupat putih `o--` | Agregasi: bagian tetap ada walau keseluruhan hilang. |

### Kata kunci «use» dan «create»

- Setiap garis ketergantungan (putus-putus) diberi kata kunci baku UML:
  - **«use»** (*usage dependency*): kelas asal membutuhkan kelas tujuan untuk menjalankan tugasnya, misalnya memanggil method atau membuka layar.
  - **«create»**: kelas asal membuat objek baru dari kelas tujuan.
- Bila bentuk pemakaiannya tidak punya kata kunci baku, namanya ditulis di bawah kata kunci, misalnya «use» lalu *melempar* (menghasilkan kesalahan), *menghasilkan* (nilai kembalian), *mengirim*, atau *dibuat dari*.
- Segitiga ▶ hanya dipakai pada garis asosiasi (garis lurus) untuk arah baca nama relasi. Garis ketergantungan tidak memakainya, karena arahnya sudah ditunjukkan ujung panah terbuka.
- Operasi bertanda **«create»** adalah konstruktor, yaitu operasi yang membuat objek baru dari kelas itu.

### Multiplisitas dan label

- Angka di ujung garis (misalnya `1` dan `0..*`) menunjukkan jumlah objek yang terlibat.
- Tanda `>` atau `▶` pada label menunjukkan arah membaca kalimat relasi.
- Catatan (kotak dengan sudut terlipat) berisi penjelasan tambahan dan tidak termasuk relasi.

### Langkah praktis membaca

1. Mulai dari kelas boundary yang dipakai aktor.
2. Ikuti garis ke control untuk melihat siapa yang mengatur alurnya.
3. Ikuti garis dari control ke entity dan boundary keluar, misalnya `ApiClient`.
4. Lihat realisasi interface untuk mengetahui kontrak yang dipenuhi kelas.

### Cara membaca penjelasan relasi per use case

Setiap relasi di bagian class diagram ditulis dalam empat baris:

- **Judul** berisi arah relasi (`A` → `B`) dan jenis garisnya.
- **Kenapa** menjelaskan alasan `A` membutuhkan `B`, berdasarkan peran kedua kelas.
- **Kenapa memakai relasi ini** menjelaskan alasan jenis garis itu yang dipilih, dan kenapa bukan jenis garis lain yang mirip.
- **Dipakai kapan** menunjukkan pesan di sequence diagram yang memakai relasi itu, beserta kondisinya.
  - "alur utama" berarti pesan terjadi tanpa syarat khusus.
  - Teks dalam kurung siku, misalnya `[isian benar] → [terhubung]`, adalah syarat blok `alt` atau `opt` yang harus terpenuhi, dibaca dari luar ke dalam.
  - "setelah aktor: …" menunjukkan tindakan aktor terakhir sebelum pesan itu terjadi.

Relasi antardata (misalnya `Citizen` — `Report`) tidak punya pesan khusus, karena garis itu menggambarkan hubungan kepemilikan data, bukan pemanggilan method.


---

## UC-01 Mendaftar akun warga

- Aktor: Warga
- Prasyarat: Warga belum punya akun dan sudah membuka aplikasi.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Warga membuka layar Daftar Akun dari layar Masuk.
    - **Warga** (aktor) → **Layar Masuk** (boundary)
    - **Layar Masuk** (boundary) → **Buka layar daftar akun** (control)
    - **Buka layar daftar akun** (control) → **Layar Daftar Akun** (boundary)
2. Warga mengisi nama, nomor HP, alamat, dan kata sandi.
    - **Warga** (aktor) → **Layar Daftar Akun** (boundary) — label "2, 3"
3. Warga menekan Daftar.
    - **Warga** (aktor) → **Layar Daftar Akun** (boundary) — label "2, 3"
    - **Layar Daftar Akun** (boundary) → **Periksa isian pendaftaran** (control)
4. Aplikasi memeriksa bahwa semua isian sudah terisi dan kata sandi paling sedikit 8 karakter. Isian yang hanya berisi spasi dianggap kosong, sedangkan spasi di kata sandi tetap dihitung.
    - **Periksa isian pendaftaran** (control) → **Warga** (entity)
5. Aplikasi mengirim data pendaftaran ke server.
    - **Periksa isian pendaftaran** (control) → **Periksa koneksi jaringan** (control)
    - **Periksa koneksi jaringan** (control) → **Kirim data pendaftaran** (control)
    - **Kirim data pendaftaran** (control) → **Warga** (entity)
    - **Kirim data pendaftaran** (control) → **API Lapor Api** (boundary) — label "5, 6"
6. Server menyimpan akun Warga.
    - **Kirim data pendaftaran** (control) → **API Lapor Api** (boundary) — label "5, 6"
7. Aplikasi membuka layar Masuk dan menampilkan "Akun berhasil dibuat. Silakan masuk."
    - **Kirim data pendaftaran** (control) → **Buka layar masuk** (control)
    - **Buka layar masuk** (control) → **Layar Masuk** (boundary)
    - **Buka layar masuk** (control) → **Tampilkan akun berhasil dibuat** (control)
    - **Tampilkan akun berhasil dibuat** (control) → **Layar Masuk** (boundary)

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **4a**: Ada isian kosong atau kata sandi kurang dari 8 karakter: aplikasi menandai isian itu dengan "Isian ini wajib diisi" atau "Kata sandi minimal 8 karakter", dan data tidak dikirim.
    - **Periksa isian pendaftaran** (control) → **4a Tandai isian yang salah** (control)
    - **4a Tandai isian yang salah** (control) → **Layar Daftar Akun** (boundary)
- **5a**: Tidak ada koneksi internet, baik sebelum mengirim maupun karena pengiriman terputus atau terlalu lama: aplikasi menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi." Isian tetap seperti semula.
    - **Periksa koneksi jaringan** (control) → **5a Tampilkan jaringan tidak tersedia** (control)
    - **Kirim data pendaftaran** (control) → **5a Tampilkan jaringan tidak tersedia** (control)
    - **5a Tampilkan jaringan tidak tersedia** (control) → **Layar Daftar Akun** (boundary)
- **6a**: Nomor HP sudah terdaftar: aplikasi menampilkan "Nomor HP sudah terdaftar" di bawah isian nomor HP. Nama, nomor HP, dan alamat tetap, tetapi kata sandi dikosongkan.
    - **Kirim data pendaftaran** (control) → **6a Tampilkan nomor HP sudah terdaftar** (control)
    - **6a Tampilkan nomor HP sudah terdaftar** (control) → **Layar Daftar Akun** (boundary)
    - **6a Tampilkan nomor HP sudah terdaftar** (control) → **6a Kosongkan isian kata sandi** (control)
    - **6a Kosongkan isian kata sandi** (control) → **Layar Daftar Akun** (boundary)
- **6b**: Server menolak isian tertentu: aplikasi menampilkan pesan dari server di bawah isian yang dimaksud, atau sebagai pesan umum bila server tidak menyebut isiannya. Isian tetap.
    - **Kirim data pendaftaran** (control) → **6b Tampilkan galat validasi API** (control)
    - **6b Tampilkan galat validasi API** (control) → **Layar Daftar Akun** (boundary)
- **6c**: Server sedang bermasalah atau jawabannya tidak dikenali: aplikasi menampilkan "Pendaftaran gagal, coba lagi". Isian tetap.
    - **Kirim data pendaftaran** (control) → **6c Tampilkan pendaftaran gagal** (control)
    - **6c Tampilkan pendaftaran gagal** (control) → **Layar Daftar Akun** (boundary)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `LoginPage`, `RegisterPage`, `ApiClient` |
| Control (pengatur alur) | `RegistrationService` |
| Entity (objek data domain) | `User`, `Citizen` |
| Interface (kontrak/tipe) | `CitizenRegistrationData` |
| Kelas pembantu | `NetworkStatus`, `FieldError`, `RegistrationOutcome`, `ApiError`, `NetworkError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`Citizen` → `User`** — generalisasi (garis lurus, segitiga kosong)
    - **Kenapa:** `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) adalah jenis khusus dari `User` (pengguna aplikasi secara umum). Karena itu `Citizen` mewarisi semua sifat `User`.
    - **Kenapa memakai relasi ini:** Generalisasi dipakai karena hubungan keduanya berbentuk "adalah": `Citizen` adalah `User`. Semua yang berlaku untuk `User` juga berlaku untuk `Citizen`. Bukan realisasi, karena `User` adalah kelas, bukan interface.
    - **Dipakai kapan:** berlaku selalu: setiap objek `Citizen` juga merupakan `User`.
- **`Citizen` → `CitizenRegistrationData`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `CitizenRegistrationData` adalah bentuk data pendaftaran yang dikirim ke server. `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) mengisi kontrak itu, sehingga kelas lain cukup mengenal `CitizenRegistrationData` tanpa harus bergantung langsung pada `Citizen`. Kontrak ini dipakai oleh `ApiClient`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `CitizenRegistrationData` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `Citizen` tidak mewarisi isi apa pun dari `CitizenRegistrationData`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `CitizenRegistrationData` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `postRegistration(citizen)` — [isian valid] → [terhubung]; setelah aktor: tekan "Daftar".
- **`LoginPage` → `RegisterPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LoginPage` (layar Masuk) memakai `RegisterPage` (layar Daftar Akun) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LoginPage` hanya memanggil method `RegisterPage` saat method berjalan. `LoginPage` tidak menyimpan `RegisterPage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `RegisterPage` berubah, `LoginPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `LoginPage` membutuhkan `RegisterPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — alur utama; setelah aktor: tekan "Daftar Akun".
- **`RegisterPage` → `LoginPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `RegisterPage` (layar Daftar Akun) memakai `LoginPage` (layar Masuk) untuk memanggil `openAfterRegistration()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `RegisterPage` hanya memanggil method `LoginPage` saat method berjalan. `RegisterPage` tidak menyimpan `LoginPage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginPage` berubah, `RegisterPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `RegisterPage` membutuhkan `LoginPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openAfterRegistration()` — [isian valid] → [terhubung] → [berhasil]; setelah aktor: tekan "Daftar".
- **`RegisterPage` → `Citizen`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `RegisterPage` (layar Daftar Akun) membuat objek `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `Citizen` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `RegisterPage` tidak menyimpan `Citizen` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Citizen` berubah, `RegisterPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `RegisterPage` membuat objek baru `Citizen`.
    - **Dipakai kapan:** `new Citizen(name, phoneNumber, address, password)` — alur utama; setelah aktor: tekan "Daftar".
- **`RegisterPage` → `RegistrationService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `RegisterPage` (layar Daftar Akun) memakai `RegistrationService` (pengatur alur pendaftaran akun) untuk memanggil `register()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `RegisterPage` hanya memanggil method `RegistrationService` saat method berjalan. `RegisterPage` tidak menyimpan `RegistrationService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `RegistrationService` berubah, `RegisterPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `RegisterPage` membutuhkan `RegistrationService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `register(citizen)` — alur utama; setelah aktor: tekan "Daftar".
- **`RegistrationService` → `Citizen`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `RegistrationService` (pengatur alur pendaftaran akun) memeriksa `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) untuk memanggil `validate()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `RegistrationService` hanya memanggil method `Citizen` saat method berjalan. `RegistrationService` tidak menyimpan `Citizen` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Citizen` berubah, `RegistrationService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "memeriksa" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `validate()` — alur utama; setelah aktor: tekan "Daftar".
- **`RegistrationService` → `NetworkStatus`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `RegistrationService` (pengatur alur pendaftaran akun) memakai `NetworkStatus` (pemeriksa apakah perangkat terhubung ke internet) untuk memanggil `isOnline()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `RegistrationService` hanya memanggil method `NetworkStatus` saat method berjalan. `RegistrationService` tidak menyimpan `NetworkStatus` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkStatus` berubah, `RegistrationService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `RegistrationService` membutuhkan `NetworkStatus` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `isOnline()` — [isian valid]; setelah aktor: tekan "Daftar".
- **`RegistrationService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `RegistrationService` (pengatur alur pendaftaran akun) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `postRegistration()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `RegistrationService` hanya memanggil method `ApiClient` saat method berjalan. `RegistrationService` tidak menyimpan `ApiClient` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiClient` berubah, `RegistrationService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `RegistrationService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `postRegistration(citizen)` — [isian valid] → [terhubung]; setelah aktor: tekan "Daftar".
- **`RegistrationService` → `RegistrationOutcome`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `RegistrationService` (pengatur alur pendaftaran akun) mengembalikan `RegistrationOutcome` (hasil proses pendaftaran untuk ditampilkan di layar) sebagai hasil kerjanya lewat `register()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `RegistrationOutcome` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `RegistrationService` tidak menyimpan `RegistrationOutcome` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `RegistrationOutcome` berubah, `RegistrationService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `register(citizen)` — alur utama; setelah aktor: tekan "Daftar".
- **`ApiClient` → `CitizenRegistrationData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengirim data berbentuk `CitizenRegistrationData` (bentuk data pendaftaran yang dikirim ke server). Bentuk ini menentukan isian yang dikirim.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenRegistrationData` hanya diterima atau dikirim sebagai parameter method. `ApiClient` tidak menyimpan `CitizenRegistrationData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenRegistrationData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "mengirim" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `postRegistration(citizen)` — [isian valid] → [terhubung]; setelah aktor: tekan "Daftar".
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`Citizen` → `FieldError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) mengembalikan `FieldError` (kesalahan pada satu isian beserta pesannya) sebagai hasil kerjanya lewat `validate()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `FieldError` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `Citizen` tidak menyimpan `FieldError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `FieldError` berubah, `Citizen` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `validate()` — alur utama; setelah aktor: tekan "Daftar".
- **`RegistrationOutcome` → `FieldError`** — agregasi (belah ketupat putih)
    - **Kenapa:** `RegistrationOutcome` (hasil proses pendaftaran untuk ditampilkan di layar) mengumpulkan `FieldError` (kesalahan pada satu isian beserta pesannya). `FieldError` tetap bisa ada tanpa `RegistrationOutcome`. Satu `RegistrationOutcome` berisi nol atau banyak `FieldError`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `RegistrationOutcome` berisi kumpulan `FieldError` (nol atau banyak), tetapi `FieldError` adalah objek mandiri. `FieldError` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `RegistrationOutcome`. Bukan komposisi, karena `FieldError` tidak ikut hilang bila `RegistrationOutcome` hilang.
    - **Dipakai kapan:** saat `RegistrationOutcome` dibuat, misalnya ketika hasil proses atau jawaban server disusun.
- **`ApiError` → `FieldError`** — agregasi (belah ketupat putih)
    - **Kenapa:** `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) mengumpulkan `FieldError` (kesalahan pada satu isian beserta pesannya). `FieldError` tetap bisa ada tanpa `ApiError`. Satu `ApiError` berisi nol atau banyak `FieldError`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `ApiError` berisi kumpulan `FieldError` (nol atau banyak), tetapi `FieldError` adalah objek mandiri. `FieldError` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `ApiError`. Bukan komposisi, karena `FieldError` tidak ikut hilang bila `ApiError` hilang.
    - **Dipakai kapan:** saat `ApiError` dibuat, misalnya ketika hasil proses atau jawaban server disusun.

---

## UC-02 Masuk ke aplikasi

- Aktor: Warga, Petugas Polres, Petugas Instansi
- Prasyarat: pengguna sudah punya akun.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Pengguna membuka layar Masuk.
    - **Periksa sesi tersimpan** (control) → **Layar Masuk** (boundary) — label "1 tanpa token"
    - **Warga** (aktor) → **Layar Masuk** (boundary) — label "1, 2"
    - **Petugas** (aktor) → **Layar Masuk** (boundary) — label "1, 2"
2. Pengguna mengisi nomor HP dan kata sandi, lalu menekan Masuk.
    - **Warga** (aktor) → **Layar Masuk** (boundary) — label "1, 2"
    - **Petugas** (aktor) → **Layar Masuk** (boundary) — label "1, 2"
    - **Layar Masuk** (boundary) → **Periksa isian masuk** (control)
3. Aplikasi mengirim nomor HP dan kata sandi ke server.
    - **Periksa isian masuk** (control) → **Periksa koneksi jaringan** (control)
    - **Periksa koneksi jaringan** (control) → **Kirim data masuk** (control)
    - **Kirim data masuk** (control) → **API Lapor Api** (boundary) — label "3, 4"
4. Server memeriksa akun, lalu mengirim kembali sesi beserta peran pengguna.
    - **Kirim data masuk** (control) → **API Lapor Api** (boundary) — label "3, 4"
    - **Kirim data masuk** (control) → **Periksa peran pengguna** (control)
    - **Periksa peran pengguna** (control) → **Pengguna** (entity)
5. Aplikasi menyimpan sesi itu dengan aman di perangkat.
    - **Periksa peran pengguna** (control) → **Simpan token sesi** (control)
    - **Simpan token sesi** (control) → **Sesi** (entity)
6. Aplikasi membuka halaman awal sesuai peran: Warga ke Beranda Warga, Petugas ke Daftar Tugas.
    - **Simpan token sesi** (control) → **Buka beranda sesuai peran** (control)
    - **Buka beranda sesuai peran** (control) → **Pengguna** (entity)
    - **Buka beranda sesuai peran** (control) → **Layar Beranda Warga** (boundary) — label "6 Warga"
    - **Buka beranda sesuai peran** (control) → **Layar Daftar Tugas** (boundary) — label "6 Petugas"

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **1a**: Aplikasi dibuka saat sesi masih tersimpan: aplikasi langsung membuka halaman awal sesuai peran tanpa layar Masuk.
    - **Periksa sesi tersimpan** (control) → **Sesi** (entity)
    - **Periksa sesi tersimpan** (control) → **Buka beranda sesuai peran** (control) — label "1a ada token"
- **2a**: Nomor HP atau kata sandi kosong: aplikasi menandai isian itu dengan "Isian ini wajib diisi" dan data tidak dikirim. Nomor HP yang hanya berisi spasi dianggap kosong.
    - **Periksa isian masuk** (control) → **2a Tandai isian kosong** (control)
    - **2a Tandai isian kosong** (control) → **Layar Masuk** (boundary)
- **3a**: Tidak ada koneksi internet, baik sebelum mengirim maupun karena pengiriman terputus atau terlalu lama: aplikasi menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi." Kedua isian tetap.
    - **Periksa koneksi jaringan** (control) → **3a Tampilkan jaringan tidak tersedia** (control)
    - **Kirim data masuk** (control) → **3a Tampilkan jaringan tidak tersedia** (control)
    - **3a Tampilkan jaringan tidak tersedia** (control) → **Layar Masuk** (boundary)
- **4a**: Nomor HP atau kata sandi salah: aplikasi menampilkan "Nomor HP atau kata sandi salah." tanpa menyebut bagian yang salah.
    - **Kirim data masuk** (control) → **4a Tampilkan nomor HP atau kata sandi salah** (control)
    - **4a Tampilkan nomor HP atau kata sandi salah** (control) → **Layar Masuk** (boundary)
    - **4a Tampilkan nomor HP atau kata sandi salah** (control) → **4a-4c Kosongkan isian kata sandi** (control)
- **4a-4c**: (4a) Nomor HP atau kata sandi salah: aplikasi menampilkan "Nomor HP atau kata sandi salah." tanpa menyebut bagian yang salah. (4b) Akun dinonaktifkan: aplikasi menampilkan "Akun Anda dinonaktifkan. Hubungi Admin Polres." (4c) Akun milik admin: aplikasi menampilkan "Akun admin masuk melalui aplikasi web." dan sesi tidak disimpan.
    - **4a-4c Kosongkan isian kata sandi** (control) → **Layar Masuk** (boundary)
- **4b**: Akun dinonaktifkan: aplikasi menampilkan "Akun Anda dinonaktifkan. Hubungi Admin Polres."
    - **Kirim data masuk** (control) → **4b Tampilkan akun dinonaktifkan** (control)
    - **4b Tampilkan akun dinonaktifkan** (control) → **Layar Masuk** (boundary)
    - **4b Tampilkan akun dinonaktifkan** (control) → **4a-4c Kosongkan isian kata sandi** (control)
- **4c**: Akun milik admin: aplikasi menampilkan "Akun admin masuk melalui aplikasi web." dan sesi tidak disimpan.
    - **Kirim data masuk** (control) → **4c Tampilkan admin masuk lewat web** (control)
    - **Periksa peran pengguna** (control) → **4c Tampilkan admin masuk lewat web** (control) — label "4c peran admin"
    - **4c Tampilkan admin masuk lewat web** (control) → **Layar Masuk** (boundary)
    - **4c Tampilkan admin masuk lewat web** (control) → **4a-4c Kosongkan isian kata sandi** (control)
- **4d**: Server bermasalah, atau peran akun kosong atau tidak dikenali: aplikasi menampilkan "Gagal masuk, coba lagi". Kedua isian tetap. (pada 4a, 4b, dan 4c nomor HP tetap, kata sandi dikosongkan)
    - **Kirim data masuk** (control) → **4d Tampilkan gagal masuk** (control)
    - **Periksa peran pengguna** (control) → **4d Tampilkan gagal masuk** (control) — label "4d peran tidak dikenal"
    - **4d Tampilkan gagal masuk** (control) → **Layar Masuk** (boundary)
- **sesi berakhir**: aplikasi menghapus sesi dan kembali ke layar Masuk dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali."
    - **API Lapor Api** (boundary) → **Hapus token sesi** (control)
    - **Hapus token sesi** (control) → **Sesi** (entity)
    - **Hapus token sesi** (control) → **Kembali ke layar masuk** (control)
    - **Kembali ke layar masuk** (control) → **Layar Masuk** (boundary)
    - **Kembali ke layar masuk** (control) → **Tampilkan sesi berakhir** (control)
    - **Tampilkan sesi berakhir** (control) → **Layar Masuk** (boundary)

**Panah tanpa label** — panah pendukung yang berlaku pada langkah di sekitarnya, misalnya layar yang menampilkan hasil kepada aktor.

    - **Layar Beranda Warga** (boundary) → **Warga** (aktor)
    - **Layar Daftar Tugas** (boundary) → **Petugas** (aktor)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `LoginPage`, `CitizenHomePage`, `TaskListPage`, `ApiClient` |
| Control (pengatur alur) | `AuthService` |
| Entity (objek data domain) | `User`, `Session` |
| Interface (kontrak/tipe) | `AuthPages`, `PageNavigation`, `LoginPageNavigation`, `LoginRequestData`, `SessionData` |
| Kelas pembantu | `LoginCredentials`, `SecureStorage`, `LoginResult`, `LoginOutcome`, `NetworkStatus`, `FieldError`, `ApiError`, `NetworkError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`User` → `Session`** — asosiasi (garis lurus)
    - **Kenapa:** `User` (pengguna aplikasi secara umum) memiliki `Session` (sesi masuk berisi token, peran, dan id pengguna). Satu `User` berhubungan dengan nol atau satu `Session`.
    - **Kenapa memakai relasi ini:** Asosiasi tanpa panah dipakai karena garis ini menggambarkan keterkaitan antardata domain, bukan pemanggilan method. Multiplisitas menunjukkan bahwa satu `User` berhubungan dengan nol atau satu `Session`, dan satu `Session` berhubungan dengan satu `User`. Bukan komposisi atau agregasi, karena tidak ada yang menjadi bagian dari yang lain.
    - **Dipakai kapan:**
        - hubungan ini terbentuk saat objek `Session` dibuat:
        - `new Session(token, role, userId)` — [1a token tersimpan]
        - `new Session(token, role, userId)` — [isian terisi] → [terhubung] → [berhasil] → [peran Warga / Petugas Polres / Petugas Instansi]; setelah aktor: tekan "Masuk"
- **`Session` → `SessionData`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `SessionData` adalah bentuk data sesi yang ditulis ke penyimpanan. `Session` (sesi masuk berisi token, peran, dan id pengguna) mengisi kontrak itu, sehingga kelas lain cukup mengenal `SessionData` tanpa harus bergantung langsung pada `Session`. Kontrak ini dipakai oleh `SecureStorage`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `SessionData` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `Session` tidak mewarisi isi apa pun dari `SessionData`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `SessionData` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `saveSession(session)` — [isian terisi] → [terhubung] → [berhasil] → [peran Warga / Petugas Polres / Petugas Instansi]; setelah aktor: tekan "Masuk".
- **`LoginCredentials` → `LoginRequestData`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `LoginRequestData` adalah bentuk data masuk yang dikirim ke server. `LoginCredentials` (nomor HP dan kata sandi yang diisi pengguna) mengisi kontrak itu, sehingga kelas lain cukup mengenal `LoginRequestData` tanpa harus bergantung langsung pada `LoginCredentials`. Kontrak ini dipakai oleh `ApiClient`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `LoginRequestData` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `LoginCredentials` tidak mewarisi isi apa pun dari `LoginRequestData`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `LoginRequestData` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** setiap kali kelas lain memakai `LoginCredentials` sebagai `LoginRequestData`.
- **`LoginPage` → `LoginCredentials`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LoginPage` (layar Masuk) membuat objek `LoginCredentials` (nomor HP dan kata sandi yang diisi pengguna) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LoginCredentials` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `LoginPage` tidak menyimpan `LoginCredentials` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginCredentials` berubah, `LoginPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `LoginPage` membuat objek baru `LoginCredentials`.
    - **Dipakai kapan:** `new LoginCredentials(phoneNumber, password)` — alur utama; setelah aktor: tekan "Masuk".
- **`LoginPage` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LoginPage` (layar Masuk) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `login()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LoginPage` hanya memanggil method `AuthService` saat method berjalan. `LoginPage` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `LoginPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `LoginPage` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `login(credentials)` — alur utama; setelah aktor: tekan "Masuk".
- **`AuthService` → `LoginCredentials`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memeriksa `LoginCredentials` (nomor HP dan kata sandi yang diisi pengguna) untuk memanggil `validate()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `LoginCredentials` saat method berjalan. `AuthService` tidak menyimpan `LoginCredentials` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginCredentials` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "memeriksa" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `validate()` — alur utama; setelah aktor: tekan "Masuk".
- **`AuthService` → `NetworkStatus`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memakai `NetworkStatus` (pemeriksa apakah perangkat terhubung ke internet) untuk memanggil `isOnline()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `NetworkStatus` saat method berjalan. `AuthService` tidak menyimpan `NetworkStatus` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkStatus` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `NetworkStatus` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `isOnline()` — [isian terisi]; setelah aktor: tekan "Masuk".
- **`AuthService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `postLogin()`, `setTokenProvider()`, `setUnauthorizedHandler()`, `setUserIdProvider()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `ApiClient` saat method berjalan. `AuthService` tidak menyimpan `ApiClient` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiClient` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `setTokenProvider(tokenProvider)` — alur utama
        - `setUserIdProvider(userIdProvider)` — alur utama
        - `setUnauthorizedHandler(handleSessionExpired)` — alur utama
- **`AuthService` → `Session`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) membuat objek `Session` (sesi masuk berisi token, peran, dan id pengguna) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `currentSession: Session | null` di `AuthService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:**
        - `new Session(token, role, userId)` — [1a token tersimpan]
        - `new Session(token, role, userId)` — [isian terisi] → [terhubung] → [berhasil] → [peran Warga / Petugas Polres / Petugas Instansi]; setelah aktor: tekan "Masuk"
- **`AuthService` → `SecureStorage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memakai `SecureStorage` (penyimpanan aman sesi di perangkat) untuk memanggil `clearSession()`, `loadSession()`, `saveSession()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `SecureStorage` saat method berjalan. `AuthService` tidak menyimpan `SecureStorage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `SecureStorage` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `SecureStorage` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `loadSession()` — alur utama
        - `saveSession(session)` — [isian terisi] → [terhubung] → [berhasil] → [peran Warga / Petugas Polres / Petugas Instansi]; setelah aktor: tekan "Masuk"
        - `clearSession()` — alur utama; setelah aktor: tekan "Masuk"
- **`AuthService` → `LoginOutcome`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) mengembalikan `LoginOutcome` (hasil proses masuk untuk ditampilkan di layar) sebagai hasil kerjanya lewat `login()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LoginOutcome` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `AuthService` tidak menyimpan `LoginOutcome` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginOutcome` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `login(credentials)` — alur utama; setelah aktor: tekan "Masuk".
- **`AuthService` → `AuthPages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthPages` (kumpulan layar yang dibuka setelah masuk atau saat sesi berakhir) diberikan kepada `AuthService` (pengatur masuk, sesi, dan keluar akun) saat `AuthService` dibuat. Lewat `AuthPages`, `AuthService` dapat membuka atau memperbarui layar `LoginPageNavigation`, `PageNavigation` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `AuthPages` disimpan di field privat `pages` milik `AuthService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `AuthService` memakai layanan `AuthPages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `AuthPages` untuk menjalankan tugasnya.
    - **Dipakai kapan:** saat `AuthService()` milik `AuthService` berjalan.
- **`AuthPages` → `LoginPageNavigation`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `AuthPages` (kumpulan layar yang dibuka setelah masuk atau saat sesi berakhir) menyimpan rujukan ke `LoginPageNavigation` (kontrak untuk membuka layar Masuk saat sesi berakhir) di atribut `loginPage: LoginPageNavigation`. `AuthService` memakai rujukan ini untuk membuka atau memperbarui `LoginPageNavigation`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `AuthPages` menyimpan rujukan ke `LoginPageNavigation` sebagai atribut dan memakainya selama `AuthPages` hidup. Panah menunjuk ke `LoginPageNavigation` karena hanya `AuthPages` yang mengenal `LoginPageNavigation`; `LoginPageNavigation` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** berlaku selama data `AuthPages` ada; garis ini menggambarkan hubungan antardata, bukan pemanggilan method.
- **`AuthPages` → `PageNavigation`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `AuthPages` (kumpulan layar yang dibuka setelah masuk atau saat sesi berakhir) menyimpan rujukan ke `PageNavigation` (kontrak umum untuk membuka sebuah layar) di atribut `citizenHomePage: PageNavigation`. `AuthService` memakai rujukan ini untuk membuka atau memperbarui `PageNavigation`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `AuthPages` menyimpan rujukan ke `PageNavigation` sebagai atribut dan memakainya selama `AuthPages` hidup. Panah menunjuk ke `PageNavigation` karena hanya `AuthPages` yang mengenal `PageNavigation`; `PageNavigation` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** berlaku selama data `AuthPages` ada; garis ini menggambarkan hubungan antardata, bukan pemanggilan method.
- **`LoginPageNavigation` → `PageNavigation`** — generalisasi (garis lurus, segitiga kosong)
    - **Kenapa:** `LoginPageNavigation` (kontrak untuk membuka layar Masuk saat sesi berakhir) adalah jenis khusus dari `PageNavigation` (kontrak umum untuk membuka sebuah layar). Karena itu `LoginPageNavigation` mewarisi semua sifat `PageNavigation`.
    - **Kenapa memakai relasi ini:** Generalisasi dipakai karena hubungan keduanya berbentuk "adalah": `LoginPageNavigation` adalah `PageNavigation`. Semua yang berlaku untuk `PageNavigation` juga berlaku untuk `LoginPageNavigation`. Bukan realisasi, karena `PageNavigation` adalah kelas, bukan interface.
    - **Dipakai kapan:** berlaku selalu: setiap objek `LoginPageNavigation` juga merupakan `PageNavigation`.
- **`LoginPage` → `LoginPageNavigation`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `LoginPageNavigation` adalah kontrak untuk membuka layar Masuk saat sesi berakhir. `LoginPage` (layar Masuk) mengisi kontrak itu, sehingga kelas lain cukup mengenal `LoginPageNavigation` tanpa harus bergantung langsung pada `LoginPage`. Kontrak ini dipakai oleh `AuthPages`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `LoginPageNavigation` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `LoginPage` tidak mewarisi isi apa pun dari `LoginPageNavigation`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `LoginPageNavigation` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `openAfterSessionExpired()` — alur utama; setelah aktor: tekan "Masuk".
- **`CitizenHomePage` → `PageNavigation`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `PageNavigation` adalah kontrak umum untuk membuka sebuah layar. `CitizenHomePage` (layar Beranda Warga) mengisi kontrak itu, sehingga kelas lain cukup mengenal `PageNavigation` tanpa harus bergantung langsung pada `CitizenHomePage`. Kontrak ini dipakai oleh `AuthPages`, `LoginPageNavigation`, `TaskListPage`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `PageNavigation` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `CitizenHomePage` tidak mewarisi isi apa pun dari `PageNavigation`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `PageNavigation` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `open()` — [isian terisi] → [terhubung] → [berhasil] → [peran Warga / Petugas Polres / Petugas Instansi] → [role = citizen]; setelah aktor: tekan "Masuk".
- **`TaskListPage` → `PageNavigation`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `PageNavigation` adalah kontrak umum untuk membuka sebuah layar. `TaskListPage` (layar Daftar Tugas) mengisi kontrak itu, sehingga kelas lain cukup mengenal `PageNavigation` tanpa harus bergantung langsung pada `TaskListPage`. Kontrak ini dipakai oleh `AuthPages`, `LoginPageNavigation`, `CitizenHomePage`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `PageNavigation` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `TaskListPage` tidak mewarisi isi apa pun dari `PageNavigation`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `PageNavigation` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `open()` — [isian terisi] → [terhubung] → [berhasil] → [peran Warga / Petugas Polres / Petugas Instansi] → [role = policeOfficer / agencyOfficer]; setelah aktor: tekan "Masuk".
- **`ApiClient` → `LoginRequestData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengirim data berbentuk `LoginRequestData` (bentuk data masuk yang dikirim ke server). Bentuk ini menentukan isian yang dikirim.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LoginRequestData` hanya diterima atau dikirim sebagai parameter method. `ApiClient` tidak menyimpan `LoginRequestData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginRequestData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "mengirim" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `setTokenProvider(tokenProvider)` — alur utama
        - `setUserIdProvider(userIdProvider)` — alur utama
- **`ApiClient` → `LoginResult`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `LoginResult` (jawaban server saat masuk berhasil, berisi token, peran, dan id pengguna) sebagai hasil kerjanya lewat `postLogin()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LoginResult` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `LoginResult` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginResult` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `postLogin(credentials)` — [isian terisi] → [terhubung]; setelah aktor: tekan "Masuk".
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`SecureStorage` → `SessionData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `SecureStorage` (penyimpanan aman sesi di perangkat) menyimpan `SessionData` (bentuk data sesi yang ditulis ke penyimpanan).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `SecureStorage` hanya memanggil method `SessionData` saat method berjalan. `SecureStorage` tidak menyimpan `SessionData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `SessionData` berubah, `SecureStorage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menyimpan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `loadSession()` — alur utama.
- **`LoginCredentials` → `FieldError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LoginCredentials` (nomor HP dan kata sandi yang diisi pengguna) mengembalikan `FieldError` (kesalahan pada satu isian beserta pesannya) sebagai hasil kerjanya lewat `validate()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `FieldError` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `LoginCredentials` tidak menyimpan `FieldError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `FieldError` berubah, `LoginCredentials` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `validate()` — alur utama; setelah aktor: tekan "Masuk".
- **`LoginOutcome` → `FieldError`** — agregasi (belah ketupat putih)
    - **Kenapa:** `LoginOutcome` (hasil proses masuk untuk ditampilkan di layar) mengumpulkan `FieldError` (kesalahan pada satu isian beserta pesannya). `FieldError` tetap bisa ada tanpa `LoginOutcome`. Satu `LoginOutcome` berisi nol atau banyak `FieldError`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `LoginOutcome` berisi kumpulan `FieldError` (nol atau banyak), tetapi `FieldError` adalah objek mandiri. `FieldError` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `LoginOutcome`. Bukan komposisi, karena `FieldError` tidak ikut hilang bila `LoginOutcome` hilang.
    - **Dipakai kapan:** saat `LoginOutcome` dibuat, misalnya ketika hasil proses atau jawaban server disusun.

---

## UC-03 Mengirim laporan karhutla

- Aktor: Warga
- Prasyarat: Warga sudah masuk (UC-02).

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Warga menekan tombol LAPOR di Beranda.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary)
    - **Layar Beranda Warga** (boundary) → **Mulai laporan** (control)
    - **Mulai laporan** (control) → **Periksa kesiapan lokasi** (control)
    - **Periksa kesiapan lokasi** (control) → **Lokasi** (entity) — label "1 lokasi Beranda"
    - **Periksa kesiapan lokasi** (control) → **Periksa izin kamera dan lokasi** (control) — label "1 siap"
2. Aplikasi membuka kamera, lalu Warga memotret titik api. Setelah memotret, aplikasi menampilkan pratinjau foto dengan pilihan Ulangi atau Lanjutkan. Satu laporan berisi satu foto.
    - **Periksa izin kamera dan lokasi** (control) → **Buka kamera** (control)
    - **Buka kamera** (control) → **Kamera Perangkat** (boundary)
    - **Warga** (aktor) → **Kamera Perangkat** (boundary)
    - **Kamera Perangkat** (boundary) → **Tampilkan pratinjau foto** (control)
    - **Tampilkan pratinjau foto** (control) → **Layar Pratinjau Foto** (boundary)
    - **Warga** (aktor) → **Layar Pratinjau Foto** (boundary)
    - **Layar Pratinjau Foto** (boundary) → **Buka kamera** (control) — label "2 Ulangi"
    - **Layar Pratinjau Foto** (boundary) → **Simpan foto dan waktu lapor** (control) — label "2 Lanjutkan"
    - **Simpan foto dan waktu lapor** (control) → **Foto** (entity)
    - **Simpan foto dan waktu lapor** (control) → **Laporan** (entity) — label "2, 3 waktu"
    - **Simpan foto dan waktu lapor** (control) → **Layar Isi Laporan** (boundary)
3. Aplikasi mengambil lokasi GPS beserta ketepatannya dan waktu secara otomatis. Lokasi diambil saat layar Isi Laporan terbuka, dan waktu lapor sama dengan waktu foto diambil.
    - **Simpan foto dan waktu lapor** (control) → **Laporan** (entity) — label "2, 3 waktu"
    - **Simpan foto dan waktu lapor** (control) → **Ambil lokasi GPS** (control)
    - **Ambil lokasi GPS** (control) → **Lokasi** (entity)
    - **Ambil lokasi GPS** (control) → **Layar Isi Laporan** (boundary)
4. Warga dapat menulis keterangan paling banyak 300 karakter tanpa memilih kategori. Jumlah karakter tampil di bawah isian.
    - **Warga** (aktor) → **Layar Isi Laporan** (boundary) — label "4, 5"
    - **Layar Isi Laporan** (boundary) → **Hitung karakter keterangan** (control)
    - **Hitung karakter keterangan** (control) → **Layar Isi Laporan** (boundary)
5. Warga menekan Kirim Laporan.
    - **Warga** (aktor) → **Layar Isi Laporan** (boundary) — label "4, 5"
    - **Layar Isi Laporan** (boundary) → **Periksa isian laporan** (control)
6. Aplikasi memeriksa bahwa foto dan lokasi sudah ada dan keterangan tidak lebih dari 300 karakter.
    - **Periksa isian laporan** (control) → **Laporan** (entity)
    - **Periksa isian laporan** (control) → **Foto** (entity)
    - **Periksa isian laporan** (control) → **Lokasi** (entity)
7. Aplikasi memperkecil ukuran foto tanpa menghapus data lokasi di dalamnya, lalu mengirim laporan beserta kode unik laporan ke server.
    - **Periksa isian laporan** (control) → **Perkecil foto** (control)
    - **Perkecil foto** (control) → **Foto** (entity)
    - **Perkecil foto** (control) → **Kirim laporan** (control)
    - **Kirim laporan** (control) → **Laporan** (entity)
    - **Kirim laporan** (control) → **API Lapor Api** (boundary) — label "7, 8"
8. Server menyimpan laporan sebagai kejadian baru berstatus Diterima dan mengirim nomor laporan.
    - **Kirim laporan** (control) → **API Lapor Api** (boundary) — label "7, 8"
    - **Kirim laporan** (control) → **Tampilkan laporan terkirim** (control)
9. Aplikasi menampilkan layar Laporan Terkirim berisi nomor laporan dan status Diterima, dengan tombol Kembali ke Beranda.
    - **Tampilkan laporan terkirim** (control) → **Laporan** (entity)
    - **Tampilkan laporan terkirim** (control) → **Kejadian** (entity)
    - **Tampilkan laporan terkirim** (control) → **Status Penanganan** (entity)
    - **Tampilkan laporan terkirim** (control) → **Layar Laporan Terkirim** (boundary)
    - **Layar Laporan Terkirim** (boundary) → **Kembali ke beranda** (control) — label "9 Kembali ke Beranda"

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **2a**: Izin kamera atau lokasi belum diberikan saat LAPOR ditekan: aplikasi menjelaskan mengapa izin diperlukan, lalu memintanya. Jika Warga menolak, laporan tidak dapat dibuat dan aplikasi menjelaskan cara mengaktifkan izin, dengan tombol Buka Pengaturan dan Kembali.
    - **Periksa izin kamera dan lokasi** (control) → **2a Tampilkan penjelasan izin** (control)
    - **2a Tampilkan penjelasan izin** (control) → **Layar Izin Kamera dan Lokasi** (boundary)
    - **Warga** (aktor) → **Layar Izin Kamera dan Lokasi** (boundary)
    - **Layar Izin Kamera dan Lokasi** (boundary) → **2a Minta izin** (control) — label "2a Lanjutkan"
    - **2a Minta izin** (control) → **Buka kamera** (control) — label "2a diizinkan"
    - **2a Minta izin** (control) → **2a Tampilkan cara mengaktifkan izin** (control) — label "2a ditolak"
    - **Periksa izin kamera dan lokasi** (control) → **2a Tampilkan cara mengaktifkan izin** (control) — label "2a ditolak permanen"
    - **2a Tampilkan cara mengaktifkan izin** (control) → **Layar Izin Kamera dan Lokasi** (boundary)
    - **Layar Izin Kamera dan Lokasi** (boundary) → **2a Buka pengaturan izin** (control) — label "2a Buka Pengaturan"
    - **2a Buka pengaturan izin** (control) → **Pengaturan Perangkat** (boundary)
    - **Layar Izin Kamera dan Lokasi** (boundary) → **Kembali ke beranda** (control) — label "2a Kembali"
- **2b**: Warga menutup kamera sebelum memotret: aplikasi kembali ke Beranda Warga.
    - **Kamera Perangkat** (boundary) → **Kembali ke beranda** (control)
- **3a**: GPS mati atau lokasi tidak ditemukan dalam 30 detik: aplikasi menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." dengan tombol Coba Lagi.
    - **Ambil lokasi GPS** (control) → **3a Tampilkan aktifkan GPS** (control)
    - **3a Tampilkan aktifkan GPS** (control) → **Layar Isi Laporan** (boundary)
    - **Layar Isi Laporan** (boundary) → **Ambil lokasi GPS** (control) — label "3a Coba Lagi"
- **4a**: Warga keluar dari layar Isi Laporan sebelum mengirim: aplikasi bertanya "Batalkan laporan?". Jika Warga memilih Ya, isian dibuang dan aplikasi kembali ke Beranda.
    - **Layar Isi Laporan** (boundary) → **4a Tampilkan konfirmasi batal** (control)
    - **4a Tampilkan konfirmasi batal** (control) → **Dialog Batalkan Laporan** (boundary)
    - **Warga** (aktor) → **Dialog Batalkan Laporan** (boundary)
    - **Dialog Batalkan Laporan** (boundary) → **Buang isian laporan** (control) — label "4a ya"
    - **Dialog Batalkan Laporan** (boundary) → **4a Lanjutkan mengisi** (control) — label "4a tidak"
    - **4a Lanjutkan mengisi** (control) → **Layar Isi Laporan** (boundary)
    - **Buang isian laporan** (control) → **Laporan** (entity) — label "4a, 8a"
    - **Buang isian laporan** (control) → **Kembali ke beranda** (control)
- **6a**: Foto belum ada atau keterangan lebih dari 300 karakter: aplikasi menampilkan pesan pada bagian yang salah, misalnya "Keterangan paling banyak 300 karakter.", dan laporan tidak dikirim.
    - **Periksa isian laporan** (control) → **6a Tandai bagian yang salah** (control)
    - **6a Tandai bagian yang salah** (control) → **Layar Isi Laporan** (boundary)
    - **Periksa isian laporan** (control) → **6a Tampilkan aktifkan GPS** (control) — label "6a tanpa lokasi"
    - **6a Tampilkan aktifkan GPS** (control) → **Layar Isi Laporan** (boundary)
- **7a**: Tidak ada koneksi internet, atau pengiriman terputus atau terlalu lama: aplikasi menyimpan laporan sebagai draf.
    - **Kirim laporan** (control) → **7a Simpan laporan sebagai draf** (control)
    - **7a Simpan laporan sebagai draf** (control) → **Laporan** (entity) — label "7a simpan sebagai draf"
- **8a**: Lokasi berada di luar Kabupaten Sekadau: server tidak menyimpan laporan. Aplikasi membuang isian dan menampilkan layar Di Luar Wilayah berisi "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110." dengan tombol Telepon 110 dan Kembali ke Beranda.
    - **Buang isian laporan** (control) → **Laporan** (entity) — label "4a, 8a"
    - **Kirim laporan** (control) → **8a Tampilkan di luar wilayah** (control)
    - **8a Tampilkan di luar wilayah** (control) → **Layar Di Luar Wilayah** (boundary)
    - **8a Tampilkan di luar wilayah** (control) → **Buang isian laporan** (control)
    - **Layar Di Luar Wilayah** (boundary) → **Kembali ke beranda** (control) — label "8a Kembali ke Beranda"
- **8b**: Sudah ada kejadian yang masih ditangani dalam jarak 50 m: server mencatat laporan ini sebagai laporan ganda. Aplikasi menampilkan nomor laporan Warga, nomor laporan utama, dan status kejadian yang diikuti, dengan tombol Kembali ke Beranda.
    - **Kirim laporan** (control) → **8b Tampilkan laporan ganda** (control)
    - **8b Tampilkan laporan ganda** (control) → **Laporan** (entity)
    - **8b Tampilkan laporan ganda** (control) → **Kejadian** (entity)
    - **8b Tampilkan laporan ganda** (control) → **Status Penanganan** (entity)
    - **8b Tampilkan laporan ganda** (control) → **Layar Laporan Ganda** (boundary)
    - **Layar Laporan Ganda** (boundary) → **Kembali ke beranda** (control) — label "8b Kembali ke Beranda"
- **8c**: Server menolak laporan, sedang bermasalah, atau jawabannya tidak dikenali: aplikasi menampilkan "Gagal mengirim laporan, coba lagi". Isian tetap.
    - **Kirim laporan** (control) → **8c Tampilkan gagal mengirim** (control)
    - **8c Tampilkan gagal mengirim** (control) → **Layar Isi Laporan** (boundary)
- ***a**: Sesi berakhir saat mengirim: aplikasi kembali ke layar Masuk.
    - **Kirim laporan** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"

**Bagian di luar langkah bernomor** — panah berawalan nama bagian menggambarkan paragraf bernama sama di teks use case.

- **Beranda** (paragraf "Lokasi di Beranda"): saat pertama tiba di Beranda, aplikasi meminta izin lokasi. Setiap Beranda dibuka atau ditarik ke bawah, aplikasi menampilkan koordinat dan ketepatan lokasi di atas tombol LAPOR, lalu menanyakan ke server apakah lokasi itu di Kabupaten Sekadau; jika tidak, tampil tanda "Di luar wilayah Sekadau". Saat LAPOR ditekan: jika izin lokasi ditolak, aplikasi memintanya lagi; jika GPS gagal, aplikasi mencoba sekali lagi lalu menampilkan pesan; jika lokasi di luar wilayah, tampil popup berisi pesan yang sama dengan 8a beserta tombol Hubungi 110 dan Tutup; jika wilayah tidak dapat diperiksa, laporan tetap dapat dibuat.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary)
    - **Layar Beranda Warga** (boundary) → **Tampilkan penjelasan izin lokasi** (control) — label "Beranda: pertama tiba"
    - **Tampilkan penjelasan izin lokasi** (control) → **Layar Beranda Warga** (boundary) — label "Beranda: penjelasan izin lokasi"
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary) — label "Beranda: Lanjutkan"
    - **Layar Beranda Warga** (boundary) → **Minta izin lokasi** (control) — label "Beranda: Lanjutkan"
    - **Minta izin lokasi** (control) → **Ambil lokasi beranda** (control)
    - **Layar Beranda Warga** (boundary) → **Ambil lokasi beranda** (control) — label "Beranda: Beranda dibuka / ditarik"
    - **Ambil lokasi beranda** (control) → **Lokasi** (entity) — label "Beranda: koordinat + akurasi"
    - **Ambil lokasi beranda** (control) → **Layar Beranda Warga** (boundary)
    - **Layar Beranda Warga** (boundary) → **Warga** (aktor)
    - **Ambil lokasi beranda** (control) → **Tampilkan izin lokasi belum diberikan** (control)
    - **Tampilkan izin lokasi belum diberikan** (control) → **Layar Beranda Warga** (boundary)
    - **Ambil lokasi beranda** (control) → **Tampilkan GPS gagal** (control)
    - **Tampilkan GPS gagal** (control) → **Layar Beranda Warga** (boundary)
    - **Ambil lokasi beranda** (control) → **Periksa wilayah** (control)
    - **Periksa wilayah** (control) → **API Lapor Api** (boundary)
    - **Periksa wilayah** (control) → **Tampilkan lencana di luar wilayah** (control)
    - **Tampilkan lencana di luar wilayah** (control) → **Layar Beranda Warga** (boundary) — label "Beranda: lencana Di luar wilayah Sekadau"
- **LAPOR** (paragraf "Lokasi di Beranda"): saat pertama tiba di Beranda, aplikasi meminta izin lokasi. Setiap Beranda dibuka atau ditarik ke bawah, aplikasi menampilkan koordinat dan ketepatan lokasi di atas tombol LAPOR, lalu menanyakan ke server apakah lokasi itu di Kabupaten Sekadau; jika tidak, tampil tanda "Di luar wilayah Sekadau". Saat LAPOR ditekan: jika izin lokasi ditolak, aplikasi memintanya lagi; jika GPS gagal, aplikasi mencoba sekali lagi lalu menampilkan pesan; jika lokasi di luar wilayah, tampil popup berisi pesan yang sama dengan 8a beserta tombol Hubungi 110 dan Tutup; jika wilayah tidak dapat diperiksa, laporan tetap dapat dibuat.
    - **Periksa kesiapan lokasi** (control) → **LAPOR Tampilkan lokasi diperlukan** (control)
    - **LAPOR Tampilkan lokasi diperlukan** (control) → **Layar Beranda Warga** (boundary)
    - **Periksa kesiapan lokasi** (control) → **LAPOR Tampilkan popup di luar wilayah** (control)
    - **LAPOR Tampilkan popup di luar wilayah** (control) → **Popup Di Luar Wilayah** (boundary)
    - **Warga** (aktor) → **Popup Di Luar Wilayah** (boundary) — label "LAPOR: Hubungi 110 / Tutup"
    - **Popup Di Luar Wilayah** (boundary) → **Kembali ke beranda** (control) — label "LAPOR: Tutup"

**Panah tanpa label** — panah pendukung yang berlaku pada langkah di sekitarnya, misalnya layar yang menampilkan hasil kepada aktor.

    - **Kembali ke beranda** (control) → **Layar Beranda Warga** (boundary)
    - **Layar Laporan Terkirim** (boundary) → **Warga** (aktor)
    - **Layar Di Luar Wilayah** (boundary) → **Warga** (aktor)
    - **Layar Laporan Ganda** (boundary) → **Warga** (aktor)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `CitizenHomePage`, `ApiClient`, `PermissionPage`, `DeviceSettings`, `DeviceCamera`, `PhotoPreviewPage`, `ReportFormPage`, `OutOfAreaDialog`, `CancelReportDialog`, `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage` |
| Control (pengatur alur) | `HomeLocationService`, `ReportService`, `ReportSubmissionService`, `AuthService` |
| Entity (objek data domain) | `GeoLocation`, `Report`, `Photo`, `Citizen`, `Incident` |
| Interface (kontrak/tipe) | `HomeLocationPages`, `AreaCheckData`, `LocationReading`, `ReportPages`, `HomeLocationCheck`, `PageNavigation`, `CapturedImage`, `ReportSubmissionData` |
| Kelas pembantu | `DevicePermissions`, `PermissionPromptStore`, `LocationProvider`, `LocationUnavailableError`, `ApiError`, `NetworkError`, `PhotoCompressor`, `NetworkStatus`, `ReportResult`, `ReportFieldError`, `SubmitOutcome`, `OutOfAreaError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`CitizenHomePage` → `HomeLocationService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) untuk memanggil `continueRequest()`, `loadLocation()`, `promptIfFirstTime()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `HomeLocationService` saat method berjalan. `CitizenHomePage` tidak menyimpan `HomeLocationService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `HomeLocationService` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `HomeLocationService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `promptIfFirstTime()` — alur utama; setelah aktor: buka Beranda
        - `continueRequest()` — [Beranda: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
        - `loadLocation()` — alur utama; setelah aktor: tekan "Lanjutkan"
- **`HomeLocationService` → `HomeLocationPages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `HomeLocationPages` (kumpulan layar yang dipakai saat memeriksa lokasi di Beranda) diberikan kepada `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) saat `HomeLocationService` dibuat. Lewat `HomeLocationPages`, `HomeLocationService` dapat membuka atau memperbarui layar `CitizenHomePage` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `HomeLocationPages` disimpan di field privat `pages` milik `HomeLocationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `HomeLocationService` memakai layanan `HomeLocationPages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `HomeLocationService` membutuhkan `HomeLocationPages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `showLocationPrompt()` — [Beranda: belum pernah diminta di perangkat ini]; setelah aktor: buka Beranda
        - `hideLocationPrompt()` — [Beranda: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
        - `showLocationDenied()` — [Beranda: izin lokasi ditolak]; setelah aktor: tekan "Lanjutkan"
- **`HomeLocationPages` → `CitizenHomePage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `HomeLocationPages` (kumpulan layar yang dipakai saat memeriksa lokasi di Beranda) menyimpan rujukan ke `CitizenHomePage` (layar Beranda Warga) di atribut `citizenHomePage: CitizenHomeLocationView`. `HomeLocationService` memakai rujukan ini untuk membuka atau memperbarui `CitizenHomePage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `HomeLocationPages` menyimpan rujukan ke `CitizenHomePage` sebagai atribut dan memakainya selama `HomeLocationPages` hidup. Panah menunjuk ke `CitizenHomePage` karena hanya `HomeLocationPages` yang mengenal `CitizenHomePage`; `CitizenHomePage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `showLocationPrompt()` — [Beranda: belum pernah diminta di perangkat ini]; setelah aktor: buka Beranda
        - `hideLocationPrompt()` — [Beranda: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
        - `showLocationDenied()` — [Beranda: izin lokasi ditolak]; setelah aktor: tekan "Lanjutkan"
- **`HomeLocationService` → `DevicePermissions`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) memakai `DevicePermissions` (pemeriksa dan peminta izin perangkat) untuk memanggil `checkLocation()`, `requestLocation()`.
    - **Kenapa memakai relasi ini:** Di kode, `DevicePermissions` disimpan di field privat `permissions` milik `HomeLocationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `HomeLocationService` memakai layanan `DevicePermissions`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `HomeLocationService` membutuhkan `DevicePermissions` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `requestLocation()` — [Beranda: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
        - `checkLocation()` — alur utama; setelah aktor: tekan "Lanjutkan"
- **`HomeLocationService` → `PermissionPromptStore`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) memakai `PermissionPromptStore` (catatan apakah izin sudah pernah diminta di perangkat ini) untuk memanggil `markAsked()`, `wasAsked()`.
    - **Kenapa memakai relasi ini:** Di kode, `PermissionPromptStore` disimpan di field privat `store` milik `HomeLocationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `HomeLocationService` memakai layanan `PermissionPromptStore`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `HomeLocationService` membutuhkan `PermissionPromptStore` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `wasAsked()` — alur utama; setelah aktor: buka Beranda
        - `markAsked()` — [Beranda: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
- **`HomeLocationService` → `LocationProvider`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) memakai `LocationProvider` (pembaca lokasi GPS perangkat) untuk memanggil `getCurrentLocation()`.
    - **Kenapa memakai relasi ini:** Di kode, `LocationProvider` disimpan di field privat `locationProvider` milik `HomeLocationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `HomeLocationService` memakai layanan `LocationProvider`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `HomeLocationService` membutuhkan `LocationProvider` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `getCurrentLocation(30000)` — [Beranda: izin ada]; setelah aktor: tekan "Lanjutkan".
- **`HomeLocationService` → `GeoLocation`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) membuat objek `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `location: GeoLocation | null` di `HomeLocationService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:** `new GeoLocation(latitude, longitude, accuracyM)` — [Beranda: izin ada] → [Beranda: lokasi didapat]; setelah aktor: tekan "Lanjutkan".
- **`HomeLocationService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `checkArea()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `HomeLocationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `HomeLocationService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `HomeLocationService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `checkArea(location)` — [Beranda: izin ada] → [Beranda: lokasi didapat]; setelah aktor: tekan "Lanjutkan".
- **`LocationProvider` → `LocationReading`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LocationProvider` (pembaca lokasi GPS perangkat) mengembalikan `LocationReading` (hasil bacaan GPS mentah) sebagai hasil kerjanya lewat `getCurrentLocation()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LocationReading` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `LocationProvider` tidak menyimpan `LocationReading` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LocationReading` berubah, `LocationProvider` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `getCurrentLocation(30000)` — [Beranda: izin ada]; setelah aktor: tekan "Lanjutkan"
        - `getCurrentLocation(30000)` — [foto diambil] → [Warga menekan Lanjutkan]; setelah aktor: tekan "Lanjutkan"
- **`LocationProvider` → `LocationUnavailableError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LocationProvider` (pembaca lokasi GPS perangkat) menghasilkan kesalahan `LocationUnavailableError` (kesalahan saat lokasi GPS tidak didapat) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LocationUnavailableError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `LocationProvider` tidak menyimpan `LocationUnavailableError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LocationUnavailableError` berubah, `LocationProvider` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat GPS tidak memberi lokasi dalam batas waktu.
- **`ApiClient` → `AreaCheckData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `AreaCheckData` (data hasil pemeriksaan wilayah dari server) sebagai hasil kerjanya lewat `checkArea()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AreaCheckData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `AreaCheckData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AreaCheckData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `checkArea(location)` — [Beranda: izin ada] → [Beranda: lokasi didapat]; setelah aktor: tekan "Lanjutkan".
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`Citizen` → `Report`** — asosiasi (garis lurus)
    - **Kenapa:** `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) membuat `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim). Satu `Citizen` berhubungan dengan nol atau banyak `Report`.
    - **Kenapa memakai relasi ini:** Asosiasi tanpa panah dipakai karena garis ini menggambarkan keterkaitan antardata domain, bukan pemanggilan method. Multiplisitas menunjukkan bahwa satu `Citizen` berhubungan dengan nol atau banyak `Report`, dan satu `Report` berhubungan dengan satu `Citizen`. Bukan komposisi atau agregasi, karena tidak ada yang menjadi bagian dari yang lain.
    - **Dipakai kapan:**
        - hubungan ini terbentuk saat objek `Report` dibuat:
        - `new Report(photo)` — [foto diambil] → [Warga menekan Lanjutkan]; setelah aktor: tekan "Lanjutkan"
- **`Report` → `Photo`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `Photo` (foto kejadian beserta waktu pengambilan) adalah bagian dari `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dan tidak berdiri sendiri: `Photo` dibuat bersama `Report` dan ikut hilang bila `Report` hilang. Satu `Report` memiliki satu `Photo`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `Photo` dimiliki penuh oleh `Report`: `Photo` tidak punya arti di luar `Report` dan umurnya sama dengan `Report`. Bukan agregasi, karena `Photo` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Report` dibuat dan ditampilkan.
- **`Report` → `GeoLocation`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan) adalah bagian dari `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dan tidak berdiri sendiri: `GeoLocation` dibuat bersama `Report` dan ikut hilang bila `Report` hilang. Satu `Report` memiliki satu `GeoLocation`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `GeoLocation` dimiliki penuh oleh `Report`: `GeoLocation` tidak punya arti di luar `Report` dan umurnya sama dengan `Report`. Bukan agregasi, karena `GeoLocation` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Report` dibuat dan ditampilkan.
- **`CitizenHomePage` → `ReportService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `ReportService` (pengatur alur membuat dan mengirim laporan) untuk memanggil `startReport()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `ReportService` saat method berjalan. `CitizenHomePage` tidak menyimpan `ReportService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportService` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `ReportService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `startReport()` — alur utama; setelah aktor: tekan "LAPOR".
- **`CitizenHomePage` → `PageNavigation`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `PageNavigation` adalah kontrak umum untuk membuka sebuah layar. `CitizenHomePage` (layar Beranda Warga) mengisi kontrak itu, sehingga kelas lain cukup mengenal `PageNavigation` tanpa harus bergantung langsung pada `CitizenHomePage`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `PageNavigation` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `CitizenHomePage` tidak mewarisi isi apa pun dari `PageNavigation`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `PageNavigation` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:**
        - `open()` — [2a pesan penolakan tampil] → [Warga menekan Kembali]; setelah aktor: tekan "Kembali"
        - `open()` — [2b kamera dibatalkan (null)]; setelah aktor: memotret / membatalkan
        - `open()` — [Warga menekan kembali] → [4a ya]; setelah aktor: tekan "Ya"
- **`PermissionPage` → `ReportService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PermissionPage` (layar penjelasan izin kamera dan lokasi) memakai `ReportService` (pengatur alur membuat dan mengirim laporan) untuk memanggil `requestPermissions()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `PermissionPage` hanya memanggil method `ReportService` saat method berjalan. `PermissionPage` tidak menyimpan `ReportService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportService` berubah, `PermissionPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PermissionPage` membutuhkan `ReportService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `requestPermissions()` — [2a izin belum diberikan (prompt)]; setelah aktor: tekan "Lanjutkan".
- **`PermissionPage` → `DeviceSettings`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PermissionPage` (layar penjelasan izin kamera dan lokasi) memakai `DeviceSettings` (halaman pengaturan perangkat) untuk memanggil `openAppPermissionSettings()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `PermissionPage` hanya memanggil method `DeviceSettings` saat method berjalan. `PermissionPage` tidak menyimpan `DeviceSettings` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DeviceSettings` berubah, `PermissionPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PermissionPage` membutuhkan `DeviceSettings` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openAppPermissionSettings()` — [2a pesan penolakan tampil] → [Warga menekan Buka Pengaturan]; setelah aktor: tekan "Buka Pengaturan".
- **`PermissionPage` → `CitizenHomePage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PermissionPage` (layar penjelasan izin kamera dan lokasi) memakai `CitizenHomePage` (layar Beranda Warga) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `PermissionPage` hanya memanggil method `CitizenHomePage` saat method berjalan. `PermissionPage` tidak menyimpan `CitizenHomePage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenHomePage` berubah, `PermissionPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PermissionPage` membutuhkan `CitizenHomePage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [2a pesan penolakan tampil] → [Warga menekan Kembali]; setelah aktor: tekan "Kembali".
- **`PhotoPreviewPage` → `ReportService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PhotoPreviewPage` (layar pratinjau foto) memakai `ReportService` (pengatur alur membuat dan mengirim laporan) untuk memanggil `acceptPhoto()`, `retakePhoto()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `PhotoPreviewPage` hanya memanggil method `ReportService` saat method berjalan. `PhotoPreviewPage` tidak menyimpan `ReportService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportService` berubah, `PhotoPreviewPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PhotoPreviewPage` membutuhkan `ReportService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `retakePhoto()` — [foto diambil] → [Warga menekan Ulangi]; setelah aktor: tekan "Ulangi"
        - `acceptPhoto()` — [foto diambil] → [Warga menekan Lanjutkan]; setelah aktor: tekan "Lanjutkan"
- **`ReportFormPage` → `ReportService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportFormPage` (layar Isi Laporan) memakai `ReportService` (pengatur alur membuat dan mengirim laporan) untuk memanggil `locate()`, `submit()`, `updateDescription()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportFormPage` hanya memanggil method `ReportService` saat method berjalan. `ReportFormPage` tidak menyimpan `ReportService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportService` berubah, `ReportFormPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportFormPage` membutuhkan `ReportService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `locate()` — [foto diambil] → [Warga menekan Lanjutkan] → [3a lokasi tidak didapat dalam 30 detik / layanan lokasi mati] → [Warga menekan Coba Lagi]; setelah aktor: tekan "Coba Lagi"
        - `updateDescription(text)` — alur utama; setelah aktor: ketik keterangan
        - `submit()` — alur utama; setelah aktor: tekan "Kirim Laporan"
- **`ReportService` → `ReportPages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) diberikan kepada `ReportService` (pengatur alur membuat dan mengirim laporan) saat `ReportService` dibuat. Lewat `ReportPages`, `ReportService` dapat membuka atau memperbarui layar `CitizenHomePage`, `PermissionPage`, `PhotoPreviewPage`, `ReportFormPage`, `OutOfAreaDialog`, `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `ReportPages` disimpan di field privat `pages` milik `ReportService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportService` memakai layanan `ReportPages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `ReportPages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `showLocationRequired()` — [LAPOR: locationUnavailable (lokasi tetap tidak didapat)]; setelah aktor: tekan "LAPOR"
        - `open()` — [LAPOR: outsideArea (API: di luar Kabupaten Sekadau)]; setelah aktor: tekan "LAPOR"
        - `showExplanation()` — [2a izin belum diberikan (prompt)]; setelah aktor: tekan "Tutup"
- **`ReportService` → `DeviceCamera`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `DeviceCamera` (kamera perangkat) untuk memanggil `takePhoto()`.
    - **Kenapa memakai relasi ini:** Di kode, `DeviceCamera` disimpan di field privat `camera` milik `ReportService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportService` memakai layanan `DeviceCamera`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `DeviceCamera` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `takePhoto()` — alur utama; setelah aktor: tekan "Kembali".
- **`ReportService` → `DevicePermissions`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `DevicePermissions` (pemeriksa dan peminta izin perangkat) untuk memanggil `checkCameraAndLocation()`, `requestCameraAndLocation()`.
    - **Kenapa memakai relasi ini:** Di kode, `DevicePermissions` disimpan di field privat `permissions` milik `ReportService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportService` memakai layanan `DevicePermissions`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `DevicePermissions` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `checkCameraAndLocation()` — alur utama; setelah aktor: tekan "Tutup"
        - `requestCameraAndLocation()` — [2a izin belum diberikan (prompt)]; setelah aktor: tekan "Lanjutkan"
- **`ReportService` → `LocationProvider`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `LocationProvider` (pembaca lokasi GPS perangkat) untuk memanggil `getCurrentLocation()`.
    - **Kenapa memakai relasi ini:** Di kode, `LocationProvider` disimpan di field privat `locationProvider` milik `ReportService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportService` memakai layanan `LocationProvider`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `LocationProvider` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `getCurrentLocation(30000)` — [foto diambil] → [Warga menekan Lanjutkan]; setelah aktor: tekan "Lanjutkan".
- **`ReportService` → `Photo`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) membuat objek `Photo` (foto kejadian beserta waktu pengambilan) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `currentPhoto: Photo | null` di `ReportService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:** `new Photo(blob, takenAt)` — [foto diambil]; setelah aktor: memotret / membatalkan.
- **`ReportService` → `Report`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) membuat objek `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `currentReport: Report | null` di `ReportService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:**
        - `new Report(photo)` — [foto diambil] → [Warga menekan Lanjutkan]; setelah aktor: tekan "Lanjutkan"
        - `setLocation(location)` — [foto diambil] → [Warga menekan Lanjutkan] → [lokasi didapat]; setelah aktor: tekan "Coba Lagi"
        - `setDescription(text)` — alur utama; setelah aktor: ketik keterangan
- **`ReportService` → `CapturedImage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `CapturedImage` (gambar mentah hasil kamera beserta waktu pengambilan).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportService` hanya memanggil method `CapturedImage` saat method berjalan. `ReportService` tidak menyimpan `CapturedImage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CapturedImage` berubah, `ReportService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `CapturedImage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** tidak ada pesan khusus di sequence diagram use case ini; hubungan ini berlaku saat `ReportService` menjalankan method yang memakai `CapturedImage`.
- **`ReportService` → `GeoLocation`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) membuat objek `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `GeoLocation` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `ReportService` tidak menyimpan `GeoLocation` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `GeoLocation` berubah, `ReportService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `ReportService` membuat objek baru `GeoLocation`.
    - **Dipakai kapan:** `new GeoLocation(latitude, longitude, accuracyM)` — [foto diambil] → [Warga menekan Lanjutkan] → [lokasi didapat]; setelah aktor: tekan "Coba Lagi".
- **`Photo` → `CapturedImage`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `CapturedImage` adalah gambar mentah hasil kamera beserta waktu pengambilan. `Photo` (foto kejadian beserta waktu pengambilan) mengisi kontrak itu, sehingga kelas lain cukup mengenal `CapturedImage` tanpa harus bergantung langsung pada `Photo`. Kontrak ini dipakai oleh `ReportService`, `PhotoCompressor`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `CapturedImage` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `Photo` tidak mewarisi isi apa pun dari `CapturedImage`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `CapturedImage` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `compress(photo)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan".
- **`ReportService` → `HomeLocationCheck`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `HomeLocationCheck` (kontrak untuk memeriksa kesiapan lokasi sebelum melapor).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportService` hanya memanggil method `HomeLocationCheck` saat method berjalan. `ReportService` tidak menyimpan `HomeLocationCheck` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `HomeLocationCheck` berubah, `ReportService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `HomeLocationCheck` untuk menjalankan tugasnya.
    - **Dipakai kapan:** saat `ReportService()` milik `ReportService` berjalan.
- **`HomeLocationService` → `HomeLocationCheck`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `HomeLocationCheck` adalah kontrak untuk memeriksa kesiapan lokasi sebelum melapor. `HomeLocationService` (pengatur pengambilan lokasi dan pemeriksaan wilayah di Beranda) mengisi kontrak itu, sehingga kelas lain cukup mengenal `HomeLocationCheck` tanpa harus bergantung langsung pada `HomeLocationService`. Kontrak ini dipakai oleh `ReportService`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `HomeLocationCheck` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `HomeLocationService` tidak mewarisi isi apa pun dari `HomeLocationCheck`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `HomeLocationCheck` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `checkBeforeReport()` — alur utama; setelah aktor: tekan "LAPOR".
- **`ReportService` → `OutOfAreaDialog`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `OutOfAreaDialog` (popup bahwa lokasi di luar Kabupaten Sekadau) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportService` hanya memanggil method `OutOfAreaDialog` saat method berjalan. `ReportService` tidak menyimpan `OutOfAreaDialog` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `OutOfAreaDialog` berubah, `ReportService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `OutOfAreaDialog` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [LAPOR: outsideArea (API: di luar Kabupaten Sekadau)]; setelah aktor: tekan "LAPOR".
- **`ReportPages` → `CitizenHomePage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `CitizenHomePage` (layar Beranda Warga) di atribut `citizenHomePage: CitizenHomePageView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `CitizenHomePage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `CitizenHomePage` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `CitizenHomePage` karena hanya `ReportPages` yang mengenal `CitizenHomePage`; `CitizenHomePage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `showLocationRequired()` — [LAPOR: locationUnavailable (lokasi tetap tidak didapat)]; setelah aktor: tekan "LAPOR"
        - `open()` — [2b kamera dibatalkan (null)]; setelah aktor: memotret / membatalkan
- **`ReportPages` → `PermissionPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `PermissionPage` (layar penjelasan izin kamera dan lokasi) di atribut `permissionPage: PermissionPageView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `PermissionPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `PermissionPage` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `PermissionPage` karena hanya `ReportPages` yang mengenal `PermissionPage`; `PermissionPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `showExplanation()` — [2a izin belum diberikan (prompt)]; setelah aktor: tekan "Tutup"
        - `showDenied()` — [2a izin belum diberikan (prompt)] → [2a salah satu ditolak]; setelah aktor: tekan "Lanjutkan"
        - `showDenied()` — [2a ditolak permanen]; setelah aktor: tekan "Lanjutkan"
- **`ReportPages` → `PhotoPreviewPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `PhotoPreviewPage` (layar pratinjau foto) di atribut `photoPreviewPage: PhotoPreviewPageView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `PhotoPreviewPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `PhotoPreviewPage` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `PhotoPreviewPage` karena hanya `ReportPages` yang mengenal `PhotoPreviewPage`; `PhotoPreviewPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `show(photo)` — [foto diambil]; setelah aktor: memotret / membatalkan.
- **`ReportPages` → `ReportFormPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `ReportFormPage` (layar Isi Laporan) di atribut `reportFormPage: ReportFormPageView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `ReportFormPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `ReportFormPage` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `ReportFormPage` karena hanya `ReportPages` yang mengenal `ReportFormPage`; `ReportFormPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `open(report)` — [foto diambil] → [Warga menekan Lanjutkan]; setelah aktor: tekan "Lanjutkan"
        - `showLocating()` — [foto diambil] → [Warga menekan Lanjutkan]; setelah aktor: tekan "Lanjutkan"
        - `showLocationError()` — [foto diambil] → [Warga menekan Lanjutkan] → [3a lokasi tidak didapat dalam 30 detik / layanan lokasi mati]; setelah aktor: tekan "Lanjutkan"
- **`ReportPages` → `OutOfAreaDialog`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `OutOfAreaDialog` (popup bahwa lokasi di luar Kabupaten Sekadau) di atribut `outOfAreaDialog: OutOfAreaDialogView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `OutOfAreaDialog`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `OutOfAreaDialog` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `OutOfAreaDialog` karena hanya `ReportPages` yang mengenal `OutOfAreaDialog`; `OutOfAreaDialog` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open()` — [LAPOR: outsideArea (API: di luar Kabupaten Sekadau)]; setelah aktor: tekan "LAPOR".
- **`Report` → `Incident`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dikelompokkan dalam `Incident` (data kejadian kebakaran beserta statusnya). Rujukan itu tercatat di atribut `incident: Incident | null`. Satu `Report` berhubungan dengan satu `Incident`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `Report` menyimpan rujukan ke `Incident` sebagai atribut dan memakainya selama `Report` hidup. Panah menunjuk ke `Incident` karena hanya `Report` yang mengenal `Incident`; `Incident` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - hubungan ini terbentuk saat objek `Incident` dibuat:
        - `new Incident(status, mainReportNumber)` — [isian benar] → [terhubung] → [berhasil]; setelah aktor: tekan "Kirim Laporan"
- **`Report` → `ReportSubmissionData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) mengembalikan `ReportSubmissionData` (bentuk data laporan yang dikirim ke server) sebagai hasil kerjanya lewat `toSubmissionData()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportSubmissionData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `Report` tidak menyimpan `ReportSubmissionData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportSubmissionData` berubah, `Report` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `toSubmissionData(compressedPhoto)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan".
- **`Report` → `ReportFieldError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) mengembalikan `ReportFieldError` (kesalahan pada satu isian laporan) sebagai hasil kerjanya lewat `validate()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportFieldError` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `Report` tidak menyimpan `ReportFieldError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportFieldError` berubah, `Report` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `validate()` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`ReportFormPage` → `CancelReportDialog`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportFormPage` (layar Isi Laporan) memakai `CancelReportDialog` (dialog "Batalkan laporan?") untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportFormPage` hanya memanggil method `CancelReportDialog` saat method berjalan. `ReportFormPage` tidak menyimpan `CancelReportDialog` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CancelReportDialog` berubah, `ReportFormPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportFormPage` membutuhkan `CancelReportDialog` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [Warga menekan kembali]; setelah aktor: tekan kembali.
- **`CancelReportDialog` → `ReportService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CancelReportDialog` (dialog "Batalkan laporan?") memakai `ReportService` (pengatur alur membuat dan mengirim laporan) untuk memanggil `discardReport()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CancelReportDialog` hanya memanggil method `ReportService` saat method berjalan. `CancelReportDialog` tidak menyimpan `ReportService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportService` berubah, `CancelReportDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CancelReportDialog` membutuhkan `ReportService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `discardReport()` — [Warga menekan kembali] → [4a ya]; setelah aktor: tekan "Ya".
- **`CancelReportDialog` → `ReportFormPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CancelReportDialog` (dialog "Batalkan laporan?") memakai `ReportFormPage` (layar Isi Laporan) untuk memanggil `resumeEditing()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CancelReportDialog` hanya memanggil method `ReportFormPage` saat method berjalan. `CancelReportDialog` tidak menyimpan `ReportFormPage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportFormPage` berubah, `CancelReportDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CancelReportDialog` membutuhkan `ReportFormPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `resumeEditing()` — [Warga menekan kembali] → [4a tidak]; setelah aktor: tekan "Tidak".
- **`ReportSentPage` → `CitizenHomePage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSentPage` (layar Laporan Terkirim) memakai `CitizenHomePage` (layar Beranda Warga) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportSentPage` hanya memanggil method `CitizenHomePage` saat method berjalan. `ReportSentPage` tidak menyimpan `CitizenHomePage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenHomePage` berubah, `ReportSentPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportSentPage` membutuhkan `CitizenHomePage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [dari Laporan Terkirim (9)]; setelah aktor: tekan "Kembali ke Beranda".
- **`OutOfAreaPage` → `CitizenHomePage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `OutOfAreaPage` (layar Di Luar Wilayah) memakai `CitizenHomePage` (layar Beranda Warga) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `OutOfAreaPage` hanya memanggil method `CitizenHomePage` saat method berjalan. `OutOfAreaPage` tidak menyimpan `CitizenHomePage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenHomePage` berubah, `OutOfAreaPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `OutOfAreaPage` membutuhkan `CitizenHomePage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [dari Di Luar Wilayah (8a)]; setelah aktor: tekan "Kembali ke Beranda".
- **`DuplicateReportPage` → `CitizenHomePage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DuplicateReportPage` (layar Laporan Ganda) memakai `CitizenHomePage` (layar Beranda Warga) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DuplicateReportPage` hanya memanggil method `CitizenHomePage` saat method berjalan. `DuplicateReportPage` tidak menyimpan `CitizenHomePage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenHomePage` berubah, `DuplicateReportPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DuplicateReportPage` membutuhkan `CitizenHomePage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [dari Laporan Ganda (8b)]; setelah aktor: tekan "Kembali ke Beranda".
- **`ReportService` → `ReportSubmissionService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `ReportSubmissionService` (pengatur proses mengirim laporan ke server) untuk memanggil `submit()`.
    - **Kenapa memakai relasi ini:** Di kode, `ReportSubmissionService` disimpan di field privat `submission` milik `ReportService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportService` memakai layanan `ReportSubmissionService`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `ReportSubmissionService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `submit(report)` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`PhotoCompressor` → `CapturedImage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PhotoCompressor` (pengecil ukuran foto) memperkecil `CapturedImage` (gambar mentah hasil kamera beserta waktu pengambilan).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `PhotoCompressor` hanya memanggil method `CapturedImage` saat method berjalan. `PhotoCompressor` tidak menyimpan `CapturedImage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CapturedImage` berubah, `PhotoCompressor` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "memperkecil" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `compress(photo)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan".
- **`CancelReportDialog` → `CitizenHomePage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CancelReportDialog` (dialog "Batalkan laporan?") memakai `CitizenHomePage` (layar Beranda Warga) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CancelReportDialog` hanya memanggil method `CitizenHomePage` saat method berjalan. `CancelReportDialog` tidak menyimpan `CitizenHomePage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenHomePage` berubah, `CancelReportDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CancelReportDialog` membutuhkan `CitizenHomePage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [Warga menekan kembali] → [4a ya]; setelah aktor: tekan "Ya".
- **`ReportSubmissionService` → `Report`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) memeriksa `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) untuk memanggil `markSent()`, `toSubmissionData()`, `validate()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportSubmissionService` hanya memanggil method `Report` saat method berjalan. `ReportSubmissionService` tidak menyimpan `Report` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Report` berubah, `ReportSubmissionService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "memeriksa" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `validate()` — alur utama; setelah aktor: tekan "Kirim Laporan"
        - `toSubmissionData(compressedPhoto)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan"
        - `markSent(reportNumber, incident)` — [isian benar] → [terhubung] → [berhasil]; setelah aktor: tekan "Kirim Laporan"
- **`ReportSubmissionService` → `NetworkStatus`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) memakai `NetworkStatus` (pemeriksa apakah perangkat terhubung ke internet) untuk memanggil `isOnline()`.
    - **Kenapa memakai relasi ini:** Di kode, `NetworkStatus` disimpan di field privat `network` milik `ReportSubmissionService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportSubmissionService` memakai layanan `NetworkStatus`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportSubmissionService` membutuhkan `NetworkStatus` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `isOnline()` — [isian benar]; setelah aktor: tekan "Kirim Laporan".
- **`ReportSubmissionService` → `PhotoCompressor`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) memakai `PhotoCompressor` (pengecil ukuran foto) untuk memanggil `compress()`.
    - **Kenapa memakai relasi ini:** Di kode, `PhotoCompressor` disimpan di field privat `compressor` milik `ReportSubmissionService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportSubmissionService` memakai layanan `PhotoCompressor`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportSubmissionService` membutuhkan `PhotoCompressor` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `compress(photo)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan".
- **`ReportSubmissionService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `postReport()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `ReportSubmissionService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportSubmissionService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportSubmissionService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `postReport(data)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan".
- **`ReportSubmissionService` → `Incident`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) membuat objek `Incident` (data kejadian kebakaran beserta statusnya) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `Incident` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `ReportSubmissionService` tidak menyimpan `Incident` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Incident` berubah, `ReportSubmissionService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `ReportSubmissionService` membuat objek baru `Incident`.
    - **Dipakai kapan:** `new Incident(status, mainReportNumber)` — [isian benar] → [terhubung] → [berhasil]; setelah aktor: tekan "Kirim Laporan".
- **`ReportSubmissionService` → `SubmitOutcome`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) mengembalikan `SubmitOutcome` (hasil proses kirim laporan) sebagai hasil kerjanya lewat `submit()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `SubmitOutcome` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ReportSubmissionService` tidak menyimpan `SubmitOutcome` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `SubmitOutcome` berubah, `ReportSubmissionService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `submit(report)` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`SubmitOutcome` → `ReportFieldError`** — agregasi (belah ketupat putih)
    - **Kenapa:** `SubmitOutcome` (hasil proses kirim laporan) mengumpulkan `ReportFieldError` (kesalahan pada satu isian laporan). `ReportFieldError` tetap bisa ada tanpa `SubmitOutcome`. Satu `SubmitOutcome` berisi nol atau banyak `ReportFieldError`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `SubmitOutcome` berisi kumpulan `ReportFieldError` (nol atau banyak), tetapi `ReportFieldError` adalah objek mandiri. `ReportFieldError` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `SubmitOutcome`. Bukan komposisi, karena `ReportFieldError` tidak ikut hilang bila `SubmitOutcome` hilang.
    - **Dipakai kapan:** saat `SubmitOutcome` dibuat, misalnya ketika hasil proses atau jawaban server disusun.
- **`ApiClient` → `ReportSubmissionData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengirim data berbentuk `ReportSubmissionData` (bentuk data laporan yang dikirim ke server). Bentuk ini menentukan isian yang dikirim.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportSubmissionData` hanya diterima atau dikirim sebagai parameter method. `ApiClient` tidak menyimpan `ReportSubmissionData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportSubmissionData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "mengirim" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `checkArea(location)` — [Beranda: izin ada] → [Beranda: lokasi didapat]; setelah aktor: tekan "Lanjutkan"
        - `postReport(data)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan"
- **`ApiClient` → `ReportResult`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `ReportResult` (jawaban server setelah laporan dikirim) sebagai hasil kerjanya lewat `postReport()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportResult` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `ReportResult` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportResult` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `postReport(data)` — [isian benar] → [terhubung]; setelah aktor: tekan "Kirim Laporan".
- **`ApiClient` → `OutOfAreaError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `OutOfAreaError` (kesalahan dari server bahwa lokasi di luar wilayah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `OutOfAreaError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `OutOfAreaError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `OutOfAreaError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menyatakan lokasi di luar Kabupaten Sekadau.
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `handleSessionExpired()` — [isian benar] → [terhubung] → [*a sesi berakhir]; setelah aktor: tekan "Kirim Laporan".
- **`ReportPages` → `ReportSentPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `ReportSentPage` (layar Laporan Terkirim) di atribut `reportSentPage: ReportResultPageView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `ReportSentPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `ReportSentPage` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `ReportSentPage` karena hanya `ReportPages` yang mengenal `ReportSentPage`; `ReportSentPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open(report)` — [isian benar] → [terhubung] → [berhasil] → [kejadian baru]; setelah aktor: tekan "Kirim Laporan".
- **`ReportPages` → `OutOfAreaPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `OutOfAreaPage` (layar Di Luar Wilayah) di atribut `outOfAreaPage: OutOfAreaPageView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `OutOfAreaPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `OutOfAreaPage` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `OutOfAreaPage` karena hanya `ReportPages` yang mengenal `OutOfAreaPage`; `OutOfAreaPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open()` — [isian benar] → [terhubung] → [8a di luar Kabupaten Sekadau]; setelah aktor: tekan "Kirim Laporan".
- **`ReportPages` → `DuplicateReportPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportPages` (kumpulan layar yang dipakai saat membuat dan mengirim laporan) menyimpan rujukan ke `DuplicateReportPage` (layar Laporan Ganda) di atribut `duplicateReportPage: ReportResultPageView`. `ReportService` memakai rujukan ini untuk membuka atau memperbarui `DuplicateReportPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportPages` menyimpan rujukan ke `DuplicateReportPage` sebagai atribut dan memakainya selama `ReportPages` hidup. Panah menunjuk ke `DuplicateReportPage` karena hanya `ReportPages` yang mengenal `DuplicateReportPage`; `DuplicateReportPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open(report)` — [isian benar] → [terhubung] → [berhasil] → [8b laporan ganda (isDuplicate)]; setelah aktor: tekan "Kirim Laporan".

---

## UC-04 Menyimpan dan mengirim ulang draf laporan

- Aktor: Warga
- Prasyarat: Warga sedang mengirim laporan (UC-03), tetapi koneksi internet tidak tersedia.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Aplikasi mendapati laporan tidak dapat dikirim karena tidak ada koneksi, koneksi terputus, atau waktu tunggu habis.
    - **Warga** (aktor) → **Layar Isi Laporan** (boundary) — label "1 Kirim Laporan"
    - **Layar Isi Laporan** (boundary) → **Kirim laporan** (control)
    - **Kirim laporan** (control) → **API Lapor Api** (boundary) — label "1 tidak terkirim"
    - **Kirim laporan** (control) → **Deteksi jaringan tidak tersedia** (control)
2. Aplikasi menyimpan laporan sebagai draf di perangkat, lengkap dengan foto, lokasi, waktu, keterangan, dan kode unik laporan. Draf disimpan untuk akun Warga yang sedang masuk.
    - **Deteksi jaringan tidak tersedia** (control) → **Simpan draf** (control)
    - **Simpan draf** (control) → **Laporan** (entity) — label "2 baca isi + nomor unik"
    - **Simpan draf** (control) → **Foto** (entity)
    - **Simpan draf** (control) → **Lokasi** (entity)
    - **Simpan draf** (control) → **Warga** (entity) — label "2 pemilik"
    - **Simpan draf** (control) → **Draf Laporan** (entity) — label "2 simpan"
3. Aplikasi menampilkan layar Disimpan sebagai Draf berisi "Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia." dengan tombol Lihat Daftar Draf dan Kembali ke Beranda.
    - **Simpan draf** (control) → **Tampilkan disimpan sebagai draf** (control)
    - **Tampilkan disimpan sebagai draf** (control) → **Layar Disimpan sebagai Draf** (boundary)
    - **Layar Disimpan sebagai Draf** (boundary) → **Warga** (aktor)
    - **Layar Disimpan sebagai Draf** (boundary) → **Buka daftar draf** (control) — label "3 Lihat Daftar Draf"
    - **Layar Disimpan sebagai Draf** (boundary) → **Kembali ke beranda** (control) — label "3 Kembali ke Beranda"
4. Saat koneksi tersedia, Warga membuka Daftar Draf lalu menekan Kirim ulang. Daftar Draf dapat dibuka dari tombol Lihat Daftar Draf, bagian Draf Laporan di Beranda, atau kartu draf di Riwayat Laporan. Daftar hanya berisi draf milik Warga yang sedang masuk; setiap kartu berisi foto kecil, waktu lapor, potongan keterangan, dan tombol Kirim ulang, yang terbaru di atas. Jika tidak ada draf, tampil "Tidak ada draf laporan." Bagian Draf Laporan di Beranda menampilkan paling banyak 3 draf terbaru dengan tautan Lihat Semua, dan tombol Kirim ulang juga dapat ditekan di sana.
    - **Warga** (aktor) → **Layar Disimpan sebagai Draf** (boundary)
    - **Layar Disimpan sebagai Draf** (boundary) → **Tampilkan daftar draf** (control) — label "4 Lihat Daftar Draf"
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary)
    - **Layar Beranda Warga** (boundary) → **Tampilkan draf di beranda** (control) — label "4 Beranda dibuka"
    - **Tampilkan draf di beranda** (control) → **Warga** (entity) — label "4 akun yang masuk"
    - **Tampilkan draf di beranda** (control) → **Draf Laporan** (entity) — label "4 baca maks. 3 draf terbaru"
    - **Tampilkan draf di beranda** (control) → **Layar Beranda Warga** (boundary) — label "4 kartu / Tidak ada draf laporan."
    - **Layar Beranda Warga** (boundary) → **Tampilkan daftar draf** (control) — label "4 Lihat Semua / ketuk kartu"
    - **Tampilkan daftar draf** (control) → **Warga** (entity) — label "4 akun yang masuk"
    - **Tampilkan daftar draf** (control) → **Draf Laporan** (entity) — label "4 baca draf milik Warga"
    - **Tampilkan daftar draf** (control) → **Layar Daftar Draf** (boundary)
    - **Warga** (aktor) → **Layar Daftar Draf** (boundary)
    - **Layar Daftar Draf** (boundary) → **Kirim ulang draf** (control) — label "4 Kirim ulang"
    - **Layar Beranda Warga** (boundary) → **Kirim ulang draf** (control) — label "4 Kirim ulang dari Beranda"
    - **Warga** (aktor) → **Layar Riwayat Laporan** (boundary)
    - **Tampilkan draf di riwayat** (control) → **Warga** (entity)
    - **Tampilkan draf di riwayat** (control) → **Draf Laporan** (entity) — label "4 baca draf milik Warga"
    - **Tampilkan draf di riwayat** (control) → **Layar Riwayat Laporan** (boundary) — label "4 kartu bertanda Draf"
    - **Layar Riwayat Laporan** (boundary) → **Tampilkan daftar draf** (control) — label "4 ketuk kartu Draf"
    - **Buka daftar draf** (control) → **Tampilkan daftar draf** (control)
5. Aplikasi mengirim draf ke server dengan kode unik yang sama. Selama mengirim, tombol menampilkan "Mengirim…" dan semua tombol Kirim ulang di layar itu tidak dapat ditekan.
    - **Kirim ulang draf** (control) → **Draf Laporan** (entity) — label "5 baca"
    - **Kirim ulang draf** (control) → **Layar Daftar Draf** (boundary) — label "5 Mengirim…, Kirim ulang nonaktif"
    - **Kirim ulang draf** (control) → **Layar Beranda Warga** (boundary) — label "5 Mengirim…, Kirim ulang nonaktif"
    - **Kirim ulang draf** (control) → **API Lapor Api** (boundary) — label "5, 6"
6. Server menyimpan laporan, atau mengembalikan laporan yang sudah pernah tersimpan dengan kode unik itu.
    - **Kirim ulang draf** (control) → **API Lapor Api** (boundary) — label "5, 6"
    - **Kirim ulang draf** (control) → **Hapus draf** (control) — label "6, 6a"
7. Aplikasi menghapus draf dari perangkat dan menampilkan layar Laporan Terkirim berisi nomor laporan dan statusnya, dengan tombol Kembali ke Beranda.
    - **Hapus draf** (control) → **Draf Laporan** (entity) — label "7, 6a hapus"
    - **Hapus draf** (control) → **Tampilkan laporan terkirim** (control)
    - **Tampilkan laporan terkirim** (control) → **Laporan** (entity)
    - **Tampilkan laporan terkirim** (control) → **Kejadian** (entity)
    - **Tampilkan laporan terkirim** (control) → **Status Penanganan** (entity)
    - **Tampilkan laporan terkirim** (control) → **Layar Laporan Terkirim** (boundary)
    - **Layar Laporan Terkirim** (boundary) → **Warga** (aktor)
    - **Layar Laporan Terkirim** (boundary) → **Kembali ke beranda** (control) — label "7 Kembali ke Beranda"

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **2a**: Draf gagal disimpan, misalnya memori perangkat penuh: aplikasi menampilkan "Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi." Warga tetap di layar Isi Laporan dengan isian utuh.
    - **Simpan draf** (control) → **2a Tampilkan draf gagal disimpan** (control)
    - **2a Tampilkan draf gagal disimpan** (control) → **Layar Isi Laporan** (boundary)
- **5a**: Koneksi masih belum tersedia: draf tetap tersimpan dan aplikasi menampilkan "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti."
    - **Kirim ulang draf** (control) → **5a Tampilkan jaringan belum tersedia** (control)
    - **5a Tampilkan jaringan belum tersedia** (control) → **Layar Daftar Draf** (boundary)
    - **5a Tampilkan jaringan belum tersedia** (control) → **Layar Beranda Warga** (boundary)
- **6a**: Lokasi di luar Kabupaten Sekadau atau laporan ganda: aplikasi menghapus draf, lalu menampilkan layar Di Luar Wilayah atau layar Laporan Ganda.
    - **Kirim ulang draf** (control) → **Hapus draf** (control) — label "6, 6a"
    - **Hapus draf** (control) → **Draf Laporan** (entity) — label "7, 6a hapus"
    - **Hapus draf** (control) → **6a Tampilkan di luar wilayah** (control) — label "6a di luar wilayah"
    - **6a Tampilkan di luar wilayah** (control) → **Layar Di Luar Wilayah** (boundary)
    - **Layar Di Luar Wilayah** (boundary) → **Warga** (aktor)
    - **Layar Di Luar Wilayah** (boundary) → **Kembali ke beranda** (control) — label "6a Kembali ke Beranda"
    - **Hapus draf** (control) → **6a Tampilkan laporan ganda** (control) — label "6a laporan ganda"
    - **6a Tampilkan laporan ganda** (control) → **Laporan** (entity)
    - **6a Tampilkan laporan ganda** (control) → **Kejadian** (entity)
    - **6a Tampilkan laporan ganda** (control) → **Status Penanganan** (entity)
    - **6a Tampilkan laporan ganda** (control) → **Layar Laporan Ganda** (boundary)
    - **Layar Laporan Ganda** (boundary) → **Warga** (aktor)
    - **Layar Laporan Ganda** (boundary) → **Kembali ke beranda** (control) — label "6a Kembali ke Beranda"
- **6b**: Server menolak, sedang bermasalah, atau jawabannya tidak dikenali: aplikasi menampilkan "Gagal mengirim laporan, coba lagi" dan draf tetap tersimpan.
    - **Kirim ulang draf** (control) → **6b Tampilkan gagal mengirim** (control)
    - **6b Tampilkan gagal mengirim** (control) → **Layar Daftar Draf** (boundary)
    - **6b Tampilkan gagal mengirim** (control) → **Layar Beranda Warga** (boundary)
- ***a**: Sesi berakhir saat kirim ulang: aplikasi kembali ke layar Masuk; draf tetap tersimpan di perangkat.
    - **Kirim ulang draf** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"

**Panah tanpa label** — panah pendukung yang berlaku pada langkah di sekitarnya, misalnya layar yang menampilkan hasil kepada aktor.

    - **Kembali ke beranda** (control) → **Layar Beranda Warga** (boundary)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `ReportFormPage`, `DraftSavedPage`, `CitizenHomePage`, `LogoutDialog`, `LoginPage`, `DraftListPage`, `ReportHistoryPage`, `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage`, `ApiClient` |
| Control (pengatur alur) | `ReportService`, `DraftSaveService`, `AuthService`, `DraftResendService`, `ReportSubmissionService` |
| Entity (objek data domain) | `ReportDraft`, `Report`, `Photo`, `GeoLocation`, `Session`, `Citizen` |
| Interface (kontrak/tipe) | `DraftSavePages`, `ReportDraftData`, `DraftResendPages` |
| Kelas pembantu | `DraftRepository`, `DraftStore`, `DraftStorageError`, `SecureStorage`, `SubmitOutcome` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`Citizen` → `ReportDraft`** — asosiasi (garis lurus)
    - **Kenapa:** `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) menyimpan `ReportDraft` (laporan yang disimpan sebagai draf di perangkat). Satu `Citizen` berhubungan dengan nol atau banyak `ReportDraft`.
    - **Kenapa memakai relasi ini:** Asosiasi tanpa panah dipakai karena garis ini menggambarkan keterkaitan antardata domain, bukan pemanggilan method. Multiplisitas menunjukkan bahwa satu `Citizen` berhubungan dengan nol atau banyak `ReportDraft`, dan satu `ReportDraft` berhubungan dengan satu `Citizen`. Bukan komposisi atau agregasi, karena tidak ada yang menjadi bagian dari yang lain.
    - **Dipakai kapan:**
        - hubungan ini terbentuk saat objek `ReportDraft` dibuat:
        - `new ReportDraft(report.deviceReportId, userId, report.photo, report.location, report.description)` — alur utama; setelah aktor: tekan "Kirim Laporan"
        - `new ReportDraft(deviceReportId, ownerId, photo, location, description)` — [setiap ReportDraftData]; setelah aktor: ketuk kartu draf
- **`ReportDraft` → `Photo`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `Photo` (foto kejadian beserta waktu pengambilan) adalah bagian dari `ReportDraft` (laporan yang disimpan sebagai draf di perangkat) dan tidak berdiri sendiri: `Photo` dibuat bersama `ReportDraft` dan ikut hilang bila `ReportDraft` hilang. Satu `ReportDraft` memiliki satu `Photo`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `Photo` dimiliki penuh oleh `ReportDraft`: `Photo` tidak punya arti di luar `ReportDraft` dan umurnya sama dengan `ReportDraft`. Bukan agregasi, karena `Photo` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `ReportDraft` dibuat dan ditampilkan.
- **`ReportDraft` → `GeoLocation`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan) adalah bagian dari `ReportDraft` (laporan yang disimpan sebagai draf di perangkat) dan tidak berdiri sendiri: `GeoLocation` dibuat bersama `ReportDraft` dan ikut hilang bila `ReportDraft` hilang. Satu `ReportDraft` memiliki satu `GeoLocation`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `GeoLocation` dimiliki penuh oleh `ReportDraft`: `GeoLocation` tidak punya arti di luar `ReportDraft` dan umurnya sama dengan `ReportDraft`. Bukan agregasi, karena `GeoLocation` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `ReportDraft` dibuat dan ditampilkan.
- **`ReportDraft` → `ReportDraftData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDraft` (laporan yang disimpan sebagai draf di perangkat) mengembalikan `ReportDraftData` (bentuk data draf yang ditulis ke memori perangkat) sebagai hasil kerjanya lewat `toData()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDraftData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ReportDraft` tidak menyimpan `ReportDraftData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDraftData` berubah, `ReportDraft` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `toData()` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`ReportService` → `DraftSaveService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportService` (pengatur alur membuat dan mengirim laporan) memakai `DraftSaveService` (pengatur alur menyimpan laporan sebagai draf) untuk memanggil `saveDraft()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportService` hanya memanggil method `DraftSaveService` saat method berjalan. `ReportService` tidak menyimpan `DraftSaveService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftSaveService` berubah, `ReportService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportService` membutuhkan `DraftSaveService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `saveDraft(report)` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`DraftSavedPage` → `CitizenHomePage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftSavedPage` (layar Disimpan sebagai Draf) memakai `CitizenHomePage` (layar Beranda Warga) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftSavedPage` hanya memanggil method `CitizenHomePage` saat method berjalan. `DraftSavedPage` tidak menyimpan `CitizenHomePage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenHomePage` berubah, `DraftSavedPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftSavedPage` membutuhkan `CitizenHomePage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [tersimpan (bertahan setelah aplikasi ditutup / HP dinyalakan ulang)] → [Kembali ke Beranda]; setelah aktor: tekan "Kembali ke Beranda".
- **`DraftSaveService` → `DraftSavePages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftSavePages` (kumpulan layar yang dipakai saat menyimpan draf) diberikan kepada `DraftSaveService` (pengatur alur menyimpan laporan sebagai draf) saat `DraftSaveService` dibuat. Lewat `DraftSavePages`, `DraftSaveService` dapat membuka atau memperbarui layar `DraftSavedPage`, `ReportFormPage` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `DraftSavePages` disimpan di field privat `pages` milik `DraftSaveService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `DraftSaveService` memakai layanan `DraftSavePages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftSaveService` membutuhkan `DraftSavePages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `showDraftSaveFailed()` — [2a draf gagal disimpan (mis. memori penuh)]; setelah aktor: tekan "Kirim Laporan"
        - `open()` — [tersimpan (bertahan setelah aplikasi ditutup / HP dinyalakan ulang)]; setelah aktor: tekan "Kirim Laporan"
- **`DraftSaveService` → `DraftRepository`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftSaveService` (pengatur alur menyimpan laporan sebagai draf) memakai `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) untuk memanggil `save()`.
    - **Kenapa memakai relasi ini:** Di kode, `DraftRepository` disimpan di field privat `repository` milik `DraftSaveService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `DraftSaveService` memakai layanan `DraftRepository`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftSaveService` membutuhkan `DraftRepository` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `save(draft)` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`DraftSaveService` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftSaveService` (pengatur alur menyimpan laporan sebagai draf) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `currentUserId()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftSaveService` hanya memanggil method `AuthService` saat method berjalan. `DraftSaveService` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `DraftSaveService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftSaveService` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `currentUserId()` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`DraftSaveService` → `ReportDraft`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftSaveService` (pengatur alur menyimpan laporan sebagai draf) membuat objek `ReportDraft` (laporan yang disimpan sebagai draf di perangkat) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDraft` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `DraftSaveService` tidak menyimpan `ReportDraft` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDraft` berubah, `DraftSaveService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `DraftSaveService` membuat objek baru `ReportDraft`.
    - **Dipakai kapan:** `new ReportDraft(report.deviceReportId, userId, report.photo, report.location, report.description)` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`DraftSaveService` → `Report`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftSaveService` (pengatur alur menyimpan laporan sebagai draf) menyimpan `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftSaveService` hanya memanggil method `Report` saat method berjalan. `DraftSaveService` tidak menyimpan `Report` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Report` berubah, `DraftSaveService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menyimpan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `new ReportDraft(report.deviceReportId, userId, report.photo, report.location, report.description)` — alur utama; setelah aktor: tekan "Kirim Laporan".
- **`DraftRepository` → `DraftStore`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) memakai `DraftStore` (penyimpanan data draf di memori perangkat) untuk memanggil `listByOwner()`, `remove()`, `save()`.
    - **Kenapa memakai relasi ini:** Di kode, `DraftStore` disimpan di field privat `store` milik `DraftRepository` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `DraftRepository` memakai layanan `DraftStore`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftRepository` membutuhkan `DraftStore` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `save(data)` — alur utama; setelah aktor: tekan "Kirim Laporan"
        - `listByOwner(userId)` — alur utama; setelah aktor: ketuk kartu draf
        - `remove(deviceReportId)` — [6a di luar Kabupaten Sekadau]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`DraftStore` → `ReportDraftData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftStore` (penyimpanan data draf di memori perangkat) menyimpan `ReportDraftData` (bentuk data draf yang ditulis ke memori perangkat).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftStore` hanya memanggil method `ReportDraftData` saat method berjalan. `DraftStore` tidak menyimpan `ReportDraftData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDraftData` berubah, `DraftStore` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menyimpan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `listByOwner(userId)` — alur utama; setelah aktor: ketuk kartu draf.
- **`DraftStore` → `DraftStorageError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftStore` (penyimpanan data draf di memori perangkat) menghasilkan kesalahan `DraftStorageError` (kesalahan saat draf gagal disimpan, misalnya memori penuh) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftStorageError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `DraftStore` tidak menyimpan `DraftStorageError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftStorageError` berubah, `DraftStore` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat draf gagal ditulis ke memori perangkat.
- **`AuthService` → `Session`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) membaca `Session` (sesi masuk berisi token, peran, dan id pengguna).
    - **Kenapa memakai relasi ini:** Di kode, `Session` disimpan di field privat `currentSession` milik `AuthService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `AuthService` memakai layanan `Session`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "membaca" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** tidak ada pesan khusus di sequence diagram use case ini; hubungan ini berlaku saat `AuthService` menjalankan method yang memakai `Session`.
- **`LogoutDialog` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LogoutDialog` (dialog konfirmasi keluar akun) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `logout()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LogoutDialog` hanya memanggil method `AuthService` saat method berjalan. `LogoutDialog` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `LogoutDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `LogoutDialog` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `logout()` — [Warga keluar dari akun (draf tidak dihapus)]; setelah aktor: tekan "Keluar".
- **`AuthService` → `SecureStorage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memakai `SecureStorage` (penyimpanan aman sesi di perangkat) untuk memanggil `clearSession()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `SecureStorage` saat method berjalan. `AuthService` tidak menyimpan `SecureStorage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `SecureStorage` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `SecureStorage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `clearSession()` — [Warga keluar dari akun (draf tidak dihapus)]; setelah aktor: tekan "Keluar".
- **`AuthService` → `LoginPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memakai `LoginPage` (layar Masuk) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `LoginPage` saat method berjalan. `AuthService` tidak menyimpan `LoginPage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginPage` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `LoginPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [Warga keluar dari akun (draf tidak dihapus)]; setelah aktor: tekan "Keluar".
- **`DraftSavePages` → `DraftSavedPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `DraftSavePages` (kumpulan layar yang dipakai saat menyimpan draf) menyimpan rujukan ke `DraftSavedPage` (layar Disimpan sebagai Draf) di atribut `draftSavedPage: DraftSavedPageView`. `DraftSaveService` memakai rujukan ini untuk membuka atau memperbarui `DraftSavedPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `DraftSavePages` menyimpan rujukan ke `DraftSavedPage` sebagai atribut dan memakainya selama `DraftSavePages` hidup. Panah menunjuk ke `DraftSavedPage` karena hanya `DraftSavePages` yang mengenal `DraftSavedPage`; `DraftSavedPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open()` — [tersimpan (bertahan setelah aplikasi ditutup / HP dinyalakan ulang)]; setelah aktor: tekan "Kirim Laporan".
- **`DraftSavePages` → `ReportFormPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `DraftSavePages` (kumpulan layar yang dipakai saat menyimpan draf) menyimpan rujukan ke `ReportFormPage` (layar Isi Laporan) di atribut `reportFormPage: ReportFormPageView`. `DraftSaveService` memakai rujukan ini untuk membuka atau memperbarui `ReportFormPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `DraftSavePages` menyimpan rujukan ke `ReportFormPage` sebagai atribut dan memakainya selama `DraftSavePages` hidup. Panah menunjuk ke `ReportFormPage` karena hanya `DraftSavePages` yang mengenal `ReportFormPage`; `ReportFormPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `showDraftSaveFailed()` — [2a draf gagal disimpan (mis. memori penuh)]; setelah aktor: tekan "Kirim Laporan".
- **`ReportDraft` → `Report`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDraft` (laporan yang disimpan sebagai draf di perangkat) dikirim menjadi `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) untuk memanggil `Report()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDraft` hanya memanggil method `Report` saat method berjalan. `ReportDraft` tidak menyimpan `Report` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Report` berubah, `ReportDraft` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dikirim menjadi" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `Report.restore(deviceReportId, photo, location, description)` — alur utama; setelah aktor: tekan "Kirim ulang" pada satu kartu draf.
- **`Report` → `Report`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) membuat objek `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `Report` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `Report` tidak menyimpan `Report` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Report` berubah, `Report` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `Report` membuat objek baru `Report`.
    - **Dipakai kapan:** saat data yang dibutuhkan sudah tersedia.
- **`DraftSavedPage` → `DraftResendService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftSavedPage` (layar Disimpan sebagai Draf) memakai `DraftResendService` (pengatur alur mengirim ulang draf) untuk memanggil `openDraftList()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftSavedPage` hanya memanggil method `DraftResendService` saat method berjalan. `DraftSavedPage` tidak menyimpan `DraftResendService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftResendService` berubah, `DraftSavedPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftSavedPage` membutuhkan `DraftResendService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openDraftList()` — [dari layar Disimpan sebagai Draf]; setelah aktor: tekan "Lihat Daftar Draf".
- **`CitizenHomePage` → `DraftResendService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `DraftResendService` (pengatur alur mengirim ulang draf) untuk memanggil `loadHomeDrafts()`, `openDraftList()`, `resendFromHome()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `DraftResendService` saat method berjalan. `CitizenHomePage` tidak menyimpan `DraftResendService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftResendService` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `DraftResendService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `loadHomeDrafts()` — alur utama; setelah aktor: buka Beranda Warga
        - `openDraftList()` — [dari Beranda Warga]; setelah aktor: tekan "Lihat Semua" atau ketuk kartu draf (di luar Kirim ulang)
        - `resendFromHome(deviceReportId)` — [Kirim ulang dari bagian Draf Laporan di Beranda]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`DraftListPage` → `DraftResendService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftListPage` (layar Daftar Draf) memakai `DraftResendService` (pengatur alur mengirim ulang draf) untuk memanggil `resend()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftListPage` hanya memanggil method `DraftResendService` saat method berjalan. `DraftListPage` tidak menyimpan `DraftResendService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftResendService` berubah, `DraftListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftListPage` membutuhkan `DraftResendService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `resend(deviceReportId)` — [Kirim ulang dari Daftar Draf]; setelah aktor: tekan "Kirim ulang" pada satu draf.
- **`ReportHistoryPage` → `DraftResendService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPage` (layar Riwayat Laporan) memakai `DraftResendService` (pengatur alur mengirim ulang draf) untuk memanggil `openDraftList()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryPage` hanya memanggil method `DraftResendService` saat method berjalan. `ReportHistoryPage` tidak menyimpan `DraftResendService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftResendService` berubah, `ReportHistoryPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryPage` membutuhkan `DraftResendService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openDraftList()` — [dari Riwayat Laporan (kartu bertanda "Draf")]; setelah aktor: ketuk kartu draf.
- **`ReportHistoryPage` → `DraftRepository`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPage` (layar Riwayat Laporan) memakai `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) untuk memanggil `listDrafts()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryPage` hanya memanggil method `DraftRepository` saat method berjalan. `ReportHistoryPage` tidak menyimpan `DraftRepository` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftRepository` berubah, `ReportHistoryPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryPage` membutuhkan `DraftRepository` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `listDrafts(ownerId)` — alur utama; setelah aktor: tekan tab "Laporan".
- **`DraftResendService` → `DraftResendPages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftResendPages` (kumpulan layar yang dipakai saat mengirim ulang draf) diberikan kepada `DraftResendService` (pengatur alur mengirim ulang draf) saat `DraftResendService` dibuat. Lewat `DraftResendPages`, `DraftResendService` dapat membuka atau memperbarui layar `DraftListPage`, `CitizenHomePage`, `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `DraftResendPages` disimpan di field privat `pages` milik `DraftResendService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `DraftResendService` memakai layanan `DraftResendPages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftResendService` membutuhkan `DraftResendPages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `showDrafts(drafts)` — alur utama; setelah aktor: buka Beranda Warga
        - `show(drafts)` — alur utama; setelah aktor: ketuk kartu draf
        - `showSending(deviceReportId)` — [dari Daftar Draf]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`DraftResendService` → `DraftRepository`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftResendService` (pengatur alur mengirim ulang draf) memakai `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) untuk memanggil `listDrafts()`, `remove()`.
    - **Kenapa memakai relasi ini:** Di kode, `DraftRepository` disimpan di field privat `repository` milik `DraftResendService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `DraftResendService` memakai layanan `DraftRepository`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftResendService` membutuhkan `DraftRepository` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `listDrafts(userId)` — alur utama; setelah aktor: buka Beranda Warga
        - `listDrafts(userId)` — alur utama; setelah aktor: ketuk kartu draf
        - `remove(deviceReportId)` — [6a di luar Kabupaten Sekadau]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`DraftResendService` → `ReportSubmissionService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftResendService` (pengatur alur mengirim ulang draf) memakai `ReportSubmissionService` (pengatur proses mengirim laporan ke server) untuk memanggil `submit()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftResendService` hanya memanggil method `ReportSubmissionService` saat method berjalan. `DraftResendService` tidak menyimpan `ReportSubmissionService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportSubmissionService` berubah, `DraftResendService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftResendService` membutuhkan `ReportSubmissionService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `submit(report)` — alur utama; setelah aktor: tekan "Kirim ulang" pada satu kartu draf.
- **`DraftResendService` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftResendService` (pengatur alur mengirim ulang draf) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `currentUserId()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftResendService` hanya memanggil method `AuthService` saat method berjalan. `DraftResendService` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `DraftResendService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftResendService` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `currentUserId()` — alur utama; setelah aktor: buka Beranda Warga
        - `currentUserId()` — alur utama; setelah aktor: ketuk kartu draf
- **`DraftResendService` → `SubmitOutcome`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftResendService` (pengatur alur mengirim ulang draf) memakai `SubmitOutcome` (hasil proses kirim laporan).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DraftResendService` hanya memanggil method `SubmitOutcome` saat method berjalan. `DraftResendService` tidak menyimpan `SubmitOutcome` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `SubmitOutcome` berubah, `DraftResendService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DraftResendService` membutuhkan `SubmitOutcome` untuk menjalankan tugasnya.
    - **Dipakai kapan:** tidak ada pesan khusus di sequence diagram use case ini; hubungan ini berlaku saat `DraftResendService` menjalankan method yang memakai `SubmitOutcome`.
- **`DraftRepository` → `ReportDraft`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) membuat objek `ReportDraft` (laporan yang disimpan sebagai draf di perangkat) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDraft` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `DraftRepository` tidak menyimpan `ReportDraft` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDraft` berubah, `DraftRepository` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `DraftRepository` membuat objek baru `ReportDraft`.
    - **Dipakai kapan:**
        - `toData()` — alur utama; setelah aktor: tekan "Kirim Laporan"
        - `new ReportDraft(deviceReportId, ownerId, photo, location, description)` — [setiap ReportDraftData]; setelah aktor: ketuk kartu draf
- **`DraftRepository` → `Photo`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) membuat objek `Photo` (foto kejadian beserta waktu pengambilan) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `Photo` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `DraftRepository` tidak menyimpan `Photo` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Photo` berubah, `DraftRepository` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `DraftRepository` membuat objek baru `Photo`.
    - **Dipakai kapan:** `new Photo(blob, takenAt)` — [setiap ReportDraftData]; setelah aktor: ketuk kartu draf.
- **`DraftRepository` → `GeoLocation`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) membuat objek `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `GeoLocation` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `DraftRepository` tidak menyimpan `GeoLocation` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `GeoLocation` berubah, `DraftRepository` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `DraftRepository` membuat objek baru `GeoLocation`.
    - **Dipakai kapan:** `new GeoLocation(latitude, longitude, accuracyM)` — [setiap ReportDraftData]; setelah aktor: ketuk kartu draf.
- **`ReportSubmissionService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `postReport()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `ReportSubmissionService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportSubmissionService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportSubmissionService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `postReport(data)` — [perangkat terhubung]; setelah aktor: tekan "Kirim Laporan"
        - `postReport(data)` — [perangkat terhubung]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`ReportSubmissionService` → `SubmitOutcome`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportSubmissionService` (pengatur proses mengirim laporan ke server) mengembalikan `SubmitOutcome` (hasil proses kirim laporan) sebagai hasil kerjanya lewat `submit()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `SubmitOutcome` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ReportSubmissionService` tidak menyimpan `SubmitOutcome` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `SubmitOutcome` berubah, `ReportSubmissionService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `submit(report)` — alur utama; setelah aktor: tekan "Kirim Laporan"
        - `submit(report)` — alur utama; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`DraftResendPages` → `DraftListPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `DraftResendPages` (kumpulan layar yang dipakai saat mengirim ulang draf) menyimpan rujukan ke `DraftListPage` (layar Daftar Draf) di atribut `draftListPage: DraftListPageView`. `DraftResendService` memakai rujukan ini untuk membuka atau memperbarui `DraftListPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `DraftResendPages` menyimpan rujukan ke `DraftListPage` sebagai atribut dan memakainya selama `DraftResendPages` hidup. Panah menunjuk ke `DraftListPage` karena hanya `DraftResendPages` yang mengenal `DraftListPage`; `DraftListPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `show(drafts)` — alur utama; setelah aktor: ketuk kartu draf
        - `showSending(deviceReportId)` — [dari Daftar Draf]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
        - `showOffline()` — [5a jaringan masih belum tersedia (tidak terhubung / gagal terhubung / batas waktu habis)] → [dari Daftar Draf]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`DraftResendPages` → `CitizenHomePage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `DraftResendPages` (kumpulan layar yang dipakai saat mengirim ulang draf) menyimpan rujukan ke `CitizenHomePage` (layar Beranda Warga) di atribut `citizenHomePage: CitizenHomePageView`. `DraftResendService` memakai rujukan ini untuk membuka atau memperbarui `CitizenHomePage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `DraftResendPages` menyimpan rujukan ke `CitizenHomePage` sebagai atribut dan memakainya selama `DraftResendPages` hidup. Panah menunjuk ke `CitizenHomePage` karena hanya `DraftResendPages` yang mengenal `CitizenHomePage`; `CitizenHomePage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `showDrafts(drafts)` — alur utama; setelah aktor: buka Beranda Warga
        - `showSending(deviceReportId)` — [dari Beranda]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
        - `showOffline()` — [5a jaringan masih belum tersedia (tidak terhubung / gagal terhubung / batas waktu habis)] → [dari Beranda]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `handleSessionExpired()` — [*a sesi berakhir]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf.
- **`DraftResendPages` → `ReportSentPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `DraftResendPages` (kumpulan layar yang dipakai saat mengirim ulang draf) menyimpan rujukan ke `ReportSentPage` (layar Laporan Terkirim) di atribut `reportSentPage: ReportResultPageView`. `DraftResendService` memakai rujukan ini untuk membuka atau memperbarui `ReportSentPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `DraftResendPages` menyimpan rujukan ke `ReportSentPage` sebagai atribut dan memakainya selama `DraftResendPages` hidup. Panah menunjuk ke `ReportSentPage` karena hanya `DraftResendPages` yang mengenal `ReportSentPage`; `ReportSentPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open(report)` — [tersimpan, atau laporan lama dengan nomor unik sama dikembalikan]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf.
- **`DraftResendPages` → `OutOfAreaPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `DraftResendPages` (kumpulan layar yang dipakai saat mengirim ulang draf) menyimpan rujukan ke `OutOfAreaPage` (layar Di Luar Wilayah) di atribut `outOfAreaPage: OutOfAreaPageView`. `DraftResendService` memakai rujukan ini untuk membuka atau memperbarui `OutOfAreaPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `DraftResendPages` menyimpan rujukan ke `OutOfAreaPage` sebagai atribut dan memakainya selama `DraftResendPages` hidup. Panah menunjuk ke `OutOfAreaPage` karena hanya `DraftResendPages` yang mengenal `OutOfAreaPage`; `OutOfAreaPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open()` — [6a di luar Kabupaten Sekadau]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf.
- **`DraftResendPages` → `DuplicateReportPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `DraftResendPages` (kumpulan layar yang dipakai saat mengirim ulang draf) menyimpan rujukan ke `DuplicateReportPage` (layar Laporan Ganda) di atribut `duplicateReportPage: ReportResultPageView`. `DraftResendService` memakai rujukan ini untuk membuka atau memperbarui `DuplicateReportPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `DraftResendPages` menyimpan rujukan ke `DuplicateReportPage` sebagai atribut dan memakainya selama `DraftResendPages` hidup. Panah menunjuk ke `DuplicateReportPage` karena hanya `DraftResendPages` yang mengenal `DuplicateReportPage`; `DuplicateReportPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `open(report)` — [6a laporan ganda]; setelah aktor: tekan "Kirim ulang" pada satu kartu draf.

---

## UC-05 Memantau status dan riwayat laporan

- Aktor: Warga
- Prasyarat: Warga sudah masuk dan pernah mengirim laporan.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Warga membuka tab Riwayat, yaitu tab Laporan di navigasi bawah, sehingga layar Riwayat Laporan terbuka.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary) — label "1 tab Laporan"
    - **Layar Beranda Warga** (boundary) → **Ambil daftar laporan** (control)
2. Aplikasi mengambil daftar laporan Warga dari server dan menampilkannya bersama draf yang tersimpan di perangkat, yang terbaru di atas. Kartu laporan berisi foto kecil, status kejadian, nomor laporan, dan tanggal kirim; kartu draf diberi tanda "Draf" tanpa nomor dan status, dan mengetuknya membuka Daftar Draf. Daftar dimuat ulang setiap tab dibuka atau layar ditarik ke bawah, tetapi tidak saat kembali dari detail.
    - **Ambil daftar laporan** (control) → **API Lapor Api** (boundary)
    - **Ambil daftar laporan** (control) → **Warga** (entity) — label "2 milik warga"
    - **Ambil daftar laporan** (control) → **Laporan** (entity)
    - **Ambil daftar laporan** (control) → **Kejadian** (entity) — label "2 status dari kejadian"
    - **Ambil daftar laporan** (control) → **Status Penanganan** (entity)
    - **Ambil daftar laporan** (control) → **Tampilkan riwayat laporan** (control)
    - **Tampilkan riwayat laporan** (control) → **Tampilkan draf di riwayat** (control) — label "2 draf lokal"
    - **Tampilkan draf di riwayat** (control) → **Warga** (entity) — label "2 akun yang masuk"
    - **Tampilkan draf di riwayat** (control) → **Draf Laporan** (entity) — label "2 baca draf"
    - **Tampilkan draf di riwayat** (control) → **Layar Riwayat Laporan** (boundary) — label "2 lencana Draf"
    - **Tampilkan riwayat laporan** (control) → **Layar Riwayat Laporan** (boundary)
    - **Layar Riwayat Laporan** (boundary) → **Warga** (aktor)
3. Warga dapat menyaring daftar dengan memilih Semua, Draf, atau salah satu dari tujuh status. Jika tidak ada yang cocok, tampil "Tidak ada laporan berstatus {status}." atau "Tidak ada draf laporan."
    - **Layar Riwayat Laporan** (boundary) → **Buka daftar draf** (control) — label "3 ketuk kartu Draf"
    - **Warga** (aktor) → **Layar Riwayat Laporan** (boundary)
    - **Layar Riwayat Laporan** (boundary) → **Saring menurut status** (control)
    - **Saring menurut status** (control) → **Status Penanganan** (entity)
    - **Saring menurut status** (control) → **Laporan** (entity)
    - **Saring menurut status** (control) → **Tampilkan draf di riwayat** (control) — label "3 chip Semua / Draf"
    - **Saring menurut status** (control) → **Layar Riwayat Laporan** (boundary)
4. Warga memilih satu laporan.
    - **Layar Riwayat Laporan** (boundary) → **Buka detail laporan** (control) — label "4 ketuk kartu laporan"
    - **Warga** (aktor) → **Layar Riwayat Laporan** (boundary)
    - **Layar Riwayat Laporan** (boundary) → **Ambil detail laporan** (control)
    - **Ambil detail laporan** (control) → **API Lapor Api** (boundary)
    - **Buka detail laporan** (control) → **Ambil detail laporan** (control)
5. Aplikasi menampilkan detail laporan: status dan nomor laporan, foto (dapat digeser bila lebih dari satu), lokasi beserta peta, keterangan, tanggal lapor, nama Petugas Polres yang menangani, dan riwayat status beserta tanggalnya. Nama petugas belum tampil selama status masih Diterima, Terverifikasi, atau Ditolak. Jika peta gagal dimuat, tampil "Peta tidak dapat dimuat."
    - **Ambil detail laporan** (control) → **Laporan** (entity)
    - **Ambil detail laporan** (control) → **Foto** (entity)
    - **Ambil detail laporan** (control) → **Lokasi** (entity) — label "5 lokasi laporan + peta"
    - **Ambil detail laporan** (control) → **Kejadian** (entity)
    - **Ambil detail laporan** (control) → **Status Penanganan** (entity)
    - **Ambil detail laporan** (control) → **Riwayat Status** (entity) — label "5 bertanggal"
    - **Ambil detail laporan** (control) → **Penugasan** (entity)
    - **Ambil detail laporan** (control) → **Petugas Polres** (entity) — label "5 nama petugas saja"
    - **Ambil detail laporan** (control) → **Tampilkan detail laporan** (control)
    - **Tampilkan detail laporan** (control) → **Layar Detail Laporan** (boundary)
    - **Layar Detail Laporan** (boundary) → **Warga** (aktor)
    - **Tampilkan detail laporan** (control) → **Tampilkan peta lokasi** (control) — label "5 peta"
    - **Tampilkan peta lokasi** (control) → **Lokasi** (entity) — label "5 lokasi laporan"
    - **Tampilkan peta lokasi** (control) → **Layar Detail Laporan** (boundary) — label "5 peta / Peta tidak dapat dimuat"

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **2a**: Warga belum punya laporan maupun draf: aplikasi menampilkan "Belum ada riwayat laporan." dengan tombol Buat Laporan.
    - **Tampilkan riwayat laporan** (control) → **2a Tampilkan keadaan kosong** (control)
    - **2a Tampilkan keadaan kosong** (control) → **Layar Riwayat Laporan** (boundary)
    - **Layar Riwayat Laporan** (boundary) → **2a Mulai laporan baru** (control) — label "2a Buat Laporan"
- **2b**: Daftar gagal dimuat karena koneksi atau server bermasalah: aplikasi menampilkan "Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi; draf tetap tampil.
    - **Ambil daftar laporan** (control) → **2b Tampilkan gagal memuat daftar** (control)
    - **2b Tampilkan gagal memuat daftar** (control) → **Tampilkan draf di riwayat** (control) — label "2b draf tetap"
    - **2b Tampilkan gagal memuat daftar** (control) → **Layar Riwayat Laporan** (boundary)
    - **Layar Riwayat Laporan** (boundary) → **Ambil daftar laporan** (control) — label "2b Coba Lagi"
- **4a**: Detail gagal dimuat: aplikasi menampilkan "Detail laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi.
    - **Ambil detail laporan** (control) → **4a Tampilkan gagal memuat detail** (control)
    - **4a Tampilkan gagal memuat detail** (control) → **Layar Detail Laporan** (boundary)
    - **Layar Detail Laporan** (boundary) → **Ambil detail laporan** (control) — label "4a Coba Lagi"
- **5a**: Laporan ditolak: detail menampilkan alasan penolakan dan catatan dari admin; jika tidak ada catatan, tampil "Tidak ada catatan dari admin."
    - **Tampilkan detail laporan** (control) → **5a Tampilkan alasan penolakan** (control)
    - **5a Tampilkan alasan penolakan** (control) → **Kejadian** (entity) — label "5a catatan admin"
    - **5a Tampilkan alasan penolakan** (control) → **Alasan Penolakan** (entity) — label "5a alasan penolakan"
    - **5a Tampilkan alasan penolakan** (control) → **Layar Detail Laporan** (boundary)
- **5b**: Laporan ganda: detail menampilkan nomor laporan utama, dan status yang tampil mengikuti laporan utama. Keterangan ini dapat tampil bersama 5a atau 5c.
    - **Tampilkan detail laporan** (control) → **5b Tampilkan laporan utama** (control)
    - **5b Tampilkan laporan utama** (control) → **Kejadian** (entity) — label "5b laporan utama"
    - **5b Tampilkan laporan utama** (control) → **Laporan** (entity) — label "5b nomor utama"
    - **5b Tampilkan laporan utama** (control) → **Layar Detail Laporan** (boundary)
- **5c**: Status Pemadaman Selesai: detail yang sama juga menampilkan permintaan agar Warga mengonfirmasi bahwa api sudah padam.
    - **Tampilkan detail laporan** (control) → **5c Tampilkan permintaan konfirmasi api padam** (control)
    - **5c Tampilkan permintaan konfirmasi api padam** (control) → **Status Penanganan** (entity) — label "5c Pemadaman Selesai"
    - **5c Tampilkan permintaan konfirmasi api padam** (control) → **Layar Detail Laporan** (boundary)
- ***a**: Sesi berakhir saat mengambil daftar atau detail: aplikasi kembali ke layar Masuk.
    - **Ambil daftar laporan** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"
    - **Ambil detail laporan** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"
    - **Ambil laporan terakhir** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"

**Bagian di luar langkah bernomor** — panah berawalan nama bagian menggambarkan paragraf bernama sama di teks use case.

- **Laporan Terakhir** (paragraf "Laporan Terakhir di Beranda"): Beranda Warga menampilkan paling banyak 3 laporan terkirim terbaru, tanpa draf. Mengetuk kartunya membuka detail laporan. Bagian ini disembunyikan bila Warga belum punya laporan terkirim atau daftar gagal dimuat.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary)
    - **Layar Beranda Warga** (boundary) → **Ambil laporan terakhir** (control)
    - **Ambil laporan terakhir** (control) → **API Lapor Api** (boundary)
    - **Ambil laporan terakhir** (control) → **Warga** (entity) — label "Laporan Terakhir: milik warga"
    - **Ambil laporan terakhir** (control) → **Tampilkan laporan terakhir** (control) — label "Laporan Terakhir: maks. 3 terbaru"
    - **Tampilkan laporan terakhir** (control) → **Laporan** (entity) — label "Laporan Terakhir: terkirim saja"
    - **Tampilkan laporan terakhir** (control) → **Layar Beranda Warga** (boundary) — label "Laporan Terakhir: Laporan Terakhir"
    - **Layar Beranda Warga** (boundary) → **Warga** (aktor)
    - **Ambil laporan terakhir** (control) → **Sembunyikan laporan terakhir** (control)
    - **Sembunyikan laporan terakhir** (control) → **Layar Beranda Warga** (boundary)
    - **Layar Beranda Warga** (boundary) → **Buka detail laporan** (control) — label "Laporan Terakhir: ketuk kartu"

**Panah berlabel keterangan** — label ini bukan nomor langkah. Label menjelaskan data yang dibaca, pilihan tombol, atau hasil yang ditampilkan.

- **tab Beranda**
    - **Layar Riwayat Laporan** (boundary) → **Kembali ke beranda** (control)
    - **Kembali ke beranda** (control) → **Layar Beranda Warga** (boundary)
- **tarik-untuk-segarkan**
    - **Layar Riwayat Laporan** (boundary) → **Ambil daftar laporan** (control)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `CitizenHomePage`, `ReportHistoryPage`, `ApiClient`, `ReportDetailPage`, `ReportMapView` |
| Control (pengatur alur) | `ReportHistoryService`, `DraftResendService`, `ReportService`, `AuthService` |
| Entity (objek data domain) | `Report`, `Photo`, `Incident`, `GeoLocation`, `ReportDraft`, `Citizen`, `StatusHistory`, `PoliceOfficer`, `User` |
| Interface (kontrak/tipe) | `ReportHistoryPages`, `ReportSummaryData`, `ReportDetailData`, `StatusHistoryData` |
| Kelas pembantu | `DraftRepository`, `HistoryItem`, `HistoryFilter`, `NetworkError`, `ApiError`, `TimelineStep`, `MapLoadError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`Citizen` → `Report`** — asosiasi (garis lurus)
    - **Kenapa:** `Citizen` (data Warga: nama, nomor HP, alamat, dan kata sandi) membuat `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim). Satu `Citizen` berhubungan dengan nol atau banyak `Report`.
    - **Kenapa memakai relasi ini:** Asosiasi tanpa panah dipakai karena garis ini menggambarkan keterkaitan antardata domain, bukan pemanggilan method. Multiplisitas menunjukkan bahwa satu `Citizen` berhubungan dengan nol atau banyak `Report`, dan satu `Report` berhubungan dengan satu `Citizen`. Bukan komposisi atau agregasi, karena tidak ada yang menjadi bagian dari yang lain.
    - **Dipakai kapan:**
        - hubungan ini terbentuk saat objek `Report` dibuat:
        - `Report.fromSummary(data)` — [berhasil] → [setiap laporan]; setelah aktor: tekan tab "Laporan"
        - `Report.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
        - `Report.fromSummary(data)` — [Laporan Terakhir: ada laporan terkirim]; setelah aktor: buka Beranda
- **`Report` → `Incident`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dikelompokkan dalam `Incident` (data kejadian kebakaran beserta statusnya). Rujukan itu tercatat di atribut `incident: Incident | null`. Satu `Report` berhubungan dengan satu `Incident`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `Report` menyimpan rujukan ke `Incident` sebagai atribut dan memakainya selama `Report` hidup. Panah menunjuk ke `Incident` karena hanya `Report` yang mengenal `Incident`; `Incident` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `new Incident(status, mainReportNumber)` — [berhasil] → [setiap laporan]; setelah aktor: tekan tab "Laporan"
        - `new Incident(status, mainReportNumber, rejectionReason, adminNote, policeOfficer, statusHistory)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
- **`Report` → `Photo`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `Photo` (foto kejadian beserta waktu pengambilan) adalah bagian dari `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dan tidak berdiri sendiri: `Photo` dibuat bersama `Report` dan ikut hilang bila `Report` hilang. Satu `Report` memiliki satu `Photo`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `Photo` dimiliki penuh oleh `Report`: `Photo` tidak punya arti di luar `Report` dan umurnya sama dengan `Report`. Bukan agregasi, karena `Photo` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Report` dibuat dan ditampilkan.
- **`Report` → `GeoLocation`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan) adalah bagian dari `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dan tidak berdiri sendiri: `GeoLocation` dibuat bersama `Report` dan ikut hilang bila `Report` hilang. Satu `Report` memiliki satu `GeoLocation`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `GeoLocation` dimiliki penuh oleh `Report`: `GeoLocation` tidak punya arti di luar `Report` dan umurnya sama dengan `Report`. Bukan agregasi, karena `GeoLocation` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Report` dibuat dan ditampilkan.
- **`Report` → `ReportSummaryData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dibentuk dari `ReportSummaryData` (bentuk data ringkas laporan dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Report` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportSummaryData` hanya diterima atau dikirim sebagai parameter method. `Report` tidak menyimpan `ReportSummaryData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportSummaryData` berubah, `Report` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `Report.fromSummary(data)` — [berhasil] → [setiap laporan]; setelah aktor: tekan tab "Laporan"
        - `Report.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
        - `Report.fromSummary(data)` — [Laporan Terakhir: ada laporan terkirim]; setelah aktor: buka Beranda
- **`HistoryItem` → `Report`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `HistoryItem` (satu kartu di Riwayat Laporan, berisi laporan atau draf) perlu memakai `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) berulang kali, jadi rujukannya disimpan sebagai atribut. Rujukan itu tercatat di atribut `report: Report | null`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `HistoryItem` menyimpan rujukan ke `Report` sebagai atribut dan memakainya selama `HistoryItem` hidup. Panah menunjuk ke `Report` karena hanya `HistoryItem` yang mengenal `Report`; `Report` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - hubungan ini terbentuk saat objek `Report` dibuat:
        - `Report.fromSummary(data)` — [berhasil] → [setiap laporan]; setelah aktor: tekan tab "Laporan"
        - `Report.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
        - `Report.fromSummary(data)` — [Laporan Terakhir: ada laporan terkirim]; setelah aktor: buka Beranda
- **`HistoryItem` → `ReportDraft`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `HistoryItem` (satu kartu di Riwayat Laporan, berisi laporan atau draf) perlu memakai `ReportDraft` (laporan yang disimpan sebagai draf di perangkat) berulang kali, jadi rujukannya disimpan sebagai atribut. Rujukan itu tercatat di atribut `draft: ReportDraft | null`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `HistoryItem` menyimpan rujukan ke `ReportDraft` sebagai atribut dan memakainya selama `HistoryItem` hidup. Panah menunjuk ke `ReportDraft` karena hanya `HistoryItem` yang mengenal `ReportDraft`; `ReportDraft` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** berlaku selama data `HistoryItem` ada; garis ini menggambarkan hubungan antardata, bukan pemanggilan method.
- **`CitizenHomePage` → `ReportHistoryService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) untuk memanggil `loadRecentReports()`, `openDetail()`, `openHistory()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `ReportHistoryService` saat method berjalan. `CitizenHomePage` tidak menyimpan `ReportHistoryService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportHistoryService` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `ReportHistoryService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `openHistory()` — alur utama; setelah aktor: tekan tab "Laporan"
        - `loadRecentReports()` — alur utama; setelah aktor: buka Beranda
        - `openDetail(reportNumber)` — [Laporan Terakhir: ada laporan terkirim]; setelah aktor: Laporan Terakhir: ketuk kartu
- **`ReportHistoryPage` → `ReportHistoryService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPage` (layar Riwayat Laporan) memakai `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) untuk memanggil `applyFilter()`, `openDetail()`, `refresh()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryPage` hanya memanggil method `ReportHistoryService` saat method berjalan. `ReportHistoryPage` tidak menyimpan `ReportHistoryService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportHistoryService` berubah, `ReportHistoryPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryPage` membutuhkan `ReportHistoryService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `applyFilter(filter)` — alur utama; setelah aktor: pilih chip (Semua / Draf / salah satu dari 7 status)
        - `refresh()` — [tarik-untuk-segarkan / Coba Lagi (2b)]; setelah aktor: tarik daftar ke bawah / tekan "Coba Lagi"
        - `openDetail(reportNumber)` — alur utama; setelah aktor: ketuk kartu laporan
- **`ReportHistoryPage` → `DraftResendService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPage` (layar Riwayat Laporan) memakai `DraftResendService` (pengatur alur mengirim ulang draf) untuk memanggil `openDraftList()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryPage` hanya memanggil method `DraftResendService` saat method berjalan. `ReportHistoryPage` tidak menyimpan `DraftResendService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DraftResendService` berubah, `ReportHistoryPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryPage` membutuhkan `DraftResendService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openDraftList()` — [ketuk kartu Draf]; setelah aktor: ketuk kartu berlencana "Draf".
- **`ReportHistoryPage` → `ReportService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPage` (layar Riwayat Laporan) memakai `ReportService` (pengatur alur membuat dan mengirim laporan) untuk memanggil `startReport()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryPage` hanya memanggil method `ReportService` saat method berjalan. `ReportHistoryPage` tidak menyimpan `ReportService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportService` berubah, `ReportHistoryPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryPage` membutuhkan `ReportService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `startReport()` — [2a Buat Laporan]; setelah aktor: tekan "Buat Laporan".
- **`ReportHistoryPage` → `CitizenHomePage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPage` (layar Riwayat Laporan) memakai `CitizenHomePage` (layar Beranda Warga) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryPage` hanya memanggil method `CitizenHomePage` saat method berjalan. `ReportHistoryPage` tidak menyimpan `CitizenHomePage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `CitizenHomePage` berubah, `ReportHistoryPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryPage` membutuhkan `CitizenHomePage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [tab Beranda]; setelah aktor: tekan tab "Beranda".
- **`ReportHistoryService` → `ReportHistoryPages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPages` (kumpulan layar riwayat dan detail laporan) diberikan kepada `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) saat `ReportHistoryService` dibuat. Lewat `ReportHistoryPages`, `ReportHistoryService` dapat membuka atau memperbarui layar `ReportHistoryPage`, `ReportDetailPage`, `CitizenHomePage` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `ReportHistoryPages` disimpan di field privat `pages` milik `ReportHistoryService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportHistoryService` memakai layanan `ReportHistoryPages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `ReportHistoryPages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `open()` — alur utama; setelah aktor: tekan tab "Laporan"
        - `showLoading()` — alur utama; setelah aktor: tekan tab "Laporan"
        - `showLoadFailed()` — [2b jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga]; setelah aktor: tekan tab "Laporan"
- **`ReportHistoryService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `getMyReports()`, `getReportDetail()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `ReportHistoryService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportHistoryService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `getMyReports()` — alur utama; setelah aktor: tekan tab "Laporan"
        - `getReportDetail(reportNumber)` — alur utama; setelah aktor: ketuk kartu laporan
        - `getMyReports()` — alur utama; setelah aktor: buka Beranda
- **`ReportHistoryService` → `DraftRepository`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) memakai `DraftRepository` (tempat menyimpan, membaca, dan menghapus draf di perangkat) untuk memanggil `listDrafts()`.
    - **Kenapa memakai relasi ini:** Di kode, `DraftRepository` disimpan di field privat `draftRepository` milik `ReportHistoryService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportHistoryService` memakai layanan `DraftRepository`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `DraftRepository` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `listDrafts(ownerId)` — alur utama; setelah aktor: tekan tab "Laporan".
- **`ReportHistoryService` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `currentUserId()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryService` hanya memanggil method `AuthService` saat method berjalan. `ReportHistoryService` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ReportHistoryService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `currentUserId()` — alur utama; setelah aktor: tekan tab "Laporan".
- **`ReportHistoryService` → `Report`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) membuat objek `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `reports: Report[]` di `ReportHistoryService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:**
        - `Report.fromSummary(data)` — [berhasil] → [setiap laporan]; setelah aktor: tekan tab "Laporan"
        - `status()` — [chip status S] → [setiap laporan]; setelah aktor: pilih chip (Semua / Draf / salah satu dari 7 status)
        - `Report.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
- **`ReportHistoryService` → `HistoryItem`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) membuat objek `HistoryItem` (satu kartu di Riwayat Laporan, berisi laporan atau draf) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `HistoryItem` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `ReportHistoryService` tidak menyimpan `HistoryItem` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `HistoryItem` berubah, `ReportHistoryService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `ReportHistoryService` membuat objek baru `HistoryItem`.
    - **Dipakai kapan:**
        - `HistoryItem.ofReport(report) / HistoryItem.ofDraft(draft)` — [chip Semua] → [ada laporan atau draf] → [setiap laporan dan draf]; setelah aktor: pilih chip (Semua / Draf / salah satu dari 7 status)
        - `HistoryItem.ofReport(report)` — [chip status S] → [ada]; setelah aktor: pilih chip (Semua / Draf / salah satu dari 7 status)
- **`ReportHistoryService` → `HistoryFilter`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) memakai `HistoryFilter` (pilihan saring di Riwayat Laporan).
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `filter: HistoryFilter` di `ReportHistoryService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:** `applyFilter(filter)` — alur utama; setelah aktor: pilih chip (Semua / Draf / salah satu dari 7 status).
- **`ApiClient` → `ReportSummaryData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `ReportSummaryData` (bentuk data ringkas laporan dari server) sebagai hasil kerjanya lewat `getMyReports()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportSummaryData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `ReportSummaryData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportSummaryData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `getMyReports()` — alur utama; setelah aktor: tekan tab "Laporan"
        - `getMyReports()` — alur utama; setelah aktor: buka Beranda
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ReportHistoryPages` → `ReportHistoryPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportHistoryPages` (kumpulan layar riwayat dan detail laporan) menyimpan rujukan ke `ReportHistoryPage` (layar Riwayat Laporan) di atribut `reportHistoryPage: ReportHistoryPageView`. `ReportHistoryService` memakai rujukan ini untuk membuka atau memperbarui `ReportHistoryPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportHistoryPages` menyimpan rujukan ke `ReportHistoryPage` sebagai atribut dan memakainya selama `ReportHistoryPages` hidup. Panah menunjuk ke `ReportHistoryPage` karena hanya `ReportHistoryPages` yang mengenal `ReportHistoryPage`; `ReportHistoryPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `open()` — alur utama; setelah aktor: tekan tab "Laporan"
        - `showLoading()` — alur utama; setelah aktor: tekan tab "Laporan"
        - `showLoadFailed()` — [2b jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga]; setelah aktor: tekan tab "Laporan"
- **`ReportHistoryPage` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPage` (layar Riwayat Laporan) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `loadPhoto()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryPage` hanya memanggil method `ApiClient` saat method berjalan. `ReportHistoryPage` tidak menyimpan `ApiClient` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiClient` berubah, `ReportHistoryPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryPage` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `loadPhoto(url)` — [chip Semua] → [ada laporan atau draf]; setelah aktor: pilih chip (Semua / Draf / salah satu dari 7 status)
        - `loadPhoto(url)` — [chip status S] → [ada]; setelah aktor: pilih chip (Semua / Draf / salah satu dari 7 status)
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `handleSessionExpired()` — [*a sesi berakhir]; setelah aktor: tekan tab "Laporan"
        - `handleSessionExpired()` — [*a sesi berakhir]; setelah aktor: tekan "Coba Lagi"
- **`Incident` → `StatusHistory`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `StatusHistory` (satu catatan perubahan status beserta waktunya) adalah bagian dari `Incident` (data kejadian kebakaran beserta statusnya) dan tidak berdiri sendiri: `StatusHistory` dibuat bersama `Incident` dan ikut hilang bila `Incident` hilang. Satu `Incident` memiliki satu sampai enam `StatusHistory`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `StatusHistory` dimiliki penuh oleh `Incident`: `StatusHistory` tidak punya arti di luar `Incident` dan umurnya sama dengan `Incident`. Bukan agregasi, karena `StatusHistory` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Incident` dibuat dan ditampilkan.
- **`Incident` → `PoliceOfficer`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `Incident` (data kejadian kebakaran beserta statusnya) ditangani `PoliceOfficer` (Petugas Polres yang menangani kejadian). Rujukan itu tercatat di atribut `policeOfficer: PoliceOfficer | null`. Satu `Incident` berhubungan dengan nol atau satu `PoliceOfficer`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `Incident` menyimpan rujukan ke `PoliceOfficer` sebagai atribut dan memakainya selama `Incident` hidup. Panah menunjuk ke `PoliceOfficer` karena hanya `Incident` yang mengenal `PoliceOfficer`; `PoliceOfficer` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - hubungan ini terbentuk saat objek `PoliceOfficer` dibuat:
        - `new PoliceOfficer(name)` — [berhasil] → [API mengirim nama Petugas Polres (sejak Petugas Ditugaskan)]; setelah aktor: tekan "Coba Lagi"
- **`PoliceOfficer` → `User`** — generalisasi (garis lurus, segitiga kosong)
    - **Kenapa:** `PoliceOfficer` (Petugas Polres yang menangani kejadian) adalah jenis khusus dari `User` (pengguna aplikasi secara umum). Karena itu `PoliceOfficer` mewarisi semua sifat `User`.
    - **Kenapa memakai relasi ini:** Generalisasi dipakai karena hubungan keduanya berbentuk "adalah": `PoliceOfficer` adalah `User`. Semua yang berlaku untuk `User` juga berlaku untuk `PoliceOfficer`. Bukan realisasi, karena `User` adalah kelas, bukan interface.
    - **Dipakai kapan:** berlaku selalu: setiap objek `PoliceOfficer` juga merupakan `User`.
- **`Incident` → `TimelineStep`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Incident` (data kejadian kebakaran beserta statusnya) mengembalikan `TimelineStep` (satu tahap di linimasa status) sebagai hasil kerjanya lewat `timeline()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TimelineStep` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `Incident` tidak menyimpan `TimelineStep` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `TimelineStep` berubah, `Incident` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `timeline()` — alur utama; setelah aktor: tekan "Coba Lagi".
- **`Report` → `ReportDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dibentuk dari `ReportDetailData` (bentuk data detail laporan dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Report` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailData` hanya diterima atau dikirim sebagai parameter method. `Report` tidak menyimpan `ReportDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDetailData` berubah, `Report` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `Report.fromSummary(data)` — [berhasil] → [setiap laporan]; setelah aktor: tekan tab "Laporan"
        - `Report.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
        - `Report.fromSummary(data)` — [Laporan Terakhir: ada laporan terkirim]; setelah aktor: buka Beranda
- **`ReportDetailData` → `StatusHistoryData`** — agregasi (belah ketupat putih)
    - **Kenapa:** `ReportDetailData` (bentuk data detail laporan dari server) mengumpulkan `StatusHistoryData` (bentuk data riwayat status dari server). `StatusHistoryData` tetap bisa ada tanpa `ReportDetailData`. Satu `ReportDetailData` berisi satu sampai enam `StatusHistoryData`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `ReportDetailData` berisi kumpulan `StatusHistoryData` (satu sampai enam), tetapi `StatusHistoryData` adalah objek mandiri. `StatusHistoryData` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `ReportDetailData`. Bukan komposisi, karena `StatusHistoryData` tidak ikut hilang bila `ReportDetailData` hilang.
    - **Dipakai kapan:** saat `ReportDetailData` dibuat, misalnya ketika hasil proses atau jawaban server disusun.
- **`ReportDetailPage` → `ReportHistoryService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDetailPage` (layar Detail Laporan) memakai `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) untuk memanggil `openDetail()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailPage` hanya memanggil method `ReportHistoryService` saat method berjalan. `ReportDetailPage` tidak menyimpan `ReportHistoryService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportHistoryService` berubah, `ReportDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportDetailPage` membutuhkan `ReportHistoryService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openDetail(reportNumber)` — [4a jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga]; setelah aktor: tekan "Coba Lagi".
- **`ReportDetailPage` → `ReportMapView`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDetailPage` (layar Detail Laporan) memakai `ReportMapView` (peta kecil lokasi laporan) untuk memanggil `render()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailPage` hanya memanggil method `ReportMapView` saat method berjalan. `ReportDetailPage` tidak menyimpan `ReportMapView` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportMapView` berubah, `ReportDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportDetailPage` membutuhkan `ReportMapView` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `render(location)` — alur utama; setelah aktor: tekan "Coba Lagi".
- **`ReportDetailPage` → `Incident`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDetailPage` (layar Detail Laporan) membaca timeline `Incident` (data kejadian kebakaran beserta statusnya) untuk memanggil `timeline()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailPage` hanya memanggil method `Incident` saat method berjalan. `ReportDetailPage` tidak menyimpan `Incident` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Incident` berubah, `ReportDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "membaca timeline" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `timeline()` — alur utama; setelah aktor: tekan "Coba Lagi".
- **`ReportMapView` → `MapLoadError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportMapView` (peta kecil lokasi laporan) menghasilkan kesalahan `MapLoadError` (kesalahan saat peta gagal dimuat) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `MapLoadError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ReportMapView` tidak menyimpan `MapLoadError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `MapLoadError` berubah, `ReportMapView` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat peta gagal dimuat.
- **`ApiClient` → `ReportDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `ReportDetailData` (bentuk data detail laporan dari server) sebagai hasil kerjanya lewat `getReportDetail()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `ReportDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDetailData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `getReportDetail(reportNumber)` — alur utama; setelah aktor: ketuk kartu laporan.
- **`ReportHistoryPages` → `ReportDetailPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportHistoryPages` (kumpulan layar riwayat dan detail laporan) menyimpan rujukan ke `ReportDetailPage` (layar Detail Laporan) di atribut `reportDetailPage: ReportDetailPageView`. `ReportHistoryService` memakai rujukan ini untuk membuka atau memperbarui `ReportDetailPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportHistoryPages` menyimpan rujukan ke `ReportDetailPage` sebagai atribut dan memakainya selama `ReportHistoryPages` hidup. Panah menunjuk ke `ReportDetailPage` karena hanya `ReportHistoryPages` yang mengenal `ReportDetailPage`; `ReportDetailPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `open()` — alur utama; setelah aktor: ketuk kartu laporan
        - `showLoading()` — alur utama; setelah aktor: ketuk kartu laporan
        - `showLoadFailed()` — [4a jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga]; setelah aktor: ketuk kartu laporan
- **`ReportDetailPage` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDetailPage` (layar Detail Laporan) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `loadPhoto()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailPage` hanya memanggil method `ApiClient` saat method berjalan. `ReportDetailPage` tidak menyimpan `ApiClient` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiClient` berubah, `ReportDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportDetailPage` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `loadPhoto(url)` — alur utama; setelah aktor: tekan "Coba Lagi".
- **`ReportHistoryPages` → `CitizenHomePage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportHistoryPages` (kumpulan layar riwayat dan detail laporan) menyimpan rujukan ke `CitizenHomePage` (layar Beranda Warga) di atribut `citizenHomePage: RecentReportsView`. `ReportHistoryService` memakai rujukan ini untuk membuka atau memperbarui `CitizenHomePage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportHistoryPages` menyimpan rujukan ke `CitizenHomePage` sebagai atribut dan memakainya selama `ReportHistoryPages` hidup. Panah menunjuk ke `CitizenHomePage` karena hanya `ReportHistoryPages` yang mengenal `CitizenHomePage`; `CitizenHomePage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `hideRecentReports()` — [Laporan Terakhir: gagal dimuat (jaringan / galat server) / belum ada laporan terkirim]; setelah aktor: buka Beranda
        - `showRecentReports(reports)` — [Laporan Terakhir: ada laporan terkirim]; setelah aktor: buka Beranda
- **`CitizenHomePage` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `loadPhoto()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `ApiClient` saat method berjalan. `CitizenHomePage` tidak menyimpan `ApiClient` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiClient` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `loadPhoto(url)` — [Laporan Terakhir: ada laporan terkirim]; setelah aktor: buka Beranda.

---

## UC-06 Menghubungi Call Center 110

- Aktor: Warga
- Prasyarat: aplikasi terbuka di Beranda Warga, popup Di Luar Wilayah, atau layar Di Luar Wilayah.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Warga menekan tombol untuk menelepon 110: "Hubungi Call Center 110" di Beranda, "Hubungi 110" di popup, atau "Telepon 110" di layar Di Luar Wilayah. Tombol ini tampil di semua perangkat.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary)
    - **Warga** (aktor) → **Popup Di Luar Wilayah** (boundary)
    - **Warga** (aktor) → **Layar Di Luar Wilayah** (boundary)
    - **Layar Beranda Warga** (boundary) → **Buka aplikasi telepon 110** (control)
    - **Popup Di Luar Wilayah** (boundary) → **Buka aplikasi telepon 110** (control)
    - **Layar Di Luar Wilayah** (boundary) → **Buka aplikasi telepon 110** (control)
2. Aplikasi membuka aplikasi telepon bawaan perangkat dengan nomor 110 sudah terisi. Panggilan baru dimulai setelah Warga sendiri menekan tombol panggil.
    - **Buka aplikasi telepon 110** (control) → **Aplikasi Telepon** (boundary)
    - **Aplikasi Telepon** (boundary) → **Warga** (aktor)

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **2a**: Aplikasi telepon tidak dapat dibuka, misalnya pada tablet tanpa fitur telepon: aplikasi menampilkan di bawah tombol "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." beserta nomor 110 berukuran besar. Teks ini hilang saat layar ditinggalkan dan tidak muncul ganda.
    - **Buka aplikasi telepon 110** (control) → **2a Tampilkan nomor 110** (control)
    - **2a Tampilkan nomor 110** (control) → **Layar Beranda Warga** (boundary)
    - **2a Tampilkan nomor 110** (control) → **Popup Di Luar Wilayah** (boundary)
    - **2a Tampilkan nomor 110** (control) → **Layar Di Luar Wilayah** (boundary)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `CitizenHomePage`, `OutOfAreaDialog`, `OutOfAreaPage`, `Call110Button`, `PhoneDialer` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`CitizenHomePage` → `Call110Button`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `Call110Button` (tombol untuk menelepon Call Center 110) adalah bagian dari `CitizenHomePage` (layar Beranda Warga) dan tidak berdiri sendiri: `Call110Button` dibuat bersama `CitizenHomePage` dan ikut hilang bila `CitizenHomePage` hilang. Satu `CitizenHomePage` memiliki satu `Call110Button`. Di sisi `CitizenHomePage` tertulis `0..1` karena `Call110Button` juga bisa dimiliki kelas lain di diagram ini; setiap objek `Call110Button` hanya dimiliki satu pemilik pada satu waktu, jadi terhadap `CitizenHomePage` jumlahnya nol atau satu.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `Call110Button` dimiliki penuh oleh `CitizenHomePage`: `Call110Button` tidak punya arti di luar `CitizenHomePage` dan umurnya sama dengan `CitizenHomePage`. Bukan agregasi, karena `Call110Button` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** `Call110Button("Hubungi Call Center 110")` — [Beranda Warga].
- **`OutOfAreaDialog` → `Call110Button`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `Call110Button` (tombol untuk menelepon Call Center 110) adalah bagian dari `OutOfAreaDialog` (popup bahwa lokasi di luar Kabupaten Sekadau) dan tidak berdiri sendiri: `Call110Button` dibuat bersama `OutOfAreaDialog` dan ikut hilang bila `OutOfAreaDialog` hilang. Satu `OutOfAreaDialog` memiliki satu `Call110Button`. Di sisi `OutOfAreaDialog` tertulis `0..1` karena `Call110Button` juga bisa dimiliki kelas lain di diagram ini; setiap objek `Call110Button` hanya dimiliki satu pemilik pada satu waktu, jadi terhadap `OutOfAreaDialog` jumlahnya nol atau satu.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `Call110Button` dimiliki penuh oleh `OutOfAreaDialog`: `Call110Button` tidak punya arti di luar `OutOfAreaDialog` dan umurnya sama dengan `OutOfAreaDialog`. Bukan agregasi, karena `Call110Button` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** `Call110Button("Hubungi 110")` — [popup Di Luar Wilayah].
- **`OutOfAreaPage` → `Call110Button`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `Call110Button` (tombol untuk menelepon Call Center 110) adalah bagian dari `OutOfAreaPage` (layar Di Luar Wilayah) dan tidak berdiri sendiri: `Call110Button` dibuat bersama `OutOfAreaPage` dan ikut hilang bila `OutOfAreaPage` hilang. Satu `OutOfAreaPage` memiliki satu `Call110Button`. Di sisi `OutOfAreaPage` tertulis `0..1` karena `Call110Button` juga bisa dimiliki kelas lain di diagram ini; setiap objek `Call110Button` hanya dimiliki satu pemilik pada satu waktu, jadi terhadap `OutOfAreaPage` jumlahnya nol atau satu.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `Call110Button` dimiliki penuh oleh `OutOfAreaPage`: `Call110Button` tidak punya arti di luar `OutOfAreaPage` dan umurnya sama dengan `OutOfAreaPage`. Bukan agregasi, karena `Call110Button` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** `Call110Button("Telepon 110")` — [layar Di Luar Wilayah].
- **`Call110Button` → `PhoneDialer`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Call110Button` (tombol untuk menelepon Call Center 110) memakai `PhoneDialer` (aplikasi telepon perangkat) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `Call110Button` hanya memanggil method `PhoneDialer` saat method berjalan. `Call110Button` tidak menyimpan `PhoneDialer` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `PhoneDialer` berubah, `Call110Button` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `Call110Button` membutuhkan `PhoneDialer` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open(PHONE_NUMBER)` — alur utama; setelah aktor: tekan tombol 110.

---

## UC-07 Menerima notifikasi

- Aktor: Warga, Petugas Polres, Petugas Instansi (termasuk personel Polsek)
- Prasyarat: pengguna sudah masuk dan mengizinkan notifikasi. Izin diminta sekali di setiap perangkat saat pengguna pertama kali tiba di halaman awal: aplikasi menampilkan penjelasan dengan tombol Lanjutkan, lalu permintaan izin dari sistem perangkat.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Server mengirim notifikasi saat terjadi peristiwa yang berkaitan dengan pengguna. Server yang menentukan peristiwa dan penerimanya. Perangkat didaftarkan ke server setiap pengguna masuk dan setiap aplikasi dibuka; jika gagal, tidak ada pesan.
    - **API Lapor Api** (boundary) → **Terima notifikasi** (control)
    - **Terima notifikasi** (control) → **Kejadian** (entity)
2. Aplikasi menampilkan notifikasi di perangkat, termasuk saat aplikasi sedang dibuka, dan notifikasi itu juga tersimpan di daftar Notifikasi. Daftar diambil dari server setiap tab Notifikasi dibuka atau layar ditarik ke bawah, yang terbaru di atas. Setiap entri berisi judul, isi, dan waktu, misalnya "17 Nov 2026 · 10.02 WIB".
    - **Terima notifikasi** (control) → **Notifikasi** (entity)
    - **Terima notifikasi** (control) → **Periksa izin notifikasi** (control)
    - **Periksa izin notifikasi** (control) → **Tampilkan notifikasi di perangkat** (control) — label "2 izin ada"
    - **Tampilkan notifikasi di perangkat** (control) → **Notifikasi Perangkat** (boundary)
    - **Warga** (aktor) → **Layar Notifikasi Warga** (boundary) — label "2 tab Notifikasi, 3"
    - **Petugas Polres** (aktor) → **Layar Notifikasi Petugas** (boundary) — label "2 tab Notifikasi, 3"
    - **Petugas Instansi** (aktor) → **Layar Notifikasi Petugas** (boundary) — label "2 tab Notifikasi, 3"
    - **Layar Notifikasi Warga** (boundary) → **Ambil daftar notifikasi** (control) — label "2, 2b Coba Lagi"
    - **Layar Notifikasi Petugas** (boundary) → **Ambil daftar notifikasi** (control) — label "2, 2b Coba Lagi"
    - **Ambil daftar notifikasi** (control) → **API Lapor Api** (boundary)
    - **Ambil daftar notifikasi** (control) → **Sesi** (entity)
    - **Ambil daftar notifikasi** (control) → **Notifikasi** (entity)
    - **Ambil daftar notifikasi** (control) → **Tampilkan daftar notifikasi** (control)
    - **Tampilkan daftar notifikasi** (control) → **Layar Notifikasi Warga** (boundary)
    - **Tampilkan daftar notifikasi** (control) → **Layar Notifikasi Petugas** (boundary)
3. Pengguna mengetuk notifikasi, baik di perangkat maupun di daftar Notifikasi.
    - **Warga** (aktor) → **Notifikasi Perangkat** (boundary)
    - **Petugas Polres** (aktor) → **Notifikasi Perangkat** (boundary)
    - **Petugas Instansi** (aktor) → **Notifikasi Perangkat** (boundary)
    - **Notifikasi Perangkat** (boundary) → **Buka tujuan notifikasi** (control)
    - **Buka tujuan notifikasi** (control) → **Notifikasi** (entity)
    - **Buka tujuan notifikasi** (control) → **Sesi** (entity) — label "3, 3a"
    - **Layar Notifikasi Warga** (boundary) → **Buka tujuan notifikasi** (control)
    - **Layar Notifikasi Petugas** (boundary) → **Buka tujuan notifikasi** (control)
4. Aplikasi membuka detail yang terkait: Warga ke detail laporan; Petugas Polres dan Petugas Instansi ke detail kejadian; personel Polsek yang penugasannya ditarik ke layar Penugasan Ditarik.
    - **Buka tujuan notifikasi** (control) → **Pengguna** (entity)
    - **Buka tujuan notifikasi** (control) → **Buka detail laporan** (control) — label "4 Warga"
    - **Buka tujuan notifikasi** (control) → **Buka detail kejadian** (control) — label "4 Petugas"
    - **Buka detail laporan** (control) → **Laporan** (entity) — label "4 nomor laporan dari notifikasi"
    - **Buka detail laporan** (control) → **Layar Detail Laporan** (boundary)
    - **Layar Detail Laporan** (boundary) → **Warga** (aktor)
    - **Buka detail kejadian** (control) → **Kejadian** (entity)
    - **Buka detail kejadian** (control) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "4 Petugas Polres"
    - **Buka detail kejadian** (control) → **Layar Detail Kejadian Petugas Instansi** (boundary) — label "4 Petugas Instansi"
    - **Buka detail kejadian** (control) → **Layar Penugasan Ditarik** (boundary) — label "4 penarikan (1c)"
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Petugas Polres** (aktor)
    - **Layar Detail Kejadian Petugas Instansi** (boundary) → **Petugas Instansi** (aktor)
    - **Layar Penugasan Ditarik** (boundary) → **Petugas Instansi** (aktor)
    - **Buka detail kejadian** (control) → **Layar Penugasan Ditarik** (boundary) — label "4 penarikan"

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **1a**: Untuk Warga: notifikasi dikirim setiap status kejadiannya berubah, termasuk permintaan konfirmasi saat Pemadaman Selesai. Semua pelapor, termasuk pelapor laporan ganda, menerima satu notifikasi untuk setiap perubahan.
    - **Terima notifikasi** (control) → **Status Penanganan** (entity)
    - **Notifikasi Perangkat** (boundary) → **Warga** (aktor)
- **1b**: Untuk Petugas Polres: notifikasi dikirim saat ditugaskan oleh Admin Polres.
    - **Terima notifikasi** (control) → **Penugasan** (entity) — label "1b, 1c"
    - **Notifikasi Perangkat** (boundary) → **Petugas Polres** (aktor)
- **1c**: Untuk Petugas Instansi: notifikasi dikirim saat menerima disposisi, saat personel Polsek ditugaskan pada kejadian darurat, dan saat penugasan ditarik karena laporan ditolak. Notifikasi dan detailnya tidak memiliki tombol tindakan.
    - **Terima notifikasi** (control) → **Penugasan** (entity) — label "1b, 1c"
    - **Terima notifikasi** (control) → **Disposisi** (entity)
    - **Notifikasi Perangkat** (boundary) → **Petugas Instansi** (aktor)
- **1d**: Izin notifikasi tidak diberikan: notifikasi tidak muncul di perangkat, tetapi daftar Notifikasi tetap dapat dibuka. Di layar itu tampil "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." dengan tombol Buka Pengaturan.
    - **Tampilkan daftar notifikasi** (control) → **Periksa izin notifikasi** (control)
    - **Periksa izin notifikasi** (control) → **1d Tampilkan notifikasi dimatikan** (control) — label "1d izin tidak ada"
    - **1d Tampilkan notifikasi dimatikan** (control) → **Layar Notifikasi Warga** (boundary)
    - **1d Tampilkan notifikasi dimatikan** (control) → **Layar Notifikasi Petugas** (boundary)
    - **Layar Notifikasi Warga** (boundary) → **1d Buka pengaturan aplikasi** (control) — label "1d Buka Pengaturan"
    - **Layar Notifikasi Petugas** (boundary) → **1d Buka pengaturan aplikasi** (control) — label "1d Buka Pengaturan"
    - **1d Buka pengaturan aplikasi** (control) → **Pengaturan Perangkat** (boundary)
- **2a**: Belum ada notifikasi: aplikasi menampilkan "Belum ada notifikasi."
    - **Ambil daftar notifikasi** (control) → **2a Tampilkan belum ada notifikasi** (control)
    - **2a Tampilkan belum ada notifikasi** (control) → **Layar Notifikasi Warga** (boundary)
    - **2a Tampilkan belum ada notifikasi** (control) → **Layar Notifikasi Petugas** (boundary)
- **2b**: Daftar gagal dimuat karena koneksi atau server bermasalah: aplikasi menampilkan "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi.
    - **Layar Notifikasi Warga** (boundary) → **Ambil daftar notifikasi** (control) — label "2, 2b Coba Lagi"
    - **Layar Notifikasi Petugas** (boundary) → **Ambil daftar notifikasi** (control) — label "2, 2b Coba Lagi"
    - **Ambil daftar notifikasi** (control) → **2b Tampilkan gagal memuat notifikasi** (control)
    - **2b Tampilkan gagal memuat notifikasi** (control) → **Layar Notifikasi Warga** (boundary)
    - **2b Tampilkan gagal memuat notifikasi** (control) → **Layar Notifikasi Petugas** (boundary)
- **3a**: Notifikasi diketuk saat pengguna belum masuk atau akun lain sedang masuk: aplikasi terbuka di layar Masuk atau halaman awal akun itu tanpa membuka detail.
    - **Buka tujuan notifikasi** (control) → **Sesi** (entity) — label "3, 3a"
    - **Buka tujuan notifikasi** (control) → **3a Buka aplikasi tanpa detail** (control)
    - **3a Buka aplikasi tanpa detail** (control) → **Layar Masuk** (boundary) — label "3a tanpa sesi"
    - **3a Buka aplikasi tanpa detail** (control) → **Layar Beranda Warga** (boundary) — label "3a akun lain (Warga)"
    - **3a Buka aplikasi tanpa detail** (control) → **Layar Daftar Tugas** (boundary) — label "3a akun lain (Petugas)"
    - **Layar Masuk** (boundary) → **Warga** (aktor)
    - **Layar Masuk** (boundary) → **Petugas Polres** (aktor)
    - **Layar Masuk** (boundary) → **Petugas Instansi** (aktor)
- ***a**: Sesi berakhir: aplikasi kembali ke layar Masuk.
    - **Daftarkan perangkat** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"
    - **Ambil daftar notifikasi** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"

**Bagian di luar langkah bernomor** — panah berawalan nama bagian menggambarkan paragraf bernama sama di teks use case.

- **prasyarat izin** (paragraf "Prasyarat"): pengguna sudah masuk dan mengizinkan notifikasi. Izin diminta sekali di setiap perangkat saat pengguna pertama kali tiba di halaman awal: aplikasi menampilkan penjelasan dengan tombol Lanjutkan, lalu permintaan izin dari sistem perangkat.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary)
    - **Petugas Polres** (aktor) → **Layar Daftar Tugas** (boundary)
    - **Petugas Instansi** (aktor) → **Layar Daftar Tugas** (boundary)
    - **Layar Beranda Warga** (boundary) → **Periksa izin pernah diminta** (control)
    - **Layar Daftar Tugas** (boundary) → **Periksa izin pernah diminta** (control)
    - **Periksa izin pernah diminta** (control) → **Tampilkan penjelasan izin** (control) — label "prasyarat izin: belum pernah"
    - **Tampilkan penjelasan izin** (control) → **Dialog Izin Notifikasi** (boundary)
    - **Dialog Izin Notifikasi** (boundary) → **Warga** (aktor)
    - **Dialog Izin Notifikasi** (boundary) → **Petugas Polres** (aktor)
    - **Dialog Izin Notifikasi** (boundary) → **Petugas Instansi** (aktor)
    - **Warga** (aktor) → **Dialog Izin Notifikasi** (boundary) — label "prasyarat izin: Lanjutkan"
    - **Petugas Polres** (aktor) → **Dialog Izin Notifikasi** (boundary) — label "prasyarat izin: Lanjutkan"
    - **Petugas Instansi** (aktor) → **Dialog Izin Notifikasi** (boundary) — label "prasyarat izin: Lanjutkan"
    - **Dialog Izin Notifikasi** (boundary) → **Minta izin notifikasi** (control) — label "prasyarat izin: Lanjutkan"
    - **Minta izin notifikasi** (control) → **Notifikasi Perangkat** (boundary) — label "prasyarat izin / 1d: dialog izin sistem"
    - **Sesi** (entity) → **Daftarkan perangkat** (control) — label "prasyarat izin: masuk / aplikasi dibuka"
    - **Daftarkan perangkat** (control) → **Notifikasi Perangkat** (boundary) — label "prasyarat izin: token perangkat"
    - **Daftarkan perangkat** (control) → **API Lapor Api** (boundary)

**Panah berlabel keterangan** — label ini bukan nomor langkah. Label menjelaskan data yang dibaca, pilihan tombol, atau hasil yang ditampilkan.

- **tab Tugas**
    - **Layar Notifikasi Petugas** (boundary) → **Buka daftar tugas** (control)
    - **Buka daftar tugas** (control) → **Layar Daftar Tugas** (boundary)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `NotificationPermissionDialog`, `DeviceNotifications`, `CitizenHomePage`, `TaskListPage`, `ApiClient`, `LoginPage`, `NotificationListPage`, `DeviceSettings` |
| Control (pengatur alur) | `NotificationPermissionService`, `PushNotificationService`, `AuthService`, `ReportHistoryService`, `NotificationListService` |
| Entity (objek data domain) | `Session`, `Notification` |
| Interface (kontrak/tipe) | `SessionAccess`, `NotificationData`, `NotificationPages`, `ReportDetailOpener`, `IncidentNavigation`, `PageNavigation` |
| Kelas pembantu | `PermissionPromptStore`, `ApiError`, `NetworkError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`AuthService` → `Session`** — agregasi (belah ketupat putih)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) mengumpulkan `Session` (sesi masuk berisi token, peran, dan id pengguna). `Session` tetap bisa ada tanpa `AuthService`. Satu `AuthService` berisi nol atau satu `Session`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `AuthService` berisi kumpulan `Session` (nol atau satu), tetapi `Session` adalah objek mandiri. `Session` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `AuthService`. Bukan komposisi, karena `Session` tidak ikut hilang bila `AuthService` hilang.
    - **Dipakai kapan:** saat `AuthService` dibuat, misalnya ketika hasil proses atau jawaban server disusun.
- **`CitizenHomePage` → `NotificationPermissionService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `NotificationPermissionService` (pengatur permintaan izin notifikasi) untuk memanggil `promptIfFirstTime()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `NotificationPermissionService` saat method berjalan. `CitizenHomePage` tidak menyimpan `NotificationPermissionService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NotificationPermissionService` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `NotificationPermissionService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `promptIfFirstTime()` — [prasyarat izin: Warga].
- **`TaskListPage` → `NotificationPermissionService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskListPage` (layar Daftar Tugas) memakai `NotificationPermissionService` (pengatur permintaan izin notifikasi) untuk memanggil `promptIfFirstTime()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskListPage` hanya memanggil method `NotificationPermissionService` saat method berjalan. `TaskListPage` tidak menyimpan `NotificationPermissionService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NotificationPermissionService` berubah, `TaskListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `TaskListPage` membutuhkan `NotificationPermissionService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `promptIfFirstTime()` — [prasyarat izin: Petugas Polres / Petugas Instansi].
- **`NotificationPermissionDialog` → `NotificationPermissionService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationPermissionDialog` (dialog penjelasan izin notifikasi) memakai `NotificationPermissionService` (pengatur permintaan izin notifikasi) untuk memanggil `continueRequest()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NotificationPermissionDialog` hanya memanggil method `NotificationPermissionService` saat method berjalan. `NotificationPermissionDialog` tidak menyimpan `NotificationPermissionService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NotificationPermissionService` berubah, `NotificationPermissionDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationPermissionDialog` membutuhkan `NotificationPermissionService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `continueRequest()` — [prasyarat izin: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan".
- **`NotificationPermissionService` → `NotificationPermissionDialog`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationPermissionService` (pengatur permintaan izin notifikasi) memakai `NotificationPermissionDialog` (dialog penjelasan izin notifikasi) untuk memanggil `close()`, `open()`.
    - **Kenapa memakai relasi ini:** Di kode, `NotificationPermissionDialog` disimpan di field privat `dialog` milik `NotificationPermissionService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `NotificationPermissionService` memakai layanan `NotificationPermissionDialog`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationPermissionService` membutuhkan `NotificationPermissionDialog` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `open()` — [prasyarat izin: belum pernah diminta di perangkat ini]
        - `close()` — [prasyarat izin: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
- **`NotificationPermissionService` → `DeviceNotifications`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationPermissionService` (pengatur permintaan izin notifikasi) memakai `DeviceNotifications` (layanan notifikasi perangkat) untuk memanggil `checkPermission()`, `requestPermission()`.
    - **Kenapa memakai relasi ini:** Di kode, `DeviceNotifications` disimpan di field privat `device` milik `NotificationPermissionService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `NotificationPermissionService` memakai layanan `DeviceNotifications`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationPermissionService` membutuhkan `DeviceNotifications` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `requestPermission()` — [prasyarat izin: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
        - `checkPermission()` — alur utama; setelah aktor: tekan tab "Notifikasi"
- **`NotificationPermissionService` → `PermissionPromptStore`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationPermissionService` (pengatur permintaan izin notifikasi) memakai `PermissionPromptStore` (catatan apakah izin sudah pernah diminta di perangkat ini) untuk memanggil `markAsked()`, `wasAsked()`.
    - **Kenapa memakai relasi ini:** Di kode, `PermissionPromptStore` disimpan di field privat `store` milik `NotificationPermissionService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `NotificationPermissionService` memakai layanan `PermissionPromptStore`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationPermissionService` membutuhkan `PermissionPromptStore` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `wasAsked()` — alur utama
        - `markAsked()` — [prasyarat izin: belum pernah diminta di perangkat ini]; setelah aktor: tekan "Lanjutkan"
- **`SessionAccess` → `PushNotificationService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `SessionAccess` (kontrak untuk membaca sesi yang sedang aktif) memakai `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `SessionAccess` hanya memanggil method `PushNotificationService` saat method berjalan. `SessionAccess` tidak menyimpan `PushNotificationService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `PushNotificationService` berubah, `SessionAccess` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `SessionAccess` membutuhkan `PushNotificationService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** tidak ada pesan khusus di sequence diagram use case ini; hubungan ini berlaku saat `SessionAccess` menjalankan method yang memakai `PushNotificationService`.
- **`DeviceNotifications` → `PushNotificationService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `DeviceNotifications` (layanan notifikasi perangkat) memakai `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) untuk memanggil `handleTap()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `DeviceNotifications` hanya memanggil method `PushNotificationService` saat method berjalan. `DeviceNotifications` tidak menyimpan `PushNotificationService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `PushNotificationService` berubah, `DeviceNotifications` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `DeviceNotifications` membutuhkan `PushNotificationService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `handleTap(data)` — alur utama; setelah aktor: ketuk notifikasi.
- **`PushNotificationService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `registerDevice()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `PushNotificationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `PushNotificationService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PushNotificationService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `registerDevice(deviceToken)` — alur utama; setelah aktor: tekan "Lanjutkan".
- **`PushNotificationService` → `DeviceNotifications`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) memakai `DeviceNotifications` (layanan notifikasi perangkat) untuk memanggil `getDeviceToken()`, `onTapped()`.
    - **Kenapa memakai relasi ini:** Di kode, `DeviceNotifications` disimpan di field privat `device` milik `PushNotificationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `PushNotificationService` memakai layanan `DeviceNotifications`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PushNotificationService` membutuhkan `DeviceNotifications` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `getDeviceToken()` — alur utama; setelah aktor: tekan "Lanjutkan"
        - `onTapped((data) => handleTap(data))` — alur utama; setelah aktor: tekan "Lanjutkan"
- **`PushNotificationService` → `SessionAccess`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) memakai `SessionAccess` (kontrak untuk membaca sesi yang sedang aktif).
    - **Kenapa memakai relasi ini:** Di kode, `SessionAccess` disimpan di field privat `session` milik `PushNotificationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `PushNotificationService` memakai layanan `SessionAccess`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PushNotificationService` membutuhkan `SessionAccess` untuk menjalankan tugasnya.
    - **Dipakai kapan:** saat `PushNotificationService()` milik `PushNotificationService` berjalan.
- **`AuthService` → `SessionAccess`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `SessionAccess` adalah kontrak untuk membaca sesi yang sedang aktif. `AuthService` (pengatur masuk, sesi, dan keluar akun) mengisi kontrak itu, sehingga kelas lain cukup mengenal `SessionAccess` tanpa harus bergantung langsung pada `AuthService`. Kontrak ini dipakai oleh `PushNotificationService`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `SessionAccess` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `AuthService` tidak mewarisi isi apa pun dari `SessionAccess`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `SessionAccess` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:**
        - `setSessionStartedHandler(() => registerDevice())` — alur utama
        - `sessionRestored()` — alur utama; setelah aktor: ketuk notifikasi
        - `currentUserId()` — alur utama; setelah aktor: ketuk notifikasi
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `handleSessionExpired()` — [*a sesi berakhir]; setelah aktor: tekan "Lanjutkan"
        - `handleSessionExpired()` — [*a sesi berakhir]; setelah aktor: tekan tab "Notifikasi"
- **`Notification` → `NotificationData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Notification` (satu notifikasi beserta isinya) dibentuk dari `NotificationData` (bentuk data notifikasi dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Notification` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NotificationData` hanya diterima atau dikirim sebagai parameter method. `Notification` tidak menyimpan `NotificationData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NotificationData` berubah, `Notification` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `Notification.fromData(data)` — [milik akun yang sedang masuk]; setelah aktor: ketuk notifikasi
        - `Notification.fromData(data)` — [berhasil] → [setiap notifikasi]; setelah aktor: tekan tab "Notifikasi"
- **`PushNotificationService` → `NotificationPages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationPages` (kumpulan tujuan yang dibuka saat notifikasi diketuk) diberikan kepada `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) saat `PushNotificationService` dibuat. Lewat `NotificationPages`, `PushNotificationService` dapat membuka atau memperbarui layar `PageNavigation`, `ReportDetailOpener`, `IncidentNavigation` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `NotificationPages` disimpan di field privat `pages` milik `PushNotificationService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `PushNotificationService` memakai layanan `NotificationPages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PushNotificationService` membutuhkan `NotificationPages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `openAssignmentWithdrawn(notification.incidentId)` — [Petugas Instansi, notifikasi penarikan (eventType = assignmentWithdrawn)]; setelah aktor: ketuk notifikasi
        - `openIncidentDetail(notification.incidentId)` — [Petugas Polres / Petugas Instansi (penugasan, disposisi)]; setelah aktor: ketuk notifikasi
        - `openAssignmentWithdrawn(notification.incidentId)` — [Petugas Instansi, notifikasi penarikan tugas]; setelah aktor: ketuk entri (judul, isi, atau waktu)
- **`ReportHistoryService` → `ReportDetailOpener`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `ReportDetailOpener` adalah kontrak untuk membuka detail laporan. `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) mengisi kontrak itu, sehingga kelas lain cukup mengenal `ReportDetailOpener` tanpa harus bergantung langsung pada `ReportHistoryService`. Kontrak ini dipakai oleh `NotificationPages`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `ReportDetailOpener` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `ReportHistoryService` tidak mewarisi isi apa pun dari `ReportDetailOpener`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `ReportDetailOpener` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:**
        - `openDetail(notification.reportNumber)` — [Warga (1a, termasuk permintaan konfirmasi Pemadaman Selesai)]; setelah aktor: ketuk notifikasi
        - `openDetail(notification.reportNumber)` — [Warga]; setelah aktor: ketuk entri (judul, isi, atau waktu)
- **`PushNotificationService` → `Notification`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) membuat objek `Notification` (satu notifikasi beserta isinya) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `Notification` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `PushNotificationService` tidak menyimpan `Notification` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Notification` berubah, `PushNotificationService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `PushNotificationService` membuat objek baru `Notification`.
    - **Dipakai kapan:** `Notification.fromData(data)` — [milik akun yang sedang masuk]; setelah aktor: ketuk notifikasi.
- **`NotificationPages` → `PageNavigation`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `NotificationPages` (kumpulan tujuan yang dibuka saat notifikasi diketuk) menyimpan rujukan ke `PageNavigation` (kontrak umum untuk membuka sebuah layar) di atribut `loginPage: PageNavigation`. `PushNotificationService` memakai rujukan ini untuk membuka atau memperbarui `PageNavigation`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `NotificationPages` menyimpan rujukan ke `PageNavigation` sebagai atribut dan memakainya selama `NotificationPages` hidup. Panah menunjuk ke `PageNavigation` karena hanya `NotificationPages` yang mengenal `PageNavigation`; `PageNavigation` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** berlaku selama data `NotificationPages` ada; garis ini menggambarkan hubungan antardata, bukan pemanggilan method.
- **`NotificationPages` → `ReportDetailOpener`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `NotificationPages` (kumpulan tujuan yang dibuka saat notifikasi diketuk) menyimpan rujukan ke `ReportDetailOpener` (kontrak untuk membuka detail laporan) di atribut `reportDetail: ReportDetailOpener`. `PushNotificationService` memakai rujukan ini untuk membuka atau memperbarui `ReportDetailOpener`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `NotificationPages` menyimpan rujukan ke `ReportDetailOpener` sebagai atribut dan memakainya selama `NotificationPages` hidup. Panah menunjuk ke `ReportDetailOpener` karena hanya `NotificationPages` yang mengenal `ReportDetailOpener`; `ReportDetailOpener` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** berlaku selama data `NotificationPages` ada; garis ini menggambarkan hubungan antardata, bukan pemanggilan method.
- **`NotificationPages` → `IncidentNavigation`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `NotificationPages` (kumpulan tujuan yang dibuka saat notifikasi diketuk) menyimpan rujukan ke `IncidentNavigation` (kontrak untuk membuka detail kejadian dari notifikasi) di atribut `incidentNavigation: IncidentNavigation`. `PushNotificationService` memakai rujukan ini untuk membuka atau memperbarui `IncidentNavigation`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `NotificationPages` menyimpan rujukan ke `IncidentNavigation` sebagai atribut dan memakainya selama `NotificationPages` hidup. Panah menunjuk ke `IncidentNavigation` karena hanya `NotificationPages` yang mengenal `IncidentNavigation`; `IncidentNavigation` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `openAssignmentWithdrawn(notification.incidentId)` — [Petugas Instansi, notifikasi penarikan (eventType = assignmentWithdrawn)]; setelah aktor: ketuk notifikasi
        - `openIncidentDetail(notification.incidentId)` — [Petugas Polres / Petugas Instansi (penugasan, disposisi)]; setelah aktor: ketuk notifikasi
        - `openAssignmentWithdrawn(notification.incidentId)` — [Petugas Instansi, notifikasi penarikan tugas]; setelah aktor: ketuk entri (judul, isi, atau waktu)
- **`LoginPage` → `PageNavigation`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `PageNavigation` adalah kontrak umum untuk membuka sebuah layar. `LoginPage` (layar Masuk) mengisi kontrak itu, sehingga kelas lain cukup mengenal `PageNavigation` tanpa harus bergantung langsung pada `LoginPage`. Kontrak ini dipakai oleh `NotificationPages`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `PageNavigation` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `LoginPage` tidak mewarisi isi apa pun dari `PageNavigation`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `PageNavigation` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `open()` — [3a tidak ada sesi (sudah keluar / sesi berakhir)]; setelah aktor: ketuk notifikasi.
- **`NotificationListPage` → `NotificationListService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListPage` (layar Daftar Notifikasi) memakai `NotificationListService` (pengatur alur daftar notifikasi) untuk memanggil `openList()`, `refresh()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NotificationListPage` hanya memanggil method `NotificationListService` saat method berjalan. `NotificationListPage` tidak menyimpan `NotificationListService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NotificationListService` berubah, `NotificationListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationListPage` membutuhkan `NotificationListService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `openList()` — alur utama; setelah aktor: tekan tab "Notifikasi"
        - `refresh()` — [tarik-untuk-segarkan / tekan "Coba Lagi" (2b)]; setelah aktor: tarik daftar ke bawah / tekan "Coba Lagi"
- **`NotificationListPage` → `PushNotificationService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListPage` (layar Daftar Notifikasi) memakai `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) untuk memanggil `openTarget()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NotificationListPage` hanya memanggil method `PushNotificationService` saat method berjalan. `NotificationListPage` tidak menyimpan `PushNotificationService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `PushNotificationService` berubah, `NotificationListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationListPage` membutuhkan `PushNotificationService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openTarget(notification)` — alur utama; setelah aktor: ketuk entri (judul, isi, atau waktu).
- **`NotificationListPage` → `DeviceSettings`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListPage` (layar Daftar Notifikasi) memakai `DeviceSettings` (halaman pengaturan perangkat) untuk memanggil `openAppPermissionSettings()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NotificationListPage` hanya memanggil method `DeviceSettings` saat method berjalan. `NotificationListPage` tidak menyimpan `DeviceSettings` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `DeviceSettings` berubah, `NotificationListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationListPage` membutuhkan `DeviceSettings` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openAppPermissionSettings()` — [1d tekan "Buka Pengaturan"]; setelah aktor: tekan "Buka Pengaturan".
- **`NotificationListPage` → `TaskListPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListPage` (layar Daftar Notifikasi) memakai `TaskListPage` (layar Daftar Tugas) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NotificationListPage` hanya memanggil method `TaskListPage` saat method berjalan. `NotificationListPage` tidak menyimpan `TaskListPage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `TaskListPage` berubah, `NotificationListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationListPage` membutuhkan `TaskListPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — [Petugas: tekan tab "Tugas"]; setelah aktor: tekan tab "Tugas".
- **`NotificationListService` → `NotificationListPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListService` (pengatur alur daftar notifikasi) memakai `NotificationListPage` (layar Daftar Notifikasi) untuk memanggil `hidePermissionOff()`, `open()`, `showEmpty()`, `showLoadFailed()`, `showLoading()`, `showNotifications()`, `showPermissionOff()`.
    - **Kenapa memakai relasi ini:** Di kode, `NotificationListPage` disimpan di field privat `page` milik `NotificationListService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `NotificationListService` memakai layanan `NotificationListPage`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationListService` membutuhkan `NotificationListPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `open()` — alur utama; setelah aktor: tekan tab "Notifikasi"
        - `showLoading()` — alur utama; setelah aktor: tekan tab "Notifikasi"
        - `showPermissionOff()` — [1d izin tidak diberikan]; setelah aktor: tekan tab "Notifikasi"
- **`NotificationListService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListService` (pengatur alur daftar notifikasi) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `getNotifications()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `NotificationListService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `NotificationListService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationListService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `getNotifications()` — alur utama; setelah aktor: tekan tab "Notifikasi".
- **`NotificationListService` → `NotificationPermissionService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListService` (pengatur alur daftar notifikasi) memakai `NotificationPermissionService` (pengatur permintaan izin notifikasi) untuk memanggil `isGranted()`.
    - **Kenapa memakai relasi ini:** Di kode, `NotificationPermissionService` disimpan di field privat `permissions` milik `NotificationListService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `NotificationListService` memakai layanan `NotificationPermissionService`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `NotificationListService` membutuhkan `NotificationPermissionService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `isGranted()` — alur utama; setelah aktor: tekan tab "Notifikasi".
- **`NotificationListService` → `Notification`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `NotificationListService` (pengatur alur daftar notifikasi) membuat objek `Notification` (satu notifikasi beserta isinya) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `Notification` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `NotificationListService` tidak menyimpan `Notification` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Notification` berubah, `NotificationListService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `NotificationListService` membuat objek baru `Notification`.
    - **Dipakai kapan:** `Notification.fromData(data)` — [berhasil] → [setiap notifikasi]; setelah aktor: tekan tab "Notifikasi".
- **`ApiClient` → `NotificationData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `NotificationData` (bentuk data notifikasi dari server) sebagai hasil kerjanya lewat `getNotifications()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NotificationData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `NotificationData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NotificationData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `getNotifications()` — alur utama; setelah aktor: tekan tab "Notifikasi".
- **`PushNotificationService` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `currentRole()`, `currentUserId()`, `openCurrentHome()`, `sessionRestored()`, `setSessionStartedHandler()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `PushNotificationService` hanya memanggil method `AuthService` saat method berjalan. `PushNotificationService` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `PushNotificationService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PushNotificationService` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `setSessionStartedHandler(() => registerDevice())` — alur utama
        - `sessionRestored()` — alur utama; setelah aktor: ketuk notifikasi
        - `currentUserId()` — alur utama; setelah aktor: ketuk notifikasi

---

## UC-08 Melihat kejadian yang ditugaskan

- Aktor: Petugas Polres, Petugas Instansi (termasuk personel Polsek)
- Prasyarat: Petugas sudah masuk.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Petugas membuka tab Tugas di navigasi bawah. Daftar diambil setiap tab dibuka atau layar ditarik ke bawah, tetapi tidak saat kembali dari detail.
    - **Petugas Polres** (aktor) → **Layar Daftar Tugas** (boundary) — label "1 tab Tugas"
    - **Petugas Instansi** (aktor) → **Layar Daftar Tugas** (boundary) — label "1 tab Tugas"
2. Aplikasi menampilkan daftar kejadian yang ditugaskan atau didisposisikan kepada Petugas, lengkap dengan status dan prioritas. Server yang menyaring daftar ini. Setiap kartu berisi prioritas, status, nomor laporan utama, dan waktu ditugaskan, yang terbaru di atas. Satu kejadian tampil sebagai satu kartu, dan kejadian yang penugasannya ditarik tetap tampil dengan status Ditolak.
    - **Ambil daftar tugas** (control) → **Sesi** (entity)
    - **Ambil daftar tugas** (control) → **API Lapor Api** (boundary)
    - **Ambil daftar tugas** (control) → **Kejadian** (entity)
    - **Ambil daftar tugas** (control) → **Tampilkan daftar tugas** (control)
    - **Tampilkan daftar tugas** (control) → **Prioritas** (entity) — label "2 prioritas"
    - **Tampilkan daftar tugas** (control) → **Status Penanganan** (entity) — label "2 status"
    - **Tampilkan daftar tugas** (control) → **Laporan** (entity) — label "2 nomor laporan utama"
    - **Tampilkan daftar tugas** (control) → **Penugasan** (entity) — label "2 waktu penugasan"
    - **Tampilkan daftar tugas** (control) → **Disposisi** (entity) — label "2 waktu disposisi"
    - **Tampilkan daftar tugas** (control) → **Layar Daftar Tugas** (boundary)
    - **Layar Daftar Tugas** (boundary) → **Petugas Polres** (aktor)
    - **Layar Daftar Tugas** (boundary) → **Petugas Instansi** (aktor)
3. Petugas memilih satu kejadian.
    - **Layar Daftar Tugas** (boundary) → **Buka detail kejadian** (control) — label "3 ketuk kartu"
    - **Petugas Polres** (aktor) → **Layar Daftar Tugas** (boundary) — label "3 pilih kejadian"
    - **Petugas Instansi** (aktor) → **Layar Daftar Tugas** (boundary) — label "3 pilih kejadian"
    - **Layar Daftar Tugas** (boundary) → **Ambil detail kejadian** (control)
    - **Ambil detail kejadian** (control) → **API Lapor Api** (boundary)
    - **Ambil detail kejadian** (control) → **Kejadian** (entity)
    - **Buka detail kejadian** (control) → **Ambil detail kejadian** (control)
4. Aplikasi menampilkan detail kejadian: foto, keterangan, lokasi beserta ketepatan dan peta kecil, prioritas, status, dan riwayat status. Data yang tampil adalah data laporan utama.
    - **Ambil detail kejadian** (control) → **Periksa peran dan penugasan** (control)
    - **Periksa peran dan penugasan** (control) → **Sesi** (entity) — label "4 peran"
    - **Periksa peran dan penugasan** (control) → **Petugas** (entity)
    - **Periksa peran dan penugasan** (control) → **Penugasan** (entity) — label "4, 4c ditarik"
    - **Periksa peran dan penugasan** (control) → **Tampilkan detail kejadian** (control)
    - **Tampilkan detail kejadian** (control) → **Foto** (entity) — label "4 foto"
    - **Tampilkan detail kejadian** (control) → **Laporan** (entity) — label "4 keterangan, nomor"
    - **Tampilkan detail kejadian** (control) → **Lokasi** (entity) — label "4 lokasi, peta mini"
    - **Tampilkan detail kejadian** (control) → **Prioritas** (entity) — label "4 prioritas"
    - **Tampilkan detail kejadian** (control) → **Status Penanganan** (entity) — label "4 status"
    - **Tampilkan detail kejadian** (control) → **Riwayat Status** (entity) — label "4 riwayat"
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Petugas Polres** (aktor)
    - **Layar Detail Kejadian Petugas Instansi** (boundary) → **Petugas Instansi** (aktor)
5. Petugas dapat menekan Buka peta untuk melihat lokasi laporan utama di aplikasi peta sebagai panduan.
    - **Petugas Instansi** (aktor) → **Layar Detail Kejadian Petugas Instansi** (boundary) — label "5 Buka peta"
    - **Petugas Instansi** (aktor) → **Layar Penugasan Ditarik** (boundary) — label "5 Buka peta (4c)"
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Buka peta** (control)
    - **Layar Detail Kejadian Petugas Instansi** (boundary) → **Buka peta** (control)
    - **Layar Penugasan Ditarik** (boundary) → **Buka peta** (control)
    - **Buka peta** (control) → **Lokasi** (entity) — label "5 koordinat laporan utama"
    - **Buka peta** (control) → **Aplikasi Peta** (boundary)
    - **Aplikasi Peta** (boundary) → **Petugas Polres** (aktor)
    - **Aplikasi Peta** (boundary) → **Petugas Instansi** (aktor)

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **2a**: Belum ada tugas: aplikasi menampilkan "Belum ada tugas."
    - **Ambil daftar tugas** (control) → **2a Tampilkan belum ada tugas** (control)
    - **2a Tampilkan belum ada tugas** (control) → **Layar Daftar Tugas** (boundary)
- **2b**: Daftar gagal dimuat: aplikasi menampilkan "Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi.
    - **Ambil daftar tugas** (control) → **2b Tampilkan gagal memuat daftar** (control)
    - **2b Tampilkan gagal memuat daftar** (control) → **Layar Daftar Tugas** (boundary)
- **4a**: Petugas Polres yang ditugaskan: detail menampilkan tombol untuk memperbarui status penanganan.
    - **Tampilkan detail kejadian** (control) → **4a Tampilkan tombol ubah status** (control)
    - **4a Tampilkan tombol ubah status** (control) → **Layar Detail Kejadian Petugas Polres** (boundary)
    - **Petugas Polres** (aktor) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "4a tombol ubah status, 5 Buka peta"
- **4b**: Petugas Instansi, termasuk personel Polsek: detail tampil tanpa tombol perubahan status atau konfirmasi.
    - **Tampilkan detail kejadian** (control) → **4b Tampilkan detail tanpa tombol** (control)
    - **4b Tampilkan detail tanpa tombol** (control) → **Layar Detail Kejadian Petugas Instansi** (boundary)
- **4c**: Penugasan personel Polsek ditarik karena laporan ditolak: detail menampilkan "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." Isi detail dan tombol Buka peta tetap tampil.
    - **Periksa peran dan penugasan** (control) → **Penugasan** (entity) — label "4, 4c ditarik"
    - **Tampilkan detail kejadian** (control) → **4c Tampilkan pesan penarikan** (control)
    - **4c Tampilkan pesan penarikan** (control) → **Penugasan** (entity)
    - **4c Tampilkan pesan penarikan** (control) → **Layar Penugasan Ditarik** (boundary)
    - **Layar Penugasan Ditarik** (boundary) → **Petugas Instansi** (aktor)
- **4d**: Detail gagal dimuat: aplikasi menampilkan "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi.
    - **Ambil detail kejadian** (control) → **4d Tampilkan gagal memuat detail** (control)
    - **4d Tampilkan gagal memuat detail** (control) → **Layar Detail Kejadian Petugas Polres** (boundary)
    - **4d Tampilkan gagal memuat detail** (control) → **Layar Detail Kejadian Petugas Instansi** (boundary)
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Ambil detail kejadian** (control) — label "4d Coba Lagi"
    - **Layar Detail Kejadian Petugas Instansi** (boundary) → **Ambil detail kejadian** (control) — label "4d Coba Lagi"
- **5a**: Tidak ada aplikasi peta: lokasi dibuka di peta web melalui peramban. Jika peramban juga gagal, aplikasi menampilkan "Lokasi tidak dapat dibuka di aplikasi peta." dan detail tetap tampil.
    - **Buka peta** (control) → **5a Buka peta web** (control) — label "5a tanpa aplikasi peta"
    - **5a Buka peta web** (control) → **Peramban** (boundary)
    - **Peramban** (boundary) → **Petugas Polres** (aktor)
    - **Peramban** (boundary) → **Petugas Instansi** (aktor)
    - **5a Buka peta web** (control) → **5a Tampilkan lokasi tidak dapat dibuka** (control) — label "5a peramban gagal"
    - **5a Tampilkan lokasi tidak dapat dibuka** (control) → **Layar Detail Kejadian Petugas Polres** (boundary)
    - **5a Tampilkan lokasi tidak dapat dibuka** (control) → **Layar Detail Kejadian Petugas Instansi** (boundary)
    - **5a Tampilkan lokasi tidak dapat dibuka** (control) → **Layar Penugasan Ditarik** (boundary)
- ***a**: Sesi berakhir: aplikasi kembali ke layar Masuk.
    - **Ambil daftar tugas** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"
    - **Ambil detail kejadian** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"

**Panah berlabel keterangan** — label ini bukan nomor langkah. Label menjelaskan data yang dibaca, pilihan tombol, atau hasil yang ditampilkan.

- **1, tarik-untuk-segarkan, 2b Coba Lagi**
    - **Layar Daftar Tugas** (boundary) → **Ambil daftar tugas** (control)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `TaskListPage`, `ApiClient`, `IncidentDetailPage`, `MapApp`, `WebBrowser`, `ReportMapView` |
| Control (pengatur alur) | `TaskListService`, `IncidentDetailService`, `AuthService`, `PushNotificationService` |
| Entity (objek data domain) | `Incident`, `Report`, `GeoLocation`, `StatusHistory` |
| Interface (kontrak/tipe) | `TaskData`, `IncidentDetailData`, `IncidentNavigation`, `SessionAccess`, `StatusHistoryData` |
| Kelas pembantu | `TaskItem`, `ApiError`, `NetworkError`, `MapLoadError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`Incident` → `TaskData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Incident` (data kejadian kebakaran beserta statusnya) dibentuk dari `TaskData` (bentuk data tugas dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Incident` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskData` hanya diterima atau dikirim sebagai parameter method. `Incident` tidak menyimpan `TaskData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `TaskData` berubah, `Incident` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `Incident.fromTask(data)` — [berhasil] → [setiap entri]; setelah aktor: tekan tab "Tugas"
        - `Incident.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
- **`TaskItem` → `Incident`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `TaskItem` (satu kartu di Daftar Tugas) perlu memakai `Incident` (data kejadian kebakaran beserta statusnya) berulang kali, jadi rujukannya disimpan sebagai atribut. Rujukan itu tercatat di atribut `incident: Incident`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `TaskItem` menyimpan rujukan ke `Incident` sebagai atribut dan memakainya selama `TaskItem` hidup. Panah menunjuk ke `Incident` karena hanya `TaskItem` yang mengenal `Incident`; `Incident` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `Incident.fromTask(data)` — [berhasil] → [setiap entri]; setelah aktor: tekan tab "Tugas".
- **`TaskItem` → `TaskData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskItem` (satu kartu di Daftar Tugas) dibentuk dari `TaskData` (bentuk data tugas dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `TaskItem` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskData` hanya diterima atau dikirim sebagai parameter method. `TaskItem` tidak menyimpan `TaskData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `TaskData` berubah, `TaskItem` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `TaskItem.fromData(data)` — [berhasil] → [setiap entri]; setelah aktor: tekan tab "Tugas".
- **`TaskListPage` → `TaskListService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskListPage` (layar Daftar Tugas) memakai `TaskListService` (pengatur alur daftar tugas) untuk memanggil `openList()`, `refresh()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskListPage` hanya memanggil method `TaskListService` saat method berjalan. `TaskListPage` tidak menyimpan `TaskListService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `TaskListService` berubah, `TaskListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `TaskListPage` membutuhkan `TaskListService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `openList()` — alur utama; setelah aktor: tekan tab "Tugas"
        - `refresh()` — [tarik-untuk-segarkan / tekan "Coba Lagi" (2b)]; setelah aktor: tarik daftar ke bawah / tekan "Coba Lagi"
- **`TaskListPage` → `IncidentDetailService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskListPage` (layar Daftar Tugas) memakai `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) untuk memanggil `openDetail()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskListPage` hanya memanggil method `IncidentDetailService` saat method berjalan. `TaskListPage` tidak menyimpan `IncidentDetailService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailService` berubah, `TaskListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `TaskListPage` membutuhkan `IncidentDetailService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openDetail(task.incident.id)` — [dari Daftar Tugas]; setelah aktor: ketuk kartu kejadian.
- **`TaskListService` → `TaskListPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskListService` (pengatur alur daftar tugas) memakai `TaskListPage` (layar Daftar Tugas) untuk memanggil `showEmpty()`, `showLoadFailed()`, `showLoading()`, `showTasks()`.
    - **Kenapa memakai relasi ini:** Di kode, `TaskListPage` disimpan di field privat `page` milik `TaskListService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `TaskListService` memakai layanan `TaskListPage`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `TaskListService` membutuhkan `TaskListPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `showLoading()` — alur utama; setelah aktor: tekan tab "Tugas"
        - `showLoadFailed()` — [2b jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga]; setelah aktor: tekan tab "Tugas"
        - `showEmpty()` — [berhasil] → [2a daftar kosong]; setelah aktor: tekan tab "Tugas"
- **`TaskListService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskListService` (pengatur alur daftar tugas) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `getAssignments()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `TaskListService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `TaskListService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `TaskListService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `getAssignments()` — alur utama; setelah aktor: tekan tab "Tugas".
- **`TaskListService` → `TaskItem`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskListService` (pengatur alur daftar tugas) membuat objek `TaskItem` (satu kartu di Daftar Tugas) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskItem` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `TaskListService` tidak menyimpan `TaskItem` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `TaskItem` berubah, `TaskListService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `TaskListService` membuat objek baru `TaskItem`.
    - **Dipakai kapan:** `TaskItem.fromData(data)` — [berhasil] → [setiap entri]; setelah aktor: tekan tab "Tugas".
- **`ApiClient` → `TaskData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `TaskData` (bentuk data tugas dari server) sebagai hasil kerjanya lewat `getAssignments()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `TaskData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `TaskData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `getAssignments()` — alur utama; setelah aktor: tekan tab "Tugas".
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `handleSessionExpired()` — [*a sesi berakhir]; setelah aktor: tekan tab "Tugas"
        - `handleSessionExpired()` — [*a sesi berakhir]; setelah aktor: tekan "Coba Lagi"
- **`Incident` → `StatusHistory`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `StatusHistory` (satu catatan perubahan status beserta waktunya) adalah bagian dari `Incident` (data kejadian kebakaran beserta statusnya) dan tidak berdiri sendiri: `StatusHistory` dibuat bersama `Incident` dan ikut hilang bila `Incident` hilang. Satu `Incident` memiliki satu sampai enam `StatusHistory`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `StatusHistory` dimiliki penuh oleh `Incident`: `StatusHistory` tidak punya arti di luar `Incident` dan umurnya sama dengan `Incident`. Bukan agregasi, karena `StatusHistory` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Incident` dibuat dan ditampilkan.
- **`Incident` → `Report`** — agregasi (belah ketupat putih)
    - **Kenapa:** `Incident` (data kejadian kebakaran beserta statusnya) mengumpulkan `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim). `Report` tetap bisa ada tanpa `Incident`. Satu `Incident` berisi nol atau satu `Report`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `Incident` berisi kumpulan `Report` (nol atau satu), tetapi `Report` adalah objek mandiri. `Report` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `Incident`. Bukan komposisi, karena `Report` tidak ikut hilang bila `Incident` hilang.
    - **Dipakai kapan:** saat `Incident` dibuat, misalnya ketika hasil proses atau jawaban server disusun.
- **`Report` → `GeoLocation`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan) adalah bagian dari `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dan tidak berdiri sendiri: `GeoLocation` dibuat bersama `Report` dan ikut hilang bila `Report` hilang. Satu `Report` memiliki satu `GeoLocation`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `GeoLocation` dimiliki penuh oleh `Report`: `GeoLocation` tidak punya arti di luar `Report` dan umurnya sama dengan `Report`. Bukan agregasi, karena `GeoLocation` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Report` dibuat dan ditampilkan.
- **`Incident` → `IncidentDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Incident` (data kejadian kebakaran beserta statusnya) dibentuk dari `IncidentDetailData` (bentuk data detail kejadian dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Incident` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailData` hanya diterima atau dikirim sebagai parameter method. `Incident` tidak menyimpan `IncidentDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailData` berubah, `Incident` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `Incident.fromTask(data)` — [berhasil] → [setiap entri]; setelah aktor: tekan tab "Tugas"
        - `Incident.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi"
- **`Report` → `IncidentDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dibentuk dari `IncidentDetailData` (bentuk data detail kejadian dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Report` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailData` hanya diterima atau dikirim sebagai parameter method. `Report` tidak menyimpan `IncidentDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailData` berubah, `Report` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `Report.fromIncidentDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi".
- **`IncidentDetailData` → `StatusHistoryData`** — agregasi (belah ketupat putih)
    - **Kenapa:** `IncidentDetailData` (bentuk data detail kejadian dari server) mengumpulkan `StatusHistoryData` (bentuk data riwayat status dari server). `StatusHistoryData` tetap bisa ada tanpa `IncidentDetailData`. Satu `IncidentDetailData` berisi satu sampai enam `StatusHistoryData`.
    - **Kenapa memakai relasi ini:** Agregasi dipakai karena `IncidentDetailData` berisi kumpulan `StatusHistoryData` (satu sampai enam), tetapi `StatusHistoryData` adalah objek mandiri. `StatusHistoryData` dibuat lebih dulu atau di tempat lain, lalu dimasukkan ke `IncidentDetailData`. Bukan komposisi, karena `StatusHistoryData` tidak ikut hilang bila `IncidentDetailData` hilang.
    - **Dipakai kapan:** saat `IncidentDetailData` dibuat, misalnya ketika hasil proses atau jawaban server disusun.
- **`IncidentDetailPage` → `IncidentDetailService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) memakai `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) untuk memanggil `openDetail()`, `openMap()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailPage` hanya memanggil method `IncidentDetailService` saat method berjalan. `IncidentDetailPage` tidak menyimpan `IncidentDetailService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailService` berubah, `IncidentDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailPage` membutuhkan `IncidentDetailService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `openDetail(incidentId)` — [4d jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga] → [tekan "Coba Lagi"]; setelah aktor: tekan "Coba Lagi"
        - `openMap()` — alur utama; setelah aktor: tekan "Buka peta"
- **`IncidentDetailPage` → `ReportMapView`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) memakai `ReportMapView` (peta kecil lokasi laporan) untuk memanggil `render()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailPage` hanya memanggil method `ReportMapView` saat method berjalan. `IncidentDetailPage` tidak menyimpan `ReportMapView` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportMapView` berubah, `IncidentDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailPage` membutuhkan `ReportMapView` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `render(incident.mainReport.location)` — [berhasil]; setelah aktor: tekan "Coba Lagi".
- **`IncidentDetailPage` → `Incident`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) membaca timeline `Incident` (data kejadian kebakaran beserta statusnya) untuk memanggil `timeline()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailPage` hanya memanggil method `Incident` saat method berjalan. `IncidentDetailPage` tidak menyimpan `Incident` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Incident` berubah, `IncidentDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "membaca timeline" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `showDetail(incident)` — [berhasil]; setelah aktor: tekan "Coba Lagi".
- **`ReportMapView` → `MapLoadError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportMapView` (peta kecil lokasi laporan) menghasilkan kesalahan `MapLoadError` (kesalahan saat peta gagal dimuat) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `MapLoadError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ReportMapView` tidak menyimpan `MapLoadError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `MapLoadError` berubah, `ReportMapView` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat peta gagal dimuat.
- **`IncidentDetailService` → `IncidentNavigation`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `IncidentNavigation` adalah kontrak untuk membuka detail kejadian dari notifikasi. `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) mengisi kontrak itu, sehingga kelas lain cukup mengenal `IncidentNavigation` tanpa harus bergantung langsung pada `IncidentDetailService`. Kontrak ini dipakai oleh `PushNotificationService`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `IncidentNavigation` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `IncidentDetailService` tidak mewarisi isi apa pun dari `IncidentNavigation`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `IncidentNavigation` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:**
        - `openIncidentDetail(incidentId)` — [dari notifikasi Petugas]; setelah aktor: ketuk kartu kejadian
        - `openAssignmentWithdrawn(incidentId)` — [dari notifikasi penarikan tugas]; setelah aktor: ketuk kartu kejadian
- **`IncidentDetailService` → `IncidentDetailPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) untuk memanggil `open()`, `showDetail()`, `showLoadFailed()`, `showLoading()`, `showMapOpenFailed()`, `showWithdrawn()`.
    - **Kenapa memakai relasi ini:** Di kode, `IncidentDetailPage` disimpan di field privat `page` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `IncidentDetailPage`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `IncidentDetailPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `open(incidentId)` — alur utama; setelah aktor: ketuk kartu kejadian
        - `showLoading()` — alur utama; setelah aktor: ketuk kartu kejadian
        - `showLoadFailed()` — [4d jaringan tidak tersedia / batas waktu habis / galat server / respons tak terduga]; setelah aktor: ketuk kartu kejadian
- **`IncidentDetailService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `getIncidentDetail()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `getIncidentDetail(incidentId)` — alur utama; setelah aktor: ketuk kartu kejadian.
- **`IncidentDetailService` → `SessionAccess`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `SessionAccess` (kontrak untuk membaca sesi yang sedang aktif).
    - **Kenapa memakai relasi ini:** Di kode, `SessionAccess` disimpan di field privat `session` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `SessionAccess`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `SessionAccess` untuk menjalankan tugasnya.
    - **Dipakai kapan:** saat `IncidentDetailService()` milik `IncidentDetailService` berjalan.
- **`IncidentDetailService` → `MapApp`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `MapApp` (aplikasi peta di perangkat) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Di kode, `MapApp` disimpan di field privat `mapApp` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `MapApp`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `MapApp` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open(incident.mainReport.location)` — alur utama; setelah aktor: tekan "Buka peta".
- **`IncidentDetailService` → `WebBrowser`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `WebBrowser` (peramban web perangkat) untuk memanggil `openMap()`.
    - **Kenapa memakai relasi ini:** Di kode, `WebBrowser` disimpan di field privat `browser` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `WebBrowser`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `WebBrowser` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openMap(incident.mainReport.location)` — [5a tidak ada aplikasi peta]; setelah aktor: tekan "Buka peta".
- **`IncidentDetailService` → `Incident`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) membuat objek `Incident` (data kejadian kebakaran beserta statusnya) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `incident: Incident | null` di `IncidentDetailService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:** `Incident.fromDetail(data)` — [berhasil]; setelah aktor: tekan "Coba Lagi".
- **`AuthService` → `SessionAccess`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `SessionAccess` adalah kontrak untuk membaca sesi yang sedang aktif. `AuthService` (pengatur masuk, sesi, dan keluar akun) mengisi kontrak itu, sehingga kelas lain cukup mengenal `SessionAccess` tanpa harus bergantung langsung pada `AuthService`. Kontrak ini dipakai oleh `IncidentDetailService`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `SessionAccess` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `AuthService` tidak mewarisi isi apa pun dari `SessionAccess`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `SessionAccess` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `currentRole()` — [berhasil]; setelah aktor: tekan "Coba Lagi".
- **`PushNotificationService` → `IncidentNavigation`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `PushNotificationService` (pengatur notifikasi yang masuk dan yang diketuk) memakai `IncidentNavigation` (kontrak untuk membuka detail kejadian dari notifikasi).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `PushNotificationService` hanya memanggil method `IncidentNavigation` saat method berjalan. `PushNotificationService` tidak menyimpan `IncidentNavigation` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentNavigation` berubah, `PushNotificationService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `PushNotificationService` membutuhkan `IncidentNavigation` untuk menjalankan tugasnya.
    - **Dipakai kapan:** tidak ada pesan khusus di sequence diagram use case ini; hubungan ini berlaku saat `PushNotificationService` menjalankan method yang memakai `IncidentNavigation`.
- **`ApiClient` → `IncidentDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `IncidentDetailData` (bentuk data detail kejadian dari server) sebagai hasil kerjanya lewat `getIncidentDetail()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `IncidentDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `getIncidentDetail(incidentId)` — alur utama; setelah aktor: ketuk kartu kejadian.
- **`MapApp` → `GeoLocation`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `MapApp` (aplikasi peta di perangkat) memakai `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `MapApp` hanya memanggil method `GeoLocation` saat method berjalan. `MapApp` tidak menyimpan `GeoLocation` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `GeoLocation` berubah, `MapApp` mungkin ikut berubah; itulah arti garis putus-putus.
    - **Dipakai kapan:** `open(incident.mainReport.location)` — alur utama; setelah aktor: tekan "Buka peta".
- **`WebBrowser` → `GeoLocation`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `WebBrowser` (peramban web perangkat) memakai `GeoLocation` (lokasi berupa lintang, bujur, dan ketepatan).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `WebBrowser` hanya memanggil method `GeoLocation` saat method berjalan. `WebBrowser` tidak menyimpan `GeoLocation` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `GeoLocation` berubah, `WebBrowser` mungkin ikut berubah; itulah arti garis putus-putus.
    - **Dipakai kapan:** `openMap(incident.mainReport.location)` — [5a tidak ada aplikasi peta]; setelah aktor: tekan "Buka peta".
- **`IncidentDetailPage` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `loadPhoto()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailPage` hanya memanggil method `ApiClient` saat method berjalan. `IncidentDetailPage` tidak menyimpan `ApiClient` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiClient` berubah, `IncidentDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailPage` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `loadPhoto(url)` — [berhasil]; setelah aktor: tekan "Coba Lagi".

---

## UC-09 Memperbarui status penanganan

- Aktor: Petugas Polres
- Prasyarat: Petugas Polres ditugaskan pada kejadian berstatus Petugas Ditugaskan dan membuka detail kejadiannya. Tombol hanya tampil bagi Petugas Polres yang ditugaskan dan sesuai urutan status.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Setelah tiba di lokasi, Petugas Polres menekan "Tiba di lokasi · mulai pemadaman". Aplikasi menampilkan dialog "Tandai tiba di lokasi?", lalu Petugas menekan "Ya, mulai pemadaman".
    - **Petugas Polres** (aktor) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "1 Tiba di lokasi · 4 Pemadaman selesai"
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Tampilkan dialog konfirmasi** (control) — label "1, 4"
    - **Tampilkan dialog konfirmasi** (control) → **Dialog Konfirmasi Perubahan Status** (boundary) — label "1, 4"
    - **Dialog Konfirmasi Perubahan Status** (boundary) → **Petugas Polres** (aktor) — label "1, 4"
    - **Dialog Konfirmasi Perubahan Status** (boundary) → **Kirim status in_progress** (control) — label "1 Ya, mulai pemadaman"
2. Aplikasi mengirim status Pemadaman Berlangsung ke server. Selama mengirim, tombol tidak dapat ditekan.
    - **Kirim status in_progress** (control) → **Nonaktifkan tombol selama mengirim** (control)
    - **Nonaktifkan tombol selama mengirim** (control) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "2, 5"
    - **Kirim status in_progress** (control) → **Sesi** (entity)
    - **Kirim status in_progress** (control) → **Kejadian** (entity)
    - **Kirim status in_progress** (control) → **API Lapor Api** (boundary) — label "2 Pemadaman Berlangsung"
3. Server menyimpan status Pemadaman Berlangsung dan memberi tahu pelapor. Aplikasi memuat ulang detail, menampilkan "Status diperbarui menjadi Pemadaman Berlangsung.", dan tombol berganti menjadi "Pemadaman selesai".
    - **Kirim status in_progress** (control) → **Tampilkan Pemadaman Berlangsung dan berhasil** (control)
    - **Tampilkan Pemadaman Berlangsung dan berhasil** (control) → **Status Penanganan** (entity) — label "3 Pemadaman Berlangsung"
    - **Tampilkan Pemadaman Berlangsung dan berhasil** (control) → **Riwayat Status** (entity) — label "3 linimasa"
    - **Tampilkan Pemadaman Berlangsung dan berhasil** (control) → **Periksa tombol sesuai penugasan dan status** (control) — label "3 tombol berganti"
    - **Tampilkan Pemadaman Berlangsung dan berhasil** (control) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "3 status Pemadaman Berlangsung + Kotak Info Sukses"
4. Setelah pemadaman bersama selesai, Petugas Polres menekan "Pemadaman selesai". Aplikasi menampilkan dialog "Nyatakan pemadaman selesai?", lalu Petugas menekan "Ya, selesai".
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Tampilkan dialog konfirmasi** (control) — label "1, 4"
    - **Tampilkan dialog konfirmasi** (control) → **Dialog Konfirmasi Perubahan Status** (boundary) — label "1, 4"
    - **Dialog Konfirmasi Perubahan Status** (boundary) → **Petugas Polres** (aktor) — label "1, 4"
    - **Dialog Konfirmasi Perubahan Status** (boundary) → **Kirim status resolved** (control) — label "4 Ya, selesai"
5. Aplikasi mengirim status Pemadaman Selesai ke server.
    - **Kirim status resolved** (control) → **Nonaktifkan tombol selama mengirim** (control)
    - **Nonaktifkan tombol selama mengirim** (control) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "2, 5"
    - **Kirim status resolved** (control) → **Sesi** (entity)
    - **Kirim status resolved** (control) → **Kejadian** (entity)
    - **Kirim status resolved** (control) → **API Lapor Api** (boundary) — label "5 Pemadaman Selesai"
6. Server menyimpan status Pemadaman Selesai dan meminta konfirmasi dari pelapor.
    - **Kirim status resolved** (control) → **Tampilkan Pemadaman Selesai menunggu konfirmasi** (control)
    - **Tampilkan Pemadaman Selesai menunggu konfirmasi** (control) → **Status Penanganan** (entity) — label "6 Pemadaman Selesai"
    - **Tampilkan Pemadaman Selesai menunggu konfirmasi** (control) → **Riwayat Status** (entity) — label "6 linimasa"
7. Aplikasi menampilkan status terbaru dengan "Menunggu konfirmasi pelapor." tanpa tombol lanjutan. (pada dialog di langkah 1 dan 4, Batal menutup dialog tanpa mengirim apa pun)
    - **Tampilkan Pemadaman Selesai menunggu konfirmasi** (control) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "7 status Pemadaman Selesai + Kotak Info Sukses + menunggu konfirmasi"

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **2a**: Status sudah diubah pengguna lain: aplikasi menampilkan "Status kejadian sudah berubah. Status terbaru ditampilkan." dan memuat ulang seluruh detail; tombol mengikuti status terbaru. Jika detail gagal dimuat, tampil pesan gagal memuat dengan tombol Coba Lagi.
    - **Kirim status in_progress** (control) → **2a/5a Tampilkan status sudah berubah** (control) — label "2a status sudah berubah"
- **2a/5a**: Status sudah diubah pengguna lain: aplikasi menampilkan "Status kejadian sudah berubah. Status terbaru ditampilkan." dan memuat ulang seluruh detail; tombol mengikuti status terbaru. Jika detail gagal dimuat, tampil pesan gagal memuat dengan tombol Coba Lagi.
    - **2a/5a Tampilkan status sudah berubah** (control) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "2a/5a status terbaru + Kotak Info Peringatan"
    - **2a/5a Tampilkan status sudah berubah** (control) → **2a/5a Muat ulang detail kejadian** (control)
    - **2a/5a Muat ulang detail kejadian** (control) → **API Lapor Api** (boundary)
    - **2a/5a Muat ulang detail kejadian** (control) → **Kejadian** (entity)
    - **2a/5a Muat ulang detail kejadian** (control) → **Status Penanganan** (entity) — label "2a/5a status terbaru"
    - **2a/5a Muat ulang detail kejadian** (control) → **Riwayat Status** (entity) — label "2a/5a linimasa"
    - **2a/5a Muat ulang detail kejadian** (control) → **Periksa tombol sesuai penugasan dan status** (control) — label "2a/5a tombol sesuai status terbaru"
    - **2a/5a Muat ulang detail kejadian** (control) → **2a/5a Tampilkan gagal memuat detail** (control) — label "2a/5a gagal"
    - **2a/5a Tampilkan gagal memuat detail** (control) → **Layar Detail Kejadian Petugas Polres** (boundary) — label "2a/5a pesan 4d + Coba Lagi"
- **2b**: Petugas tidak berwenang: aplikasi menampilkan "Anda tidak berwenang mengubah status kejadian ini." dan menyembunyikan tombol selama layar terbuka.
    - **Kirim status in_progress** (control) → **2b/5b Tampilkan tidak berwenang dan sembunyikan tombol** (control) — label "2b tidak berwenang"
- **2b/5b**: Petugas tidak berwenang: aplikasi menampilkan "Anda tidak berwenang mengubah status kejadian ini." dan menyembunyikan tombol selama layar terbuka.
    - **2b/5b Tampilkan tidak berwenang dan sembunyikan tombol** (control) → **Layar Detail Kejadian Petugas Polres** (boundary)
- **2c**: Koneksi atau server bermasalah: aplikasi menampilkan "Status belum terkirim. Periksa jaringan lalu coba lagi." Status tidak berubah sampai berhasil terkirim, dan Petugas dapat mencoba lagi.
    - **Kirim status in_progress** (control) → **2c/5c Tampilkan status belum terkirim** (control) — label "2c belum terkirim"
- **2c/5c**: Koneksi atau server bermasalah: aplikasi menampilkan "Status belum terkirim. Periksa jaringan lalu coba lagi." Status tidak berubah sampai berhasil terkirim, dan Petugas dapat mencoba lagi.
    - **2c/5c Tampilkan status belum terkirim** (control) → **Layar Detail Kejadian Petugas Polres** (boundary)
- **5a**: Status sudah diubah pengguna lain: aplikasi menampilkan "Status kejadian sudah berubah. Status terbaru ditampilkan." dan memuat ulang seluruh detail; tombol mengikuti status terbaru. Jika detail gagal dimuat, tampil pesan gagal memuat dengan tombol Coba Lagi.
    - **Kirim status resolved** (control) → **2a/5a Tampilkan status sudah berubah** (control) — label "5a status sudah berubah"
- **5b**: Petugas tidak berwenang: aplikasi menampilkan "Anda tidak berwenang mengubah status kejadian ini." dan menyembunyikan tombol selama layar terbuka.
    - **Kirim status resolved** (control) → **2b/5b Tampilkan tidak berwenang dan sembunyikan tombol** (control) — label "5b tidak berwenang"
- **5c**: Koneksi atau server bermasalah: aplikasi menampilkan "Status belum terkirim. Periksa jaringan lalu coba lagi." Status tidak berubah sampai berhasil terkirim, dan Petugas dapat mencoba lagi.
    - **Kirim status resolved** (control) → **2c/5c Tampilkan status belum terkirim** (control) — label "5c belum terkirim"
- ***a**: Sesi berakhir: aplikasi kembali ke layar Masuk.
    - **Kirim status in_progress** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"
    - **Kirim status resolved** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"
    - **2a/5a Muat ulang detail kejadian** (control) → **Akhiri sesi dan buka layar Masuk** (control) — label "*a sesi berakhir"

**Panah berlabel keterangan** — label ini bukan nomor langkah. Label menjelaskan data yang dibaca, pilihan tombol, atau hasil yang ditampilkan.

- **Batal**
    - **Dialog Konfirmasi Perubahan Status** (boundary) → **Tutup dialog tanpa mengirim** (control)
    - **Tutup dialog tanpa mengirim** (control) → **Layar Detail Kejadian Petugas Polres** (boundary)
- **Coba Lagi**
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **2a/5a Muat ulang detail kejadian** (control)
- **Ya / Batal**
    - **Petugas Polres** (aktor) → **Dialog Konfirmasi Perubahan Status** (boundary)
- **ditugaskan**
    - **Periksa tombol sesuai penugasan dan status** (control) → **Penugasan** (entity)
- **peran**
    - **Periksa tombol sesuai penugasan dan status** (control) → **Sesi** (entity)
- **prasyarat**
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Periksa tombol sesuai penugasan dan status** (control)
    - **Layar Detail Kejadian Petugas Polres** (boundary) → **Petugas Polres** (aktor)
- **tombol Tiba (assigned) / Pemadaman selesai (in_progress) / tanpa tombol**
    - **Periksa tombol sesuai penugasan dan status** (control) → **Layar Detail Kejadian Petugas Polres** (boundary)
- **urutan status**
    - **Periksa tombol sesuai penugasan dan status** (control) → **Status Penanganan** (entity)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `StatusChangeDialog`, `IncidentDetailPage`, `ApiClient` |
| Control (pengatur alur) | `IncidentDetailService`, `AuthService` |
| Entity (objek data domain) | `Incident`, `StatusHistory` |
| Interface (kontrak/tipe) | `SessionAccess`, `IncidentDetailData` |
| Kelas pembantu | `ApiError`, `NetworkError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`Incident` → `StatusHistory`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `StatusHistory` (satu catatan perubahan status beserta waktunya) adalah bagian dari `Incident` (data kejadian kebakaran beserta statusnya) dan tidak berdiri sendiri: `StatusHistory` dibuat bersama `Incident` dan ikut hilang bila `Incident` hilang. Satu `Incident` memiliki satu sampai enam `StatusHistory`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `StatusHistory` dimiliki penuh oleh `Incident`: `StatusHistory` tidak punya arti di luar `Incident` dan umurnya sama dengan `Incident`. Bukan agregasi, karena `StatusHistory` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Incident` dibuat dan ditampilkan.
- **`Incident` → `IncidentDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Incident` (data kejadian kebakaran beserta statusnya) dibentuk dari `IncidentDetailData` (bentuk data detail kejadian dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Incident` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailData` hanya diterima atau dikirim sebagai parameter method. `Incident` tidak menyimpan `IncidentDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailData` berubah, `Incident` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `Incident.fromDetail(data)` — [tekan "Ya, mulai pemadaman"] → [berhasil]; setelah aktor: tekan "Ya, mulai pemadaman"
        - `Incident.fromDetail(data)` — [tekan "Ya, mulai pemadaman"] → [2a status sudah diubah pengguna lain] → [berhasil]; setelah aktor: tekan "Ya, mulai pemadaman"
        - `Incident.fromDetail(data)` — [tekan "Ya, selesai"] → [berhasil]; setelah aktor: tekan "Ya, selesai"
- **`IncidentDetailPage` → `IncidentDetailService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) memakai `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) untuk memanggil `requestStatusChange()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailPage` hanya memanggil method `IncidentDetailService` saat method berjalan. `IncidentDetailPage` tidak menyimpan `IncidentDetailService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailService` berubah, `IncidentDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailPage` membutuhkan `IncidentDetailService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `requestStatusChange()` — alur utama; setelah aktor: tekan "Tiba di lokasi · mulai pemadaman"
        - `requestStatusChange()` — alur utama; setelah aktor: tekan "Pemadaman selesai"
- **`IncidentDetailPage` → `Incident`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) membaca status `Incident` (data kejadian kebakaran beserta statusnya).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailPage` hanya memanggil method `Incident` saat method berjalan. `IncidentDetailPage` tidak menyimpan `Incident` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Incident` berubah, `IncidentDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "membaca status" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `showDetail(incident)` — alur utama.
- **`StatusChangeDialog` → `IncidentDetailService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `StatusChangeDialog` (dialog konfirmasi perubahan status) memakai `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) untuk memanggil `confirmStatusChange()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `StatusChangeDialog` hanya memanggil method `IncidentDetailService` saat method berjalan. `StatusChangeDialog` tidak menyimpan `IncidentDetailService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailService` berubah, `StatusChangeDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `StatusChangeDialog` membutuhkan `IncidentDetailService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `confirmStatusChange()` — [tekan "Ya, mulai pemadaman"]; setelah aktor: tekan "Ya, mulai pemadaman"
        - `confirmStatusChange()` — [tekan "Ya, selesai"]; setelah aktor: tekan "Ya, selesai"
- **`IncidentDetailService` → `IncidentDetailPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `IncidentDetailPage` (layar Detail Kejadian untuk Petugas) untuk memanggil `showDetail()`, `showLoadFailed()`, `showNotAuthorized()`, `showSendFailed()`, `showStatusAction()`, `showStatusChanged()`, `showStatusUpdated()`, `showSubmitting()`.
    - **Kenapa memakai relasi ini:** Di kode, `IncidentDetailPage` disimpan di field privat `page` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `IncidentDetailPage`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `IncidentDetailPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `showDetail(incident)` — alur utama
        - `showStatusAction(nextStatus)` — [Petugas Polres (UserRole = policeOfficer)]
        - `showSubmitting()` — [tekan "Ya, mulai pemadaman"]; setelah aktor: tekan "Ya, mulai pemadaman"
- **`IncidentDetailService` → `StatusChangeDialog`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `StatusChangeDialog` (dialog konfirmasi perubahan status) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Di kode, `StatusChangeDialog` disimpan di field privat `dialog` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `StatusChangeDialog`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `StatusChangeDialog` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `open(in_progress)` — alur utama; setelah aktor: tekan "Tiba di lokasi · mulai pemadaman"
        - `open(resolved)` — alur utama; setelah aktor: tekan "Pemadaman selesai"
- **`IncidentDetailService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `getIncidentDetail()`, `patchIncidentStatus()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `getIncidentDetail(incidentId)` — alur utama
        - `patchIncidentStatus(incident.id, in_progress)` — [tekan "Ya, mulai pemadaman"]; setelah aktor: tekan "Ya, mulai pemadaman"
        - `getIncidentDetail(incident.id)` — [tekan "Ya, mulai pemadaman"] → [2a status sudah diubah pengguna lain]; setelah aktor: tekan "Ya, mulai pemadaman"
- **`IncidentDetailService` → `SessionAccess`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) memakai `SessionAccess` (kontrak untuk membaca sesi yang sedang aktif).
    - **Kenapa memakai relasi ini:** Di kode, `SessionAccess` disimpan di field privat `session` milik `IncidentDetailService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `IncidentDetailService` memakai layanan `SessionAccess`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `IncidentDetailService` membutuhkan `SessionAccess` untuk menjalankan tugasnya.
    - **Dipakai kapan:** saat `IncidentDetailService()` milik `IncidentDetailService` berjalan.
- **`IncidentDetailService` → `Incident`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `IncidentDetailService` (pengatur alur detail kejadian dan perubahan status) membuat objek `Incident` (data kejadian kebakaran beserta statusnya) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `incident: Incident | null` di `IncidentDetailService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:**
        - `nextOfficerStatus()` — [Petugas Polres (UserRole = policeOfficer)]
        - `nextOfficerStatus()` — alur utama; setelah aktor: tekan "Tiba di lokasi · mulai pemadaman"
        - `Incident.fromDetail(data)` — [tekan "Ya, mulai pemadaman"] → [berhasil]; setelah aktor: tekan "Ya, mulai pemadaman"
- **`AuthService` → `SessionAccess`** — realisasi (garis putus-putus, segitiga kosong)
    - **Kenapa:** `SessionAccess` adalah kontrak untuk membaca sesi yang sedang aktif. `AuthService` (pengatur masuk, sesi, dan keluar akun) mengisi kontrak itu, sehingga kelas lain cukup mengenal `SessionAccess` tanpa harus bergantung langsung pada `AuthService`. Kontrak ini dipakai oleh `IncidentDetailService`.
    - **Kenapa memakai relasi ini:** Realisasi dipakai karena `SessionAccess` adalah interface, yaitu kontrak yang hanya berisi daftar anggota tanpa isi. `AuthService` tidak mewarisi isi apa pun dari `SessionAccess`; ia hanya berjanji menyediakan anggota yang sama. Bukan generalisasi, karena `SessionAccess` bukan kelas biasa yang bisa diwarisi.
    - **Dipakai kapan:** `currentRole()` — alur utama.
- **`ApiClient` → `IncidentDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `IncidentDetailData` (bentuk data detail kejadian dari server) sebagai hasil kerjanya lewat `getIncidentDetail()`, `patchIncidentStatus()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `IncidentDetailData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `IncidentDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `IncidentDetailData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `getIncidentDetail(incidentId)` — alur utama
        - `patchIncidentStatus(incident.id, in_progress)` — [tekan "Ya, mulai pemadaman"]; setelah aktor: tekan "Ya, mulai pemadaman"
        - `getIncidentDetail(incident.id)` — [tekan "Ya, mulai pemadaman"] → [2a status sudah diubah pengguna lain]; setelah aktor: tekan "Ya, mulai pemadaman"
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `handleSessionExpired()` — [tekan "Ya, mulai pemadaman"] → [*a sesi berakhir]; setelah aktor: tekan "Ya, mulai pemadaman"
        - `handleSessionExpired()` — [tekan "Ya, selesai"] → [*a sesi berakhir]; setelah aktor: tekan "Ya, selesai"

---

## UC-10 Menyatakan pemadaman selesai

- Aktor: Warga
- Prasyarat: kejadian milik Warga berstatus Pemadaman Selesai.

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Warga membuka detail laporan yang berstatus Pemadaman Selesai.
    - **Warga** (aktor) → **Layar Detail Laporan** (boundary) — label "1 buka detail"
    - **Layar Detail Laporan** (boundary) → **Ambil detail laporan** (control)
    - **Ambil detail laporan** (control) → **Sesi** (entity)
    - **Ambil detail laporan** (control) → **API Lapor Api** (boundary)
    - **Ambil detail laporan** (control) → **Laporan** (entity)
    - **Ambil detail laporan** (control) → **Kejadian** (entity)
    - **Ambil detail laporan** (control) → **Periksa tombol sesuai status dan laporan utama** (control)
2. Aplikasi menampilkan permintaan konfirmasi dan batas waktunya, yaitu 3 hari sejak status Pemadaman Selesai: "Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum {batas waktu}. Tanpa konfirmasi, laporan ditutup otomatis." Tombol hanya tampil bagi pelapor laporan utama; pelapor laporan ganda melihat "Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai {batas waktu}. Tanpa konfirmasi, laporan ditutup otomatis."
    - **Periksa tombol sesuai status dan laporan utama** (control) → **Laporan** (entity) — label "2 laporan utama / ganda"
    - **Periksa tombol sesuai status dan laporan utama** (control) → **Tampilkan permintaan konfirmasi dan batas waktu** (control) — label "2 resolved"
    - **Tampilkan permintaan konfirmasi dan batas waktu** (control) → **Riwayat Status** (entity) — label "2 waktu resolved + 72 jam"
    - **Tampilkan permintaan konfirmasi dan batas waktu** (control) → **Layar Detail Laporan** (boundary) — label "2 Kotak Info + batas; tombol bila utama"
    - **Layar Detail Laporan** (boundary) → **Warga** (aktor)
3. Warga menekan Nyatakan pemadaman selesai.
    - **Warga** (aktor) → **Layar Detail Laporan** (boundary) — label "3 Nyatakan pemadaman selesai"
    - **Layar Detail Laporan** (boundary) → **Tampilkan dialog konfirmasi** (control)
4. Aplikasi menampilkan dialog "Nyatakan pemadaman selesai?" dengan isi "Laporan akan ditutup dan tidak dapat dibuka kembali."
    - **Tampilkan dialog konfirmasi** (control) → **Dialog Konfirmasi Selesai** (boundary)
    - **Dialog Konfirmasi Selesai** (boundary) → **Warga** (aktor)
5. Warga menekan Ya, api sudah padam.
    - **Warga** (aktor) → **Dialog Konfirmasi Selesai** (boundary) — label "5 Ya, api sudah padam / 5a Batal"
    - **Dialog Konfirmasi Selesai** (boundary) → **Kirim penutupan laporan** (control) — label "5 Ya, api sudah padam"
6. Aplikasi mengirim penutupan laporan ke server. Selama menunggu, tombol Ya tidak dapat ditekan.
    - **Kirim penutupan laporan** (control) → **Nonaktifkan tombol selama mengirim** (control)
    - **Nonaktifkan tombol selama mengirim** (control) → **Dialog Konfirmasi Selesai** (boundary) — label "6 indikator memuat"
    - **Kirim penutupan laporan** (control) → **Sesi** (entity)
    - **Kirim penutupan laporan** (control) → **Kejadian** (entity)
    - **Kirim penutupan laporan** (control) → **Konfirmasi Selesai** (entity)
    - **Kirim penutupan laporan** (control) → **API Lapor Api** (boundary) — label "6 Ditutup"
7. Aplikasi memuat ulang detail dan menampilkan status Ditutup dengan pesan "Laporan ditutup. Terima kasih atas konfirmasi Anda." yang hilang setelah 4 detik. Jika detail gagal dimuat ulang, tampil pesan gagal memuat dengan tombol Coba Lagi.
    - **Kirim penutupan laporan** (control) → **Tampilkan Ditutup berhasil** (control)
    - **Tampilkan Ditutup berhasil** (control) → **Ambil detail laporan** (control) — label "7 muat ulang detail"
    - **Tampilkan Ditutup berhasil** (control) → **Layar Detail Laporan** (boundary) — label "7 status Ditutup + Kotak Info Sukses (4 detik)"
    - **Tampilkan status Ditutup** (control) → **Layar Detail Laporan** (boundary) — label "7 status Ditutup tanpa tombol"

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **5a**: Warga menekan Batal: dialog ditutup dan status tidak berubah.
    - **Dialog Konfirmasi Selesai** (boundary) → **5a Tutup dialog tanpa mengubah status** (control) — label "5a Batal"
    - **5a Tutup dialog tanpa mengubah status** (control) → **Layar Detail Laporan** (boundary) — label "5a status tidak berubah"
- **6a**: Laporan sudah ditutup sebelumnya: aplikasi memuat ulang detail dan menampilkan "Laporan ini sudah ditutup. Status terbaru ditampilkan."
    - **Kirim penutupan laporan** (control) → **6a Tampilkan laporan sudah ditutup** (control) — label "6a sudah ditutup"
    - **6a Tampilkan laporan sudah ditutup** (control) → **Ambil detail laporan** (control) — label "6a muat ulang detail"
    - **6a Tampilkan laporan sudah ditutup** (control) → **Layar Detail Laporan** (boundary) — label "6a Kotak Info Peringatan"
- **6a/7**: (6a) Laporan sudah ditutup sebelumnya: aplikasi memuat ulang detail dan menampilkan "Laporan ini sudah ditutup. Status terbaru ditampilkan." (7) Aplikasi memuat ulang detail dan menampilkan status Ditutup dengan pesan "Laporan ditutup. Terima kasih atas konfirmasi Anda." yang hilang setelah 4 detik. Jika detail gagal dimuat ulang, tampil pesan gagal memuat dengan tombol Coba Lagi.
    - **Ambil detail laporan** (control) → **6a/7 Tampilkan gagal memuat detail** (control) — label "6a/7 gagal memuat"
    - **6a/7 Tampilkan gagal memuat detail** (control) → **Layar Detail Laporan** (boundary) — label "6a/7 Detail laporan tidak dapat dimuat + Coba Lagi"
- **6b**: Penutupan gagal terkirim karena koneksi atau server bermasalah: aplikasi menampilkan "Laporan belum ditutup. Periksa jaringan lalu coba lagi." Status dan tombol tetap.
    - **Kirim penutupan laporan** (control) → **6b Tampilkan laporan belum ditutup** (control)
    - **6b Tampilkan laporan belum ditutup** (control) → **Layar Detail Laporan** (boundary) — label "6b Kotak Info Galat"
- **6c**: Warga tidak berwenang menutup laporan: aplikasi menampilkan "Anda tidak berwenang menutup laporan ini." dan menyembunyikan tombol selama layar terbuka.
    - **Kirim penutupan laporan** (control) → **6c Tampilkan tidak berwenang dan sembunyikan tombol** (control) — label "6c tidak berwenang"
    - **6c Tampilkan tidak berwenang dan sembunyikan tombol** (control) → **Layar Detail Laporan** (boundary) — label "6c Kotak Info Galat"
- ***a**: Tidak ada konfirmasi dalam 3 hari: server menutup laporan otomatis, dan detail menampilkan status Ditutup dengan "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari."
    - **Periksa tombol sesuai status dan laporan utama** (control) → **Tampilkan Ditutup otomatis** (control) — label "*a tanpa konfirmasi 3 hari: closed otomatis"
    - **Tampilkan Ditutup otomatis** (control) → **Konfirmasi Selesai** (entity) — label "*a tanpa konfirmasi 3 hari: tidak ada"
    - **Tampilkan Ditutup otomatis** (control) → **Status Penanganan** (entity) — label "*a tanpa konfirmasi 3 hari: Ditutup"
    - **Tampilkan Ditutup otomatis** (control) → **Riwayat Status** (entity) — label "*a tanpa konfirmasi 3 hari: linimasa"
    - **Tampilkan Ditutup otomatis** (control) → **Layar Detail Laporan** (boundary) — label "*a tanpa konfirmasi 3 hari: Ditutup otomatis + Kotak Info"
- ***b**: Api menyala lagi setelah laporan ditutup: Warga membuat laporan baru lewat tombol LAPOR.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary) — label "*b api menyala lagi: LAPOR"
    - **Layar Beranda Warga** (boundary) → **Mulai laporan baru** (control) — label "*b api menyala lagi"
- **sesi berakhir**: aplikasi kembali ke layar Masuk.
    - **Ambil detail laporan** (control) → **Akhiri sesi dan buka layar Masuk** (control)
    - **Kirim penutupan laporan** (control) → **Akhiri sesi dan buka layar Masuk** (control)

**Panah berlabel keterangan** — label ini bukan nomor langkah. Label menjelaskan data yang dibaca, pilihan tombol, atau hasil yang ditampilkan.

- **Coba Lagi**
    - **Layar Detail Laporan** (boundary) → **Ambil detail laporan** (control)
- **Ditutup**
    - **Tampilkan status Ditutup** (control) → **Status Penanganan** (entity)
- **ada / tidak**
    - **Periksa tombol sesuai status dan laporan utama** (control) → **Konfirmasi Selesai** (entity)
- **closed oleh warga**
    - **Periksa tombol sesuai status dan laporan utama** (control) → **Tampilkan status Ditutup** (control)
- **linimasa**
    - **Tampilkan status Ditutup** (control) → **Riwayat Status** (entity)
- **nomor laporan utama**
    - **Periksa tombol sesuai status dan laporan utama** (control) → **Kejadian** (entity)
- **status**
    - **Periksa tombol sesuai status dan laporan utama** (control) → **Status Penanganan** (entity)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `CloseConfirmationDialog`, `ReportDetailPage`, `ApiClient`, `CitizenHomePage` |
| Control (pengatur alur) | `ReportHistoryService`, `ReportService`, `AuthService` |
| Entity (objek data domain) | `Report`, `Incident`, `CloseConfirmation`, `StatusHistory` |
| Interface (kontrak/tipe) | `ReportDetailData`, `ReportHistoryPages` |
| Kelas pembantu | `ApiError`, `NetworkError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`Report` → `Incident`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dikelompokkan dalam `Incident` (data kejadian kebakaran beserta statusnya). Satu `Report` berhubungan dengan satu `Incident`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `Report` menyimpan rujukan ke `Incident` sebagai atribut dan memakainya selama `Report` hidup. Panah menunjuk ke `Incident` karena hanya `Report` yang mengenal `Incident`; `Incident` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:** `new Incident(..., id, ..., closeConfirmation)` — alur utama.
- **`Incident` → `StatusHistory`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `StatusHistory` (satu catatan perubahan status beserta waktunya) adalah bagian dari `Incident` (data kejadian kebakaran beserta statusnya) dan tidak berdiri sendiri: `StatusHistory` dibuat bersama `Incident` dan ikut hilang bila `Incident` hilang. Satu `Incident` memiliki satu sampai enam `StatusHistory`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `StatusHistory` dimiliki penuh oleh `Incident`: `StatusHistory` tidak punya arti di luar `Incident` dan umurnya sama dengan `Incident`. Bukan agregasi, karena `StatusHistory` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Incident` dibuat dan ditampilkan.
- **`Incident` → `CloseConfirmation`** — komposisi (belah ketupat hitam)
    - **Kenapa:** `CloseConfirmation` (catatan bahwa Warga sudah mengonfirmasi api padam) adalah bagian dari `Incident` (data kejadian kebakaran beserta statusnya) dan tidak berdiri sendiri: `CloseConfirmation` dibuat bersama `Incident` dan ikut hilang bila `Incident` hilang. Satu `Incident` memiliki nol atau satu `CloseConfirmation`.
    - **Kenapa memakai relasi ini:** Komposisi dipakai karena `CloseConfirmation` dimiliki penuh oleh `Incident`: `CloseConfirmation` tidak punya arti di luar `Incident` dan umurnya sama dengan `Incident`. Bukan agregasi, karena `CloseConfirmation` tidak dipakai bersama oleh objek lain.
    - **Dipakai kapan:** saat `Incident` dibuat dan ditampilkan.
- **`Report` → `ReportDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) dibentuk dari `ReportDetailData` (bentuk data detail laporan dari server), yaitu data mentah yang diterima. Dengan begitu bagian lain aplikasi memakai `Report` yang sudah rapi, bukan data mentahnya.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailData` hanya diterima atau dikirim sebagai parameter method. `Report` tidak menyimpan `ReportDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDetailData` berubah, `Report` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dibuat dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `Report.fromDetail(data)` — [berhasil]
        - `Report.fromDetail(data)` — [5. tekan "Ya, api sudah padam"] → [berhasil] → [berhasil]; setelah aktor: tekan "Ya, api sudah padam"
        - `Report.fromDetail(data)` — [5. tekan "Ya, api sudah padam"] → [6a laporan sudah ditutup] → [berhasil]; setelah aktor: tekan "Ya, api sudah padam"
- **`ReportDetailPage` → `ReportHistoryService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDetailPage` (layar Detail Laporan) memakai `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) untuk memanggil `requestClose()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailPage` hanya memanggil method `ReportHistoryService` saat method berjalan. `ReportDetailPage` tidak menyimpan `ReportHistoryService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportHistoryService` berubah, `ReportDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportDetailPage` membutuhkan `ReportHistoryService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `requestClose()` — alur utama; setelah aktor: tekan "Nyatakan pemadaman selesai".
- **`CloseConfirmationDialog` → `ReportHistoryService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CloseConfirmationDialog` (dialog "Nyatakan pemadaman selesai?") memakai `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) untuk memanggil `confirmClose()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CloseConfirmationDialog` hanya memanggil method `ReportHistoryService` saat method berjalan. `CloseConfirmationDialog` tidak menyimpan `ReportHistoryService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportHistoryService` berubah, `CloseConfirmationDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CloseConfirmationDialog` membutuhkan `ReportHistoryService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `confirmClose()` — [5. tekan "Ya, api sudah padam"]; setelah aktor: tekan "Ya, api sudah padam".
- **`CitizenHomePage` → `ReportService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `ReportService` (pengatur alur membuat dan mengirim laporan) untuk memanggil `startReport()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `ReportService` saat method berjalan. `CitizenHomePage` tidak menyimpan `ReportService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportService` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `ReportService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `startReport()` — alur utama; setelah aktor: tekan "LAPOR".
- **`ReportHistoryService` → `ReportHistoryPages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryPages` (kumpulan layar riwayat dan detail laporan) diberikan kepada `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) saat `ReportHistoryService` dibuat. Lewat `ReportHistoryPages`, `ReportHistoryService` dapat membuka atau memperbarui layar `ReportDetailPage` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `ReportHistoryPages` disimpan di field privat `pages` milik `ReportHistoryService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportHistoryService` memakai layanan `ReportHistoryPages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `ReportHistoryPages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `showLoadFailed()` — [detail gagal dimuat]
        - `showDetail(report)` — alur utama
        - `showConfirmationRequest(deadline, canClose)` — [resolved (Pemadaman Selesai)]
- **`ReportHistoryService` → `CloseConfirmationDialog`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) memakai `CloseConfirmationDialog` (dialog "Nyatakan pemadaman selesai?") untuk memanggil `close()`, `open()`, `showSubmitting()`.
    - **Kenapa memakai relasi ini:** Di kode, `CloseConfirmationDialog` disimpan di field privat `closeDialog` milik `ReportHistoryService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportHistoryService` memakai layanan `CloseConfirmationDialog`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `CloseConfirmationDialog` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `open()` — alur utama; setelah aktor: tekan "Nyatakan pemadaman selesai"
        - `showSubmitting()` — [5. tekan "Ya, api sudah padam"]; setelah aktor: tekan "Ya, api sudah padam"
        - `close()` — [5. tekan "Ya, api sudah padam"] → [berhasil]; setelah aktor: tekan "Ya, api sudah padam"
- **`ReportHistoryService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `getReportDetail()`, `postIncidentClose()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `ReportHistoryService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ReportHistoryService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `getReportDetail(reportNumber)` — alur utama
        - `postIncidentClose(incident.id)` — [5. tekan "Ya, api sudah padam"]; setelah aktor: tekan "Ya, api sudah padam"
        - `getReportDetail(reportNumber)` — [5. tekan "Ya, api sudah padam"] → [berhasil]; setelah aktor: tekan "Ya, api sudah padam"
- **`ReportHistoryService` → `Report`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) membuat objek `Report` (laporan kebakaran yang sedang dibuat atau sudah dikirim) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Garis ini digambar sebagai ketergantungan, padahal class diagram juga mencatat atribut `currentReport: Report | null` di `ReportHistoryService`. Menurut UML, atribut yang bertipe kelas lain menandakan hubungan tetap, sehingga relasi ini lebih tepat digambar sebagai asosiasi berarah (garis lurus).
    - **Dipakai kapan:**
        - `Report.fromDetail(data)` — [berhasil]
        - `status()` — alur utama
        - `isDuplicate()` — [resolved (Pemadaman Selesai)]
- **`ReportHistoryService` → `Incident`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportHistoryService` (pengatur alur riwayat, detail, dan penutupan laporan) memakai `Incident` (data kejadian kebakaran beserta statusnya) untuk memanggil `confirmationDeadline()`, `isAutoClosed()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportHistoryService` hanya memanggil method `Incident` saat method berjalan. `ReportHistoryService` tidak menyimpan `Incident` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `Incident` berubah, `ReportHistoryService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportHistoryService` membutuhkan `Incident` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `confirmationDeadline()` — [resolved (Pemadaman Selesai)]
        - `isAutoClosed()` — [closed (Ditutup)]
- **`ReportHistoryPages` → `ReportDetailPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ReportHistoryPages` (kumpulan layar riwayat dan detail laporan) menyimpan rujukan ke `ReportDetailPage` (layar Detail Laporan) di atribut `reportDetailPage: ReportDetailPageView`. `ReportHistoryService` memakai rujukan ini untuk membuka atau memperbarui `ReportDetailPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ReportHistoryPages` menyimpan rujukan ke `ReportDetailPage` sebagai atribut dan memakainya selama `ReportHistoryPages` hidup. Panah menunjuk ke `ReportDetailPage` karena hanya `ReportHistoryPages` yang mengenal `ReportDetailPage`; `ReportDetailPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `showLoadFailed()` — [detail gagal dimuat]
        - `showDetail(report)` — alur utama
        - `showConfirmationRequest(deadline, canClose)` — [resolved (Pemadaman Selesai)]
- **`ApiClient` → `ReportDetailData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `ReportDetailData` (bentuk data detail laporan dari server) sebagai hasil kerjanya lewat `getReportDetail()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `ReportDetailData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ReportDetailData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:**
        - `getReportDetail(reportNumber)` — alur utama
        - `getReportDetail(reportNumber)` — [5. tekan "Ya, api sudah padam"] → [berhasil]; setelah aktor: tekan "Ya, api sudah padam"
        - `getReportDetail(reportNumber)` — [5. tekan "Ya, api sudah padam"] → [6a laporan sudah ditutup]; setelah aktor: tekan "Ya, api sudah padam"
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `handleSessionExpired()` — [sesi berakhir]
        - `handleSessionExpired()` — [5. tekan "Ya, api sudah padam"] → [sesi berakhir]; setelah aktor: tekan "Ya, api sudah padam"
- **`ReportDetailPage` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ReportDetailPage` (layar Detail Laporan) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `loadPhoto()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ReportDetailPage` hanya memanggil method `ApiClient` saat method berjalan. `ReportDetailPage` tidak menyimpan `ApiClient` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiClient` berubah, `ReportDetailPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ReportDetailPage` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `loadPhoto(url)` — alur utama.

---

## UC-11 Keluar dari aplikasi

- Aktor: Warga, Petugas Polres, Petugas Instansi
- Prasyarat: pengguna sudah masuk (UC-02).

### Robustness diagram

**Alur utama** — ikuti panah berlabel angka secara berurutan.

1. Pengguna menekan tab Akun di navigasi bawah.
    - **Warga** (aktor) → **Layar Beranda Warga** (boundary)
    - **Petugas** (aktor) → **Layar Daftar Tugas** (boundary)
    - **Layar Beranda Warga** (boundary) → **Tampilkan profil** (control) — label "1 tab Akun"
    - **Layar Daftar Tugas** (boundary) → **Tampilkan profil** (control) — label "1 tab Akun"
2. Aplikasi mengambil data profil pengguna dari server.
    - **Tampilkan profil** (control) → **Sesi** (entity) — label "2 token"
    - **Tampilkan profil** (control) → **API Lapor Api** (boundary)
3. Aplikasi menampilkan nama, nomor HP, dan peran. Warga juga melihat alamatnya, sedangkan Petugas Instansi melihat instansi atau Polseknya.
    - **Tampilkan profil** (control) → **Pengguna** (entity) — label "3 nama, HP, peran, alamat / instansi"
    - **Tampilkan profil** (control) → **Layar Akun** (boundary)
    - **Layar Akun** (boundary) → **Warga** (aktor)
    - **Layar Akun** (boundary) → **Petugas** (aktor)
4. Pengguna menekan Keluar.
    - **Warga** (aktor) → **Layar Akun** (boundary)
    - **Petugas** (aktor) → **Layar Akun** (boundary)
    - **Layar Akun** (boundary) → **Tampilkan konfirmasi keluar** (control)
5. Aplikasi bertanya "Keluar dari akun?".
    - **Tampilkan konfirmasi keluar** (control) → **Dialog Keluar Akun** (boundary)
6. Pengguna menekan Ya.
    - **Warga** (aktor) → **Dialog Keluar Akun** (boundary)
    - **Petugas** (aktor) → **Dialog Keluar Akun** (boundary)
    - **Dialog Keluar Akun** (boundary) → **Keluar akun** (control) — label "6 Ya"
7. Aplikasi menghapus sesi dari perangkat dan membuka layar Masuk. Draf milik Warga tidak ikut terhapus.
    - **Keluar akun** (control) → **Sesi** (entity) — label "7 hapus sesi"
    - **Keluar akun** (control) → **Layar Masuk** (boundary)

**Alur alternatif** — mulai dari elemen tempat cabang keluar, ikuti panah berlabel sama sampai kembali ke layar.

- **2a**: Profil gagal dimuat: aplikasi menampilkan "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi. Tombol Keluar tetap dapat dipakai.
    - **Tampilkan profil** (control) → **2a Tampilkan profil gagal dimuat** (control)
    - **2a Tampilkan profil gagal dimuat** (control) → **Layar Akun** (boundary)
    - **Layar Akun** (boundary) → **Tampilkan profil** (control) — label "2a Coba Lagi"
- **3a**: Pengguna menarik halaman Akun ke bawah: aplikasi mengambil profil lagi dari server (kembali ke langkah 2).
    - **Warga** (aktor) → **Layar Akun** (boundary)
    - **Petugas** (aktor) → **Layar Akun** (boundary)
    - **Layar Akun** (boundary) → **Tampilkan profil** (control) — label "3a tarik ke bawah"
- **6a**: Pengguna menekan Tidak: dialog ditutup dan pengguna tetap di halaman Akun.
    - **Dialog Keluar Akun** (boundary) → **Tampilkan konfirmasi keluar** (control) — label "6a Tidak"
    - **Tampilkan konfirmasi keluar** (control) → **Layar Akun** (boundary)
- **sesi berakhir**: aplikasi menghapus sesi dan kembali ke layar Masuk dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali."
    - **Tampilkan profil** (control) → **Akhiri sesi dan buka layar Masuk** (control)
    - **Akhiri sesi dan buka layar Masuk** (control) → **Sesi** (entity)
    - **Akhiri sesi dan buka layar Masuk** (control) → **Layar Masuk** (boundary)

### Class diagram

| Lapisan | Kelas |
| --- | --- |
| Boundary (layar dan penghubung keluar) | `CitizenHomePage`, `TaskListPage`, `AccountPage`, `LogoutDialog`, `LoginPage`, `ApiClient` |
| Control (pengatur alur) | `ProfileService`, `AuthService` |
| Entity (objek data domain) | `UserProfile` |
| Interface (kontrak/tipe) | `UserProfileData`, `ProfilePages` |
| Kelas pembantu | `SecureStorage`, `ApiError`, `NetworkError` |

**Cara membaca relasinya** (urut seperti di diagram). Setiap relasi dijelaskan alasannya dan kapan dipakai menurut sequence diagram:

- **`CitizenHomePage` → `ProfileService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `CitizenHomePage` (layar Beranda Warga) memakai `ProfileService` (pengatur alur melihat profil akun) untuk memanggil `openAccount()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `CitizenHomePage` hanya memanggil method `ProfileService` saat method berjalan. `CitizenHomePage` tidak menyimpan `ProfileService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ProfileService` berubah, `CitizenHomePage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `CitizenHomePage` membutuhkan `ProfileService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openAccount()` — [Warga: tab Akun di navigasi bawah Warga]; setelah aktor: ketuk tab "Akun".
- **`TaskListPage` → `ProfileService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `TaskListPage` (layar Daftar Tugas) memakai `ProfileService` (pengatur alur melihat profil akun) untuk memanggil `openAccount()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `TaskListPage` hanya memanggil method `ProfileService` saat method berjalan. `TaskListPage` tidak menyimpan `ProfileService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ProfileService` berubah, `TaskListPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `TaskListPage` membutuhkan `ProfileService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `openAccount()` — [Petugas: tab Akun di navigasi bawah Petugas]; setelah aktor: ketuk tab "Akun".
- **`AccountPage` → `ProfileService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AccountPage` (layar Akun yang menampilkan profil pengguna) memakai `ProfileService` (pengatur alur melihat profil akun) untuk memanggil `loadProfile()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AccountPage` hanya memanggil method `ProfileService` saat method berjalan. `AccountPage` tidak menyimpan `ProfileService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ProfileService` berubah, `AccountPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AccountPage` membutuhkan `ProfileService` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `loadProfile()` — [2a gagal (NetworkError / galat server / respons tak terduga)] → [Coba Lagi]; setelah aktor: tekan "Coba Lagi"
        - `loadProfile()` — [3a tarik ke bawah]; setelah aktor: tarik halaman ke bawah
- **`AccountPage` → `LogoutDialog`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AccountPage` (layar Akun yang menampilkan profil pengguna) memakai `LogoutDialog` (dialog konfirmasi keluar akun) untuk memanggil `open()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AccountPage` hanya memanggil method `LogoutDialog` saat method berjalan. `AccountPage` tidak menyimpan `LogoutDialog` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LogoutDialog` berubah, `AccountPage` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AccountPage` membutuhkan `LogoutDialog` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `open()` — alur utama; setelah aktor: tekan "Keluar".
- **`LogoutDialog` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `LogoutDialog` (dialog konfirmasi keluar akun) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `logout()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `LogoutDialog` hanya memanggil method `AuthService` saat method berjalan. `LogoutDialog` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `LogoutDialog` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `LogoutDialog` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `logout()` — [6 Ya]; setelah aktor: tekan "Ya".
- **`ProfileService` → `ProfilePages`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ProfilePages` (kumpulan layar yang dipakai saat melihat akun) diberikan kepada `ProfileService` (pengatur alur melihat profil akun) saat `ProfileService` dibuat. Lewat `ProfilePages`, `ProfileService` dapat membuka atau memperbarui layar `AccountPage` tanpa harus mengenal kelas layarnya secara langsung.
    - **Kenapa memakai relasi ini:** Di kode, `ProfilePages` disimpan di field privat `pages` milik `ProfileService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ProfileService` memakai layanan `ProfilePages`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ProfileService` membutuhkan `ProfilePages` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `open()` — alur utama; setelah aktor: ketuk tab "Akun"
        - `showLoading()` — alur utama; setelah aktor: ketuk tab "Akun"
        - `showProfile(profile)` — [profil diterima]; setelah aktor: ketuk tab "Akun"
- **`ProfileService` → `ApiClient`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ProfileService` (pengatur alur melihat profil akun) memakai `ApiClient` (penghubung aplikasi dengan server API Lapor Api) untuk memanggil `getCurrentUser()`.
    - **Kenapa memakai relasi ini:** Di kode, `ApiClient` disimpan di field privat `api` milik `ProfileService` yang diisi lewat konstruktor. Field penghubung ke layanan lain seperti ini tidak ditampilkan di class diagram, sehingga hubungannya digambar sebagai ketergantungan: yang ditekankan adalah `ProfileService` memakai layanan `ApiClient`, bukan menyimpan datanya. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ProfileService` membutuhkan `ApiClient` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `getCurrentUser()` — alur utama; setelah aktor: ketuk tab "Akun".
- **`ProfileService` → `UserProfile`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ProfileService` (pengatur alur melihat profil akun) membuat objek `UserProfile` (profil pengguna) baru dari data yang ada.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `UserProfile` hanya dibuat di dalam method, lalu diteruskan ke kelas lain. `ProfileService` tidak menyimpan `UserProfile` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `UserProfile` berubah, `ProfileService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «create», yang menyatakan `ProfileService` membuat objek baru `UserProfile`.
    - **Dipakai kapan:** `UserProfile.fromData(data)` — [profil diterima]; setelah aktor: ketuk tab "Akun".
- **`ProfilePages` → `AccountPage`** — asosiasi berarah (garis lurus, panah terbuka)
    - **Kenapa:** `ProfilePages` (kumpulan layar yang dipakai saat melihat akun) menyimpan rujukan ke `AccountPage` (layar Akun yang menampilkan profil pengguna) di atribut `accountPage: AccountPageView`. `ProfileService` memakai rujukan ini untuk membuka atau memperbarui `AccountPage`.
    - **Kenapa memakai relasi ini:** Asosiasi berarah dipakai karena `ProfilePages` menyimpan rujukan ke `AccountPage` sebagai atribut dan memakainya selama `ProfilePages` hidup. Panah menunjuk ke `AccountPage` karena hanya `ProfilePages` yang mengenal `AccountPage`; `AccountPage` tidak menyimpan rujukan balik. Bukan ketergantungan, karena hubungannya tetap, bukan hanya saat method berjalan.
    - **Dipakai kapan:**
        - `open()` — alur utama; setelah aktor: ketuk tab "Akun"
        - `showLoading()` — alur utama; setelah aktor: ketuk tab "Akun"
        - `showProfile(profile)` — [profil diterima]; setelah aktor: ketuk tab "Akun"
- **`UserProfile` → `UserProfileData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `UserProfile` (profil pengguna) dibentuk dari `UserProfileData` (bentuk data profil dari server).
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `UserProfileData` hanya diterima atau dikirim sebagai parameter method. `UserProfile` tidak menyimpan `UserProfileData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `UserProfileData` berubah, `UserProfile` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "dari" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat `fromData()` milik `UserProfile` berjalan.
- **`ApiClient` → `UserProfileData`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) mengembalikan `UserProfileData` (bentuk data profil dari server) sebagai hasil kerjanya lewat `getCurrentUser()`. Pemanggil lalu memakai hasil itu untuk langkah berikutnya, misalnya menampilkan pesan atau mengirim data.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `UserProfileData` hanya menjadi nilai kembalian method, lalu langsung diserahkan ke pemanggil. `ApiClient` tidak menyimpan `UserProfileData` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `UserProfileData` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "menghasilkan" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** `getCurrentUser()` — alur utama; setelah aktor: ketuk tab "Akun".
- **`ApiClient` → `ApiError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `ApiError` (kesalahan yang dikirim server, misalnya data ditolak atau server bermasalah) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `ApiError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `ApiError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat server menolak permintaan atau sedang bermasalah.
- **`ApiClient` → `NetworkError`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) menghasilkan kesalahan `NetworkError` (kesalahan jaringan: tidak terhubung, terputus, atau waktu tunggu habis) supaya kelas pemanggil tahu ada masalah dan dapat menampilkan pesan yang sesuai.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `NetworkError` hanya dibuat lalu dilempar (*throw*) saat terjadi masalah. `ApiClient` tidak menyimpan `NetworkError` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `NetworkError` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), dengan nama ketergantungan "melempar" di bawahnya untuk menjelaskan bentuk pemakaiannya.
    - **Dipakai kapan:** saat perangkat tidak terhubung, koneksi terputus, atau waktu tunggu habis.
- **`ApiClient` → `AuthService`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `ApiClient` (penghubung aplikasi dengan server API Lapor Api) memakai `AuthService` (pengatur masuk, sesi, dan keluar akun) untuk memanggil `handleSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `ApiClient` hanya memanggil method `AuthService` saat method berjalan. `ApiClient` tidak menyimpan `AuthService` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `AuthService` berubah, `ApiClient` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `ApiClient` membutuhkan `AuthService` untuk menjalankan tugasnya.
    - **Dipakai kapan:** `handleSessionExpired()` — [sesi berakhir]; setelah aktor: tekan "Coba Lagi".
- **`AuthService` → `SecureStorage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memakai `SecureStorage` (penyimpanan aman sesi di perangkat) untuk memanggil `clearSession()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `SecureStorage` saat method berjalan. `AuthService` tidak menyimpan `SecureStorage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `SecureStorage` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `SecureStorage` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `clearSession()` — [sesi berakhir]; setelah aktor: tekan "Coba Lagi"
        - `clearSession()` — [6 Ya]; setelah aktor: tekan "Ya"
- **`AuthService` → `LoginPage`** — ketergantungan (garis putus-putus)
    - **Kenapa:** `AuthService` (pengatur masuk, sesi, dan keluar akun) memakai `LoginPage` (layar Masuk) untuk memanggil `open()`, `openAfterSessionExpired()`.
    - **Kenapa memakai relasi ini:** Ketergantungan dipakai karena `AuthService` hanya memanggil method `LoginPage` saat method berjalan. `AuthService` tidak menyimpan `LoginPage` sebagai atribut, jadi tidak ada hubungan tetap di antara keduanya. Jika `LoginPage` berubah, `AuthService` mungkin ikut berubah; itulah arti garis putus-putus. Garis diberi kata kunci baku UML «use» (*usage dependency*), artinya `AuthService` membutuhkan `LoginPage` untuk menjalankan tugasnya.
    - **Dipakai kapan:**
        - `openAfterSessionExpired()` — [sesi berakhir]; setelah aktor: tekan "Coba Lagi"
        - `open()` — [6 Ya]; setelah aktor: tekan "Ya"
