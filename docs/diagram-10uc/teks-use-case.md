# Teks use case — 11 use case (2026-12-12)

Teks ini sama dengan catatan di robustness, sequence, dan draw.io. UC-01 sampai UC-10 mengikuti teks diagram 10 use case sebelumnya (docs/diagram-rs, sesuai specs/0xx/spec.md) dengan bahasa yang diparafrase. UC-11 dipisah dari UC-02 pada 2026-12-12 (Code Review and Model Update). Nomor langkah UC-03 disunting pada 2026-12-13: bagian lokasi di Beranda menjadi langkah 1–2 dan alternatif 1a, 2a–2d, 3a, 3b. Pada tanggal yang sama, paragraf Keluar akun dan Kriteria penerimaan dikeluarkan dari teks UC-04 karena bukan langkah alur. Paragraf Laporan Terakhir di Beranda di UC-05 menjadi alternatif 1a. Prasyarat atau pascakondisi UC-05, UC-07, UC-08, UC-09, dan UC-10 juga dikoreksi agar tidak bertentangan dengan alurnya dan dapat diamati. Teks UC-09 dirapikan pada 2026-12-14: Batal menjadi alternatif 1a/4a, mulai dari langkah 4 menjadi 1b, dan sesi berakhir dinomori 2d/5d.

## UC-01

```
**UC-01 Mendaftar akun warga**
Aktor: Warga
Prasyarat: Warga belum punya akun dan sudah membuka aplikasi.
**Alur utama**
1. Warga membuka layar Daftar Akun dari layar Masuk.
2. Warga mengisi nama, nomor HP, alamat, dan kata sandi.
3. Warga menekan Daftar.
4. Aplikasi memeriksa bahwa semua isian sudah terisi dan kata sandi
   paling sedikit 8 karakter. Isian yang hanya berisi spasi dianggap
   kosong, sedangkan spasi di kata sandi tetap dihitung.
5. Aplikasi mengirim data pendaftaran ke server.
6. Server menyimpan akun Warga.
7. Aplikasi membuka layar Masuk dan menampilkan "Akun berhasil
   dibuat. Silakan masuk."
**Alur alternatif**
4a. Ada isian kosong atau kata sandi kurang dari 8 karakter:
    aplikasi menandai isian itu dengan "Isian ini wajib diisi" atau
    "Kata sandi minimal 8 karakter", dan data tidak dikirim.
5a. Tidak ada koneksi internet, baik sebelum mengirim maupun karena
    pengiriman terputus atau terlalu lama: aplikasi menampilkan
    "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi."
    Isian tetap seperti semula.
6a. Nomor HP sudah terdaftar: aplikasi menampilkan "Nomor HP sudah
    terdaftar" di bawah isian nomor HP. Nama, nomor HP, dan alamat
    tetap, tetapi kata sandi dikosongkan.
6b. Server menolak isian tertentu: aplikasi menampilkan pesan dari
    server di bawah isian yang dimaksud, atau sebagai pesan umum
    bila server tidak menyebut isiannya. Isian tetap.
6c. Server sedang bermasalah atau jawabannya tidak dikenali:
    aplikasi menampilkan "Pendaftaran gagal, coba lagi". Isian
    tetap.
**Pascakondisi:** akun Warga tersimpan di server, tanpa kode OTP.
```

## UC-02

