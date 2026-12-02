# Quickstart · UC-09 Memperbarui status penanganan

> Panduan validasi untuk implementasi dan Black Box Testing. Rincian data: `data-model.md`; kontrak: `contracts/patch-incident-status.md`.

## Prasyarat

- `npm install` sudah dijalankan; `.env` berisi `VITE_API_MODE=mock` (pengembangan) atau URL staging tim web.
- Akun mock Petugas Polres `081200000102` dan Petugas Instansi `081200000103` (UC-08, `shared/api/mock/login.ts`).
- Kejadian mock Petugas Polres: **K-0105** (Petugas Ditugaskan), **K-0100** (Pemadaman Berlangsung), **K-0106** (Pemadaman Selesai), **K-0103** (Ditutup).

## Gerbang

```bash
npm run check
npm run build
```

Keduanya tanpa galat. Cek FSD (tidak boleh ada keluaran):

```bash
grep -rn "#pages/\|#app/\|#widgets/" src/features/update-incident-status
grep -rn "#features/\|#pages/" src/entities src/shared
```

## Jalankan

```bash
npm run dev            # peramban, mode mock
npx cap sync android   # perangkat Android (BBT)
```

Skenario mock dipilih di DevTools: `localStorage.setItem('mock-ubah-status', '<skenario>')`, lalu buka ulang detail. Kosongkan dengan `localStorage.removeItem('mock-ubah-status')`. Memuat ulang aplikasi mengembalikan status mock ke awal.

## Skenario validasi

| # | Langkah | Hasil yang diharapkan | Spec |
|---|---|---|---|
| 1 | Masuk Petugas Polres → Daftar Tugas → K-0105 | Tombol "Tiba di lokasi · mulai pemadaman" saja | US1-1, US3-1 |
| 2 | Tekan tombol → Batal | Dialog tertutup; tidak ada permintaan PATCH (Network/DevTools); status tetap | US1-2b |
| 3 | Tekan tombol → Ya, mulai pemadaman | Tombol memuat sebentar; tetap di detail; lencana "Pemadaman Berlangsung"; linimasa bertambah; Kotak Info Sukses; tombol "Pemadaman selesai" | US1-2a, US1-3 |
| 4 | Pemadaman selesai → Ya, selesai | Lencana "Pemadaman Selesai"; Kotak Info Sukses + "Menunggu konfirmasi pelapor."; tanpa tombol | US2-2, US2-3 |
| 5 | Kembali → buka K-0105 lagi | P4 tanpa Kotak Info Sukses; tanpa tombol | US2-4 |
| 6 | Buka K-0103 (Ditutup) | Tanpa tombol | US3-3 |
| 7 | Masuk Petugas Instansi → buka K-0104 / K-0100 | Tanpa tombol pada status apa pun | US3-4 |
| 8 | `409` → K-0105 → Ya | Kotak Info Peringatan; lencana "Pemadaman Berlangsung"; tombol "Pemadaman selesai" | US4-1 |
| 9 | `409-gagal` → K-0105 → Ya | Pesan 4d + Coba Lagi; Coba Lagi → detail status terbaru | US4-4 |
| 10 | `403` → K-0105 → Ya | Kotak Info Galat tidak berwenang; tombol hilang; status tetap; buka ulang (skenario dikosongkan) → tombol kembali | US5-1, US5-3, US5-4 |
| 11 | `gagal` lalu `batas-waktu` → Ya | Kotak Info Galat "Status belum terkirim. …"; status dan tombol tetap; kosongkan skenario → tekan lagi → dialog muncul lagi → berhasil | US6-1, US6-3, US6-5 |
| 12 | Mode pesawat (perangkat) → Ya | Sama dengan #11; jaringan pulih tanpa ketukan → tidak ada kirim otomatis | US6-1, US6-4 |
| 13 | `lambat` → Ya → ketuk tombol berulang | Tombol memuat/nonaktif; tepat satu PATCH | US6-6 |
| 14 | `401` → Ya | "Sesi Anda telah berakhir. Silakan masuk kembali."; layar Masuk | US7-1 |

Hasil BBT dicatat di `docs/04-testing/BBT-UC-09.md`.
