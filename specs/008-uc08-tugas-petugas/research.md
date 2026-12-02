# Research · UC-08 Melihat kejadian yang ditugaskan

> Fase 0 `/speckit-plan` (2026-12-02). Tidak ada `NEEDS CLARIFICATION` di Technical Context; butir di bawah adalah keputusan teknis dari batasan peneliti, `design-notes.md` §5 (P-1 – P-4 design), dan kode UC-02 – UC-07.

## R-01 · Membuka aplikasi peta dan peramban (Buka peta, 5a)

- **Decision:** `MapApp.open(location)` memanggil `AppLauncher.openUrl({ url: 'geo:<lat>,<lng>?q=<lat>,<lng>' })`; `WebBrowser.openMap(location)` memanggil `AppLauncher.openUrl({ url: 'https://www.google.com/maps/search/?api=1&query=<lat>,<lng>' })`. Keduanya mengembalikan `completed` (`false` bila tidak ada aplikasi yang menangani atau plugin galat), pola `PhoneDialer.open()` UC-06. Koordinat ditulis dengan `Number.prototype.toString()` (titik desimal, tanda minus dipertahankan untuk lintang selatan, US3-3).
- **Rationale:** spec 5a (T-10) mensyaratkan aplikasi tahu bila aplikasi peta tidak tersedia, lalu beralih ke peramban, lalu menampilkan pesan bila peramban juga gagal. Di Android, `AppLauncher.openUrl` memanggil `startActivity(ACTION_VIEW)` dan menangkap `ActivityNotFoundException`, sehingga hasilnya dapat dibedakan; tidak perlu deklarasi `<queries>` karena tidak memakai `canOpenUrl`. Tidak ada plugin, SDK, atau kunci peta baru (sesuai batasan "tanpa plugin peta").
- **Constitution:** constitution 1.2.0 membatasi `@capacitor/app-launcher` pada tautan `tel:`. Atas keputusan peneliti 2026-12-02 constitution **diamandemen ke 1.3.0** (MINOR) agar plugin yang sama boleh membuka tautan `geo:` dan `https` peta web untuk UC-08 serta mengetahui apakah berhasil. Amandemen dikomit tersendiri oleh peneliti.
- **Alternatives considered:**
  - navigasi WebView (`window.location`/`<a href="geo:…">`): Capacitor meneruskan skema asing ke intent, tetapi tidak memberi tahu berhasil/gagal → 5a tidak dapat diwujudkan;
  - selalu tautan `https` Google Maps: menyimpang dari spec (aplikasi peta dulu, peramban sebagai cadangan);
  - `@capacitor/browser` untuk peramban: plugin baru yang tidak diizinkan constitution dan tidak memberi tahu ketiadaan peramban.
- **Di peramban pengembangan:** implementasi web plugin membuka tab baru (`window.open`) dan mengembalikan `completed: true`; skema `geo:` tidak dikenal peramban, jadi skenario 5a diuji di Android fisik.

## R-02 · Letak control dan boundary dalam FSD

- **Decision:**
  - `TaskListService` di `pages/tugas/model`, `IncidentDetailService` di `pages/kejadian-detail/model` (control khusus satu layar);
  - `MapApp`, `WebBrowser` di `features/open-map/model` (tindakan pengguna "Buka peta", sesuai batasan peneliti);
  - `TaskItem` di `entities/assignment`; perluasan `Incident` + `PriorityBadge` di `entities/incident`; `Report.fromIncidentDetail` di `entities/report`;
  - `TaskData`, `IncidentDetailData`, `Priority` di `shared/api/types.ts` (pola `ReportDetailData`, `IncidentStatus`).
