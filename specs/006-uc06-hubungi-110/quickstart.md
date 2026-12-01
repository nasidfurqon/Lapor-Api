# Quickstart · UC-06 Menghubungi Call Center 110

Panduan validasi untuk peneliti. Hasil resmi dicatat di `docs/04-testing/BBT-UC-06.md`.

## Prasyarat

- `npm install` (termasuk `@capacitor/app-launcher@^8`), lalu `npm run build` dan `npx cap sync android`.
- Perangkat: **HP Android fisik ber-SIM** dengan aplikasi telepon bawaan, diuji dengan **mode pesawat mati** (normal) dan **mode pesawat menyala**. Aplikasi ini aplikasi mobile, jadi tablet tidak dipakai (spec Clarifications, arahan peneliti 2026-12-01).
- Akun Warga untuk masuk; API tiruan UC-03 (`contracts/post-reports.md` UC-03) untuk memunculkan layar Di Luar Wilayah (koordinat luar Sekadau `-0.03, 109.33`).

## Pemeriksaan statis

```bash
npm run check
npm run lint
```

Keduanya harus lolos tanpa galat.

## Skenario

| No | Spec | Mode pesawat | Langkah | Hasil yang diharapkan |
|---|---|---|---|---|
| 1 | US1-1, US1-3 | mati | Masuk → Beranda → tekan **Hubungi Call Center 110** | Aplikasi telepon terbuka, isian tepat `110` |
| 2 | US1-2 | mati | Dari langkah 1, tunggu 30 detik tanpa menekan panggil | Tidak ada panggilan; riwayat panggilan tanpa entri baru |
| 3 | US1-4 | mati | Pasang ulang aplikasi, masuk, tekan tombol | Tidak ada dialog izin maupun konfirmasi |
| 4 | US1-5 | mati | Kembali ke Lapor Api, tekan lagi | Isian tetap `110` (bukan `110110`) |
| 5 | US1-6 | menyala | Nyalakan mode pesawat → Beranda → tekan **Hubungi Call Center 110** | Aplikasi telepon tetap terbuka berisi `110`; tanpa pesan galat |
| 6 | US2-1, US2-3, US2-4 | mati | Kirim laporan dengan lokasi luar Sekadau → S5b → tekan **Telepon 110**; kembali | Aplikasi telepon berisi `110`; S5b masih tampil dengan kedua tombol |
| 7 | US2-2 | mati | Simpan draf luar Sekadau → Kirim ulang → S5b → **Telepon 110** | Sama dengan No 6 |
| 8 | US2-1 | menyala | Saat S5b tampil (dari No 6/7), nyalakan mode pesawat → tekan **Telepon 110** | Aplikasi telepon tetap terbuka berisi `110` |

**Tidak diuji di BBT:** US3 (2a, aplikasi telepon tidak dapat dibuka). Di HP yang punya aplikasi telepon bawaan kondisi ini tidak terjadi; kesesuaian kodenya diperiksa di `/speckit-converge`.

Rujukan kontrak: [contracts/call-110.md](./contracts/call-110.md); keadaan tampilan: [data-model.md](./data-model.md).
