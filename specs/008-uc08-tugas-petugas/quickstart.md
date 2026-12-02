# Quickstart · Validasi UC-08 Melihat kejadian yang ditugaskan

> Panduan menjalankan dan memeriksa UC-08. Kasus uji lengkap diturunkan dari skenario `spec.md` ke `docs/04-testing/BBT-UC-08.md`. Bentuk data di `contracts/`, aturan di `data-model.md`.

## Prasyarat

- Dependensi proyek (`npm install`); **tidak ada plugin baru** (`@capacitor/app-launcher` sudah terpasang sejak UC-06; kegunaannya diperluas constitution 1.3.0).
- `.env`: `VITE_API_MODE=mock`; `VITE_API_BASE_URL` untuk staging bila tersedia.
- Akun mock (`shared/api/mock/login.ts`): `081200000102` Petugas Polres, `081200000103` Petugas Instansi (Damkar), `081200000104` personel Polsek.
- Perangkat Android fisik dengan aplikasi peta (mis. Google Maps). Untuk 5a: perangkat atau profil uji dengan aplikasi peta dinonaktifkan, lalu juga peramban dinonaktifkan.

## Gerbang kualitas

```bash
npm run check
npm run build
npx cap sync android
# FSD: halaman tidak saling impor
grep -rnE "#pages/" src/pages && echo "PELANGGARAN" || echo "OK"
# features/open-map hanya ke entities/shared
grep -rnE "#(features|pages|widgets)/" src/features/open-map && echo "PELANGGARAN" || echo "OK"
# entities hanya ke shared atau entity lain lewat @x
grep -rnE "#(features|pages|widgets)/" src/entities && echo "PELANGGARAN" || echo "OK"
grep -rnE "#entities/(incident|report|assignment)'" src/entities && echo "PELANGGARAN (pakai @x)" || echo "OK"
# tanpa export *
grep -rn "export \*" src && echo "PELANGGARAN" || echo "OK"
# tanpa log nomor HP / token
grep -rnE "console\.(log|info|debug).*(token|Token|phone|noHp)" src && echo "PERIKSA" || echo "OK"
```

## Skenario validasi (mode mock)

| No | Langkah | Hasil yang diharapkan | Skenario spec |
|---|---|---|---|
| 1 | Masuk `081200000102` | Daftar Tugas: kartu K-0100, K-0106, K-0103, K-0105 dengan lencana prioritas, status, `LA-xxxx`, "Ditugaskan …"; terbaru di atas; tanpa judul/jarak/hitungan | US1-1, US1-10, US1-12, US1-13 |
| 2 | Masuk `081200000103` | Kejadian yang didisposisikan; K-0104 tanpa lencana prioritas; "Ditugaskan" = waktu disposisi | US1-3, US1-7a, US1-14 |
| 3 | Masuk `081200000104` | K-0111 "Diterima" + Darurat; K-0112 "Ditolak"; K-0113 satu kartu dengan waktu 06.10 | US1-4, US1-11, US1-15 |
| 4 | Tab Notifikasi → tab Tugas; tarik daftar ke bawah | Daftar diminta ulang | US8-7, US8-8 |
| 5 | Gulir, buka detail, tekan Kembali | Daftar tidak dimuat ulang, posisi gulir sama | US8-9 |
| 6 | `localStorage["mock-tugas"]` = `kosong` / `gagal` / mode pesawat | "Belum ada tugas." / pesan 2b + Coba Lagi tanpa kartu lama | US8-1 – US8-5 |
| 7 | Ketuk K-0100 (Petugas Polres) | Detail: lencana, `LA-0102`, satu foto tanpa penanda urutan (clarify 2026-12-02), keterangan 300 karakter, tanggal lapor, koordinat + akurasi + peta mini, linimasa; **tanpa** tombol ubah status | US2-1, US2-6, US2-9, US5-3 |
| 8 | Ketuk K-0105 | Hanya foto/keterangan/lokasi laporan utama `LA-0012` (keterangan "Asap tebal") | US2-8 |
| 9 | Ketuk K-0103 dan K-0111 | Linimasa penuh sampai Ditutup tanpa tahap redup / satu entri Diterima | US2-3, US2-4, US2-12 |
| 10 | Akun Damkar dan personel Polsek: buka detail setiap status | Tidak pernah ada tombol ubah status atau konfirmasi | US4-1 – US4-3 |
| 11 | Personel Polsek: ketuk K-0112 | Kotak Info "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." + isi detail + Buka peta; K-0111 tanpa Kotak Info | US6-1 – US6-3 |
| 12 | `mock-tugas` = `detail-gagal`, ketuk kartu lalu Coba Lagi | Pesan 4d → detail tampil | US8-6 |
| 13 | Mode luring setelah detail terbuka (ubin peta gagal) | "Peta tidak dapat dimuat."; bagian lain dan Buka peta tetap | US2-10 |
| 14 | `mock-tugas` = `401` | "Sesi Anda telah berakhir. Silakan masuk kembali." → Masuk | US7-1, US7-2 |
| 15 | Ketuk notifikasi penugasan / disposisi / penarikan (UC-07) | P2 / P2i / P2t kejadian yang benar (bukan lagi Daftar Tugas) | US6-4; UC-07 US3-2, US4 |

## Skenario Buka peta (Android fisik)

| No | Langkah | Hasil yang diharapkan | Skenario spec |
|---|---|---|---|
| 16 | Detail K-0100, tekan Buka peta | Aplikasi peta terbuka dengan penanda pada koordinat K-0100; kembali → detail masih tampil | US3-1, US3-2, US3-4 |
| 17 | Detail K-0112 (lintang −0,1205) | Penanda di selatan khatulistiwa | US3-3 |
| 18 | Nonaktifkan aplikasi peta, tekan Buka peta | Peta web terbuka di peramban pada koordinat yang sama | US3-5 |
| 19 | Nonaktifkan juga peramban, tekan Buka peta | "Lokasi tidak dapat dibuka di aplikasi peta."; detail dan koordinat tetap | US3-6 |
