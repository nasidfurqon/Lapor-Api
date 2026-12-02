# Quickstart · Validasi UC-04 Menyimpan dan mengirim ulang draf laporan

> Panduan menjalankan dan memeriksa fitur setelah `/speckit-implement`. Bukan kode implementasi.
> Kasus uji BBT resmi diturunkan dari skenario penerimaan `spec.md` ke `docs/04-testing/BBT-UC-04.md` (templat `template-BBT-UC-xx.md`). US7 (draf di Riwayat Laporan) diuji di BBT UC-05.

## Prasyarat

- Sama dengan UC-03: `npm install`, `.env` (`VITE_API_MODE=mock`), Android Studio, perangkat Android fisik.
- Dependensi baru (research R-02, R-05): `@capacitor/filesystem@^8`, `@capacitor/network@^8`. `@capacitor/preferences` sudah ada (R-01).
- Setelah implement: `npx cap sync android`. Pastikan `Filesystem`, `Network`, dan `Preferences` tercantum di keluaran sync. `AndroidManifest.xml` **tidak** perlu izin penyimpanan eksternal, karena `Directory.Data` privat.
- **Masuk ulang sekali** setelah pembaruan: sesi lama tanpa `userId` dianggap tidak ada (R-06).
- Akun Warga mock: `081200000101` dan `081200000105` (akun kedua untuk uji per akun), kata sandi `sandi1234`.

## Gerbang kualitas (wajib sebelum converge)

```bash
npm run check
npm run build
```

Semua `grep` di quickstart UC-01 – UC-03 tetap berlaku. Tambahan untuk UC-04, setiap perintah harus **tanpa hasil**:

```bash
grep -rnE "from '#(pages|widgets|app)/" src/features src/entities src/shared                 # tidak mengimpor ke atas
grep -rnE "from '#features/" src/entities src/shared                                         # entities/shared tidak mengimpor features
grep -rnE "from '#entities/" src/shared                                                      # shared tidak mengimpor entities
grep -rnE "from '#features/(submit-report|login|save-draft)'" src/features/resend-draft     # tanpa impor antar-feature
grep -rnE "from '#features/(submit-report|login|resend-draft)'" src/features/save-draft
grep -rnE "from '#features/(save-draft|resend-draft)'" src/features/submit-report src/features/login
grep -rnE "from '#entities/report'" src/entities/draft                                       # antar-entity hanya lewat @x
grep -rnE "from '#pages/(lapor|lapor-hasil|beranda-warga)'" src/pages/draf                   # tanpa impor antar-page
grep -rn "export \*" src
grep -rnE "console\.(log|info|debug|warn|error)" src/entities/draft src/features/save-draft src/features/resend-draft src/pages/draf src/shared/lib/draft-store.ts
grep -rnE "addListener|networkStatusChange" src                                              # tanpa kirim otomatis (FR-005a)
grep -rnE "#[0-9A-Fa-f]{3,8}\b|[0-9]+px" src/pages/draf src/pages/beranda-warga --include=*.svelte
```

Harus **ada** hasil:

```bash
grep -rn "from '#entities/report/@x/draft'" src/entities/draft                               # notasi @x
grep -rn "class DraftSaveService\|class DraftResendService\|class DraftRepository\|class DraftStore\|class ReportDraft\|class DraftStorageError" src
grep -rn "static restore\|setOfflineHandler\|currentUserId\|showDraftSaveFailed\|logout()\|LogoutDialog" src
```

## Menjalankan

```bash
npm run dev                                                   # peramban: Preferences = localStorage, Filesystem = IndexedDB
npm run build && npx cap sync android && npx cap open android
```

Jaringan mati di peramban: DevTools → *Network* → *Offline*. Di Android: mode pesawat.

## Skenario validasi (mode mock)

Aturan mock: `contracts/post-reports-resend.md` dan `contracts/draft-storage.md`. Koordinat dalam Sekadau `0.03, 110.95`; luar Sekadau `-0.03, 109.33`.

