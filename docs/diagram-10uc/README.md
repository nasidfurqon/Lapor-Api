# Diagram Use Case Aplikasi Mobile Lapor Api

Folder ini berisi diagram ICONIX untuk 10 use case awal aplikasi mobile, ditambah UC-11 yang dipisah dari UC-02 pada 2026-12-12.
Nomor dan nama use case sama dengan spesifikasi pengembangan di `specs/001` sampai `specs/011`.
Isinya sudah memuat semua perbaikan dari folder `docs/revisi-pemecahan-uc/` (19 use case).
Dibuat pada 2026-12-12.

## Isi folder

| Berkas | Isi |
| --- | --- |
| `use-case-diagram.puml` | Use case diagram 11 use case. |
| `teks-use-case.md` | Teks 11 use case. |
| `0xx-ucxx-*/robustness.puml` | Robustness diagram, dengan teks use case di catatan. |
| `0xx-ucxx-*/sequence-UC-xx.puml` | Sequence diagram. |
| `0xx-ucxx-*/class-UC-xx.puml` | Class diagram rinci per use case. |
| `model/class-model.puml` | Class diagram gabungan semua use case. |
| `model/gaya.puml` | Gaya tampilan PlantUML bersama. |
| `drawio/` | Versi draw.io: satu berkas per use case (halaman robustness, sequence, class), ditambah `class-model.drawio` dan `use-case-diagram.drawio`. |
| `panduan-membaca-diagram.md` | Panduan membaca robustness dan class diagram setiap use case. |

## Asal diagram

Setiap diagram di sini adalah gabungan diagram revisi 19 use case.
Tabel berikut menunjukkan bagian revisi yang digabung ke setiap use case.

| Use case (10) | Bagian dari revisi 19 use case |
| --- | --- |
| UC-01 Mendaftar akun warga | UC-01 |
| UC-02 Masuk ke aplikasi | UC-02 |
| UC-03 Mengirim laporan karhutla | UC-03 sebagai bagian Beranda, UC-04, UC-05 |
| UC-04 Menyimpan dan mengirim ulang draf laporan | UC-06, UC-07 |
| UC-05 Memantau status dan riwayat laporan | UC-09, UC-11, ditambah UC-10 sebagai bagian Laporan Terakhir |
| UC-06 Menghubungi Call Center 110 | UC-08 |
| UC-07 Menerima notifikasi | UC-13 sebagai prasyarat izin, UC-14, UC-15 |
| UC-08 Melihat kejadian yang ditugaskan | UC-16, UC-17 |
| UC-09 Memperbarui status penanganan | UC-18 |
| UC-10 Menyatakan pemadaman selesai | UC-12 |
| UC-11 Keluar dari aplikasi | UC-19, ditambah alternatif 3a tarik ke bawah (clarify spec 011); nomor langkah sesuai spec 011 |

Nomor langkah pada label sudah disesuaikan dengan nomor langkah teks 10 use case.

## UC-11 Keluar dari aplikasi (2026-12-12)

- Halaman Akun dan keluar akun semula ada di UC-02 (clarify spec 002, 2026-12-02).
- Penyuntingan UC-04 (2026-12-13): sisa keluar akun (`LogoutDialog`, `AuthService.logout()`, blok keluar di sequence) dihapus karena sudah digambar di UC-11. Paragraf Keluar akun dan Kriteria penerimaan dikeluarkan dari teks UC-04.
- Pada tahap *Code Review and Model Update*, bagian itu dipisah menjadi UC-11 dengan spec sendiri (`specs/011-uc11-keluar/`), karena UC-02 memuat dua tujuan dengan pemicu berbeda dan contoh studi kasus R&S (Gambar 3-6) memodelkan Login dan Logout sebagai dua use case.
- Di use case diagram, UC-02 «precedes» UC-11.
- Kode tidak diubah.

## Teks use case

