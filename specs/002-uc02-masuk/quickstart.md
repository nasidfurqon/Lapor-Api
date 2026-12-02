# Quickstart · Validasi UC-02 Masuk ke aplikasi

> Panduan menjalankan dan memeriksa fitur setelah `/speckit-implement`. Bukan kode implementasi.
> Kasus uji BBT resmi diturunkan dari skenario penerimaan `spec.md` ke `docs/04-testing/BBT-UC-02.md` (templat `template-BBT-UC-xx.md`).

## Prasyarat

- Sama dengan UC-01 (`specs/001-uc01-daftar-akun/quickstart.md`): `npm install`, `.env` dari `.env.example` (`VITE_API_MODE=mock`), Android Studio, perangkat Android fisik.
- Plugin baru: `@aparajita/capacitor-secure-storage` (research R-01). Setelah dipasang, jalankan `npx cap sync android` dan pastikan plugin tercantum di keluarannya.
- **Pemicu lanjutan (PL) hanya dapat diuji di Android.** Di peramban sesi disimpan di memori dan hilang saat halaman dimuat ulang (research R-02).

## Gerbang kualitas (wajib sebelum converge)

```bash
npm run check
npm run build
```

Semua `grep` di quickstart UC-01 tetap berlaku. Tambahan untuk UC-02, setiap perintah harus **tanpa hasil**:

```bash
grep -rnE "from '#(pages|widgets)/" src/features                              # features/login tidak mengimpor pages
grep -rnE "from '#(pages|widgets|features|entities)/" src/shared             # SecureStorage, ApiClient tidak mengimpor ke atas
grep -rn "localStorage\|sessionStorage" src                                   # token tidak di penyimpanan peramban
grep -rn "@capacitor/preferences" src                                         # bukan penyimpanan token
grep -rnE "console\.(log|info|debug|warn|error)" src/shared/api src/shared/lib src/features/login src/pages/masuk   # tanpa log data pribadi
grep -rn "password" src/shared/lib/secure-storage.ts src/entities/user/model/session.ts   # kata sandi tidak masuk sesi
grep -rnE "#[0-9A-Fa-f]{3,8}\b|[0-9]+px" src/pages/masuk src/pages/beranda src/pages/tugas --include=*.svelte
```

## Menjalankan

```bash
npm run dev
npm run build && npx cap sync android && npx cap open android
```

## Skenario validasi (mode mock)

Akun dan nomor uji: `contracts/post-auth-login.md` ("Aturan mock"). Kata sandi benar: `sandi1234`.

