# Quickstart · Validasi UC-05 Memantau status dan riwayat laporan

> Panduan menjalankan dan memeriksa UC-05 setelah `/speckit-implement`. Kasus uji BBT resmi diturunkan dari skenario penerimaan `spec.md` dan dicatat di `docs/04-testing/` (constitution). Bentuk data ada di `contracts/` dan aturan tampilan di `data-model.md`.

## Prasyarat

- Node dan dependensi proyek sudah terpasang (`npm install`).
- `.env`: `VITE_API_MODE=mock` (bawaan). Untuk staging: `VITE_API_MODE=live` dan `VITE_API_BASE_URL=…`.
- Akun Warga mock: lihat `contracts/` UC-02 (mock login).
- Perangkat Android fisik untuk BBT (SC-001); peramban cukup untuk pemeriksaan awal.

## Gerbang kualitas

```bash
npm run check   # tanpa galat (svelte-check + TypeScript)
npm run build   # tanpa galat (adapter-static)
npx cap sync android   # lalu jalankan dari Android Studio untuk BBT
```

Pemeriksaan impor FSD (plan.md "Pernyataan aturan lapisan"):

```bash
grep -rnE "from '#(pages|widgets|features)/" src/entities src/shared   # harus kosong
grep -rnE "from '#(pages|widgets)/" src/features                        # harus kosong
grep -rnE "from '#pages/" src/widgets                                   # harus kosong
grep -rn "export \*" src --include=index.ts                             # harus kosong
```

## Memilih skenario mock

Di DevTools (peramban) atau `chrome://inspect` (WebView Android), jalankan:

```js
localStorage.setItem('mock-riwayat', 'normal') // normal | kosong | gagal | lambat | 401 | detail-gagal | tujuh-status | dua-tolak | tiga | empat | satu
```

Lalu tekan tab **Laporan** lagi. Aturan tiap nilai ada di `contracts/get-reports-mine.md` dan `contracts/get-report-detail.md`.

## Skenario validasi

| # | Langkah | Hasil yang diharapkan | Rujukan spec |
|---|---|---|---|
| 1 | Masuk sebagai Warga → Beranda | Navigasi bawah hanya **Beranda** dan **Laporan**; Beranda aktif. Bagian Laporan Terakhir berisi 3 kartu terbaru, tanpa draf | US1-13, US8-1 |
| 2 | Tekan tab **Laporan** (`normal`) | Kerangka kartu sebentar, lalu layar "Riwayat Laporan" dengan chip **Semua** aktif. Kartu berisi foto mini, lencana status, nomor `LA-xxxx`, dan "Dikirim …", tanpa judul; laporan dan draf bercampur, terbaru di atas | US1-1, US1-14, US1-15, US3-6 |
| 3a | `tujuh-status` → pilih setiap chip status | Tepat satu kartu per chip | US3-1 |
| 3b | `dua-tolak` → chip Ditolak lalu Ditutup; `tiga`, `empat`, `satu` → Riwayat dan Beranda | 2 kartu Ditolak; Ditutup → "Tidak ada laporan berstatus Ditutup."; jumlah kartu 3 / 4 (Beranda 3) / 1 | US3-2, US3-3, US1-1, US1-6, US8-1 – US8-3 |
| 3 | Pilih setiap chip status | Hanya laporan berstatus itu yang tampil, tanpa draf. Laporan ganda tersaring menurut status laporan utama. Chip tanpa hasil → "Tidak ada laporan berstatus {label}." | US3-1 … US3-4, US3-9 |
| 4 | Buat 1 draf (UC-04, mode pesawat), lalu pilih chip **Draf** | Hanya kartu draf, berlencana "Draf". Ketuk kartu → Daftar Draf. Tanpa draf → "Tidak ada draf laporan." | US3-7, US3-10, US3-11, US1-4 |
| 5 | Ketuk laporan **Pemadaman Berlangsung** | Detail: lencana + nomor (tanpa judul); Data Laporan (satu foto tanpa penanda urutan, clarify 2026-12-02, koordinat dan akurasi, peta lokasi laporan, keterangan, "17 Nov 2026 · 10.02 WIB"); nama "Bripka Andi"; linimasa 4 tahap bertanggal + 2 redup, tanpa nama pengubah. Tidak ada posisi petugas | US2-1, US2-2, US2-6, US2-8, US2-9, US2-14, US2-16 |
| 6 | Detail laporan **Diterima** / **Terverifikasi** / **Ditolak** | Bagian petugas tidak tampil | US2-11 |
| 7 | Detail laporan **Ditolak** (5 alasan) | Kotak Info: alasan BR-13 + catatan admin. Tanpa catatan → "Tidak ada catatan dari admin." | US4-1, US4-2, US4-6, US4-7 |
| 8 | Detail laporan ganda `LA-0102` | Kotak Info "Kejadian ini sudah dilaporkan. …" + `LA-0100`. Nomor tidak dapat diketuk. Ganda yang Ditolak → dua Kotak Info | US5-1, US5-5, US5-6 |
| 9 | Kembali dari detail | Chip dan posisi gulir sama; tidak ada permintaan `GET /reports/mine` baru (cek tab Network atau log mock) | US1-16 |
| 10 | Tarik daftar ke bawah dengan chip Terverifikasi aktif | Daftar dimuat ulang; chip tetap | US1-17, US1-18 |
| 11 | `kosong` tanpa draf → tab Laporan | "Belum ada riwayat laporan." + **Buat Laporan** → alur UC-03. Dengan 1 draf → kartu draf, tanpa keadaan kosong | US1-7 … US1-9 |
| 12b | Saat pesan 2b tampil, pilih chip Ditolak, lalu Draf | Chip status: pesan 2b + Coba Lagi tanpa kartu; chip Draf: pesan 2b + kartu draf | US7-9 |
| 12 | `gagal` (atau mode pesawat) → tab Laporan | "Riwayat laporan tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi; kartu draf tetap; daftar lama tidak tampil. Beranda: Laporan Terakhir tersembunyi tanpa pesan | US7-1 … US7-4, US8-5 |
| 13 | `detail-gagal` → ketuk laporan → Coba Lagi | Pesan 4a, lalu detail tampil | US7-5, US7-6 |
| 14 | `401` → tab Laporan atau ketuk laporan | Layar Masuk + "Sesi Anda telah berakhir. Silakan masuk kembali."; bukan pesan 2b/4a | US7-7, US7-8 |
| 15 | (a) `normal`, daftar tampil, lalu mode pesawat dan buka detail lain → pesan 4a. (b) Peta saja: di mode mock (data detail tidak butuh jaringan), aktifkan mode pesawat **sebelum** mengetuk laporan, atau blokir domain `tile.openstreetmap.org` → "Peta tidak dapat dimuat." di area peta; foto contoh, koordinat, keterangan, dan linimasa tetap tampil | US7-5, US2-13 |
| 16 | Detail laporan **Pemadaman Selesai** | Layar Detail Laporan yang sama; Pemadaman Selesai aktif, Ditutup redup (bagian konfirmasi menunggu UC-10) | US6-1 |
| 17 | Buka detail dari kartu Laporan Terakhir, ubah status di data mock (atau tunggu perubahan staging), lalu tekan Kembali | Beranda memuat ulang Laporan Terakhir (permintaan `GET /reports/mine` baru) dan kartu menampilkan status terbaru | US8-9 (clarify sesi 4) |

## Selesai bila

- Gerbang kualitas lolos.
- Skenario 1–17 sesuai harapan di peramban dan perangkat Android.
- Tidak ada nomor HP atau token di log konsol (FR-015).
