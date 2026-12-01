# Research · UC-04 Menyimpan dan mengirim ulang draf laporan

> Fase 0 `/speckit-plan`. Setiap butir: **Keputusan**, **Alasan**, **Alternatif**. Masukan tetap: batasan peneliti (pesan `/speckit-plan`), `sequence-UC-04.puml` / `class-UC-04.puml` (DRAF, sudah diselaraskan P-1 dan D-1; lihat `design-notes.md` §7), dan kode UC-01 – UC-03 yang sudah ada.
> Kode R-xx dipakai di plan.md, data-model.md, dan tasks.md.

## R-01 Penyimpanan metadata draf: `@capacitor/preferences`

- **Keputusan:** metadata semua draf (tanpa foto) disimpan sebagai satu larik JSON di kunci `drafts` lewat `@capacitor/preferences` (sudah terpasang, `^8.0.1`). Bentuk tiap butir = `ReportDraftData` tanpa `photo`, ditambah `photoPath` (lihat data-model.md "Bentuk tersimpan").
- **Alasan:**
  - Di Android, Preferences = `SharedPreferences` berkas privat aplikasi, yang bertahan setelah aplikasi ditutup paksa dan perangkat dinyalakan ulang (NFR-03).
  - Kebutuhan akses UC-04 sederhana: tulis satu, baca semua milik satu pemilik, hapus satu. Jumlah draf per Warga kecil, sehingga tidak perlu kueri, indeks, atau transaksi.
  - Plugin sudah terpasang, jadi tidak ada dependensi baru. Constitution menyebut "filesystem atau preferences".
- **Alternatif:**
  - **SQLite** (`@capacitor-community/sqlite`): ditolak. Ini plugin pihak ketiga (bukan `@capacitor/*`), butuh skema/migrasi dan inisialisasi koneksi, dan berlebihan untuk satu daftar kecil tanpa kueri.
  - **Semua data di Preferences termasuk foto base64:** ditolak. Foto beberapa MB membuat `SharedPreferences` (dimuat utuh ke memori) lambat dan berisiko gagal.
  - **Hanya Filesystem (JSON + foto):** mungkin, tetapi tulis-baca JSON berkas lebih rawan rusak sebagian. Preferences menulis atomik per kunci.

## R-02 Penyimpanan foto draf: `@capacitor/filesystem`

- **Keputusan:**
  - **Pasang** `@capacitor/filesystem@^8`.
  - Foto asli dari kamera (EXIF utuh, belum diperkecil) ditulis ke `Directory.Data`, path `drafts/<deviceReportId>.jpg`, lewat `Filesystem.writeFile({ data: base64, recursive: true })`.
  - Saat dibaca: `readFile` → base64 → `Blob` (`image/jpeg`), lalu `new Photo(blob, takenAt)`.
  - Di peramban (`vite dev`), implementasi web plugin memakai IndexedDB, sehingga alurnya sama.
- **Alasan:**
  - `Directory.Data` adalah penyimpanan privat aplikasi (tidak tampil di galeri, tidak butuh izin penyimpanan) dan bertahan setelah restart (NFR-03).
  - Foto asli disimpan karena `ReportSubmissionService` memperkecil foto saat kirim ulang, sama dengan UC-03 (NFR-05, D-4).
- **Alternatif:** menyimpan foto yang sudah diperkecil (ditolak, karena dikompresi dua kali dan mengubah perilaku `ReportSubmissionService`); `Directory.Cache` (ditolak, karena dapat dibersihkan sistem).

## R-03 Urutan tulis dan hapus (konsistensi foto ↔ metadata)

- **Keputusan:**
  - **`save(data)`:**
    1. tulis foto;
    2. baca larik `drafts`, tambahkan butir, lalu tulis ulang.
    Jika langkah 1 gagal → `DraftStorageError`. Jika langkah 2 gagal → hapus foto yang baru ditulis (galat diabaikan), lalu `DraftStorageError`.
  - **`remove(id)`:**
    1. hapus butir dari larik `drafts`;
    2. hapus berkas foto.
    Galat di langkah 2 diabaikan.
  - **`listByOwner(ownerId)`:** butir yang berkas fotonya tidak terbaca dilewati, dan galat tidak dilempar.
- **Alasan:**
  - Metadata adalah "sumber kebenaran" daftar. Draf tidak pernah tampil tanpa foto.
  - Foto yatim (tanpa metadata) tidak terlihat Warga dan tidak memengaruhi perilaku.
  - Hapus galat diabaikan sesuai usulan D-6.
