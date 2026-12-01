# Black Box Testing · UC-07 Menerima notifikasi

> Kasus uji disusun agen pada 2026-12-01 dari skenario penerimaan `specs/007-uc07-notifikasi/spec.md` (satu baris = satu skenario US-x.n) dan `quickstart.md` No 1 – 14.
> **Hasil:** peneliti menyatakan pengujian **lulus** pada 2026-12-01 ("okee sudah saya test. loloskan saja"; "sudah saya test", setelah perbaikan convergence T047). Kolom *Status* diisi agen berdasarkan pernyataan itu. Kolom identitas uji dan *Bukti* (tangkapan layar) dilengkapi peneliti.
> **Batas pengujian:** API tim web belum tersambung. Daftar Notifikasi, pendaftaran perangkat, dan 401 diuji dengan API tiruan (`VITE_API_MODE=mock`); notifikasi push diuji dengan pesan uji Firebase Console (proyek `lapor-api`, target aplikasi `com.lapor_api.app`) memakai data `specs/007-uc07-notifikasi/contracts/push-payload.md`. Skenario yang bergantung pada penentuan penerima/peristiwa oleh API (T-09, T-10) atau pada layar UC-08/UC-10 dicatat **Tidak diuji** dengan rujukan BBT lanjutan.

- **Penguji:** peneliti · **Tanggal:** 2026-12-01 · **Perangkat / Android:** · **Build / komit:**
- **Lingkungan API:** mock (daftar, `POST /devices`, 401) + Firebase Console (push) · **Kondisi jaringan:** daring; mode pesawat untuk 2b dan US7-5
- **Akun tiruan** (kata sandi `sandi1234`): Warga `081200000101`, Warga kedua `081200000105`, Petugas Polres `081200000102`, Petugas Instansi `081200000103`
- **Panduan menjalankan:** `specs/007-uc07-notifikasi/quickstart.md`