```
**UC-02 Masuk ke aplikasi**
Aktor: Warga, Petugas Polres, Petugas Instansi
Prasyarat: pengguna sudah punya akun.
**Alur utama**
1. Pengguna membuka layar Masuk.
2. Pengguna mengisi nomor HP dan kata sandi, lalu menekan Masuk.
3. Aplikasi mengirim nomor HP dan kata sandi ke server.
4. Server memeriksa akun, lalu mengirim kembali sesi beserta peran
   pengguna.
5. Aplikasi menyimpan sesi itu dengan aman di perangkat.
6. Aplikasi membuka halaman awal sesuai peran: Warga ke Beranda
   Warga, Petugas ke Daftar Tugas.
**Alur alternatif**
1a. Aplikasi dibuka saat sesi masih tersimpan: aplikasi langsung
    membuka halaman awal sesuai peran tanpa layar Masuk.
2a. Nomor HP atau kata sandi kosong: aplikasi menandai isian itu
    dengan "Isian ini wajib diisi" dan data tidak dikirim. Nomor HP
    yang hanya berisi spasi dianggap kosong.
3a. Tidak ada koneksi internet, baik sebelum mengirim maupun karena
    pengiriman terputus atau terlalu lama: aplikasi menampilkan
    "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi."
    Kedua isian tetap.
4a. Nomor HP atau kata sandi salah: aplikasi menampilkan "Nomor HP
    atau kata sandi salah." tanpa menyebut bagian yang salah.
4b. Akun dinonaktifkan: aplikasi menampilkan "Akun Anda
    dinonaktifkan. Hubungi Admin Polres."
4c. Akun milik admin: aplikasi menampilkan "Akun admin masuk melalui
    aplikasi web." dan sesi tidak disimpan.
4d. Server bermasalah, atau peran akun kosong atau tidak dikenali:
    aplikasi menampilkan "Gagal masuk, coba lagi". Kedua isian
    tetap. (pada 4a, 4b, dan 4c nomor HP tetap, kata sandi
    dikosongkan)
Sesi berakhir saat aplikasi dipakai: aplikasi menghapus sesi dan
    kembali ke layar Masuk dengan pesan "Sesi Anda telah berakhir.
    Silakan masuk kembali."
**Pascakondisi:** pengguna masuk dan melihat menu sesuai perannya.
```

## UC-03