- **Alternatif:** transaksi SQLite (lihat R-01, ditolak).

## R-04 Kegagalan simpan (2a) dan cara mengujinya

- **Keputusan:**
  - Setiap penolakan dari `Filesystem.writeFile` atau `Preferences.set` (termasuk ruang penuh) → `DraftStorageError`.
  - **Pemicu uji hanya di mode mock** (`VITE_API_MODE=mock`): `DraftStore.save()` langsung melempar `DraftStorageError` bila `description` diawali `#penuh`. Pola ini sama dengan kata kunci uji di mock API UC-03 (`#401`, `#500`, `#lambat`).
- **Alasan:** memenuhi memori perangkat fisik sampai penuh tidak praktis untuk BBT berulang. Kata kunci hanya aktif di mock, jadi tidak ada perilaku baru di mode `live`.
- **Alternatif:** uji 2a hanya dengan perangkat yang benar-benar penuh. Tetap dicatat di quickstart sebagai uji tambahan opsional.
- **Butir CDR:** P-4.

## R-05 Status jaringan: `@capacitor/network`

- **Keputusan:**
  - **Pasang** `@capacitor/network@^8`.
  - `NetworkStatus.isOnline()` (class-UC-01, nama dan tanda tangan tetap): `Network.getStatus()` → `connected` di platform native, dan `navigator.onLine` di peramban.
  - Tidak ada *listener* perubahan jaringan.
- **Alasan:**
  - Batasan peneliti menyebut `@capacitor/network`.
  - Di Android WebView, `navigator.onLine` dapat tertinggal dari status sebenarnya, sedangkan plugin membaca `ConnectivityManager`.
  - Tidak ada *listener*, karena spec melarang kirim otomatis (FR-005a) dan langkah 4 "saat jaringan tersedia" dinilai oleh Warga.
  - Semua pemanggil (`RegistrationService`, `AuthService`, `ReportSubmissionService`) otomatis memakai implementasi baru tanpa perubahan kode.
- **Alternatif:** tetap `navigator.onLine` (UC-01 R-06). Kekurangannya terkompensasi oleh `NetworkError` dari `ApiClient` (7a/5a), tetapi bertentangan dengan batasan peneliti.

## R-06 Identitas pemilik draf (D-1): `user_id` dari login

- **Keputusan** (diputuskan peneliti):
  - Balikan `POST /auth/login` memuat `user_id` (string atau angka → string).
  - `LoginResult`, `SessionData`, dan `Session` mendapat `userId`. `AuthService.currentUserId()` mengembalikan `currentSession?.userId ?? null`.
  - Balikan 200 tanpa `user_id` → `role = null` → 4d (respons tak terduga, UC-02).
  - Sesi tersimpan tanpa `userId` dianggap tidak ada sesi (masuk ulang sekali).
  - Mock login mengembalikan `user_id = "mock-user-<no_hp>"`.
  - Kontrak: `contracts/post-auth-login-user-id.md`.
- **Alasan:**
  - Draf per akun (FR-004a) butuh kunci yang tetap antar-masuk. Token berubah setiap masuk.
  - ID dari server tidak memuat data pribadi; nomor HP tidak disimpan.
- **Alternatif:** *hash* nomor HP (ditolak peneliti).
- **Dampak:** UC-02 FIX → **PERLU TINJAU ULANG** (`specs/002-uc02-masuk/design-notes.md` §8). Butir untuk tim web.

## R-07 Penempatan FSD dan impor antar-slice

