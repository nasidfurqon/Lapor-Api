# Quickstart · UC-10 Menyatakan pemadaman selesai

> Panduan validasi untuk implementasi dan Black Box Testing. Rincian data: `data-model.md`; kontrak: `contracts/post-incident-close.md`, `contracts/get-report-detail-uc10.md`.

## Prasyarat

- `npm install` sudah dijalankan; `.env` berisi `VITE_API_MODE=mock` (pengembangan) atau URL staging tim web.
- Akun mock Warga `081200000101` (`shared/api/mock/login.ts`).
- Data contoh UC-10 (`shared/api/mock/report-history.ts`, research R-12). Nomor di spec dipetakan ke nomor mock:

| Nomor di spec | Nomor mock | Keadaan |
|---|---|---|
| `LA-0102` (laporan utama, Pemadaman Selesai sejak T₀) | **LA-0115** | Pemadaman Selesai 2 jam lalu, laporan utama |
| `LA-0105` (laporan ganda dari `LA-0102`) | **LA-0116** | laporan ganda kejadian `K-LA-0115` |
| `LA-0103` (Ditutup oleh Warga) | **LA-0117** | Ditutup, `konfirmasi_selesai: true` |
| `LA-0102` ditutup otomatis (US4-1) | **LA-0118** | Ditutup, `konfirmasi_selesai: false` |
| T₀ = 30 Nov 2026 · 23.30 WIB (US1-1a) | **LA-0119** | batas "3 Des 2026 · 23.30 WIB" |
| batas terlewat (US4-4) | **LA-0120** | Pemadaman Selesai 73 jam lalu |
| sesaat sebelum batas (US4-3) | **LA-0121** | Pemadaman Selesai 71 jam lalu |
| data API tidak lengkap (US2-6) | **LA-0122** | Pemadaman Selesai tanpa `incident_id` |
| data API tidak lengkap (US2-7) | **LA-0123** | Ditutup tanpa `konfirmasi_selesai` |
| tujuh status (US2-1) | skenario `mock-riwayat = tujuh-status` (UC-05) | LA-0105 = Pemadaman Selesai, LA-0106 = Ditutup |

## Gerbang

```bash
npm run check
npm run build
```

Keduanya tanpa galat. Cek FSD (tidak boleh ada keluaran):

```bash
grep -rn "#pages/\|#app/\|#widgets/\|#features/filter-reports" src/features/close-report
grep -rn "#features/close-report\|#pages/" src/features/filter-reports
grep -rn "#features/\|#pages/" src/entities src/shared
```

## Jalankan

```bash
npm run dev            # peramban, mode mock
npx cap sync android   # perangkat Android (BBT)
```

Skenario mock dipilih di DevTools: `localStorage.setItem('mock-selesai', '<skenario>')`, lalu buka ulang detail. Kosongkan dengan `localStorage.removeItem('mock-selesai')`. Jumlah permintaan penutupan: `localStorage.getItem('mock-selesai-hitung')` (kosongkan sebelum tiap skenario). Memuat ulang aplikasi mengembalikan data mock ke awal.

## Skenario validasi