| No | Langkah | Hasil yang diharapkan | Spec |
|---|---|---|---|
| 1 | Pasang aplikasi baru, buka | Layar Masuk: isian Nomor HP, Kata sandi, tombol Masuk, tombol Daftar Akun | US1-1, FR-009a |
| 2 | `081200000101` + `sandi1234` → Masuk | Beranda Warga terbuka | US1-2 |
| 3 | `081200000102` + `sandi1234` | Daftar Tugas terbuka | US2-1 |
| 4 | `081200000103` + `sandi1234` | Daftar Tugas terbuka | US2-2 |
| 5 | `081200000104` + `sandi1234` (personel Polsek) | Daftar Tugas terbuka | US2-3 |
| 6 | `081200000101` + `sandi1235` | "Nomor HP atau kata sandi salah."; nomor HP tetap; kata sandi kosong | US3-1, US3-3 |
| 7 | `081299999999` + `sandi1234` | Pesan sama persis dengan no. 6 | US3-2 |
| 8 | `081200000423` + `sandi1234` | "Akun Anda dinonaktifkan. Hubungi Admin Polres."; kata sandi kosong | US3-4 |
| 9 | `081200000403` / `081200000413` + `sandi1234` | "Akun admin masuk melalui aplikasi web."; kata sandi kosong | US3-5, US3-6 |
| 10 | `081200000201` + `sandi1234` | Pesan sama dengan no. 9; tutup dan buka lagi aplikasi → layar Masuk | US3-8 |
| 11 | `081200000202` / `081200000203` + `sandi1234` | "Gagal masuk, coba lagi"; kedua isian tetap | US3-9 |
| 12 | `081200000500` | "Gagal masuk, coba lagi"; kedua isian tetap | US5-3 |
| 13 | Mode pesawat → Masuk dengan isian terisi | "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi."; kedua isian tetap | US5-1 |
| 14 | `081200000408` (tunggu ±15 detik) | Pesan sama dengan no. 13 | US5-2 |
| 15 | Kosongkan nomor HP / kata sandi / keduanya | Isian kosong bertanda "Isian ini wajib diisi"; tidak ada permintaan | US6-1..3 |
| 16 | Nomor HP berisi spasi saja | Isian nomor HP bertanda "Isian ini wajib diisi" | US6-4 |
| 17 | `081200000101` + kata sandi satu spasi | Tidak ditandai kosong; dikirim → "Nomor HP atau kata sandi salah." | US6-5 |
| 18 | Isian kosong + mode pesawat | Tanda "Isian ini wajib diisi", bukan pesan jaringan | US6-6 |
| 19 | Setelah no. 2, tutup aplikasi lalu buka lagi (Android) | Beranda Warga langsung terbuka tanpa layar Masuk | US4-5 |
| 20 | Setelah no. 3, tutup lalu buka lagi (Android) | Daftar Tugas langsung terbuka | US4-6 |
| 21 | Setelah no. 2, periksa penyimpanan aplikasi (mis. `adb shell run-as com.lapor_api.app ls shared_prefs` dan isi berkas) | Kata sandi tidak ditemukan; token tersimpan terenkripsi | US1-3, US2-4, SC-005 |
| 22 | Masuk Warga `081200000101` → tab Akun | Halaman Akun: Nama "Budi Santoso", Nomor HP, Peran "Warga", Alamat | US7-1 |
| 23 | Masuk `081200000102` (Petugas Polres) → tab Akun di navigasi Tugas/Notifikasi/Akun | Nama, Nomor HP, Peran "Petugas Polres"; tanpa Alamat dan Instansi | US7-2 |
| 24 | Masuk `081200000103` lalu `081200000104` → tab Akun | Peran "Petugas Instansi" + Instansi / Polsek "Damkar Kabupaten Sekadau" / "Polsek Sekadau Hilir" | US7-3 |
| 25 | `localStorage["mock-profil"] = "gagal"` (atau mode pesawat) → tab Akun; lalu hapus kunci / jaringan aktif → Coba Lagi | Pesan "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi, Keluar tetap tampil; setelah Coba Lagi profil tampil | US7-5, US7-6 |
| 26 | Halaman Akun → Keluar → Tidak; lalu Keluar → Ya; tutup paksa → buka | Dialog "Keluar dari akun?"; Tidak → tetap di Akun; Ya → layar Masuk tanpa pesan; dibuka ulang tetap layar Masuk | US7-7 – US7-9 |
| 27 | Beranda Warga | Tidak ada tombol Keluar; navigasi bawah Beranda, Laporan, Notifikasi, Akun | US7-11, FR-012 |
| 28 | `localStorage["mock-profil"] = "401"` → tab Akun | Layar Masuk dengan "Sesi Anda telah berakhir. Silakan masuk kembali." | US7-12 |

**Skenario \*a (US4-1, US4-2, US4-3, US4-4, US4-7) belum dapat dijalankan di UC-02**, karena belum ada permintaan bertoken setelah masuk (temuan P-2 di plan.md). Penanganannya (`setUnauthorizedHandler` → `handleSessionExpired`) diperiksa lewat tinjauan kode saat converge, dan diuji BBT setelah UC pertama dengan permintaan bertoken (UC-03 atau UC-08), kecuali peneliti memutuskan lain.

Untuk mode `live`, ulangi no. 1–9, 13, 15, dan 19–21 terhadap staging tim web setelah kontrak disepakati.

Rujukan: bentuk data `contracts/post-auth-login.md`, aturan dan keadaan `data-model.md`.