- **Keputusan** (lokasi dari peneliti):

  | Slice | Isi |
  |---|---|
  | `entities/draft` | `ReportDraft`, `DraftRepository` |
  | `features/save-draft` | `DraftSaveService`, `DraftSavePages` |
  | `features/resend-draft` | `DraftResendService`, `DraftResendPages` |
  | `pages/draf` | `DraftSavedPage` (S6), `DraftListPage` (S7) |
  | `shared/lib` | `DraftStore`, `ReportDraftData`, `DraftStorageError`, `NetworkStatus` |
  | `app/providers/draft.ts` | perangkaian instans |

  Tiga masalah impor dan penyelesaiannya:
  1. **`entities/draft` → `entities/report`** (`Photo`, `GeoLocation`, `Report`): lewat **notasi `@x`**, yaitu berkas `src/entities/report/@x/draft.ts` yang hanya mengekspor ketiga kelas itu. Subpath `"#entities/report/@x/*": "./src/entities/report/@x/*.ts"` ditambahkan ke `imports` di `package.json`, karena pola `#entities/*` yang ada hanya menunjuk `index.ts` dan Node memilih kunci dengan awalan terpanjang.
  2. **`features/resend-draft` butuh `ReportSubmissionService` dan `SubmitOutcome`** (milik `features/submit-report`, impor ke samping dilarang):
     - `SubmitOutcome` dan `SubmitOutcomeKind` **dipindah** ke `entities/report/model/submit-outcome.ts` dan diekspor dari `entities/report/index.ts`. `features/submit-report` mengimpor dari sana. Nama dan isi tidak berubah; diagram tidak memuat lokasi folder.
     - Parameter `submission` di konstruktor `DraftResendService` bertipe interface struktural `ReportSubmitter { submit(report: Report): Promise<SubmitOutcome> }` di `features/resend-draft/model/draft-resend-pages.ts` (pola D-10 UC-03). Instans `reportSubmissionService` disuntikkan lapisan app.
  3. **`ownerProvider` dari `AuthService`** (`features/login`): disuntikkan sebagai fungsi `() => authService.currentUserId()` oleh `app/providers/draft.ts`.
- **Alasan:** semua impor menjadi ke bawah atau lewat `@x`; tidak ada impor ke samping antar-feature.
- **Alternatif:**
  - satu `DraftService` di satu feature (ditolak peneliti, P-1);
  - memindah `ReportSubmissionService` ke `entities` (ditolak, karena control memakai `ApiClient` dan termasuk tindakan pengguna, jadi tetap di `features`).

## R-08 Titik sambung UC-03 (7a)

- **Keputusan:**
  - `ReportService.setOfflineHandler(handler)` mengisi field privat `offlineHandler` yang sudah ada (P-1c UC-03).
  - `app/providers/draft.ts` memanggil `reportService.setOfflineHandler((report) => void draftSaveService.saveDraft(report))` saat modul dimuat.
  - `ReportService.currentReport` tidak dibuang setelah draf tersimpan. `startReport()` sudah membuangnya pada LAPOR berikutnya.
- **Alasan:** 2a mensyaratkan isian tetap utuh; `features/submit-report` tidak mengimpor `features/save-draft`.

## R-09 Rute dan navigasi

- **Keputusan:**
  - **S6 Disimpan sebagai Draf:** rute `(warga)/lapor/draf-tersimpan`. Masih di dalam alur `/lapor`, jadi `DraftSavedPage.open()` memakai `replaceState: inReportFlow()` (pola R-12 UC-03). Tombol kembali menuju Beranda Warga, dan isian tidak terbuka lagi.
  - **S7 Daftar Draf:** rute `(warga)/draf`, dibuka dengan `goto` biasa dari Beranda, S6 (mengganti entri S6), atau Riwayat (UC-05).
  - **Layar hasil setelah kirim ulang** (S5, S5b, S5c): memakai rute UC-03 (`/lapor/terkirim`, `/lapor/di-luar-wilayah`, `/lapor/ganda`). Tombol Kembali ke Beranda sudah ada.
- **Alasan:** tidak ada layar atau perilaku baru; pola navigasi sama dengan UC-03.
- **Butir CDR:** P-5 (navigasi kembali dari layar hasil memakai rute `/lapor/*`).

## R-10 Kirim ulang satu per satu (FR-006a)

- **Keputusan:**
  - `DraftResendService.resend(id)` keluar segera bila `sending = true`; jika tidak, `sending = true`, `showSending(id)`, lalu `submit`, dan `finally sending = false`.
  - Di `DraftListPage`, `sendingId !== null` menonaktifkan semua tombol Kirim ulang, dan tombol draf `sendingId` berlabel "Mengirim…".
  - `showOffline()` dan `showSendFailed()` mengosongkan `sendingId`.
- **Alasan:** clarify T-11; pengaman ganda di service dan tampilan.

## R-11 Urutan dan isi kartu S7

- **Keputusan:**
  - `DraftStore.listByOwner()` mengurutkan menurun berdasarkan `takenAt` (terbaru di atas).
  - Kartu menampilkan:
    - foto mini (`URL.createObjectURL(photo.blob)`, dicabut saat komponen dihancurkan);
    - waktu lapor dengan format `docs/design.md` §9 (`17 Nov 2026 · 10.02 WIB`, `Intl.DateTimeFormat('id-ID')`);
    - potongan keterangan satu baris (CSS `text-overflow: ellipsis`, tanpa memotong data);
    - tombol Kirim ulang.
  - Bila kosong: "Tidak ada draf laporan." (pola Kosong design.md §8).