| Kode | Kriteria penerimaan (spec.md) | Teknik | Kondisi awal | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual | Bukti | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-07-01 | US1-1 (langkah 1–2; 1a; FR-17) | EP | Warga masuk, izin diberikan, aplikasi di layar belakang | kirim pesan uji Firebase | `jenis=status_berubah`, `report_no=LA-0102`, `recipient_id=mock-user-081200000101` | notifikasi tampil di perangkat | sesuai |  | Lulus |
| TC-07-02 | US1-2 (langkah 2) | EP | Warga masuk | buka tab Notifikasi | mock `normal` | notifikasi status Warga ada di daftar | sesuai |  | Lulus |
| TC-07-03 | US1-3 (langkah 3–4; kriteria penerimaan UC-07) | EP | notifikasi TC-07-01 tampil | ketuk notifikasi di perangkat | `report_no=LA-0102` | Detail Laporan `LA-0102` terbuka | sesuai |  | Lulus |
| TC-07-04 | US1-3 saat aplikasi ditutup paksa (R-06) | ST | aplikasi ditutup dari daftar aplikasi terbaru | ketuk notifikasi | sama TC-07-01 | aplikasi terbuka langsung ke Detail Laporan `LA-0102` (tidak ke layar Masuk) | sesuai |  | Lulus |
| TC-07-05 | US1-4 (langkah 3–4) | EP | daftar Notifikasi tampil | ketuk entri `LA-0102` | mock `normal` | Detail Laporan `LA-0102` terbuka | sesuai |  | Lulus |
| TC-07-06 | US1-5 (tujuan tidak tertukar) | BVA | dua notifikasi untuk dua laporan berbeda | ketuk notifikasi kedua, kembali, ketuk yang pertama | `LA-0102`, `LA-0105` | masing-masing membuka detail laporannya sendiri | sesuai |  | Lulus |
| TC-07-07 | US1-6 (alur status penuh; 5 notifikasi) | BVA | — | — | — | — | — | — | Tidak diuji (peristiwa dikirim API tim web; BBT integrasi) |
| TC-07-08 | US1-7 (status akhir Ditolak) | EP | daftar Notifikasi Warga | ketuk entri `LA-0107` | mock `normal` | Detail Laporan dengan Kotak Info alasan penolakan (UC-05 5a) | sesuai |  | Lulus |
| TC-07-09 | US1-8 (hanya penerima) | EP | — | — | — | — | — | — | Tidak diuji (penerima ditentukan API; BBT integrasi) |
| TC-07-10 | US1-9 (pelapor laporan ganda; T-10) | EP | — | — | — | — | — | — | Tidak diuji (API; BBT integrasi) |
| TC-07-11 | US1-10 (>1 laporan per kejadian; T-10) | BVA | — | — | — | — | — | — | Tidak diuji (API; BBT integrasi) |
| TC-07-12 | US1-11 (Ditutup otomatis; BR-16) | EP | — | — | — | — | — | — | Tidak diuji (API; BBT integrasi) |
| TC-07-13 | US1-12 (status awal Diterima tidak dinotifikasi) | BVA | — | — | — | — | — | — | Tidak diuji (API; BBT integrasi) |
| TC-07-14 | US1-13 (layar depan; T-07; R-02) | ST | Warga di layar Riwayat Laporan, izin diberikan | kirim pesan uji, lalu ketuk | sama TC-07-01 | notifikasi tampil saat aplikasi terbuka; ketuk → Detail Laporan | sesuai |  | Lulus |
| TC-07-15 | US1-14 (daftar terbuka tidak dimuat ulang) | ST | layar Notifikasi terbuka | kirim pesan uji; lalu tarik daftar ke bawah | pesan uji | daftar tidak berubah saat notifikasi tiba; tarik → permintaan `GET /notifications` baru | sesuai |  | Lulus |
| TC-07-16 | US2-1 (permintaan konfirmasi; FR-17) | EP | Warga masuk | kirim pesan uji Pemadaman Selesai; buka daftar | `report_no=LA-0105`; mock `normal` | notifikasi tampil dan ada di daftar | sesuai |  | Lulus |
| TC-07-17 | US2-2 (ketuk → detail Pemadaman Selesai) | EP | notifikasi TC-07-16 | ketuk | `LA-0105` | Detail Laporan `LA-0105` berstatus Pemadaman Selesai; bagian konfirmasi diuji di BBT UC-10 | sesuai |  | Lulus |
| TC-07-18 | US3-1 (1b; FR-19) | EP | Petugas Polres masuk, izin diberikan | kirim pesan uji; buka daftar | `jenis=penugasan_polres`, `recipient_id=mock-user-081200000102` | notifikasi tampil dan ada di daftar Notifikasi Petugas (P0) | sesuai |  | Lulus |
| TC-07-19 | US3-2 (ketuk → P2) | EP | — | — | — | — | — | — | Tidak diuji (layar UC-08; BBT UC-08). Perilaku sementara diuji TC-07-22 |
| TC-07-20 | US3-3 (tujuan tidak tertukar, P2) | BVA | — | — | — | — | — | — | Tidak diuji (layar UC-08; BBT UC-08) |
| TC-07-21 | US3-4 (hanya Petugas yang ditugaskan) | EP | — | — | — | — | — | — | Tidak diuji (penerima ditentukan API; BBT integrasi) |
| TC-07-22 | US3-5 (sebelum UC-08 → Daftar Tugas; DT-1) | EP | notifikasi TC-07-18 | ketuk di perangkat dan di daftar | sama TC-07-18 | Daftar Tugas terbuka | sesuai |  | Lulus |
| TC-07-23 | US4-1 (1c disposisi; FR-18 b) | EP | Petugas Instansi masuk | kirim pesan uji; buka daftar | `jenis=disposisi`, `recipient_id=mock-user-081200000103` | notifikasi tampil dan ada di daftar | sesuai |  | Lulus |
| TC-07-24 | US4-2 (1c penugasan personel Polsek; FR-18 a) | EP | Petugas Instansi masuk | kirim pesan uji; buka daftar | `jenis=penugasan_polsek` | notifikasi tampil dan ada di daftar | sesuai |  | Lulus |
| TC-07-25 | US4-3 (1c penarikan; FR-18 c) | EP | Petugas Instansi masuk | kirim pesan uji; buka daftar | `jenis=penarikan` | notifikasi tampil dan ada di daftar | sesuai |  | Lulus |
| TC-07-26 | US4-4 (ketuk disposisi → P2i) | EP | — | — | — | — | — | — | Tidak diuji (layar UC-08; BBT UC-08) |
| TC-07-27 | US4-5 (tanpa tombol aksi; FR-008) | EP | notifikasi TC-07-23 – 25 tampil | periksa notifikasi di perangkat dan entri daftar | ketiga jenis | tidak ada tombol aksi; satu-satunya interaksi mengetuk | sesuai |  | Lulus |
| TC-07-28 | US4-6 (detail tanpa tombol ubah status) | EP | — | — | — | — | — | — | Tidak diuji (layar UC-08; BBT UC-08) |
| TC-07-29 | US4-7 (penarikan → P2t) | EP | — | — | — | — | — | — | Tidak diuji (layar UC-08; BBT UC-08). Perilaku sementara diuji TC-07-32 |
| TC-07-30 | US4-8 (penugasan Polsek → P2i) | EP | — | — | — | — | — | — | Tidak diuji (layar UC-08; BBT UC-08) |
| TC-07-31 | US4-9, US4-10 (penerima 1c; T-09) | DT | — | — | — | — | — | — | Tidak diuji (penerima ditentukan API; BBT integrasi) |
| TC-07-32 | US4-11 (sebelum UC-08 → Daftar Tugas; DT-1) | EP | notifikasi TC-07-23 – 25 | ketuk masing-masing di perangkat dan di daftar | ketiga jenis | Daftar Tugas terbuka | sesuai |  | Lulus |
| TC-07-33 | US5-1 (navigasi Warga; FR-003) | EP | Warga di Beranda | periksa navigasi bawah; tekan Notifikasi | — | tepat 3 tab Beranda, Laporan, Notifikasi; layar Notifikasi (S11) terbuka | sesuai |  | Lulus |
| TC-07-34 | US5-2 (lebih dari satu entri) | BVA | Warga masuk | buka tab Notifikasi | mock `normal` (3 entri) | ketiga entri ada di daftar | sesuai |  | Lulus |
| TC-07-35 | US5-3 (tepat satu entri) | BVA | Petugas Polres masuk | buka tab Notifikasi | mock `normal` (1 entri) | tepat 1 entri | sesuai |  | Lulus |
| TC-07-36 | US5-4 (P0 hanya milik akun) | EP | Petugas Polres, lalu Petugas Instansi | buka tab Notifikasi | mock `normal` | layar P0 berisi notifikasi peran masing-masing saja | sesuai |  | Lulus |
| TC-07-37 | US5-5 (perangkat bersama) | EP | Warga A keluar, Warga B masuk | buka tab Notifikasi | `081200000101` → `081200000105` | daftar B tidak memuat entri milik A | sesuai |  | Lulus |
| TC-07-38 | US5-6 (terbaru di atas; FR-003a) | BVA | Warga masuk | buka tab Notifikasi | mock: 2, 5, 30 jam lalu | urutan LA-0102, LA-0105, LA-0107 (terbaru di atas) | sesuai |  | Lulus |
| TC-07-39 | US5-7 (tarik-untuk-segarkan) | ST | daftar terbuka | tarik daftar ke bawah | — | permintaan `GET /notifications` baru; daftar dimuat ulang | sesuai |  | Lulus |
| TC-07-40 | US5-8 (dibuka lagi → dimuat ulang; T047) | ST | daftar terbuka | ketuk entri, lalu Kembali | — | layar Notifikasi memuat ulang daftar dari API | sesuai |  | Lulus |
| TC-07-41 | US5-9 (daftar dari API walau push tidak tampil) | EP | izin notifikasi ditolak | buka tab Notifikasi | mock `normal` | entri tetap ada | sesuai |  | Lulus |
| TC-07-42 | US5-10 (navigasi Petugas; T-12) | EP | Petugas Polres dan Petugas Instansi di Daftar Tugas | periksa navigasi; tekan Notifikasi, lalu Tugas | — | tepat 2 tab Tugas (aktif), Notifikasi; tanpa Akun; P0 terbuka; Tugas kembali ke Daftar Tugas | sesuai |  | Lulus |
| TC-07-43 | US5-11 (judul + isi + waktu; T-01) | EP | Warga | kirim pesan uji; buka daftar | pesan uji / mock | judul dan isi sama persis dengan data; waktu berformat `17 Nov 2026 · 10.02 WIB` | sesuai |  | Lulus |
| TC-07-44 | US5-12 (seluruh entri dapat diketuk) | EP | daftar Warga | ketuk judul, isi, dan waktu bergantian | `LA-0102` | Detail Laporan `LA-0102` terbuka pada ketiganya | sesuai |  | Lulus |
| TC-07-45 | US5-13 (tanpa tanda dibaca; T-04) | EP | daftar dengan entri yang sudah dan belum diketuk | periksa entri dan tab | — | gaya entri sama; tab tanpa lencana angka | sesuai |  | Lulus |
| TC-07-46 | US6-1 (1d daftar tetap dapat dibuka) | EP | Warga, izin ditolak | buka tab Notifikasi | mock `normal` | daftar terbuka dan berisi entri | sesuai |  | Lulus |
| TC-07-47 | US6-2 (ketuk entri saat izin ditolak) | EP | TC-07-46 | ketuk entri | `LA-0102` | Detail Laporan terbuka | sesuai |  | Lulus |
| TC-07-48 | US6-3 (1d untuk Petugas) | EP | Petugas Polres dan Petugas Instansi, izin ditolak | buka tab Notifikasi | mock `normal` | daftar dapat dilihat | sesuai |  | Lulus |
| TC-07-49 | US6-4 (fitur lain tidak terhalang) | EP | izin ditolak | pakai Beranda, Laporan / Tugas | — | semua fitur berjalan | sesuai |  | Lulus |
| TC-07-50 | US6-5 (penjelasan izin sekali; Android 13+) | ST | aplikasi baru dipasang, Warga masuk | Beranda tampil; tekan Lanjutkan | — | "Izinkan notifikasi agar Anda segera tahu perkembangan laporan dan penugasan." + Lanjutkan; lalu dialog izin sistem | sesuai |  | Lulus |
| TC-07-51 | US6-6 (tidak muncul lagi) | BVA | dialog izin sudah dijawab | kembali ke Beranda; tutup-buka aplikasi; keluar-masuk akun lain | — | penjelasan dan dialog izin tidak muncul lagi | sesuai |  | Lulus |
| TC-07-52 | US6-7 (Kotak Info 1d) | EP | izin ditolak | buka tab Notifikasi | — | Kotak Info Peringatan "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." + Buka Pengaturan di atas daftar | sesuai |  | Lulus |
| TC-07-53 | US6-8 (Buka Pengaturan) | EP | Kotak Info TC-07-52 | tekan Buka Pengaturan | — | pengaturan aplikasi Lapor Api terbuka | sesuai |  | Lulus |
| TC-07-54 | US6-9 (Kotak Info mengikuti izin) | ST | izin diberikan, lalu dimatikan di pengaturan | buka tab Notifikasi sebelum dan sesudah | — | sebelum: tanpa Kotak Info; sesudah: Kotak Info tampil | sesuai |  | Lulus |
| TC-07-55 | US7-1 (daftar perangkat saat masuk) | EP | Warga belum masuk | masuk | Console `[mock] POST /devices` | pendaftaran tercatat | sesuai |  | Lulus |
| TC-07-56 | US7-2 (daftar saat aplikasi dibuka) | EP | sesi tersimpan | tutup lalu buka aplikasi | Console | pendaftaran tercatat lagi | sesuai |  | Lulus |
| TC-07-57 | US7-3 (apa pun izinnya) | EP | izin ditolak | masuk; lalu aktifkan izin; kirim pesan uji | Console + pesan uji | pendaftaran tetap tercatat; setelah izin aktif notifikasi tampil | sesuai |  | Lulus |
| TC-07-58 | US7-4 (akun masuk terakhir) | EP | — | — | — | — | — | — | Tidak diuji (kaitan perangkat–akun ditentukan API; BBT integrasi) |
| TC-07-59 | US7-5 (gagal tanpa pesan; R-05) | EP | sesi tersimpan; mode pesawat / `mock-perangkat=galat`; build tanpa `google-services.json` | buka aplikasi | — | tanpa pesan galat; aplikasi dapat dipakai; pendaftaran tercatat saat dibuka lagi dengan jaringan | sesuai |  | Lulus |
| TC-07-60 | US8-1 (2a kosong) | BVA | — | buka tab Notifikasi | `mock-notifikasi=kosong` | "Belum ada notifikasi." tanpa entri | sesuai |  | Lulus |
| TC-07-61 | US8-2 (2b mode pesawat) | EP | mode pesawat | buka tab Notifikasi | — | "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi; tanpa entri | sesuai |  | Lulus |
| TC-07-62 | US8-3 (2b galat / batas waktu) | EP | — | buka tab Notifikasi | `mock-notifikasi=galat`, `lambat` | pesan 2b + Coba Lagi (lambat: setelah 15 detik) | sesuai |  | Lulus |
| TC-07-63 | US8-4 (Coba Lagi) | ST | pesan 2b tampil | pulihkan jaringan; tekan Coba Lagi | — | daftar dimuat ulang dan entri tampil | sesuai |  | Lulus |
| TC-07-64 | US8-5 (tanpa entri lama) | ST | daftar 3 entri tampil | mode pesawat; tarik daftar | — | pesan 2b; ketiga entri lama hilang | sesuai |  | Lulus |
| TC-07-65 | US8-6 (1d bersama 2a/2b) | DT | izin ditolak | buka tab Notifikasi | `kosong`, `galat` | Kotak Info 1d tampil bersama "Belum ada notifikasi." / pesan 2b | sesuai |  | Lulus |
| TC-07-66 | US9-1 (\*a 401) | EP | — | buka tab Notifikasi | `mock-notifikasi=401` | layar Masuk + "Sesi Anda telah berakhir. Silakan masuk kembali." | sesuai |  | Lulus |
| TC-07-67 | US9-2 (3a tanpa sesi) | ST | Warga menerima notifikasi lalu keluar | ketuk notifikasi lama | pesan uji Warga | layar Masuk terbuka, bukan Detail Laporan | sesuai |  | Lulus |
| TC-07-68 | US9-3 (setelah masuk → beranda) | ST | TC-07-67 | masuk sebagai Warga | `081200000101` | Beranda Warga terbuka, bukan Detail Laporan | sesuai |  | Lulus |
| TC-07-69 | US9-4 (3a akun lain) | ST | notifikasi Warga masih di perangkat; Petugas Polres masuk | ketuk notifikasi Warga | pesan uji Warga | Daftar Tugas milik Petugas terbuka; Detail Laporan Warga tidak terbuka | sesuai |  | Lulus |