| No | Skenario (spec) | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| 1 | US1-1, US1-7, US1-8 | Buat laporan → mode pesawat → Kirim Laporan | S6: teks persis, tombol Lihat Daftar Draf dan Kembali ke Beranda. Lihat Daftar Draf → S7 berisi draf itu; Kembali ke Beranda → S3 |
| 2 | US1-2, US1-3 | Jaringan aktif, keterangan `#lambat …` | Setelah 60 dtk: S6 (gagal terhubung / batas waktu = 7a) |
| 3 | US1-4 – US1-6 | Buka draf di S7 | Foto mini, waktu lapor = waktu foto, potongan keterangan; keterangan 300 karakter utuh, kosong tanpa potongan |
| 4 | US1-9 | Kirim laporan di luar Sekadau, atau keterangan `#500` / `#401`, dengan jaringan aktif | Layar UC-03 (S5b / pesan 8c / Masuk); S7 tetap kosong |
| 5 | US1-10, US1-11 | Mode pesawat, keterangan `#penuh …` → Kirim Laporan | Pesan 2a di Isi Laporan, isian utuh, S6 tidak tampil. Ubah keterangan (hapus `#penuh`) → Kirim Laporan → S6 |
| 6 | US2-1, US2-2 | Buat draf → tutup paksa aplikasi → buka; lalu nyalakan ulang HP → buka | Draf tetap ada, isi sama |
| 7 | US2-3 | Setelah no. 6, nyalakan jaringan → Kirim ulang; lihat `device_report_id` di log jaringan (Chrome *remote debugging*) | Sama dengan kiriman awal yang gagal (catat dari log kiriman pertama); `lat`, `lng`, `akurasi` juga sama (US1-4, clarify 2026-12-01) |
| 8 | US2-5 – US2-7 | Akun A (`081200000101`) membuat draf → tab Akun → Keluar → Ya → masuk akun B (`081200000105`) → bagian Draf Laporan → tab Akun → Keluar → Ya → masuk akun A → bagian Draf Laporan. **Jangan menghapus data aplikasi** (draf ikut terhapus) | Akun B: "Tidak ada draf laporan."; akun A: draf tampil lagi, isi sama |
| 8a | US2-8 – US2-10 | tab Akun → Keluar → Tidak; lalu Keluar → Ya; tutup paksa aplikasi → buka | Dialog "Keluar dari akun?" dengan Ya/Tidak; Tidak → tetap di halaman Akun dan masih masuk; Ya → layar Masuk tanpa pesan; setelah dibuka ulang tetap layar Masuk |
| 9 | US3-1 – US3-4 | Jaringan aktif → Beranda → bagian Draf Laporan → Lihat Semua → Kirim ulang | "Mengirim…" lalu S5 "Laporan terkirim", `LA-xxxx`, Diterima. Kembali → S7 tanpa draf itu |
| 10 | US3-5, US3-9, US3-10 | Dua draf → kirim ulang satu | Draf lain tetap, isi sama; keduanya bernomor unik berbeda (log jaringan) |
| 11 | US3-11, US3-12 | Jaringan aktif, buka aplikasi tanpa menekan Kirim ulang; periksa kartu | Draf tidak terkirim; tidak ada tombol hapus/ubah |
| 12 | US3-13, US3-14 | Dua draf, keterangan draf pertama `#lambat` → Kirim ulang | Tombol draf pertama "Mengirim…", kedua tombol nonaktif; setelah 60 dtk pesan 5a, tombol aktif kembali |
| 13 | US4-1 – US4-3 | Jaringan aktif, keterangan `#hilang …` → Kirim Laporan → tunggu 60 dtk → S6. Kirim ulang draf itu | S5 dengan nomor `LA-n`. Buat laporan baru biasa → nomornya `LA-(n+1)` (tidak ada simpanan kedua). Draf hilang dari S7 |
| 14 | US5-1, US5-2 | Draf ada, mode pesawat → Kirim ulang; lalu jaringan aktif dengan keterangan `#lambat` | Pesan 5a persis, draf tetap, isi sama |
| 15 | US5-4, US5-5 | Setelah 5a: tutup paksa aplikasi → buka → jaringan aktif → Kirim ulang | Draf tetap ada; kemudian S5 dengan `device_report_id` sama |
| 16 | US6-1, US6-2, US6-4 | Draf berlokasi luar Sekadau (buat dengan lokasi luar Sekadau saat offline) → Kirim ulang | S5b persis UC-03 8a; draf hilang dari S7 |
| 17 | US6-3, US6-5, US6-6 | Buat kejadian terbuka di titik X (online), lalu draf di titik X (offline) dan satu draf lain → kirim ulang draf titik X | S5c dengan nomor Warga ≠ nomor utama; draf itu hilang, draf lain tetap |
| 18 | US6b-1 – US6b-3 | Draf berketerangan `#422 …` / `#500 …` → Kirim ulang. Lalu draf berketerangan `#gagal-sekali …` → Kirim ulang dua kali | `#422`/`#500`: "Gagal mengirim laporan, coba lagi", draf tetap. `#gagal-sekali`: pertama pesan 6b, kedua S5 dan draf hilang, dengan `device_report_id` sama |
| 19 | US6b-4, US6b-5 | Draf berketerangan `#401 …` → Kirim ulang → masuk lagi akun yang sama | Layar Masuk dengan pesan sesi berakhir; setelah masuk, draf masih ada |
| 20 | SC-003 | Ulangi no. 6 untuk dua draf | Jumlah draf tetap 2 |
| 21 | US3-15 | Buat 5 draf (mode pesawat, Kirim Laporan 5×) → Kembali ke Beranda | Bagian Draf Laporan di bawah Laporan Terakhir: 3 kartu terbaru (terbaru di atas) + Lihat Semua; tidak ada tombol Draf |
| 22 | US3-16 | Akun tanpa draf (`081200000105` baru) → Beranda | Bagian Draf Laporan tampil dengan "Tidak ada draf laporan." |
| 23 | US3-17 | Ketuk kartu draf di Beranda (di luar Kirim ulang) | Daftar Draf (S7) terbuka |
| 24 | US3-18, US3-19 | Dua draf, jaringan aktif → Kirim ulang di Beranda (keterangan `#lambat` untuk melihat "Mengirim…") → tunggu S5 → Kembali ke Beranda | "Mengirim…", tombol draf lain nonaktif; S5; Beranda dimuat ulang dan hanya menampilkan draf yang tersisa |
| 25 | US3-20 | Mode pesawat → Kirim ulang di Beranda; lalu keterangan `#500` dengan jaringan aktif | Pesan 5a di bagian Draf Laporan, draf tetap; `#500` → "Gagal mengirim laporan, coba lagi" di bagian yang sama |

## Pemeriksaan kode manual (CDR / converge)

- Urutan panggilan di `DraftSaveService.saveDraft` dan `DraftResendService.resend` sama dengan `sequence-UC-04.puml` (tabel "Urutan panggilan" di plan.md).
- `ReportSubmissionService` tidak diubah; `SubmitOutcome` hanya dipindah (isi sama).
