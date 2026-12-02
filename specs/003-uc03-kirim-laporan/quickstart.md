# Quickstart · Validasi UC-03 Mengirim laporan karhutla

> Panduan menjalankan dan memeriksa fitur setelah `/speckit-implement`. Bukan kode implementasi.
> Kasus uji BBT resmi diturunkan dari skenario penerimaan `spec.md` ke `docs/04-testing/BBT-UC-03.md` (templat `template-BBT-UC-xx.md`).

## Prasyarat

- Sama dengan UC-01 dan UC-02: `npm install`, `.env` (`VITE_API_MODE=mock`), Android Studio, perangkat Android fisik dengan kamera dan GPS.
- Dependensi baru: `piexifjs` dan `@types/piexifjs` (research R-04). Plugin `@capacitor/camera` dan `@capacitor/geolocation` sudah ada di `package.json`.
- Setelah implement: `npx cap sync android`. Pastikan `Camera`, `Geolocation`, dan plugin lokal `AppSettings` (R-18) tercantum, serta `AndroidManifest.xml` memuat `CAMERA`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, dan **tidak** memuat `ACCESS_BACKGROUND_LOCATION`.
- Masuk dengan akun Warga mock `081200000101` / `sandi1234` (UC-02).

## Gerbang kualitas (wajib sebelum converge)

```bash
npm run check
npm run build
```

Semua `grep` di quickstart UC-01 dan UC-02 tetap berlaku. Tambahan untuk UC-03, setiap perintah harus **tanpa hasil**:

```bash
grep -rnE "from '#(pages|widgets|app)/" src/features src/entities src/shared          # tidak mengimpor ke atas
grep -rnE "from '#features/" src/entities src/shared                                  # entities/shared tidak mengimpor features
grep -rnE "from '#entities/" src/shared                                               # shared tidak mengimpor entities
grep -rnE "from '#pages/(lapor|lapor-hasil|beranda-warga)/" src/pages                 # tidak ada impor antar-page
grep -rn "export \*" src                                                              # tanpa export *
grep -rn --exclude-dir=assets "watchPosition\|ACCESS_BACKGROUND_LOCATION" src android/app/src/main   # tanpa pelacakan latar belakang (NFR-04); assets/ = keluaran cap sync
grep -rn "getPhoto\|chooseFromGallery" src                                            # kamera saja, bukan galeri (FR-05)
grep -rnE "console\.(log|info|debug|warn|error)" src/shared src/features/submit-report src/entities/report src/pages/lapor src/pages/lapor-hasil
grep -rn "maxlength" src/pages/lapor                                                  # ketikan ke-301 tidak dipotong (clarify Q5)
grep -rnE "#[0-9A-Fa-f]{3,8}\b|[0-9]+px" src/pages/lapor src/pages/lapor-hasil src/pages/beranda-warga src/shared/ui/StatusBadge --include=*.svelte
```

Pemeriksaan nama (harus **ada** hasil untuk setiap nama di tabel pemetaan plan.md):

```bash
grep -rn "class ReportService\|class ReportSubmissionService\|class Report \|class Photo\|class GeoLocation\|class Incident\|class PhotoCompressor\|class LocationProvider\|class DevicePermissions\|class DeviceCamera\|class DeviceSettings" src
```

## Menjalankan

```bash
npm run dev                                                  # peramban: kamera lewat input berkas, izin dianggap diberikan (R-03)
npm run build && npx cap sync android && npx cap open android
```

Di peramban, lokasi dapat diatur lewat Chrome DevTools → *Sensors* → *Location* (berguna untuk uji 8a dan 50 m).

## Skenario validasi (mode mock)

Aturan mock: `contracts/post-reports.md`. Koordinat contoh: dalam Sekadau `0.03, 110.95`; luar Sekadau `-0.03, 109.33` (Pontianak).

