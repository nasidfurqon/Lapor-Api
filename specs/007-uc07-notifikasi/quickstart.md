# Quickstart · Validasi UC-07 Menerima notifikasi

> Panduan menjalankan dan memeriksa UC-07. Kasus uji lengkap diturunkan dari skenario `spec.md` ke `docs/04-testing/BBT-UC-07.md`.

## Prasyarat

- Node dan dependensi proyek (`npm install`) seperti UC sebelumnya; `@capacitor/push-notifications` terpasang (implement) dan `npx cap sync` dijalankan.
- `.env`: `VITE_API_MODE=mock` untuk daftar dan pendaftaran perangkat; `VITE_API_BASE_URL` untuk staging bila tersedia.
- **Push sungguhan:** `android/app/google-services.json` dari proyek Firebase (tim web, P-08; sementara boleh proyek uji peneliti). Berkas ini tidak dikomit sebelum ada kesepakatan.
- Perangkat Android fisik, sebaiknya Android 13+ (dialog izin sistem) dan satu perangkat Android ≤ 12 bila ada.

## Gerbang kualitas

```bash
npm run check
npm run build
npx cap sync android
# FSD: features/push-notifications tidak boleh mengimpor features lain atau pages/widgets
grep -rnE "#features/(login|filter-reports)|#pages/|#widgets/" src/features/push-notifications && echo "PELANGGARAN" || echo "OK"
# entities/notification hanya ke shared
grep -rnE "#(features|pages|widgets)/" src/entities/notification && echo "PELANGGARAN" || echo "OK"
# tidak ada log token
grep -rnE "console\.(log|info|debug).*(token|Token)" src && echo "PERIKSA" || echo "OK"
```

## Skenario validasi (mode mock + Firebase uji)

| No | Langkah | Hasil yang diharapkan | Skenario spec |
|---|---|---|---|
| 1 | Pasang aplikasi baru, masuk sebagai Warga | Beranda tampil dengan penjelasan izin + Lanjutkan; Lanjutkan → dialog izin sistem | US6-5 |
| 2 | Keluar lalu masuk lagi / buka ulang aplikasi | Penjelasan izin tidak muncul lagi | US6-6 |
| 3 | Navigasi bawah Warga | Tepat 3 tab: Beranda, Laporan, Notifikasi | US5-1 |
| 4 | Masuk sebagai Petugas Polres dan Petugas Instansi | Daftar Tugas + navigasi bawah Tugas, Notifikasi | US5-10 |
| 5 | Tab Notifikasi (mock `normal`) | Entri judul + isi + waktu `17 Nov 2026 · 10.02 WIB`, terbaru di atas, tanpa tanda dibaca | US5-2, US5-6, US5-11, US5-13 |
| 6 | Mock `kosong` / `galat` / `lambat` / mode pesawat | "Belum ada notifikasi." / pesan 2b + Coba Lagi | US8 |
| 7 | Tolak izin, buka layar Notifikasi | Kotak Info Peringatan + Buka Pengaturan; daftar tetap tampil; Buka Pengaturan membuka pengaturan aplikasi | US6-1, US6-7, US6-8 |
| 8 | Log API tiruan setelah masuk / buka ulang | `POST /devices` tercatat, juga saat izin ditolak | US7-1 – US7-3 |
| 9 | Kirim pesan uji Firebase (muatan `contracts/push-payload.md`) saat aplikasi di layar belakang, lalu di layar depan | Notifikasi tampil di perangkat pada keduanya; daftar terbuka tidak berubah sampai ditarik | US1-1, US1-13, US1-14 |
| 10 | Ketuk notifikasi Warga (aplikasi hidup, lalu aplikasi ditutup paksa) | Detail Laporan `report_no` terbuka pada keduanya | US1-3, R-06 |
| 11 | Ketuk notifikasi Petugas (penugasan, disposisi, penarikan) | Daftar Tugas terbuka (sebelum UC-08) | US3-5, US4-11 |
| 12 | Keluar, lalu ketuk notifikasi lama; atau masuk akun lain lalu ketuk | Layar Masuk / beranda akun yang masuk; tanpa detail; setelah masuk → beranda | US9-2 – US9-4 |
| 13 | Mock `401` | Layar Masuk + "Sesi Anda telah berakhir. Silakan masuk kembali." | US9-1 |
| 14 | Hapus `google-services.json`, bangun ulang | Aplikasi tetap dapat dipakai, tanpa pesan galat pendaftaran | US7-5, R-05 |

Skenario 1a–1c lengkap (siapa menerima apa, T-09/T-10) bergantung pada API sungguhan; dengan pesan uji Firebase yang diuji adalah tampilan dan tujuan ketukan.