```
**UC-03 Mengirim laporan karhutla**
Aktor: Warga
Prasyarat: Warga sudah masuk (UC-02).
**Alur utama**
1. Warga membuka Beranda Warga.
2. Aplikasi mengambil lokasi Warga, menampilkan koordinat dan
   ketepatannya di atas tombol LAPOR, lalu menanyakan ke server
   apakah lokasi itu berada di Kabupaten Sekadau. Lokasi diambil
   setiap Beranda dibuka atau ditarik ke bawah.
3. Warga menekan tombol LAPOR di Beranda.
4. Aplikasi membuka kamera, lalu Warga memotret titik api. Setelah
   memotret, aplikasi menampilkan pratinjau foto dengan pilihan
   Ulangi atau Lanjutkan. Satu laporan berisi satu foto.
5. Aplikasi mengambil lokasi GPS beserta ketepatannya dan waktu
   secara otomatis. Lokasi diambil ulang saat layar Isi Laporan
   terbuka, dan waktu lapor sama dengan waktu foto diambil.
6. Warga dapat menulis keterangan paling banyak 300 karakter tanpa
   memilih kategori. Jumlah karakter tampil di bawah isian.
7. Warga menekan Kirim Laporan.
8. Aplikasi memeriksa bahwa foto dan lokasi sudah ada dan keterangan
   tidak lebih dari 300 karakter.
9. Aplikasi memperkecil ukuran foto tanpa menghapus data lokasi di
   dalamnya, lalu mengirim laporan beserta kode unik laporan ke
   server.
10. Server menyimpan laporan sebagai kejadian baru berstatus
    Diterima dan mengirim nomor laporan.
11. Aplikasi menampilkan layar Laporan Terkirim berisi nomor laporan
    dan status Diterima, dengan tombol Kembali ke Beranda.
**Alur alternatif**
1a. Warga pertama kali tiba di Beranda di perangkat ini: aplikasi
    menjelaskan mengapa izin lokasi diperlukan, lalu memintanya.
2a. Izin lokasi belum diberikan: aplikasi menampilkan "Izin lokasi
    belum diberikan."
2b. Lokasi tidak didapat: aplikasi menampilkan "Lokasi tidak
    ditemukan. Aktifkan GPS."
2c. Server menyatakan lokasi di luar Kabupaten Sekadau: aplikasi
    menampilkan tanda "Di luar wilayah Sekadau" di samping
    koordinat.
2d. Wilayah tidak dapat diperiksa: koordinat tampil tanpa tanda
    wilayah, dan laporan tetap dapat dibuat.
3a. LAPOR ditekan saat lokasi di luar wilayah: aplikasi menampilkan
    popup berisi pesan yang sama dengan 10a beserta tombol Hubungi
    110 dan Tutup. Laporan tidak dimulai.
3b. LAPOR ditekan saat lokasi belum didapat: aplikasi mencoba
    mengambil lokasi sekali lagi. Jika tetap gagal, aplikasi
    menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan
    LAPOR lagi." dan kamera tidak dibuka.
4a. Izin kamera atau lokasi belum diberikan saat LAPOR ditekan:
    aplikasi menjelaskan mengapa izin diperlukan, lalu memintanya.
    Jika Warga menolak, laporan tidak dapat dibuat dan aplikasi
    menjelaskan cara mengaktifkan izin, dengan tombol Buka
    Pengaturan dan Kembali.
4b. Warga menutup kamera sebelum memotret: aplikasi kembali ke
    Beranda Warga.
5a. GPS mati atau lokasi tidak ditemukan dalam 30 detik: aplikasi
    menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan
    Coba Lagi." dengan tombol Coba Lagi.
6a. Warga keluar dari layar Isi Laporan sebelum mengirim: aplikasi
    bertanya "Batalkan laporan?". Jika Warga memilih Ya, isian
    dibuang dan aplikasi kembali ke Beranda.
8a. Foto belum ada atau keterangan lebih dari 300 karakter: aplikasi
    menampilkan pesan pada bagian yang salah, misalnya "Keterangan
    paling banyak 300 karakter.", dan laporan tidak dikirim.
9a. Tidak ada koneksi internet, atau pengiriman terputus atau
    terlalu lama: aplikasi menyimpan laporan sebagai draf.
10a. Lokasi berada di luar Kabupaten Sekadau: server tidak menyimpan
     laporan. Aplikasi membuang isian dan menampilkan layar Di Luar
     Wilayah berisi "Lokasi Anda di luar Kabupaten Sekadau. Laporan
     tidak dapat diproses. Hubungi Call Center 110." dengan tombol
     Telepon 110 dan Kembali ke Beranda.
10b. Sudah ada kejadian yang masih ditangani dalam jarak 50 m:
     server mencatat laporan ini sebagai laporan ganda. Aplikasi
     menampilkan nomor laporan Warga, nomor laporan utama, dan
     status kejadian yang diikuti, dengan tombol Kembali ke Beranda.
10c. Server menolak laporan, sedang bermasalah, atau jawabannya
     tidak dikenali: aplikasi menampilkan "Gagal mengirim laporan,
     coba lagi". Isian tetap.
*a. Sesi berakhir saat mengirim: aplikasi kembali ke layar Masuk.
**Pascakondisi:** laporan tersimpan di server dan diteruskan ke
  Admin Polres serta Admin Polsek wilayah, atau dicatat sebagai
  laporan ganda.
```

## UC-04

