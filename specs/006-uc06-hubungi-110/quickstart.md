# Quickstart · UC-06 Menghubungi Call Center 110

Panduan validasi untuk peneliti. Hasil resmi dicatat di `docs/04-testing/BBT-UC-06.md`.

## Prasyarat

- `npm install` (termasuk `@capacitor/app-launcher@^8`), lalu `npm run build` dan `npx cap sync android`.
- Perangkat:
  - **A** — HP Android fisik ber-SIM dengan aplikasi telepon bawaan;
  - **B** — tablet Android Wi-Fi tanpa fungsi telepon, atau perangkat/emulator Android tanpa aplikasi telepon.
- Akun Warga untuk masuk; API tiruan UC-03 (`contracts/post-reports.md` UC-03) untuk memunculkan layar Di Luar Wilayah (koordinat luar Sekadau `-0.03, 109.33`).

## Pemeriksaan statis

```bash
npm run check
npm run lint
```

Keduanya harus lolos tanpa galat.

## Skenario

| No | Spec | Perangkat | Langkah | Hasil yang diharapkan |
|---|---|---|---|---|
| 1 | US1-1, US1-3 | A | Masuk → Beranda → tekan **Hubungi Call Center 110** | Aplikasi telepon terbuka, isian tepat `110` |
| 2 | US1-2 | A | Dari langkah 1, tunggu 30 detik tanpa menekan panggil | Tidak ada panggilan; riwayat panggilan tanpa entri baru |
| 3 | US1-4 | A | Pasang ulang aplikasi, masuk, tekan tombol | Tidak ada dialog izin maupun konfirmasi |
| 4 | US1-5 | A | Kembali ke Lapor Api, tekan lagi | Isian tetap `110` (bukan `110110`) |
| 5 | US1-6 | A | Mode pesawat; lalu SIM dicabut; lalu data/Wi-Fi mati — tekan tombol tiap kondisi | Aplikasi telepon tetap terbuka berisi `110`; tanpa pesan galat |
| 6 | US2-1, US2-3, US2-4 | A | Kirim laporan dengan lokasi luar Sekadau → S5b → tekan **Telepon 110**; kembali | Aplikasi telepon berisi `110`; S5b masih tampil dengan kedua tombol |
| 7 | US2-2 | A | Simpan draf luar Sekadau → Kirim ulang → S5b → **Telepon 110** | Sama dengan No 6 |
| 8 | US3-1, US3-3, US3-4 | B | Beranda tampil → tombol ada → tekan | Teks "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." + **110** besar di bawah tombol; tanpa dialog; aplikasi tetap berjalan |
| 9 | US3-2 | B | S5b → tekan **Telepon 110** | Teks 2a di bawah tombol |
| 10 | US3-5 | B | Tekan tombol sekali lagi | Teks tetap satu |
| 11 | US3-6 | B | Pindah ke tab Laporan lalu kembali ke Beranda | Teks 2a tidak tampil sampai tombol ditekan lagi |

Rujukan kontrak: [contracts/call-110.md](./contracts/call-110.md); keadaan tampilan: [data-model.md](./data-model.md).
