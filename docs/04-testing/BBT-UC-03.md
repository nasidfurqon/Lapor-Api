# Black Box Testing · UC-03 Mengirim laporan karhutla

> **DRAF kasus uji** disusun agen pada 2026-12-01 dari skenario penerimaan `specs/003-uc03-kirim-laporan/spec.md` (53 skenario → 53 kasus uji; satu baris = satu skenario US-x.n). Kolom kriteria, kondisi awal, langkah, dan hasil yang diharapkan disalin dari spec; teknik dan data uji adalah usulan agen dan boleh diubah peneliti.
> **Diisi peneliti:** identitas uji di bawah, kolom *Hasil aktual*, *Bukti*, *Status*, dan rekap. Agen tidak mengisi hasil uji.

- **Penguji:** peneliti · **Tanggal:** · **Perangkat / Android:** · **Build / komit:**
- **Lingkungan API:** mock / staging tim web · **Kondisi jaringan:**
- **Panduan menjalankan:** `specs/003-uc03-kirim-laporan/quickstart.md`

| Kode | Kriteria penerimaan (spec.md) | Teknik | Kondisi awal | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual | Bukti | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-03-01 | US1-1 (langkah 3–4; FR-05) | EP | Warga sudah masuk dan berada di Beranda Warga | Warga menekan tombol LAPOR | — | kamera perangkat terbuka |  |  |  |
| TC-03-02 | US1-2 (langkah 4; FR-05; clarify 2026-11-30) | EP | kamera terbuka | Warga memotret titik api | — | pratinjau foto tampil dengan pilihan Ulangi dan Lanjutkan |  |  |  |
| TC-03-03 | US1-3 (langkah 4; clarify 2026-11-30) | ST | pratinjau foto tampil | Warga menekan Ulangi lalu memotret lagi | — | pratinjau menampilkan foto baru, bukan foto lama |  |  |  |
| TC-03-04 | US1-4 (langkah 4; clarify 2026-11-30) | EP | pratinjau foto tampil | Warga menekan Lanjutkan | — | layar Isi Laporan terbuka dengan foto tersebut sebagai satu-satunya foto laporan |  |  |  |
| TC-03-05 | US1-5 (langkah 5; FR-06, BR-01) | EP | GPS perangkat aktif | laporan dibuat | — | koordinat, akurasi, dan waktu terisi otomatis dan Warga tidak diminta mengisi lokasi secara manual |  |  |  |
| TC-03-06 | US1-6 (langkah 6; FR-07, BR-01) | EP | layar Isi Laporan terbuka | Warga memeriksa isian | — | tidak ada pilihan kategori kejadian |  |  |  |
| TC-03-07 | US1-7 (langkah 6–9; FR-07) | EP | foto ada, lokasi terisi, dan keterangan kosong | Warga menekan Kirim Laporan | — | laporan terkirim (keterangan bersifat opsional) |  |  |  |
| TC-03-08 | US1-8 (langkah 7–11; FR-09; kriteria penerimaan UC-03) | EP | laporan lengkap di dalam Kabupaten Sekadau dan bukan laporan ganda | Warga menekan Kirim Laporan | — | layar Laporan Terkirim tampil dengan nomor laporan dan status Diterima |  |  |  |
| TC-03-09 | US1-9 (langkah 9; FR-09, BR-01) | EP | laporan tersimpan | data yang diterima API diperiksa (log API tiruan) | — | kiriman memuat foto, koordinat, akurasi, waktu, keterangan, dan nomor unik perangkat |  |  |  |
| TC-03-10 | US1-10 (langkah 9; NFR-05) | EP | foto asli memuat EXIF lokasi | foto yang diterima API diperiksa | — | ukuran berkasnya lebih kecil dari foto asli dan EXIF lokasinya masih ada |  |  |  |
| TC-03-11 | US2-1 (langkah 8; kondisi batas, diterima) | BVA | foto ada dan keterangan **tepat 300 karakter** | Warga menekan Kirim Laporan | 300 karakter | laporan dikirim ke API |  |  |  |
| TC-03-12 | US2-2 (8a; kondisi batas, ditolak) | BVA | foto ada dan keterangan **301 karakter** | Warga menekan Kirim Laporan | 301 karakter | isian keterangan ditandai "Keterangan paling banyak 300 karakter." dan laporan tidak dikirim |  |  |  |
| TC-03-13 | US2-3 (langkah 8; di bawah batas) | BVA | foto ada dan keterangan 299 karakter | Warga menekan Kirim Laporan | 299 karakter | laporan dikirim |  |  |  |
| TC-03-14 | US2-4 (8a pengaman; clarify 2026-11-30) | ST | layar Isi Laporan dibuka melalui alur apa pun (termasuk setelah Ulangi) | Warga memeriksa layar | — | foto selalu ada, sehingga pesan "foto belum ada" tidak dapat dipicu dari antarmuka |  |  |  |
| TC-03-15 | US2-5 (8a) | BVA | keterangan 301 karakter | pesan 8a tampil | 301 karakter | foto, lokasi, dan keterangan yang sudah diketik tetap ada |  |  |  |
| TC-03-16 | US2-6 (8a) | EP | kondisi 8a terjadi | log API tiruan diperiksa | — | tidak ada kiriman laporan |  |  |  |
| TC-03-17 | US2-7 (langkah 6; clarify 2026-11-30) | BVA | keterangan berisi 300 karakter | Warga mengetik satu karakter lagi | 300 karakter | karakter ke-301 tetap masuk dan penghitung menampilkan "301/300" |  |  |  |
| TC-03-18 | US2-8 (langkah 6; spasi dihitung, kondisi batas) | BVA | keterangan terdiri atas 298 huruf diapit satu spasi di awal dan satu di akhir (total 300) | Warga menekan Kirim Laporan | — | laporan dikirim; dengan dua spasi di akhir (total 301), 8a tampil |  |  |  |
| TC-03-19 | US2b-1 (4b) | EP | kamera terbuka dan belum ada foto | Warga membatalkan kamera | — | Beranda Warga tampil dan tidak ada laporan yang dibuat |  |  |  |
| TC-03-20 | US2b-2 (6a) | ST | layar Isi Laporan terbuka | Warga menekan kembali | — | konfirmasi "Batalkan laporan?" tampil |  |  |  |
| TC-03-21 | US2b-3 (6a) | EP | konfirmasi tampil | Warga menyetujui pembatalan | — | Beranda Warga tampil, isian dibuang, dan tidak ada kiriman ke API maupun draf |  |  |  |
| TC-03-22 | US2b-4 (6a) | EP | konfirmasi tampil | Warga menolak pembatalan | — | Warga tetap di layar Isi Laporan dan foto, lokasi, serta keterangan tetap ada |  |  |  |
| TC-03-23 | US3-1 (10a; FR-10) | EP | lokasi laporan di luar Kabupaten Sekadau | Warga menekan Kirim Laporan | — | layar Di Luar Wilayah tampil dengan "Lokasi Anda di luar Kabupaten Sekadau. Laporan tidak dapat diproses. Hubungi Call Center 110.", tombol Telepon 110, dan tombol Kembali ke Beranda |  |  |  |
| TC-03-24 | US3-2 (10a; BR-02) | EP | layar Di Luar Wilayah tampil | daftar laporan Warga di API diperiksa | — | laporan tersebut tidak ada (tidak tersimpan) |  |  |  |
| TC-03-25 | US3-3 (10a; UC-06, FR-16) | EP | layar Di Luar Wilayah tampil | Warga menekan tombol Telepon 110 | — | aplikasi panggilan perangkat terbuka dengan nomor 110 |  |  |  |
| TC-03-26 | US3-4 (10a) | EP | layar Di Luar Wilayah tampil | Warga memeriksa layar | — | tidak ada nomor laporan yang ditampilkan |  |  |  |
| TC-03-27 | US3-5 (10a; clarify 2026-11-30) | ST | layar Di Luar Wilayah tampil | Warga menekan Kembali ke Beranda lalu LAPOR lagi | — | foto dan keterangan sebelumnya tidak muncul (isian sudah dibuang) dan tidak ada draf |  |  |  |
| TC-03-28 | US4-1 (10b; FR-11; kriteria penerimaan UC-03) | BVA | ada kejadian terbuka dan lokasi laporan baru berjarak ≤ 50 m dari laporan utamanya | Warga menekan Kirim Laporan | 50 m | layar Laporan Ganda tampil dengan "Kejadian ini sudah dilaporkan. Laporan Anda digabungkan dengan laporan utama.", nomor laporan Warga, nomor laporan utama, status kejadian yang diikuti, dan tombol Kembali ke Beranda |  |  |  |
| TC-03-29 | US4-2 (10b; BR-04 "paling jauh 50 meter") | BVA | jarak tepat 50 m dari laporan utama kejadian terbuka (kondisi batas, ditentukan API) | laporan dikirim | 50 m | hasilnya laporan ganda seperti skenario 1 (TC-03-28) |  |  |  |
| TC-03-30 | US4-3 (langkah 10–11; BR-04) | BVA | jarak lebih dari 50 m (misalnya 51 m) dari laporan utama | laporan dikirim | 50 m; 51 m | layar Laporan Terkirim tampil seperti US1 skenario 8 (TC-03-08), bukan Laporan Ganda |  |  |  |
| TC-03-31 | US4-4 (10b; BR-04 "statusnya mengikuti laporan utama") | EP | kejadian terbuka berstatus selain Diterima (misalnya Verified) | laporan ganda dikirim | — | status yang ditampilkan adalah status kejadian tersebut, bukan Diterima |  |  |  |
| TC-03-32 | US4-5 (10b; clarify 2026-11-30) | EP | layar Laporan Ganda tampil | Warga memeriksa layar | — | nomor laporan Warga berbeda dari nomor laporan utama |  |  |  |
| TC-03-33 | US5-1 (4a; NFR-07) | EP | izin kamera dan lokasi belum pernah diberikan | Warga menekan LAPOR | — | layar Izin Kamera dan Lokasi menampilkan "Lapor Api memerlukan kamera untuk memotret titik api dan lokasi untuk menandai tempat kejadian." dan tombol Lanjutkan, sebelum permintaan izin sistem muncul |  |  |  |
| TC-03-34 | US5-2 (4a lalu langkah 4) | ST | penjelasan tampil | Warga menekan Lanjutkan lalu memberi izin kamera dan lokasi | — | kamera terbuka seperti alur utama langkah 4 |  |  |  |
| TC-03-35 | US5-3 (4a) | EP | permintaan izin muncul | Warga menolak izin kamera (izin lokasi diberikan) | — | layar Izin Kamera dan Lokasi menampilkan "Izin kamera dan lokasi diperlukan untuk membuat laporan. Aktifkan lewat Pengaturan > Aplikasi > Lapor Api > Izin." dengan tombol Buka Pengaturan dan Kembali, dan kamera tidak terbuka |  |  |  |
| TC-03-36 | US5-4 (4a) | EP | permintaan izin muncul | Warga memberi izin kamera tetapi menolak izin lokasi | — | hasilnya sama dengan skenario 3 (TC-03-35) |  |  |  |
| TC-03-37 | US5-5 (4a) | ST | pesan penolakan tampil | Warga menekan Kembali | — | Beranda Warga tampil dan tidak ada laporan yang dibuat |  |  |  |
| TC-03-38 | US5-6 (4a) | EP | pesan penolakan tampil | Warga menekan Buka Pengaturan | — | halaman pengaturan izin aplikasi Lapor Api di perangkat terbuka |  |  |  |
| TC-03-39 | US5-7 (4a) | EP | izin sudah ditolak permanen ("jangan tanya lagi") | Warga menekan LAPOR | jangan tanya lagi | permintaan izin sistem tidak muncul dan pesan penolakan langsung tampil |  |  |  |
| TC-03-40 | US5-8 (NFR-07 "saat pertama kali dibutuhkan") | EP | izin kamera dan lokasi sudah diberikan sebelumnya | Warga menekan LAPOR | — | layar Izin Kamera dan Lokasi tidak tampil dan kamera langsung terbuka |  |  |  |
| TC-03-41 | US6-1 (5a) | EP | layanan lokasi perangkat mati | layar Isi Laporan terbuka | — | aplikasi menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi." dengan tombol Coba Lagi |  |  |  |
| TC-03-42 | US6-2 (5a lalu langkah 5) | ST | pesan 5a tampil | Warga mengaktifkan GPS lalu menekan Coba Lagi | — | "Mencari lokasi…" tampil, lalu koordinat dan akurasi terisi seperti langkah 5 |  |  |  |
| TC-03-43 | US6-3 (5a; kondisi batas waktu) | BVA | layanan lokasi aktif tetapi lokasi tidak didapat | 30 detik berlalu sejak pencarian dimulai | — | pesan 5a tampil; sebelum 30 detik pesan 5a belum tampil dan "Mencari lokasi…" masih tampil |  |  |  |
| TC-03-44 | US6-4 (rincian 8a; tidak ada kiriman di log API tiruan) | EP | lokasi belum didapat (sedang mencari atau 5a) | Warga menekan Kirim Laporan | — | laporan tidak dikirim dan pesan 5a tampil |  |  |  |
| TC-03-45 | US6-5 (langkah 5; waktu lapor = waktu foto) | EP | foto diambil pada pukul T dan lokasi baru didapat beberapa detik kemudian | kiriman di API tiruan diperiksa | — | waktu lapor sama dengan T |  |  |  |
| TC-03-46 | US6-6 (langkah 5; tanpa ambang akurasi) | EP | akurasi lokasi rendah (misalnya ±200 m) | Warga menekan Kirim Laporan | 200 m | laporan tetap dikirim dengan nilai akurasi tersebut, tanpa pesan peringatan |  |  |  |
| TC-03-47 | US7-1 (9a) | EP | foto dan keterangan valid dan perangkat tanpa jaringan | Warga menekan Kirim Laporan | — | alur UC-04 dimulai dan layar Laporan Terkirim, Di Luar Wilayah, maupun Laporan Ganda tidak tampil |  |  |  |
| TC-03-48 | US7-2 (9a; clarify 2026-11-30) | BVA | perangkat terhubung ke jaringan tetapi API tidak dapat dijangkau atau tidak menjawab sampai batas waktu habis | Warga menekan Kirim Laporan | — | alur UC-04 dimulai seperti skenario 1 (TC-03-47) |  |  |  |
| TC-03-49 | US7-3 (9a; FR-13) | BVA | API tiruan diatur menyimpan laporan tetapi jawabannya tidak sampai sebelum batas waktu habis | draf yang terbentuk dikirim ulang lewat UC-04 | — | di API hanya ada satu laporan dengan nomor unik perangkat tersebut |  |  |  |
| TC-03-50 | US8-1 (10c) | EP | API tiruan diatur menolak kiriman dengan galat validasi (misalnya berkas bukan gambar) | Warga menekan Kirim Laporan | — | aplikasi menampilkan "Gagal mengirim laporan, coba lagi", Warga tetap di layar Isi Laporan, dan foto, lokasi, serta keterangan tetap ada |  |  |  |
| TC-03-51 | US8-2 (10c) | EP | API tiruan diatur menjawab galat server | Warga menekan Kirim Laporan | — | hasilnya sama dengan skenario 1 (TC-03-50) dan tidak ada draf yang dibuat |  |  |  |
| TC-03-52 | US8-3 (10c lalu langkah 7–11) | EP | pesan 10c tampil | Warga menekan Kirim Laporan lagi dan API kini menyimpan laporan | — | layar Laporan Terkirim tampil seperti US1 skenario 8 (TC-03-08) |  |  |  |
| TC-03-53 | US8-4 (\*a; UC-02) | EP | sesi Warga kedaluwarsa | Warga menekan Kirim Laporan dan API menjawab 401 | — | layar Masuk terbuka dengan pesan "Sesi Anda telah berakhir. Silakan masuk kembali." |  |  |  |

Teknik: EP = *equivalence partitioning*, BVA = *boundary value analysis*, DT = *decision table*, ST = *state transition*.

*Penyuntingan 2026-12-13:* rujukan langkah di kolom kriteria dan isi baris mengikuti penomoran baru UC-03 (langkah 1–9 → 3–11; 2a → 4a, 2b → 4b, 3a → 5a, 4a → 6a, 6a → 8a, 7a → 9a, 8a/8b/8c → 10a/10b/10c). Nomor US dan isi kasus uji tidak berubah.

**Rekap:** lulus x / 53. **Kasus gagal:** ditangani lewat spec-anchored loop (catat nomor clarify atau perbaikan kode), lalu diuji ulang.