| # | Langkah | Hasil yang diharapkan | Spec |
|---|---|---|---|
| 1 | Masuk Warga → Riwayat → LA-0115 | Lencana "Pemadaman Selesai"; Kotak Info "Petugas menyatakan pemadaman selesai. Konfirmasi … sebelum {waktu resolved + 72 jam}. …"; tombol Nyatakan pemadaman selesai; isi UC-05 tetap | US1-1 |
| 2 | Buka LA-0119 | Batas "3 Des 2026 · 23.30 WIB" | US1-1a |
| 3 | LA-0115 → tombol → Batal | Dialog tertutup; tampilan tetap; hitung = 0 | US3-1, SC-004 |
| 4 | Tombol lagi | Dialog muncul lagi | US3-2 |
| 5 | Ya, api sudah padam | Tetap di detail; lencana "Ditutup"; linimasa Ditutup bertanggal; Kotak Info Sukses; tanpa tombol/permintaan; hitung = 1 | US1-4, US1-5 |
| 6 | Diam di layar | Kotak Info Sukses masih ada di detik ke-3, hilang di detik ke-5 | US1-5a |
| 7 | Kembali → buka LA-0115 lagi | "Ditutup" tanpa Kotak Info Sukses/otomatis; Ditutup tahap terakhir | US1-6 |
| 8 | Buka LA-0116 (sebelum #5, atau muat ulang aplikasi) | Kotak Info laporan ganda + "Menunggu konfirmasi pelapor utama sampai …"; tanpa tombol. Setelah #5: lencana "Ditutup" tanpa Kotak Info otomatis | US2-4, US2-5 |
| 9 | `tujuh-status` (`mock-riwayat`) → buka tiap laporan | Tombol + permintaan hanya pada Pemadaman Selesai; Pemadaman Berlangsung dan Ditutup tanpa tombol | US2-1 – US2-3, SC-002 |
| 10 | Buka LA-0118, keluar, buka lagi | "Ditutup" + "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari." setiap kali | US4-1, US4-2a |
| 11 | Buka LA-0117 | "Ditutup" tanpa Kotak Info otomatis; tanpa tindakan/ajakan laporan baru | US4-2, US2-3, US6-1 |
| 12 | Buka LA-0121 lalu LA-0120 | Keduanya tombol + Kotak Info; LA-0120 batas sudah lewat, tanpa teks tambahan | US4-3, US4-4 |
| 13 | `409` → LA-0115 → Ya | Kotak Info Peringatan; "Ditutup" + Kotak Info otomatis; tanpa Kotak Info Sukses | US5-1, US5-2 |
| 14 | `409-gagal` → LA-0115 → Ya | Pesan 4a + Coba Lagi; Coba Lagi → "Ditutup" | US5-3 |
| 15 | `muat-ulang-gagal` → LA-0115 → Ya | Pesan 4a + Coba Lagi, tanpa Kotak Info Sukses; Coba Lagi → "Ditutup" tanpa Kotak Info Sukses; hitung = 1 | US1-5b (DT-1) |
| 16 | `403` → LA-0115 → Ya | Kotak Info Galat tidak berwenang; tombol + permintaan hilang; lencana tetap; tanpa muat ulang. Kosongkan skenario, buka ulang → tombol kembali | US9-1, US9-2 |
| 17 | `gagal` lalu `batas-waktu` → Ya | Kotak Info Galat "Laporan belum ditutup. …"; lencana, permintaan, tombol tetap; kosongkan skenario → tombol → dialog → berhasil | US8-1, US8-2, US8-4 |
| 18 | Mode pesawat (perangkat) → Ya; lalu jaringan pulih tanpa ketukan | Sama dengan #17; tidak ada kirim otomatis | US8-1, US8-3 |
| 19 | `lambat` → Ya → ketuk berulang | Dialog tetap terbuka; Ya memuat/nonaktif; hitung = 1 | US8-5, SC-004 |
| 20 | `401` → Ya | "Sesi Anda telah berakhir. Silakan masuk kembali."; layar Masuk | US7-1 |
| 21 | Notifikasi permintaan konfirmasi (UC-07) → detail | Sama dengan #1 | US1-2 |
| 22 | Setelah #5, Beranda → LAPOR → kirim laporan baru | Nomor laporan baru; LA-0115 tetap "Ditutup" | US6-2 |
| 23 | Buka LA-0122 lalu LA-0123 | LA-0122: detail "Pemadaman Selesai" tanpa Kotak Info permintaan/tombol/pesan galat. LA-0123: "Ditutup" tanpa Kotak Info otomatis | US2-6, US2-7 (FR-014) |
| 24 | `lambat` → Ya → Batal saat memuat | Dialog tertutup; beberapa detik kemudian hasil penutupan tetap tampil ("Ditutup" + Kotak Info Sukses); hitung = 1 | FR-005a (Batal tetap aktif) |

Hasil BBT dicatat di `docs/04-testing/BBT-UC-10.md`.
