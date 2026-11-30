# Research · UC-01 Mendaftar akun warga

> Fase 0 `/speckit-plan`. Setiap butir ditulis dalam format: Keputusan · Alasan · Alternatif yang dipertimbangkan.
> Batasan masukan: `sequence-UC-01.puml` dan `class-UC-01.puml` (DRAF, belum CDR), constitution v1.0.0, dan batasan umum dan khusus dari peneliti (pesan perintah plan, 2026-11-30).

## R-01 Rute SvelteKit di `src/app/routes`

- **Keputusan:** atur `files.routes: 'src/app/routes'` di opsi plugin `sveltekit()` dalam `vite.config.ts`. Berkas rute yang ada (`src/routes/+layout.ts`, `+layout.svelte`) dipindahkan ke sana. Isi bawaan (`+page.svelte` "Welcome to SvelteKit", folder `demo/`, `DemoLinks`, dan uji e2e demo) dihapus karena bukan bagian dari spec. `src/app.html` tetap di tempatnya.
- **Alasan:** CLAUDE.md §4 dan constitution mewajibkan rute di `src/app/routes`. SvelteKit 3.2 masih mendukung `files.routes`, meskipun opsi ini ditandai *deprecated* demi monorepo.
- **Alternatif:** (a) tetap di `src/routes`, ditolak karena melanggar CLAUDE.md; (b) monorepo, ditolak karena berlebihan untuk satu aplikasi.

## R-02 Impor lapisan FSD (diubah saat implement, 2026-11-30)

- **Keputusan (akhir):** *subpath imports* di `package.json`: `"#pages/*": "./src/pages/*/index.ts"`, dan pola yang sama untuk `#widgets/*`, `#features/*`, `#entities/*`, `#shared/*`. Impor ditulis `#shared/api`, `#entities/user`, dan seterusnya. Lapisan `app` tidak diberi pola karena tidak ada yang boleh mengimpornya.
- **Alasan:** keputusan awal (opsi `alias` SvelteKit dengan `$pages`, `$shared`, …) memunculkan peringatan SvelteKit 3.2 di `npm run check`: `config_option_deprecated_alias` ("Use subpath imports instead") dan `tsconfig_invalid` ("Imports from "$pages", … may not typecheck"). *Subpath imports* adalah cara yang dianjurkan SvelteKit 3, dan pola yang sama sudah dipakai proyek untuk `#lib`. Karena pola menunjuk langsung ke `index.ts`, impor ke dalam slice (melewati public API) tidak bisa ter-*resolve*. Aturan FSD jadi ditegakkan oleh alat, bukan hanya `grep`.
- **Diuji:** `npm run check` me-*resolve* `#shared/config` (nama ekspor yang salah ditolak), dan `npm run build` lolos.
- **Alternatif:** (a) `alias` `$…`, ditolak karena *deprecated* dan berisiko tidak lolos pemeriksaan tipe; (b) jalur relatif, ditolak karena pelanggaran lapisan sulit dilihat.

## R-03 Konflik lapisan pada `ApiClient.postRegistration(citizen: Citizen)`

- **Masalah:** di class diagram, `ApiClient` (boundary, `shared/api`) menerima `Citizen` (entity, `entities/user`). Di FSD, `shared` tidak boleh mengimpor `entities`.
- **Keputusan:** nama metode dan nama parameter dipertahankan: `postRegistration(citizen)`. Tipe parameternya adalah *interface* struktural `CitizenRegistrationData` di `shared/api/types.ts` (`name`, `phoneNumber`, `address`, `password`). `Citizen` memenuhi bentuk itu karena atributnya ditulis `readonly` publik. `shared` tetap tidak mengimpor `entities`.
- **Penyimpangan dari class diagram (bahan CDR):** (1) tipe parameter tertulis `CitizenRegistrationData`, bukan `Citizen`; (2) visibilitas atribut `Citizen` di diagram `-` (privat), di kode `readonly` publik. Diusulkan agar diagram diperbarui saat CDR (lihat temuan P-1 di plan.md).
- **Alternatif:** (a) `ApiClient` dipindah ke `entities/user/api`, ditolak karena batasan peneliti mewajibkan semua panggilan lewat `shared/api/client.ts`; (b) menambah `Citizen.toPayload()`, ditolak karena metode itu tidak punya pesan asal di sequence (§4.3 butir 2).

## R-04 Lokasi tipe galat dan isian