```
**UC-04 Menyimpan dan mengirim ulang draf laporan**
Aktor: Warga
Prasyarat: Warga sedang mengirim laporan (UC-03), tetapi koneksi
  internet tidak tersedia.
**Alur utama**
1. Aplikasi mendapati laporan tidak dapat dikirim karena tidak ada
   koneksi, koneksi terputus, atau waktu tunggu habis.
2. Aplikasi menyimpan laporan sebagai draf di perangkat, lengkap
   dengan foto, lokasi, waktu, keterangan, dan kode unik laporan.
   Draf disimpan untuk akun Warga yang sedang masuk.
3. Aplikasi menampilkan layar Disimpan sebagai Draf berisi "Laporan
   disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan
   tersedia." dengan tombol Lihat Daftar Draf dan Kembali ke
   Beranda.
4. Saat koneksi tersedia, Warga membuka Daftar Draf lalu menekan
   Kirim ulang. Daftar Draf dapat dibuka dari tombol Lihat Daftar
   Draf, bagian Draf Laporan di Beranda, atau kartu draf di Riwayat
   Laporan. Daftar hanya berisi draf milik Warga yang sedang masuk;
   setiap kartu berisi foto kecil, waktu lapor, potongan keterangan,
   dan tombol Kirim ulang, yang terbaru di atas. Jika tidak ada
   draf, tampil "Tidak ada draf laporan." Bagian Draf Laporan di
   Beranda menampilkan paling banyak 3 draf terbaru dengan tautan
   Lihat Semua, dan tombol Kirim ulang juga dapat ditekan di sana.
5. Aplikasi mengirim draf ke server dengan kode unik yang sama.
   Selama mengirim, tombol menampilkan "Mengirim…" dan semua tombol
   Kirim ulang di layar itu tidak dapat ditekan.
6. Server menyimpan laporan, atau mengembalikan laporan yang sudah
   pernah tersimpan dengan kode unik itu.
7. Aplikasi menghapus draf dari perangkat dan menampilkan layar
   Laporan Terkirim berisi nomor laporan dan statusnya, dengan
   tombol Kembali ke Beranda.
**Alur alternatif**
2a. Draf gagal disimpan, misalnya memori perangkat penuh: aplikasi
    menampilkan "Draf tidak dapat disimpan. Kosongkan ruang
    penyimpanan perangkat lalu coba lagi." Warga tetap di layar Isi
    Laporan dengan isian utuh.
5a. Koneksi masih belum tersedia: draf tetap tersimpan dan aplikasi
    menampilkan "Jaringan belum tersedia. Draf tetap tersimpan, coba
    kirim ulang nanti."
6a. Lokasi di luar Kabupaten Sekadau atau laporan ganda: aplikasi
    menghapus draf, lalu menampilkan layar Di Luar Wilayah atau
    layar Laporan Ganda.
6b. Server menolak, sedang bermasalah, atau jawabannya tidak
    dikenali: aplikasi menampilkan "Gagal mengirim laporan, coba
    lagi" dan draf tetap tersimpan.
*a. Sesi berakhir saat kirim ulang: aplikasi kembali ke layar Masuk;
    draf tetap tersimpan di perangkat.
**Pascakondisi:** draf terkirim tanpa tersimpan dua kali di server.
```

## UC-05

```
**UC-05 Memantau status dan riwayat laporan**
Aktor: Warga
Prasyarat: Warga sudah masuk (UC-02).
**Alur utama**
1. Warga membuka tab Riwayat, yaitu tab Laporan di navigasi bawah,
   sehingga layar Riwayat Laporan terbuka.
2. Aplikasi mengambil daftar laporan Warga dari server dan
   menampilkannya bersama draf yang tersimpan di perangkat, yang
   terbaru di atas. Kartu laporan berisi foto kecil, status
   kejadian, nomor laporan, dan tanggal kirim; kartu draf diberi
   tanda "Draf" tanpa nomor dan status, dan mengetuknya membuka
   Daftar Draf. Daftar dimuat ulang setiap tab dibuka atau layar
   ditarik ke bawah, tetapi tidak saat kembali dari detail.
3. Warga dapat menyaring daftar dengan memilih Semua, Draf, atau
   salah satu dari tujuh status. Jika tidak ada yang cocok, tampil
   "Tidak ada laporan berstatus {status}." atau "Tidak ada draf
   laporan."
4. Warga memilih satu laporan.
5. Aplikasi menampilkan detail laporan: status dan nomor laporan,
   foto, lokasi beserta peta, keterangan, tanggal lapor, nama
   Petugas Polres yang menangani, dan riwayat status beserta
   tanggalnya. Nama petugas belum tampil selama status masih
   Diterima, Terverifikasi, atau Ditolak. Jika peta gagal dimuat,
   tampil "Peta tidak dapat dimuat."
**Alur alternatif**
1a. Warga membuka Beranda Warga: aplikasi menampilkan paling banyak
    3 laporan terkirim terbaru, tanpa draf, di bagian Laporan
    Terakhir. Bagian ini tidak tampil bila Warga belum punya laporan
    terkirim atau daftar gagal dimuat. Warga memilih satu laporan di
    bagian itu, lalu alur berlanjut ke langkah 5.
2a. Warga belum punya laporan maupun draf: aplikasi menampilkan
    "Belum ada riwayat laporan." dengan tombol Buat Laporan.
2b. Daftar gagal dimuat karena koneksi atau server bermasalah:
    aplikasi menampilkan "Riwayat laporan tidak dapat dimuat.
    Periksa jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi;
    draf tetap tampil.
4a. Detail gagal dimuat: aplikasi menampilkan "Detail laporan tidak
    dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan
    tombol Coba Lagi.
5a. Laporan ditolak: detail menampilkan alasan penolakan dan catatan
    dari admin; jika tidak ada catatan, tampil "Tidak ada catatan
    dari admin."
5b. Laporan ganda: detail menampilkan nomor laporan utama, dan
    status yang tampil mengikuti laporan utama. Keterangan ini dapat
    tampil bersama 5a atau 5c.
5c. Status Pemadaman Selesai: detail yang sama juga menampilkan
    permintaan agar Warga mengonfirmasi bahwa api sudah padam.
*a. Sesi berakhir saat mengambil daftar atau detail: aplikasi
    kembali ke layar Masuk.
**Pascakondisi:** detail laporan yang dipilih tampil dengan status
  kejadian, riwayat status bertanggal, dan nama Petugas Polres bila
  sudah ditugaskan; aplikasi tidak menampilkan posisi petugas.
```