- **Rationale:** batasan peneliti menyebut `pages/tugas`, `pages/kejadian-detail`, `features/open-map`, `entities/incident`, `entities/assignment`. Control yang hanya dipakai satu halaman sah berada di segmen `model` page (FSD). `IncidentDetailService` boleh mengimpor `features/open-map` (page → feature).
- **Lintas page:** kartu di P1 membuka detail (`TL -> IDS : openDetail(id)`), dan notifikasi UC-07 membuka detail (`PNS -> IDS`). Keduanya dirangkai di lapisan app (`app/providers/assignment.ts`, rute), karena `pages/tugas` tidak boleh mengimpor `pages/kejadian-detail` dan `features/push-notifications` tidak boleh mengimpor pages (pola UC-07 P-4).
- **Alternatives considered:** control di `features/view-assignments` seperti UC-05 `features/filter-reports` — ditolak karena tidak diminta peneliti dan logikanya tidak dipakai ulang di layar lain.

## R-03 · Rute dan grup `(petugas)`

- **Decision:** `src/app/routes/tugas/+page.svelte` dipindah ke `src/app/routes/(petugas)/tugas/+page.svelte` (URL tetap `/tugas`); rute baru `src/app/routes/(petugas)/tugas/kejadian/+page.svelte` (URL `/tugas/kejadian`) untuk P2, P2i, P2t. Nomor kejadian tidak diletakkan di URL; `IncidentDetailPage.open(incidentId)` menyimpannya di `$state` halaman (revisi P-1).
- **Rationale:** grup `(petugas)` sesuai batasan peneliti dan pola `(warga)`. Rute statis tanpa parameter cocok dengan adapter-static (SPA, `fallback`) dan pola UC-05 (`/riwayat/detail`). `resolve('/tugas')` di `pages/tugas/model/navigation.ts` diganti `resolve('/(petugas)/tugas')`, karena tipe `resolve` SvelteKit memakai ID rute bergrup (URL tetap `/tugas`; ditemukan saat implement T001).
- **Alternatives considered:** `/tugas/[id]` — sah di SPA, tetapi menambah pola baru dan tidak diperlukan karena nomor dibawa `open(incidentId)`.

## R-04 · Kapan daftar dimuat (FR-009c, T-05)

- **Decision:** rute `(petugas)/tugas/+page.svelte` memanggil `taskListService.openList()` di `afterNavigate` **kecuali** `navigation.type === 'popstate'` (kembali dari detail). Tab Tugas, `AuthService.openHome()`, notifikasi → Daftar Tugas, dan `goto('/tugas')` lainnya selalu memuat. Tarik-untuk-segarkan dan Coba Lagi memanggil `refresh()`. Daftar disimpan di `$state` modul halaman, sehingga kembali dari detail menampilkan kartu yang sama dan SvelteKit memulihkan posisi gulir.
- **Rationale:** urutan sequence `AS/NL -> TL : open()` → `TL -> TLS : openList()` dan aturan "kembali dari detail tidak memuat ulang" (D-9). `afterNavigate` adalah satu-satunya tempat yang tahu jenis navigasi; rute hanya meneruskan peristiwa, bukan logika bisnis.
- **Alternatives considered:** `onMount` tanpa syarat (memuat ulang saat kembali, melanggar FR-009c); penanda manual di modul (rapuh saat tombol Kembali sistem dipakai).

## R-05 · Pakai ulang komponen UC-05 (design P-2)

- **Decision:** pindahkan `ReportMap` (`reportMap`, `MapLoadError`, `mapView`) + `ReportMapView.svelte` ke `widgets/report-map`, dan `PhotoCarousel.svelte` ke `widgets/photo-carousel`, beserta teks `MAP_UNAVAILABLE` dan `PHOTO_ALT`. `pages/laporan-detail` mengimpor dari widget itu; perilaku UC-05 tidak berubah. Linimasa memakai `widgets/status-timeline` yang sudah ada.
- **Rationale:** FSD melarang `pages/kejadian-detail` mengimpor `pages/laporan-detail`. Isi detail kejadian (foto "1 / N", peta mini dengan "Peta tidak dapat dimuat.", linimasa) sama dengan UC-05 (T-09, T-11).
- **Alternatives considered:** menyalin komponen ke halaman baru (duplikasi); memindahkan ke `shared/ui` (`ReportMap` bergantung pada `GeoLocation` di entities, jadi tidak boleh di shared).

## R-06 · Lencana Prioritas