- **Keputusan:** `FieldError`, `ApiError`, dan `NetworkError` ada di `shared/api/errors.ts`. `RegistrationField` ada di `shared/api/types.ts`.
- **Alasan:** `ApiError` (lapisan `shared`) memuat `FieldError[]`, jadi `FieldError` harus berada di `shared` atau lebih rendah. `Citizen.validate()` (lapisan `entities`) boleh mengimpor dari `shared`.
- **Alternatif:** `FieldError` di `entities/user`, ditolak karena `shared` lalu harus mengimpor ke atas.

## R-05 Navigasi `LoginPage ↔ RegisterPage`

- **Masalah:** pesan `LP -> RP : open()` dan `RP -> LP : openAfterRegistration()` adalah panggilan antar-slice di lapisan `pages`, yang dilarang FSD.
- **Keputusan:** `open()` didefinisikan di `pages/daftar/model/navigation.ts`, dan `openAfterRegistration()` di `pages/masuk/model/navigation.ts`. Keduanya diekspor lewat `index.ts` slice masing-masing. Rute di lapisan `app` merangkai keduanya lewat *prop callback*: rute `/masuk` memberi `LoginPage` prop `onOpenRegister={open}`, dan rute `/daftar` memberi `RegisterPage` prop `onRegistered={openAfterRegistration}`. Rute hanya menyambungkan dan tidak berisi logika bisnis.
- **Penanda berhasil:** `openAfterRegistration()` memanggil `goto('/masuk', { state: { registered: true } })`. `LoginPage` membaca `page.state.registered` (`$app/state`) lalu memanggil `showRegistrationSuccess()`. Tidak ada parameter URL yang ikut tersimpan.
- **Alternatif:** (a) halaman saling impor, ditolak karena melanggar FSD; (b) *store* global "registered" di `shared`, ditolak karena menambah keadaan global yang tidak perlu; (c) parameter `?registered=1`, ditolak karena pesan akan muncul lagi setiap kali URL dibuka ulang.

## R-06 Pemeriksaan jaringan tanpa plugin (`NetworkStatus`)

- **Keputusan:** `NetworkStatus.isOnline()` di `shared/lib/network-status.ts` membaca `navigator.onLine` dan mengembalikan `Promise<boolean>` sesuai class diagram. Plugin `@capacitor/network` tidak dipakai.
- **Alasan:** batasan peneliti melarang plugin Capacitor di UC-01. WebView Android memperbarui `navigator.onLine` saat perangkat kehilangan koneksi. Kasus "terhubung tetapi internet tidak jalan" sudah tertangkap jalur kedua 5a (gagal terhubung atau batas waktu habis, `NetworkError`).
- **Alternatif:** `@capacitor/network`, ditolak karena batasan UC-01. Bisa ditinjau lagi di UC-03/UC-04.

## R-07 Batas waktu pengiriman (temuan desain D-4)

- **Keputusan:** batas waktu 15 detik untuk setiap permintaan di `shared/api/client.ts`, memakai `AbortController`. Batas waktu habis → `NetworkError` → 5a.
- **Alasan:** cukup longgar untuk jaringan lemah di Sekadau, dan cukup singkat agar warga tidak menunggu tanpa kepastian. Nilainya satu konstanta di `shared/config/api.ts`, jadi mudah diubah.
- **Alternatif:** 30 detik, ditolak karena warga menunggu terlalu lama tanpa umpan balik. Tanpa batas waktu, ditolak karena 5a tidak akan pernah terpicu.

## R-08 Klien API, variabel lingkungan, dan mock

- **Keputusan:** `shared/api/client.ts` berisi kelas `ApiClient` dan satu instans `apiClient`. Fungsi `request()` internal menangani: base URL dari `VITE_API_BASE_URL`; header `Authorization: Bearer <token>` **bila ada** penyedia token (belum ada di UC-01, akan diisi UC-02); JSON; batas waktu (R-07); serta pemetaan respons non-2xx menjadi `ApiError(status, fieldErrors, message)` dan kegagalan transport menjadi `NetworkError`. 401, 403, 409, dan 422 dipetakan ke `ApiError` dengan `status` yang sesuai. **Tindakan** untuk 401 (kembali ke layar masuk) dan 403 (sembunyikan tindakan) ditambahkan oleh UC yang memiliki sesi (UC-02 dan seterusnya), karena tidak ada di spec UC-01.
- **Mode mock:** `VITE_API_MODE=mock` mengarahkan `request()` ke `shared/api/mock/` (mock di tingkat fungsi, tanpa server). Bentuk data mengikuti `contracts/post-auth-register.md`. Aturan mock untuk BBT ada di kontrak.
- **Alasan:** kontrak final dari tim web belum ada (Assumptions spec.md). Constitution mewajibkan mock bisa diganti ke staging lewat variabel lingkungan.
- **Alternatif:** MSW atau server mock terpisah, ditolak karena menambah dependensi dan proses.