## UC-06

```
**UC-06 Menghubungi Call Center 110**
Aktor: Warga
Prasyarat: aplikasi terbuka di Beranda Warga, popup Di Luar Wilayah,
  atau layar Di Luar Wilayah.
**Alur utama**
1. Warga menekan tombol untuk menelepon 110: "Hubungi Call Center
   110" di Beranda, "Hubungi 110" di popup, atau "Telepon 110" di
   layar Di Luar Wilayah. Tombol ini tampil di semua perangkat.
2. Aplikasi membuka aplikasi telepon bawaan perangkat dengan nomor
   110 sudah terisi. Panggilan baru dimulai setelah Warga sendiri
   menekan tombol panggil.
**Alur alternatif**
2a. Aplikasi telepon tidak dapat dibuka, misalnya pada tablet tanpa
    fitur telepon: aplikasi menampilkan di bawah tombol "Perangkat
    ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon
    lain." beserta nomor 110 berukuran besar. Teks ini hilang saat
    layar ditinggalkan dan tidak muncul ganda.
**Pascakondisi:** aplikasi telepon terbuka dengan nomor 110.
```

## UC-07

```
**UC-07 Menerima notifikasi**
Aktor: Warga, Petugas Polres, Petugas Instansi (termasuk personel
  Polsek)
Prasyarat: pengguna sudah masuk (UC-02). Izin notifikasi diminta
  sekali di setiap perangkat saat pengguna pertama kali tiba di
  halaman awal: aplikasi menampilkan penjelasan dengan tombol
  Lanjutkan, lalu permintaan izin dari sistem perangkat. Jika izin
  ditolak, berlaku alternatif 1d.
**Alur utama**
1. Server mengirim notifikasi saat terjadi peristiwa yang berkaitan
   dengan pengguna. Server yang menentukan peristiwa dan
   penerimanya. Perangkat didaftarkan ke server setiap pengguna
   masuk dan setiap aplikasi dibuka; jika gagal, tidak ada pesan.
2. Aplikasi menampilkan notifikasi di perangkat, termasuk saat
   aplikasi sedang dibuka, dan notifikasi itu juga tersimpan di
   daftar Notifikasi. Daftar diambil dari server setiap tab
   Notifikasi dibuka atau layar ditarik ke bawah, yang terbaru di
   atas. Setiap entri berisi judul, isi, dan waktu, misalnya "17 Nov
   2026 · 10.02 WIB".
3. Pengguna mengetuk notifikasi, baik di perangkat maupun di daftar
   Notifikasi.
4. Aplikasi membuka detail yang terkait: Warga ke detail laporan;
   Petugas Polres dan Petugas Instansi ke detail kejadian; personel
   Polsek yang penugasannya ditarik ke layar Penugasan Ditarik.
**Alur alternatif**
1a. Untuk Warga: notifikasi dikirim setiap status kejadiannya
    berubah, termasuk permintaan konfirmasi saat Pemadaman Selesai.
    Semua pelapor, termasuk pelapor laporan ganda, menerima satu
    notifikasi untuk setiap perubahan.
1b. Untuk Petugas Polres: notifikasi dikirim saat ditugaskan oleh
    Admin Polres.
1c. Untuk Petugas Instansi: notifikasi dikirim saat menerima
    disposisi, saat personel Polsek ditugaskan pada kejadian
    darurat, dan saat penugasan ditarik karena laporan ditolak.
    Notifikasi dan detailnya tidak memiliki tombol tindakan.
1d. Izin notifikasi tidak diberikan: notifikasi tidak muncul di
    perangkat, tetapi daftar Notifikasi tetap dapat dibuka. Di layar
    itu tampil "Notifikasi dimatikan. Aktifkan di pengaturan agar
    Anda tidak ketinggalan kabar." dengan tombol Buka Pengaturan.
2a. Belum ada notifikasi: aplikasi menampilkan "Belum ada
    notifikasi."
2b. Daftar gagal dimuat karena koneksi atau server bermasalah:
    aplikasi menampilkan "Notifikasi tidak dapat dimuat. Periksa
    jaringan lalu tekan Coba Lagi." dengan tombol Coba Lagi.
3a. Notifikasi diketuk saat pengguna belum masuk atau akun lain
    sedang masuk: aplikasi terbuka di layar Masuk atau halaman awal
    akun itu tanpa membuka detail.
*a. Sesi berakhir: aplikasi kembali ke layar Masuk.
**Pascakondisi:** notifikasi tersimpan di daftar Notifikasi, dan
  detail laporan atau kejadian terkait terbuka saat notifikasi
  diketuk.
```

