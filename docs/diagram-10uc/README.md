# Diagram 10 Use Case Aplikasi Mobile Lapor Api

Folder ini berisi diagram ICONIX untuk 10 use case awal aplikasi mobile.
Nomor dan nama use case sama dengan spesifikasi pengembangan di `specs/001` sampai `specs/010`.
Isinya sudah memuat semua perbaikan dari folder `docs/revisi-pemecahan-uc/` (19 use case).
Dibuat pada 2026-12-12.

## Isi folder

| Berkas | Isi |
| --- | --- |
| `use-case-diagram.puml` | Use case diagram 10 use case. |
| `teks-use-case.md` | Teks 10 use case. |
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
| UC-02 Masuk dan keluar aplikasi | UC-02, ditambah UC-19 sebagai langkah 7–10 (halaman Akun dan keluar) |
| UC-03 Mengirim laporan karhutla | UC-03 sebagai bagian Beranda, UC-04, UC-05 |
| UC-04 Menyimpan dan mengirim ulang draf laporan | UC-06, UC-07 |
| UC-05 Memantau status dan riwayat laporan | UC-09, UC-11, ditambah UC-10 sebagai bagian Laporan Terakhir |
| UC-06 Menghubungi Call Center 110 | UC-08 |
| UC-07 Menerima notifikasi | UC-13 sebagai prasyarat izin, UC-14, UC-15 |
| UC-08 Melihat kejadian yang ditugaskan | UC-16, UC-17 |
| UC-09 Memperbarui status penanganan | UC-18 |
| UC-10 Menyatakan pemadaman selesai | UC-12 |

Nomor langkah pada label sudah disesuaikan dengan nomor langkah teks 10 use case.

## Teks use case

- Teks 10 use case adalah parafrase teks di `docs/diagram-rs/`, ditulis ulang dengan bahasa yang lebih mudah dibaca.
- Alur alternatif yang bisa terjadi di langkah mana pun diberi kode bintang, misalnya `*a`.
- Bagian yang tidak bernomor ditulis sebagai paragraf bernama di bawah alur alternatif, misalnya **Lokasi di Beranda**.
- Di UC-02, halaman Akun dan keluar akun ditulis sebagai langkah 7–10 alur utama, dan aplikasi yang dibuka dengan sesi tersimpan ditulis sebagai alternatif 1a. Alasannya, judul UC-02 adalah "Masuk dan keluar aplikasi", dan template R&S hanya mengenal alur utama dan alur alternatif.

## Arti label khusus

| Label | Arti |
| --- | --- |
| `*a`, `*b` | Alur alternatif yang bisa terjadi di langkah mana pun. |
| `Beranda`, `LAPOR` | Paragraf "Lokasi di Beranda" di UC-03. |
| `Laporan Terakhir` | Paragraf "Laporan Terakhir di Beranda" di UC-05. |
| `prasyarat izin` | Prasyarat izin notifikasi di UC-07. |

## Aturan yang dipakai

- Robustness, sequence, dan class diagram tidak memuat panah atau rujukan ke use case lain. Hubungan antar use case hanya ada di use case diagram, dengan `<<invokes>>` (R&S 2007, Bab 3).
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
