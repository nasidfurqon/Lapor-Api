# Research · UC-06 Menghubungi Call Center 110

> Fase 0 `/speckit-plan`. Tidak ada `NEEDS CLARIFICATION` yang tersisa di Technical Context; butir di bawah adalah keputusan teknis dan praktik terbaik untuk batasan dari `sequence-UC-06.puml`, `class-UC-06.puml`, dan `design-notes.md`.

## R-01 Cara membuka aplikasi telepon dan mendeteksi kegagalan (D-2, P-1)

- **Keputusan:** `PhoneDialer.open(phoneNumber)` memanggil plugin resmi **`@capacitor/app-launcher`** (`AppLauncher.openUrl({ url: 'tel:' + phoneNumber })`) dan mengembalikan `completed`.
- **Alasan:**
  - Di Android, `openUrl` menjalankan `Intent.ACTION_VIEW` untuk `tel:110`. Sistem membuka aplikasi telepon dengan nomor terisi **tanpa memanggil** dan tanpa izin `CALL_PHONE` (FR-004, FR-005).
  - Bila tidak ada aplikasi yang dapat membukanya (mis. tablet Wi-Fi tanpa fungsi telepon), `startActivity` gagal dan plugin mengembalikan `completed: false`. Itu pemicu 2a (FR-008).
  - Tautan `<a href="tel:110">` biasa (cara UC-03 R-19) diteruskan WebView ke sistem tanpa melaporkan kegagalan ke JavaScript, jadi 2a tidak dapat dideteksi.
  - Diputuskan peneliti 2026-12-01; constitution v1.2.0 mengizinkan plugin "peluncur aplikasi" khusus untuk keperluan ini.
- **Alternatif yang ditolak:**
  - heuristik `visibilitychange` tanpa plugin: tidak andal (bergantung waktu tunggu, bisa salah bila sistem menampilkan pemilih aplikasi);
  - plugin native lokal: constitution hanya mengizinkannya untuk "pengaturan aplikasi";
  - plugin pihak ketiga (*call-number*): memakai `ACTION_CALL` dan izin `CALL_PHONE`, bertentangan dengan FR-004.
- **Instruksi `docs/05-instruksi-speckit/UC-06.md` "Tidak ada plugin"** tidak berlaku lagi untuk UC-06 (design-notes D-2).

## R-02 Versi dan pemasangan plugin

- **Keputusan:** `@capacitor/app-launcher@^8` (cocok dengan `@capacitor/core` ^8.6.2 di proyek), dipasang dengan `npm install @capacitor/app-launcher@^8` lalu `npx cap sync android`.
- **Alasan:** semua plugin resmi lain di proyek berada di jalur mayor 8. Plugin ini tidak menambah izin di `AndroidManifest.xml`.
- **Catatan Android 11+ (visibilitas paket):** `startActivity` dengan `ACTION_VIEW` tidak memerlukan deklarasi `<queries>`; deklarasi itu hanya dibutuhkan untuk `canOpenUrl`, yang tidak dipakai. Karena itu manifest tidak diubah. Bila uji perangkat (quickstart langkah 2) menunjukkan sebaliknya, `<queries>` untuk skema `tel` ditambahkan sebagai perbaikan implement, bukan perubahan perilaku.

## R-03 Perilaku di peramban (pengembangan)

- **Keputusan:** `PhoneDialer` tetap memanggil `AppLauncher.openUrl`. Implementasi web plugin membuka `tel:110` lewat `window.open` dan mengembalikan `completed: true`. Bila panggilan plugin melempar galat (mis. plugin belum disinkronkan), `open()` mengembalikan `false` sehingga 2a tampil, bukan aplikasi tertutup (FR-008).
- **Alasan:** pola sama dengan `shared/lib` lain yang aman di peramban; tidak perlu cabang `Capacitor.isNativePlatform()` karena plugin sudah menyediakan implementasi web.

## R-04 Letak FSD

- **Keputusan:**
  - `PhoneDialer` → `shared/lib/phone-dialer.ts` (sejajar `DeviceSettings`, `DeviceCamera`: pembungkus kemampuan perangkat tanpa pengetahuan bisnis).
  - `Call110Button` → `features/call-110/ui/Call110Button.svelte` dengan public API `features/call-110/index.ts`.
  - Dipakai oleh `pages/beranda-warga` (`CitizenHomePage.svelte`) dan `pages/lapor-hasil` (`OutOfAreaPage.svelte`).
- **Alasan:** batasan peneliti ("fitur `features/call-110`"); tindakan pengguna yang dipakai ulang di dua halaman adalah *feature* dalam FSD. Impor `pages → features → shared` searah ke bawah.

## R-05 Anggota kelas di komponen Svelte

- **Keputusan:**
  - Konstruktor `Call110Button(label: string)` → prop `label` (Svelte 5 `$props()`).
  - `PHONE_NUMBER` statis hanya-baca → `export const PHONE_NUMBER = '110'` di `<script module>` komponen, diekspor ulang lewat `index.ts`.
  - `fallbackVisible` → `$state(false)` di komponen.
  - `showFallback()` → fungsi privat di `<script>` komponen.
- **Alasan:** pola komponen-sebagai-kelas boundary yang sama dengan UC-01 – UC-05 (mis. `OutOfAreaPage`, `ReportMap`).

## R-06 Gaya tombol (P-2)

- **Keputusan:** `Call110Button` memakai `shared/ui/Button` dengan ikon `telepon` (`shared/ui/Icon`) dan prop tampilan opsional `variant` (bawaan `primer`).
  - S5b (`OutOfAreaPage`): `primer`, sama seperti tautan UC-03 sekarang (design.md §7.10: Primer lalu Teks).
  - S3 (`CitizenHomePage`): `garis`, di dalam bagian `aksi-lain` bersama Draf dan Keluar, karena aksi utama Beranda adalah LAPOR (design.md §1 "satu aksi utama per layar", §8 pola Beranda).
- **Alasan:** `variant` hanya tampilan, tidak ada di sequence, jadi tidak ditulis di class diagram (aturan-diagram §4.3 butir 6). Dicatat untuk CDR.
- **Alternatif:** dua komponen terpisah per layar (menggandakan logika 2a; ditolak).

## R-07 Tampilan 2a

- **Keputusan:** teks 2a dirender di bawah tombol dalam `Call110Button`: kalimat "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." (token `--isi-m-*`, `--teks-sekunder`) dan "110" dengan token `--h1-*` / `--teks-utama`. Dibungkus `role="status"` agar dibacakan pembaca layar (design.md §10). Tanpa dialog, tanpa tombol tutup (FR-008).
- **Teks:** disimpan di `features/call-110/config/messages.ts`. Label tombol tetap milik halaman: "Hubungi Call Center 110" di `pages/beranda-warga/config/messages.ts` (baru), "Telepon 110" di `pages/lapor-hasil/config/messages.ts` (sudah ada, `CALL_110_LABEL`).

## R-08 Pengujian

- **Keputusan:** proyek hanya punya Playwright e2e (`npm run test`) di peramban, yang tidak dapat membuktikan aplikasi telepon terbuka. Bukti utama adalah *Black Box Testing* di perangkat fisik (`docs/04-testing/BBT-UC-06.md`, SC-001) mengikuti `quickstart.md`. `npm run check` dan `npm run lint` wajib lolos.
- **Alasan:** constitution dan pola UC-01 – UC-05 memakai BBT oleh peneliti sebagai uji penerimaan.