## UC-08

```
**UC-08 Melihat kejadian yang ditugaskan**
Aktor: Petugas Polres, Petugas Instansi (termasuk personel Polsek)
Prasyarat: Petugas sudah masuk.
**Alur utama**
1. Petugas membuka tab Tugas di navigasi bawah. Daftar diambil
   setiap tab dibuka atau layar ditarik ke bawah, tetapi tidak saat
   kembali dari detail.
2. Aplikasi menampilkan daftar kejadian yang ditugaskan atau
   didisposisikan kepada Petugas, lengkap dengan status dan
   prioritas. Server yang menyaring daftar ini. Setiap kartu berisi
   prioritas, status, nomor laporan utama, dan waktu ditugaskan,
   yang terbaru di atas. Satu kejadian tampil sebagai satu kartu,
   dan kejadian yang penugasannya ditarik tetap tampil dengan status
   Ditolak.
3. Petugas memilih satu kejadian.
4. Aplikasi menampilkan detail kejadian: foto, keterangan, lokasi
   beserta ketepatan dan peta kecil, prioritas, status, dan riwayat
   status. Data yang tampil adalah data laporan utama.
5. Petugas dapat menekan Buka peta untuk melihat lokasi laporan
   utama di aplikasi peta sebagai panduan.
**Alur alternatif**
2a. Belum ada tugas: aplikasi menampilkan "Belum ada tugas."
2b. Daftar gagal dimuat: aplikasi menampilkan "Daftar tugas tidak
    dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan
    tombol Coba Lagi.
4a. Petugas Polres yang ditugaskan: detail menampilkan tombol untuk
    memperbarui status penanganan.
4b. Petugas Instansi, termasuk personel Polsek: detail tampil tanpa
    tombol perubahan status atau konfirmasi.
4c. Penugasan personel Polsek ditarik karena laporan ditolak: detail
    menampilkan "Penugasan Anda pada kejadian ini ditarik karena
    laporan ditolak. Anda tidak perlu menuju lokasi." Isi detail dan
    tombol Buka peta tetap tampil.
4d. Detail gagal dimuat: aplikasi menampilkan "Detail kejadian tidak
    dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan
    tombol Coba Lagi.
5a. Tidak ada aplikasi peta: lokasi dibuka di peta web melalui
    peramban. Jika peramban juga gagal, aplikasi menampilkan "Lokasi
    tidak dapat dibuka di aplikasi peta." dan detail tetap tampil.
*a. Sesi berakhir: aplikasi kembali ke layar Masuk.
**Pascakondisi:** detail kejadian tampil beserta lokasinya, dan
  lokasi dapat dibuka di aplikasi peta.
```