- **Decision:** `PriorityBadge.svelte` baru di `entities/incident/ui`, diekspor dari `entities/incident` bersama `StatusBadge`. Prop `priority: Priority`; label `PRIORITY_LABELS` di `entities/incident/config/messages.ts` (`emergency` → "Darurat" dengan ikon segitiga, `nonEmergency` → "Tidak Darurat"). Token `--prioritas-darurat-*` dan `--prioritas-biasa-*` sudah ada di `tokens.css`. Bila `priority === null`, pemanggil tidak merender lencana (FR-003b).
- **Rationale:** `docs/design.md` §7.4a dan batasan peneliti. Ikon `peringatan` (segitiga) ditambah ke `shared/ui/Icon` karena belum ada (`docs/design.md` §4 menyebutnya untuk UC berikutnya); tombol Buka peta memakai ikon `peta` yang sudah ada.

## R-07 · Bentuk data dan mock API

- **Decision:** kontrak usulan `contracts/get-assignments.md` dan `contracts/get-incident-detail.md`. `ApiClient.getAssignments()` dan `getIncidentDetail(incidentId)` memetakan JSON (snake_case Indonesia, pola UC-05) ke `TaskData` dan `IncidentDetailData`. Mock baru `shared/api/mock/assignments.ts` memakai peran dari token tiruan (`mock-token-<hp>`, tabel `mock/login.ts`):
  - `081200000102` Petugas Polres; `081200000103` Petugas Instansi (Damkar); `081200000104` personel Polsek (Petugas Instansi);
  - skenario `localStorage["mock-tugas"]`: `kosong`, `gagal`, `detail-gagal`, `401`, `tanpa-peta` (koordinat yang ubinnya gagal tidak relevan; peta mini diuji dengan mode luring).
- **Rationale:** constitution "Mock API" dan batasan peneliti. Data contoh mencakup kondisi batas BBT: semua status, prioritas kosong, laporan ganda (detail hanya laporan utama), penugasan + disposisi pada kejadian yang sama, penarikan, keterangan 0 dan 300 karakter, foto 1 dan 3, lintang negatif.

## R-08 · `Incident` ↔ `Report` (rujukan antar-entity)

- **Decision:** `entities/incident` mengimpor `Report` lewat `#entities/report/@x/incident` (berkas `@x` baru); `entities/report` sudah mengimpor `Incident` lewat `#entities/incident/@x/report`. `entities/assignment` mengimpor `Incident` lewat `#entities/incident/@x/assignment` (berkas baru). Entri `imports` di `package.json` untuk `#entities/report/@x/*` dan `#entities/incident/@x/*` sudah ada.
- **Rationale:** constitution "rujukan antar-entity memakai notasi `@x`". Impor melingkar `Incident` ↔ `Report` aman karena kedua kelas hanya saling dipakai di dalam metode statis/instans, bukan saat modul dievaluasi.
- **Catatan:** `Report.fromIncidentDetail(data)` membuat laporan utama tanpa `markSent()` (laporan itu tidak perlu menunjuk balik ke kejadian di UC-08); `Incident.fromDetail()` menyimpannya di `mainReport`.

## R-09 · Slot tombol perubahan status (4a, T-12)

- **Decision:** `IncidentDetailPage.svelte` menerima prop opsional `statusActions?: Snippet` yang dirender di bawah isi detail hanya bila diberikan. UC-08 tidak memberikannya, sehingga P2 tampil sama dengan P2i (FR-007). UC-09 mengisi slot ini lewat rute.
- **Rationale:** batasan peneliti ("tombol ubah status hanya disiapkan sebagai slot") dan D-10 design (tanpa pesan di cabang 4a). Slot bukan metode kelas, jadi tidak menambah operasi tanpa pesan asal.

## Verifikasi perangkat

- **R-01 (2026-12-02, Redmi Note 8 Pro, oleh peneliti):** lulus. Buka peta membuka aplikasi peta pada koordinat laporan utama; tanpa aplikasi peta terbuka peta web di peramban; tanpa keduanya tampil "Lokasi tidak dapat dibuka di aplikasi peta." (US3-1 – US3-6).