## Rekap

| Jumlah kasus | Lulus | Gagal | Tidak diuji |
|---|---|---|---|
| 69 | 54 | 0 | 15 |

**Tidak diuji (15), dengan rujukan lanjutan:**
- **Butuh API tim web (penerima dan cakupan peristiwa, T-06/T-09/T-10): 9 kasus.** TC-07-07, TC-07-09 s.d. TC-07-13, TC-07-21, TC-07-31 (mencakup US4-9 dan US4-10), dan TC-07-58. Diuji di **BBT integrasi** setelah API tersambung (P-08).
- **Butuh layar UC-08 (P2, P2i, P2t): 6 kasus.** TC-07-19, TC-07-20, TC-07-26, TC-07-28, TC-07-29, TC-07-30. Sampai UC-08 selesai, tujuan ketukan Petugas diuji lewat TC-07-22 dan TC-07-32 (Daftar Tugas, DT-1). Diuji ulang di **BBT UC-08** (spec SC-001).
- Bagian konfirmasi Pemadaman Selesai (TC-07-17) diuji di **BBT UC-10**.

**Verifikasi perangkat (research.md):** R-02 tampil saat aplikasi di layar depan (TC-07-14), R-05 tanpa `google-services.json` (TC-07-59), dan R-06 ketukan saat aplikasi mati (TC-07-04): lulus.

**Regresi UC-02/UC-05 (tasks T045):** masuk/keluar, pemulihan sesi, Riwayat Laporan, dan Beranda (Laporan Terakhir, tombol 110) tetap sama selain tab Notifikasi; lulus. Skenario UC-05 US1-13 ("tepat dua tab") **PERLU TINJAU ULANG** karena navigasi Warga kini tiga tab (plan P-7).

**Keputusan:** **Lulus** untuk cakupan yang dapat diuji tanpa API tim web dan layar UC-08 · tag `BBT-UC-07` (oleh peneliti).