## UC-09

```
**UC-09 Memperbarui status penanganan**
Aktor: Petugas Polres
Prasyarat: Petugas Polres sudah masuk (UC-02), ditugaskan pada
  kejadian berstatus Petugas Ditugaskan, dan membuka detail
  kejadiannya.
**Alur utama**
1. Setelah tiba di lokasi, Petugas Polres menekan "Tiba di lokasi ·
   mulai pemadaman". Aplikasi menampilkan dialog "Tandai tiba di
   lokasi?", lalu Petugas menekan "Ya, mulai pemadaman".
2. Aplikasi mengirim status Pemadaman Berlangsung ke server. Selama
   mengirim, tombol tidak dapat ditekan.
3. Server menyimpan status Pemadaman Berlangsung dan memberi tahu
   pelapor. Aplikasi memuat ulang detail, menampilkan "Status
   diperbarui menjadi Pemadaman Berlangsung.", dan tombol berganti
   menjadi "Pemadaman selesai".
4. Setelah pemadaman bersama selesai, Petugas Polres menekan
   "Pemadaman selesai". Aplikasi menampilkan dialog "Nyatakan
   pemadaman selesai?", lalu Petugas menekan "Ya, selesai".
5. Aplikasi mengirim status Pemadaman Selesai ke server.
6. Server menyimpan status Pemadaman Selesai dan meminta konfirmasi
   dari pelapor.
7. Aplikasi menampilkan status terbaru dengan "Menunggu konfirmasi
   pelapor." tanpa tombol lanjutan.
**Alur alternatif**
1a/4a. Petugas menekan Batal pada dialog konfirmasi: dialog tertutup
       tanpa mengirim apa pun, dan status kejadian tidak berubah.
1b. Kejadian sudah berstatus Pemadaman Berlangsung saat detail
    dibuka: tombol yang tampil adalah "Pemadaman selesai", lalu alur
    berlanjut ke langkah 4.
2a/5a. Status sudah diubah pengguna lain: aplikasi menampilkan
       "Status kejadian sudah berubah. Status terbaru ditampilkan."
       dan memuat ulang seluruh detail; tombol mengikuti status
       terbaru. Jika detail gagal dimuat, tampil pesan gagal memuat
       dengan tombol Coba Lagi.
2b/5b. Petugas tidak berwenang: aplikasi menampilkan "Anda tidak
       berwenang mengubah status kejadian ini." dan menyembunyikan
       tombol selama layar terbuka.
2c/5c. Koneksi atau server bermasalah: aplikasi menampilkan "Status
       belum terkirim. Periksa jaringan lalu coba lagi." Status
       tidak berubah sampai berhasil terkirim, dan Petugas dapat
       mencoba lagi.
2d/5d. Sesi berakhir saat mengirim: aplikasi kembali ke layar Masuk,
       dan status kejadian tidak berubah.
**Pascakondisi:** status kejadian menjadi Pemadaman Selesai, dan
  detail kejadian menampilkannya tanpa tombol lanjutan. Bila
  dibatalkan atau gagal terkirim, status kejadian tidak berubah.
```

## UC-10