## R-09 Nama isian di API

- **Keputusan:** badan permintaan memakai kunci `nama`, `no_hp`, `alamat`, dan `kata_sandi`, sesuai `docs/03-api/kebutuhan-api-mobile.md` no. 1. Pemetaan ke `RegistrationField` (`name`, `phoneNumber`, `address`, `password`) ditulis sekali di `shared/api/types.ts`. Kunci galat 422 yang tidak dikenal masuk ke pesan umum (6b, tanpa isian).
- **Alasan:** nama di kode berbahasa Inggris (NFR-08), sedangkan kontrak API memakai nama tim web.
- **Alternatif:** memakai kunci API langsung di kode, ditolak karena melanggar NFR-08.

## R-10 Bentuk galat 422 (temuan desain D-3)

- **Keputusan sementara:** `{ "message": string, "errors"?: { "<kunci_isian>": string[] } }`. Pesan pertama per isian ditampilkan pada isian itu. Bila `errors` tidak ada, `message` ditampilkan sebagai pesan umum.
- **Alasan:** bentuk ini umum di API REST JSON dan memenuhi kedua cabang 6b. **Harus dikonfirmasi tim web.** Bila berbeda, hanya pemetaan di `shared/api/client.ts` dan mock yang berubah.
- **Alternatif:** *problem+json* (RFC 9457), dicatat sebagai pilihan bila tim web memakainya.

## R-11 Token desain, huruf, dan Tailwind

- **Keputusan:** token ditulis di `src/app/styles/tokens.css` (lokasi CLAUDE.md §4, yang mengalahkan contoh jalur `src/lib/styles` di design.md §11; isinya sama dengan blok CSS design.md §11). Token huruf ditambah ukuran tipografi §3 sebagai variabel (`--huruf-h1-ukuran` dan seterusnya). Berkas ini diimpor di `src/app/routes/+layout.svelte`. Huruf dibundel lokal dengan `@fontsource/bricolage-grotesque` dan `@fontsource/hanken-grotesk` (design.md §3). JetBrains Mono belum dibutuhkan di UC-01.
- **Tailwind:** sudah terpasang sejak *scaffold* (`layout.css`). Komponen UC-01 memakai CSS *scoped* dengan `var(--token)` dan **tidak** memakai kelas utilitas Tailwind, agar tidak ada nilai warna atau ukuran yang ditulis langsung. Penghapusan Tailwind di luar cakupan UC-01 dan dicatat untuk peneliti.
- **Alternatif:** memakai tema Tailwind sebagai token, ditolak karena sumber token yang disepakati adalah `tokens.css`.

## R-12 Komponen `shared/ui` dan cakupan keadaan

- **Keputusan:**
  - `Button`: 5 gaya (`primer`, `sekunder`, `garis`, `teks`, `bahaya`), keadaan ditekan (`:active` → `--brand-primer-tekan`), dan nonaktif (atribut `disabled`). Keadaan **memuat** tidak dibuat di UC-01 karena spec tidak menyebut indikator memuat (lihat P-2).
  - `TextField`: Default, Fokus, Galat (design.md §7.3), dengan label, `bind:value`, `type`, `error`, dan `aria-invalid`/`aria-describedby`.
  - `AppBar`: judul H2 dengan tombol kembali **opsional** (prop `onBack`). Di UC-01 dipakai **tanpa** tombol kembali karena spec tidak mengatur kembali dari layar Daftar Akun (lihat P-3).
  - Tinggi sentuh minimal 44 px.
- **Alasan:** batasan peneliti dan design.md §7.1–§7.3, tanpa menambah perilaku di luar spec.
- **Alternatif:** pustaka komponen UI siap pakai, ditolak oleh constitution.

## R-13 Privasi

- **Keputusan:** tidak ada `console.*` yang mencetak isi permintaan, respons, nomor HP, atau kata sandi, termasuk di mock. Objek `Citizen` tidak disimpan ke `Preferences`, `localStorage`, `sessionStorage`, atau *store* global. Objek itu hanya hidup di dalam fungsi kirim `RegisterPage` sampai `register()` selesai. Nilai isian kata sandi dikosongkan pada 6a sesuai spec.
- **Alasan:** constitution prinsip VI, NFR-06, dan FR-010.
