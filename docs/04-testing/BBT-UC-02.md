# Black Box Testing · UC-02 Masuk ke aplikasi

> **DRAF kasus uji** disusun agen pada 2026-12-01 dari skenario penerimaan `specs/002-uc02-masuk/spec.md` (35 skenario → 35 kasus uji; satu baris = satu skenario US-x.n). Kolom kriteria, kondisi awal, langkah, dan hasil yang diharapkan disalin dari spec; teknik dan data uji adalah usulan agen dan boleh diubah peneliti.
> **Diisi peneliti:** identitas uji di bawah, kolom *Hasil aktual*, *Bukti*, *Status*, dan rekap. Agen tidak mengisi hasil uji.

- **Penguji:** peneliti · **Tanggal:** · **Perangkat / Android:** · **Build / komit:**
- **Lingkungan API:** mock / staging tim web · **Kondisi jaringan:**
- **Panduan menjalankan:** `specs/002-uc02-masuk/quickstart.md`

| Kode | Kriteria penerimaan (spec.md) | Teknik | Kondisi awal | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual | Bukti | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-02-01 | US1-1 (langkah 1–2) | EP | aplikasi dibuka dan pengguna belum masuk | pengguna membuka layar Masuk | — | layar Masuk menampilkan isian nomor HP, isian kata sandi, dan tombol Masuk |  |  |  |
| TC-02-02 | US1-2 (langkah 2–6) | ST | akun Warga aktif | Warga mengisi nomor HP dan kata sandi yang benar lalu menekan Masuk | — | Beranda Warga terbuka |  |  |  |
| TC-02-03 | US1-3 (NFR-06; kriteria penerimaan UC-02) | EP | Warga berhasil masuk | penyimpanan data aplikasi di perangkat diperiksa | — | kata sandi tidak ditemukan tersimpan di perangkat |  |  |  |
| TC-02-04 | US2-1 (langkah 6) | EP | akun Petugas Polres aktif | petugas masuk dengan nomor HP dan kata sandi benar | — | Daftar Tugas terbuka, bukan Beranda Warga |  |  |  |
| TC-02-05 | US2-2 (langkah 6) | EP | akun Petugas Instansi aktif (misalnya Damkar) | petugas masuk dengan nomor HP dan kata sandi benar | — | Daftar Tugas terbuka, bukan Beranda Warga |  |  |  |
| TC-02-06 | US2-3 (langkah 6; CLAUDE.md §2) | EP | akun personel Polsek aktif (berperan Petugas Instansi) | petugas masuk dengan nomor HP dan kata sandi benar | — | Daftar Tugas terbuka |  |  |  |
| TC-02-07 | US2-4 (NFR-06) | EP | petugas berhasil masuk | penyimpanan data aplikasi di perangkat diperiksa | — | kata sandi tidak ditemukan tersimpan di perangkat |  |  |  |
| TC-02-08 | US3-1 (4a) | EP | nomor HP terdaftar dan kata sandi salah | pengguna menekan Masuk | — | aplikasi menampilkan pesan umum "Nomor HP atau kata sandi salah.", pengguna tetap di layar Masuk, nomor HP tetap di isiannya, dan isian kata sandi kosong |  |  |  |
| TC-02-09 | US3-2 (4a, tidak membocorkan bagian yang salah) | EP | nomor HP tidak terdaftar dan kata sandi apa pun | pengguna menekan Masuk | — | aplikasi menampilkan pesan **yang sama persis**, "Nomor HP atau kata sandi salah.", seperti skenario 1 (TC-02-08) |  |  |  |
| TC-02-10 | US3-3 (4a) | BVA | kata sandi berbeda satu karakter dari kata sandi yang benar (kondisi batas) | pengguna menekan Masuk | — | hasilnya sama dengan skenario 1 (TC-02-08) |  |  |  |
| TC-02-11 | US3-4 (4b) | EP | akun dinonaktifkan dan nomor HP serta kata sandi benar | pengguna menekan Masuk | — | aplikasi menampilkan "Akun Anda dinonaktifkan. Hubungi Admin Polres.", pengguna tetap di layar Masuk, nomor HP tetap, dan isian kata sandi kosong |  |  |  |
| TC-02-12 | US3-5 (4c) | EP | akun Admin Polres dengan nomor HP dan kata sandi benar | pengguna menekan Masuk | — | aplikasi menampilkan "Akun admin masuk melalui aplikasi web.", pengguna tidak masuk, nomor HP tetap, dan isian kata sandi kosong |  |  |  |
| TC-02-13 | US3-6 (4c) | EP | akun Admin Polsek dengan nomor HP dan kata sandi benar | pengguna menekan Masuk | — | hasilnya sama dengan skenario 5 (TC-02-12) |  |  |  |
| TC-02-14 | US3-7 (pascakondisi hanya berlaku pada alur utama) | EP | salah satu penolakan 4a, 4b, atau 4c terjadi | pesan tampil | — | Beranda Warga maupun Daftar Tugas tidak terbuka |  |  |  |
| TC-02-15 | US3-8 (4c, penolakan oleh aplikasi) | EP | API tiruan diatur menjawab berhasil dengan token dan peran admin | pengguna menekan Masuk | — | aplikasi menampilkan "Akun admin masuk melalui aplikasi web.", token tidak tersimpan, dan saat aplikasi dibuka ulang layar Masuk yang terbuka |  |  |  |
| TC-02-16 | US3-9 (4d, peran tidak dikenal) | EP | API tiruan diatur menjawab berhasil dengan token dan peran kosong atau tidak dikenal | pengguna menekan Masuk | — | aplikasi menampilkan "Gagal masuk, coba lagi", token tidak tersimpan, dan kedua isian tetap |  |  |  |
| TC-02-17 | US3-10 (4d; clarify 2026-12-01) | EP | API tiruan diatur menjawab berhasil dengan token dan peran sah tetapi tanpa `user_id` | pengguna menekan Masuk | user_id | aplikasi menampilkan "Gagal masuk, coba lagi", tidak ada token yang tersimpan, dan kedua isian tetap |  |  |  |
| TC-02-18 | US4-1 (\*a) | EP | Warga sudah masuk dan tokennya kedaluwarsa | Warga melakukan tindakan yang memanggil API dan API menjawab 401 | — | layar Masuk terbuka dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." |  |  |  |
| TC-02-19 | US4-2 (\*a) | EP | petugas sudah masuk dan tokennya kedaluwarsa | petugas melakukan tindakan yang memanggil API dan API menjawab 401 | — | layar Masuk terbuka dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." |  |  |  |
| TC-02-20 | US4-3 (\*a lalu langkah 2–6) | EP | layar Masuk terbuka karena sesi berakhir | pengguna masuk lagi dengan nomor HP dan kata sandi benar | — | beranda sesuai peran terbuka seperti alur utama |  |  |  |
| TC-02-21 | US4-4 (\*a, token dihapus) | ST | layar Masuk terbuka karena sesi berakhir | aplikasi ditutup lalu dibuka lagi tanpa masuk | — | layar Masuk yang terbuka, bukan beranda, karena token sudah dihapus |  |  |  |
| TC-02-22 | US4-5 (pemicu lanjutan) | ST | Warga sudah masuk dan tokennya masih berlaku | aplikasi ditutup lalu dibuka lagi | — | Beranda Warga langsung terbuka tanpa layar Masuk |  |  |  |
| TC-02-23 | US4-6 (pemicu lanjutan) | ST | petugas sudah masuk dan tokennya masih berlaku | aplikasi ditutup lalu dibuka lagi | — | Daftar Tugas langsung terbuka tanpa layar Masuk |  |  |  |
| TC-02-24 | US4-7 (pemicu lanjutan lalu \*a) | EP | pengguna sudah masuk dan tokennya kedaluwarsa selagi aplikasi tertutup | aplikasi dibuka lagi | — | beranda sesuai peran terbuka, lalu pada panggilan API pertama yang dijawab 401 layar Masuk terbuka dengan pesan sesi berakhir |  |  |  |
| TC-02-25 | US4-8 (FR-009b; clarify 2026-12-01) | EP | sesi tersimpan dari versi aplikasi sebelumnya (tanpa identitas akun) | aplikasi dibuka | — | layar Masuk terbuka tanpa pesan apa pun; setelah masuk dengan nomor HP dan kata sandi benar, beranda sesuai peran terbuka |  |  |  |
| TC-02-26 | US5-1 (3a, sebelum mengirim) | EP | perangkat tanpa jaringan | pengguna menekan Masuk | — | data tidak dikirim, aplikasi menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.", pengguna tetap di layar Masuk, dan nomor HP serta kata sandi yang diketik tetap ada |  |  |  |
| TC-02-27 | US5-2 (3a, saat mengirim) | BVA | perangkat terhubung ke jaringan tetapi API tidak dapat dijangkau | pengguna menekan Masuk | — | setelah pengiriman gagal atau batas waktu habis, aplikasi menampilkan pesan yang sama dan pengguna tetap di layar Masuk |  |  |  |
| TC-02-28 | US5-3 (4d) | EP | API mengalami galat server | pengguna menekan Masuk | — | aplikasi menampilkan "Gagal masuk, coba lagi", pengguna tetap di layar Masuk, dan kedua isian tetap ada |  |  |  |
| TC-02-29 | US5-4 (3a, 4d) | EP | salah satu kondisi 3a atau 4d terjadi | pesan tampil | — | tidak ada token yang tersimpan dan Beranda Warga maupun Daftar Tugas tidak terbuka |  |  |  |
| TC-02-30 | US6-1 (2a) | EP | isian nomor HP kosong dan kata sandi terisi | pengguna menekan Masuk | — | isian nomor HP ditandai "Isian ini wajib diisi" dan data tidak dikirim |  |  |  |
| TC-02-31 | US6-2 (2a) | EP | isian kata sandi kosong dan nomor HP terisi | pengguna menekan Masuk | — | isian kata sandi ditandai "Isian ini wajib diisi" dan data tidak dikirim |  |  |  |
| TC-02-32 | US6-3 (2a) | EP | kedua isian kosong | pengguna menekan Masuk | — | kedua isian ditandai, masing-masing "Isian ini wajib diisi", dan data tidak dikirim |  |  |  |
| TC-02-33 | US6-4 (2a, kondisi batas spasi) | BVA | isian nomor HP hanya berisi spasi dan kata sandi terisi | pengguna menekan Masuk | — | isian nomor HP ditandai "Isian ini wajib diisi" dan data tidak dikirim |  |  |  |
| TC-02-34 | US6-5 (2a, kata sandi dihitung apa adanya) | EP | nomor HP terisi dan kata sandi hanya berisi satu spasi | pengguna menekan Masuk | — | isian kata sandi tidak ditandai kosong dan data dikirim ke API (hasilnya ditentukan API, misalnya 4a) |  |  |  |
| TC-02-35 | US6-6 (2a diperiksa sebelum 3a) | DT | isian kosong dan perangkat tanpa jaringan | pengguna menekan Masuk | — | yang tampil tanda "Isian ini wajib diisi", bukan pesan jaringan |  |  |  |

Teknik: EP = *equivalence partitioning*, BVA = *boundary value analysis*, DT = *decision table*, ST = *state transition*.

**Rekap:** lulus x / 35. **Kasus gagal:** ditangani lewat spec-anchored loop (catat nomor clarify atau perbaikan kode), lalu diuji ulang.