- **Alasan:** clarify T-03; "potongan" murni tampilan sehingga tidak butuh metode entity.

## R-12 Riwayat Laporan (S8) dan US7

- **Keputusan:**
  - `ReportHistoryPage` dan `showDraftCards()` **tidak dibuat di UC-04**; layar S8 dibangun di UC-05.
  - UC-04 menyediakan fungsi baca `DraftRepository.listDrafts(ownerId)` (public API `entities/draft`) dan `DraftResendService.openDraftList()`, yang akan dipanggil UC-05.
  - US7 diuji di BBT UC-05 (SC-001).
- **Alasan:** batasan peneliti ("Riwayat UC-05 nanti menampilkan draf; sediakan fungsi baca daftar draf"); D-3.
- **Butir CDR:** P-3.

## R-13 Mock API untuk uji tidak tersimpan dua kali (US4)

- **Keputusan:** mock `POST /reports` (sudah idempoten per `device_report_id`) ditambah satu kata kunci di keterangan: **`#hilang`**. Laporan disimpan dan respons dicatat di `responsesByDeviceId`, tetapi jawaban tidak pernah dikirim. `ApiClient` habis waktu (60 dtk), `NetworkError` → `offline` → draf (UC-03 7a). Kirim ulang draf itu (kata kunci tetap ada di keterangan) mengenali `device_report_id` yang sama dan mengembalikan respons lama (200) **sebelum** memeriksa kata kunci.
  - Kata kunci kedua **`#gagal-sekali`**: kiriman pertama per `device_report_id` dijawab 500, kiriman berikutnya dengan ID sama diproses normal. Ini untuk US6b-3 (6b lalu berhasil), karena kata kunci UC-03 `#500` selalu gagal.
  - Bukti "hanya satu laporan" diambil dari perilaku teramati: mock memberi nomor `LA-xxxx` baru untuk setiap laporan yang benar-benar disimpan. Jadi nomor laporan yang sama pada kirim ulang, dan nomor berikutnya untuk laporan baru melompat satu saja, menunjukkan tidak ada simpanan kedua. Tidak ada kait debug tambahan.
- **Alasan:** US4-1/US4-2 butuh keadaan "API sudah menyimpan tetapi jawaban hilang". Pengecekan ID sebelum kata kunci memastikan pengiriman kedua berhasil.
- **Alternatif:** mematikan jaringan tepat setelah unggah (tidak dapat diulang).

## R-14 Format `ReportDraftData` dan nilai waktu

- **Keputusan:**
  - Di Preferences, `takenAt` disimpan sebagai string ISO 8601, lalu diubah kembali ke `Date` di `DraftStore`.
  - `deviceReportId` (UUID) juga dipakai sebagai nama berkas foto.
  - `ownerId` disimpan apa adanya (ID server, bukan data pribadi).
  - Keterangan disimpan tanpa `trim()`, karena 300 karakter tetap 300 (US1-6).
- **Alasan:** JSON tidak punya tipe `Date`; nilai harus pulih persis setelah restart.

## R-15 Privasi dan log

- **Keputusan:** tidak ada `console.*` di `entities/draft`, `features/save-draft`, `features/resend-draft`, `pages/draf`, dan `shared/lib/draft-store.ts`. Draf tidak memuat token atau nomor HP.
- **Alasan:** CLAUDE.md §6.9, FR-014, constitution VI.

## R-16 Komponen UI dipakai ulang

- **Keputusan:**
  - `Button` (Primer/Garis), `AppBar`, dan `Icon` dari `shared/ui`;
  - `ResultLayout` dari `pages/lapor-hasil` **tidak** diimpor (antar-page dilarang); S6 memakai pola §7.10 dengan `Button` dan token yang sama;
  - lencana "Draf (lokal)" belum dibutuhkan di UC-04 (S8 di UC-05).
  - Tidak ada komponen `shared/ui` baru.
- **Alasan:** constitution VII; FSD melarang impor antar-page.
- **Alternatif:** memindah `ResultLayout` ke `shared/ui` (ditolak di UC-04 karena mengubah slice UC-03 tanpa kebutuhan; dapat dipertimbangkan di refaktor terpisah).