```
**UC-10 Menyatakan pemadaman selesai**
Aktor: Warga
Prasyarat: Warga sudah masuk (UC-02), dan kejadian miliknya
  berstatus Pemadaman Selesai.
**Alur utama**
1. Warga membuka detail laporan yang berstatus Pemadaman Selesai.
2. Aplikasi menampilkan permintaan konfirmasi dan batas waktunya,
   yaitu 3 hari sejak status Pemadaman Selesai: "Petugas menyatakan
   pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam
   sebelum {batas waktu}. Tanpa konfirmasi, laporan ditutup
   otomatis." Tombol hanya tampil bagi pelapor laporan utama;
   pelapor laporan ganda melihat "Petugas menyatakan pemadaman
   selesai. Menunggu konfirmasi pelapor utama sampai {batas waktu}.
   Tanpa konfirmasi, laporan ditutup otomatis."
3. Warga menekan Nyatakan pemadaman selesai.
4. Aplikasi menampilkan dialog "Nyatakan pemadaman selesai?" dengan
   isi "Laporan akan ditutup dan tidak dapat dibuka kembali."
5. Warga menekan Ya, api sudah padam.
6. Aplikasi mengirim penutupan laporan ke server. Selama menunggu,
   tombol Ya tidak dapat ditekan.
7. Aplikasi memuat ulang detail dan menampilkan status Ditutup
   dengan pesan "Laporan ditutup. Terima kasih atas konfirmasi
   Anda." yang hilang setelah 4 detik. Jika detail gagal dimuat
   ulang, tampil pesan gagal memuat dengan tombol Coba Lagi.
**Alur alternatif**
5a. Warga menekan Batal: dialog ditutup dan status tidak berubah.
6a. Laporan sudah ditutup sebelumnya: aplikasi memuat ulang detail
    dan menampilkan "Laporan ini sudah ditutup. Status terbaru
    ditampilkan."
6b. Penutupan gagal terkirim karena koneksi atau server bermasalah:
    aplikasi menampilkan "Laporan belum ditutup. Periksa jaringan
    lalu coba lagi." Status dan tombol tetap.
6c. Warga tidak berwenang menutup laporan: aplikasi menampilkan
    "Anda tidak berwenang menutup laporan ini." dan menyembunyikan
    tombol selama layar terbuka.
*a. Tidak ada konfirmasi dalam 3 hari: server menutup laporan
    otomatis, dan detail menampilkan status Ditutup dengan "Laporan
    ditutup otomatis karena tidak ada konfirmasi dalam 3 hari."
*b. Api menyala lagi setelah laporan ditutup: Warga membuat laporan
    baru lewat tombol LAPOR.
Sesi berakhir: aplikasi kembali ke layar Masuk.
**Pascakondisi:** kejadian berstatus Ditutup, yaitu status akhir.
```

## UC-11

```
**UC-11 Keluar dari aplikasi**
Aktor: Warga, Petugas Polres, Petugas Instansi
Prasyarat: pengguna sudah masuk (UC-02).
**Alur utama**
1. Pengguna menekan tab Akun di navigasi bawah.
2. Aplikasi mengambil data profil pengguna dari server.
3. Aplikasi menampilkan nama, nomor HP, dan peran. Warga juga
   melihat alamatnya, sedangkan Petugas Instansi melihat instansi
   atau Polseknya.
4. Pengguna menekan Keluar.
5. Aplikasi bertanya "Keluar dari akun?".
6. Pengguna menekan Ya.
7. Aplikasi menghapus sesi dari perangkat dan membuka layar Masuk.
   Draf milik Warga tidak ikut terhapus.
**Alur alternatif**
2a. Profil gagal dimuat: aplikasi menampilkan "Profil tidak dapat
    dimuat. Periksa jaringan lalu tekan Coba Lagi." dengan tombol
    Coba Lagi. Tombol Keluar tetap dapat dipakai.
3a. Pengguna menarik halaman Akun ke bawah: aplikasi mengambil
    profil lagi dari server (kembali ke langkah 2).
6a. Pengguna menekan Tidak: dialog ditutup dan pengguna tetap di
    halaman Akun.
Sesi berakhir saat mengambil profil: aplikasi menghapus sesi dan
    kembali ke layar Masuk dengan pesan "Sesi Anda telah berakhir.
    Silakan masuk kembali."
**Pascakondisi:** sesi terhapus dari perangkat dan pengguna kembali
  ke layar Masuk.
```