- Teks 10 use case adalah parafrase teks di `docs/diagram-rs/`, ditulis ulang dengan bahasa yang lebih mudah dibaca.
- Alur alternatif yang bisa terjadi di langkah mana pun diberi kode bintang, misalnya `*a`. Pengecualian: UC-02 dan UC-11 menulisnya dengan nama kondisi tanpa kode (misalnya "Sesi berakhir saat aplikasi dipakai"), mengikuti contoh *alternate courses* R&S Bab 3. UC-09 menomori sesi berakhir pada langkah tempat ia terjadi (2b/5b), karena hanya terjadi saat mengirim. Aplikasi yang dibuka dengan sesi tersimpan di UC-02 ditulis sebagai alternatif 1a.
- Semua teks use case hanya berisi alur utama dan alur alternatif (R&S 2007). Bagian yang dulu ditulis sebagai paragraf bernama sudah dimasukkan ke alur pada 2026-12-13.
- Penyuntingan UC-05 (2026-12-13): paragraf **Laporan Terakhir di Beranda** menjadi alternatif 1a; nomor langkah lain tetap. Kalimat "foto dapat digeser bila lebih dari satu" di langkah 5 dihapus karena satu laporan berisi satu foto (clarify spec 005, 2026-12-02).
- Perapian UC-09 (2026-12-14): Batal menjadi alternatif 1a/4a, mulai dari langkah 4 menjadi 1b, sesi berakhir dinomori 2b/5b (semula `*a`), 409 menjadi bagian 2a/5a (kiriman ulang), 403 tidak dimasukkan ke teks karena tidak tercapai lewat alur normal, dan pascakondisi diperjelas.
- UC-10 (2026-12-14): alternatif `*b` (api menyala lagi, laporan baru) dikeluarkan karena merupakan awal UC-03 dan aturan BR-17, bukan langkah UC-10.
- Koreksi prasyarat/pascakondisi (2026-12-13): UC-05, UC-07, UC-08, UC-09, dan UC-10, mengikuti clarify di spec masing-masing. Perilaku tidak berubah.
- Penyuntingan UC-03 (2026-12-13): paragraf **Lokasi di Beranda** dimasukkan ke alur sebagai langkah 1–2 dan alternatif 1a, 2a–2d, 3a, 3b, sehingga nomor langkah lain bergeser (1–9 menjadi 3–11). Perilakunya tidak berubah.

## Arti label khusus

| Label | Arti |
| --- | --- |
| `*a` | Alur alternatif yang bisa terjadi di langkah mana pun. |
| `sesi berakhir` | Alur alternatif bernama "Sesi berakhir" di UC-02 dan UC-11. |
| `prasyarat izin` | Prasyarat izin notifikasi di UC-07. |

## Aturan yang dipakai

- Robustness, sequence, dan class diagram tidak memuat panah atau rujukan ke use case lain. Hubungan antar use case hanya ada di use case diagram, dengan `<<invokes>>` dan `<<precedes>>` (R&S 2007, Bab 3).
- Use case yang hanya dipanggil lewat `<<invokes>>` tidak diberi garis aktor.
- Garis ketergantungan pada class diagram memakai kata kunci baku UML «use» atau «create». Bila perlu, nama pemakaiannya ditulis di bawah kata kunci, misalnya «use» lalu *melempar*.
- Konstruktor ditandai «create».
- Catatan asal-usul kode pada class diagram dihapus. Hanya catatan `Call110Button` dan `PhoneDialer` di UC-06 yang dipertahankan.

## Keputusan multiplisitas

Kode aplikasi tidak diubah. Nilai kosong (null) di kode dianggap pengaman teknis (*fallback*), bukan kondisi yang sah secara konsep.

| Relasi | Multiplisitas | Alasan |
| --- | --- | --- |
| `Report` — `Photo` | 1 : 1 (komposisi) | Setiap laporan wajib berisi satu foto. |
| `Report` — `GeoLocation` | 1 : 1 (komposisi) | Setiap laporan wajib berisi satu lokasi. |
| `Report` → `Incident` | 1..* : 1 | Setiap laporan tergabung dalam tepat satu kejadian, dan setiap kejadian punya minimal satu laporan dari Warga. |
| `Incident` — `StatusHistory` | 1 : 1..6 | Setiap perubahan status menambah satu baris riwayat, dan ada enam status. |
| `ReportDetailData` / `IncidentDetailData` — `StatusHistoryData` | 1 : 1..6 | Sama dengan di atas. Diasumsikan server tidak mengirim catatan aktivitas di dalam riwayat. |
| Pemilik kedua pada komposisi (misalnya `Call110Button` di UC-06) | 0..1 | Satu bagian hanya boleh dimiliki satu pemilik pada satu waktu. |