| No | Skenario (spec) | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| 1 | US1-1 – US1-8 | Beranda Warga → LAPOR → potret → Lanjutkan → tunggu lokasi → Kirim Laporan | Pratinjau dengan Ulangi/Lanjutkan; "Mencari lokasi…" lalu koordinat ±n m; tanpa pilihan kategori; S5 "Laporan terkirim", `LA-0001`, lencana Diterima |
| 2 | US1-3 | Di pratinjau tekan Ulangi, potret lagi | Pratinjau menampilkan foto baru |
| 3 | US1-9, US1-10, SC-006 | Mode `live` atau log jaringan (Chrome *remote debugging*) | `multipart` berisi 7 isian (contracts); ukuran `foto` < berkas asli; `exiftool` pada berkas terkirim menunjukkan tag GPS bila foto asli punya GPS |
| 4 | US2-1, US2-3 | Keterangan 300 lalu 299 karakter → Kirim | Terkirim |
| 5 | US2-2, US2-7 | Keterangan 301 karakter | Penghitung "301/300"; "Keterangan paling banyak 300 karakter."; tidak terkirim |
| 6 | US2-8 | Spasi + 298 huruf + spasi (300) → Kirim; ulangi dengan dua spasi di akhir (301) | 300 terkirim; 301 ditolak |
| 7 | US2b-1 | LAPOR → tutup kamera | Kembali ke Beranda Warga |
| 8 | US2b-2 – US2b-4 | Di Isi Laporan tekan kembali (Android dan tombol ← AppBar) → Tidak; lalu → Ya | "Batalkan laporan?"; Tidak = isian tetap; Ya = Beranda, LAPOR berikutnya mulai dari kamera kosong |
| 9 | US3-1 – US3-5 | Lokasi luar Sekadau → Kirim; tekan Telepon 110; Kembali ke Beranda lalu LAPOR | S5b dengan pesan; aplikasi telepon terbuka dengan 110; tanpa nomor laporan; isian lama tidak muncul |
| 10 | US4-1, US4-5 | Kirim dua laporan dari titik yang sama | Laporan kedua: S5c, pesan, `LA-0002` (nomor Warga) dan `LA-0001` (utama), lencana status |
| 11 | US4-2, US4-3 | Peramban, *Sensors*: titik A lalu titik berjarak 50 m / 51 m | 50 m → S5c; 51 m → S5 |
| 12 | US4-4 | Laporan pertama dengan keterangan `#verified`, lalu laporan kedua di titik sama | S5c menampilkan status Terverifikasi (label design.md §2.3), bukan Diterima |
| 13 | US5-1 – US5-8 | Android: hapus data aplikasi → LAPOR; uji Izinkan, tolak kamera, tolak lokasi, "jangan tanya lagi", Buka Pengaturan, Kembali | Sesuai skenario US5; Buka Pengaturan membuka info aplikasi Lapor Api |
| 14 | US6-1 – US6-6 | Matikan layanan lokasi → Lanjutkan; tunggu 30 detik; nyalakan → Coba Lagi; tekan Kirim saat masih mencari | Pesan 3a setelah 30 detik (belum muncul sebelum 30 detik); Coba Lagi mengisi lokasi; Kirim tanpa lokasi → pesan 3a, tanpa kiriman; akurasi besar tetap terkirim; `waktu` = waktu foto |
| 15 | US8-1 – US8-3 | Keterangan `#422`, lalu `#500`; hapus kata kunci → Kirim | "Gagal mengirim laporan, coba lagi", isian tetap; kiriman berikutnya berhasil |
| 16 | US8-4 | Keterangan `#401` | Layar Masuk dengan "Sesi Anda telah berakhir. Silakan masuk kembali." (juga memenuhi P-2 UC-02) |
| 17 | US7-1 – US7-3 | Mode pesawat → Kirim; `#lambat` | **Ditunda ke BBT UC-04** (P-7). Di UC-03: tetap di Isi Laporan, isian utuh, tanpa pesan |

## Skenario lokasi dan wilayah di Beranda (US9, clarify 2026-12-02)

Lokasi emulator: Android Studio → Extended controls → Location. Di dalam Sekadau `0.03, 110.95`; di luar `-0.03, 109.33`.

| No | Skenario | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| L1 | US9-1 | Hapus data aplikasi → masuk `081200000101` | Penjelasan izin lokasi + Lanjutkan → dialog izin lokasi sistem → lalu penjelasan izin notifikasi |
| L2 | US9-2 | Izin diberikan, lokasi di dalam Sekadau | Di atas LAPOR: ikon lokasi + "0.03000, 110.95000 · ±N m", tanpa lencana |
| L3 | US9-3 – US9-5 | Lokasi di luar Sekadau → tarik Beranda → tekan LAPOR → Hubungi 110 / Tutup | Lencana "Di luar wilayah Sekadau"; popup teks 8a; kamera tidak dibuka; Hubungi 110 membuka telepon; Tutup menutup popup |
| L4 | US9-6 | Tolak izin lokasi → buka Beranda → LAPOR | "Izin lokasi belum diberikan."; LAPOR membuka layar Izin Kamera dan Lokasi |
| L5 | US9-7 | Matikan layanan lokasi → buka Beranda → LAPOR | "Lokasi tidak ditemukan. Aktifkan GPS."; setelah ±30 dtk LAPOR menampilkan "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan LAPOR lagi." dan kamera tidak dibuka |
| L6 | US9-8 | `localStorage["mock-wilayah"]="gagal"`, lokasi di luar Sekadau → LAPOR | Koordinat tanpa lencana; alur laporan berjalan; saat dikirim tetap 8a dari API mock |
| L7 | US9-9 | Ubah lokasi emulator → tarik Beranda | Koordinat dan lencana diperbarui |
| L8 | US9-10 | Di dalam Sekadau → LAPOR → foto → Lanjutkan | Isi Laporan menampilkan "Mencari lokasi…" lalu koordinat baru (diambil ulang) |
