# Quickstart · Validasi UC-01 Mendaftar akun warga

> Panduan menjalankan dan memeriksa fitur setelah `/speckit-implement`. Bukan kode implementasi.
> Kasus uji BBT resmi diturunkan dari skenario penerimaan `spec.md` dan dicatat di `docs/04-testing/` (templat `template-BBT-UC-xx.md`).

## Prasyarat

- Node.js dan dependensi proyek (`npm install`), Android Studio dan SDK untuk APK, serta perangkat Android fisik (constitution: BBT di perangkat fisik).
- Berkas `.env` di akar proyek (salin dari `.env.example`):

```dotenv
VITE_API_MODE=mock          # mock | live
VITE_API_BASE_URL=https://<staging-tim-web>   # dipakai bila VITE_API_MODE=live
```

## Gerbang kualitas (wajib sebelum converge)

```bash
npm run check     # svelte-check tanpa galat
npm run build     # build SPA ke dist/ tanpa galat
```

Cek aturan lapisan FSD dengan `grep`. Setiap perintah di bawah harus **tanpa hasil**:

```bash
grep -rnE "from '#(pages|widgets|features|entities)/" src/shared       # shared tidak mengimpor ke atas
grep -rnE "from '#(pages|widgets|features)/" src/entities               # entities tidak mengimpor ke atas
grep -rnE "from '#(pages|widgets)/" src/features                        # features tidak mengimpor ke atas
grep -rnE "from '#pages/" src/pages                                     # tidak ada impor antar-page
grep -rnE "from '#entities/" src/entities                               # tidak ada impor antar-entity (belum perlu @x)
grep -rnE "from '\.\./\.\./\.\./" src/pages src/features src/entities   # tanpa jalur relatif yang menembus slice/lapisan
grep -rn "export \*" src/shared src/entities src/features src/pages      # tanpa export *
grep -rnE "console\.(log|info|debug)" src/shared/api src/features/register src/pages/daftar   # tanpa log data pribadi
grep -rnE "#[0-9A-Fa-f]{3,8}\b|[0-9]+px" src/shared/ui src/pages/daftar src/pages/masuk --include=*.svelte   # tanpa warna/ukuran mentah
```

Impor lapisan memakai *subpath imports* `#<lapisan>/<slice>` yang menunjuk langsung ke `index.ts` slice (package.json, research R-02). Akibatnya impor yang melewati public API tidak bisa ter-*resolve* dan langsung gagal di `npm run check`.

Pengecualian `shared`: segmen di dalam `shared` boleh saling impor dengan jalur relatif. Contohnya `shared/api` memakai `shared/config`, yang wajar karena satu lapisan dan tanpa slice.

## Menjalankan

```bash
npm run dev                         # cek cepat di peramban (mode mock)
npm run build && bunx cap sync android && bunx cap open android   # APK untuk perangkat fisik (CLI Capacitor terpasang lewat bun)
```

## Skenario validasi (mode mock)

Data sah contoh: nama `Yohanes`, nomor HP `081234567890`, alamat `Desa Sungai Ayak`, kata sandi `rahasia8`.

| No | Langkah | Hasil yang diharapkan | Spec |
|---|---|---|---|
| 1 | Buka aplikasi → di layar Masuk tekan "Daftar Akun" | Layar Daftar Akun tampil dengan empat isian dan tombol Daftar | US1-1 |
| 2 | Isi data sah dengan kata sandi tepat 8 karakter → Daftar | Layar Masuk terbuka dengan "Akun berhasil dibuat. Silakan masuk." | US1-2 |
| 3 | Ulangi dengan nomor HP baru, kata sandi 9 karakter | Berhasil seperti no. 2 | US1-3 |
| 4 | Kosongkan keempat isian → Daftar | Keempat isian bertanda "Isian ini wajib diisi"; layar tetap | US2-10 |
| 5 | Nama berisi spasi saja | Isian nama bertanda "Isian ini wajib diisi" | US2-7 |
| 6 | Kata sandi 7 karakter | "Kata sandi minimal 8 karakter" | US2-5 |
| 7 | Kata sandi `abc d123` | Lolos pemeriksaan, berhasil | US2-8 |
| 8 | Nomor HP `081200000409`, atau nomor dari no. 2 | "Nomor HP sudah terdaftar" pada isian nomor HP; kata sandi kosong; isian lain tetap | US3-1 |
| 9 | Nomor HP `081200000422` | "Format nomor HP tidak sesuai" pada isian nomor HP; semua isian tetap | US3-2 |
| 10 | Nomor HP `081200000423` | "Data pendaftaran tidak valid" sebagai pesan umum; semua isian tetap | US3-3 |
| 10b | Nomor HP `081200000424` | "Pendaftaran gagal, coba lagi" sebagai pesan umum; semua isian tetap | US3-5 |
| 11 | Nomor HP `081200000500` | "Pendaftaran gagal, coba lagi"; semua isian tetap | US3-4 |
| 12 | Mode pesawat → Daftar | "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi."; semua isian tetap | US4-1 |
| 13 | Nomor HP `081200000408` (tunggu ±15 detik) | Pesan sama dengan no. 12; semua isian tetap | US4-2 |
| 14 | Setelah no. 2 | Tidak ada langkah OTP | US1-4 |

Untuk mode `live`, ulangi no. 1–8 dan 12 terhadap staging tim web. Skenario 9–11 dan 13 bergantung pada kemampuan staging memicu respons tersebut.

Rujukan: bentuk data `contracts/post-auth-register.md`, aturan isian `data-model.md`.
