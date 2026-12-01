# Research · UC-05 Memantau status dan riwayat laporan

> Fase 0 `/speckit-plan` (2026-12-01).
> **Masukan:**
> - `spec.md` (14 jawaban clarify);
> - `sequence-UC-05.puml` dan `class-UC-05.puml` (DRAF, menunggu CDR) sebagai batasan teknis;
> - `design-notes.md`;
> - kode UC-01 – UC-04 di `src/`;
> - batasan dari peneliti pada perintah plan (lokasi slice, komponen, endpoint).
>
> Setiap butir memakai format Keputusan · Alasan · Alternatif.

## R-01 · Letak `ReportHistoryService` (control) di `features/filter-reports`

- **Keputusan:** `ReportHistoryService`, `ReportHistoryPages`, `HistoryItem`, dan `HistoryFilter` ditempatkan di `features/filter-reports/model/`. Slice ini menjadi satu-satunya slice fitur UC-05, sesuai batasan peneliti.
- **Alasan:**
  - Peneliti menetapkan satu feature slice, `features/filter-reports`.
  - `ReportHistoryService` adalah satu kelas pengelola (design D-2) yang memegang daftar, saringan, detail, dan Laporan Terakhir. Memecahnya melanggar class diagram.
  - Beranda (`pages/beranda-warga`) dan Riwayat (`pages/riwayat`) sama-sama memakainya, jadi letaknya harus di bawah pages.
- **Alternatif:**
  - Slice baru `features/view-report-history` untuk service, dengan `filter-reports` hanya berisi saringan. Ditolak: saringan (`applyFilter`) adalah metode di kelas yang sama, dan peneliti tidak menyebut slice ini.
  - Menaruh service di `pages/riwayat`. Ditolak: `pages/beranda-warga` tidak boleh mengimpor pages lain.
- **Catatan CDR:** nama slice (`filter-reports`) lebih sempit daripada isinya. Bila peneliti ingin nama yang sesuai isi, cukup ganti nama folder; kelas dan metode tidak berubah.

## R-02 · `Incident` dipindah ke `entities/incident`

- **Keputusan:** `Incident` (kini `src/entities/report/model/incident.ts`, UC-03) dipindah ke `src/entities/incident/model/incident.ts` lalu diperluas (design D-5). Di slice yang sama ditambah `StatusHistory`, `TimelineStep`, `TimelineStepState`, ekspor ulang `RejectionReason`, dan `StatusBadge`.
  - `entities/report` (`Report`, `Report`) merujuknya lewat `#entities/incident/@x/report`.
  - `features/submit-report/model/report-submission-service.ts` mengganti impor `Incident` dari `#entities/report` ke `#entities/incident`.
- **Alasan:**
  - Batasan peneliti dan constitution (daftar entity: report, incident, draft, user, …) menempatkan konsep *Kejadian* di slice sendiri.
  - Status, riwayat, alasan penolakan, dan petugas melekat di Kejadian (BR-09, domain model).
- **Alternatif:** tetap di `entities/report`. Ditolak karena bertentangan dengan batasan lokasi FSD.
- **Dampak:** menyentuh dua berkas UC-03 yang sudah FIX (`report.ts`, `report-submission-service.ts`) hanya pada baris impor. Perilaku tidak berubah. Dicatat sebagai **P-1** untuk CDR.

## R-03 · `StatusBadge` dipindah dari `shared/ui` ke `entities/incident/ui`

- **Keputusan:** `src/shared/ui/StatusBadge/StatusBadge.svelte` (dibuat UC-03, R-20) dipindah ke `src/entities/incident/ui/StatusBadge.svelte` dan diekspor dari `#entities/incident`. Isinya tetap: label tujuh status + `'draft'`, warna dari token `--st-*` (`docs/design.md` §2.3).
  - Tiga pengimpor diubah ke `#entities/incident`: `pages/draf/ui/DraftCard.svelte`, `pages/lapor-hasil/ui/ReportSentPage.svelte`, `pages/lapor-hasil/ui/DuplicateReportPage.svelte`.
  - Ekspor di `shared/ui/index.ts` dihapus.
- **Alasan:**
  - Batasan peneliti: "StatusBadge di entities/incident/ui".
  - Lencana memetakan nilai `IncidentStatus`, yaitu konsep bisnis, bukan UI dasar.
  - Ketiga pengimpor ada di lapisan pages, sehingga impor ke entities sah.
- **Alternatif:** membiarkan `shared/ui/StatusBadge` dan membuat salinan di entities. Ditolak karena label akan ditulis di dua tempat (design.md: "Label hanya ditulis di komponen ini").
- **Dampak:** menyentuh tiga berkas UI UC-03/UC-04 (hanya impor). Dicatat sebagai **P-2** untuk CDR.

## R-04 · Komponen UI yang sudah ada dipakai ulang

| Permintaan | Keadaan di kode | Keputusan |
|---|---|---|
| "InfoBox di shared/ui" (komponen baru) | **Sudah ada**: `src/shared/ui/InfoBox/InfoBox.svelte` (UC-03, design.md §7.7; jenis info/peringatan/galat/sukses) | Dipakai ulang tanpa perubahan untuk Kotak Info 5a, 5b, pesan 2b dan 4a |
| Peta lokasi (design D-8) | **Sudah ada**: `src/shared/ui/LocationMap/LocationMap.svelte` (UC-03): peta mini statis 3×3 ubin OpenStreetMap + lingkaran akurasi + penanda, tanpa dependensi | Dipakai ulang oleh `ReportMap`. **Perluasan kecil:** prop opsional `onTileError?: () => void` yang dipanggil saat ubin gagal dimuat (FR-007a). Pemakaian UC-03 tidak berubah karena prop-nya opsional |
| AppBar, Button, Icon | Sudah ada di `shared/ui` | Dipakai ulang |
| Format waktu "17 Nov 2026 · 10.02 WIB" | Ditulis lokal di `pages/draf/ui/DraftCard.svelte` (UC-04 R-11) | Dipindah ke helper bersama `shared/lib/format-date-time.ts` dan dipakai kartu, detail, dan linimasa. `DraftCard` ikut memakai helper ini (perubahan hanya struktur, P-3) |

## R-05 · Sumber gambar peta (design D-8)

- **Keputusan:** `ReportMap` memakai `LocationMap` (ubin `tile.openstreetmap.org`, atribusi "© OpenStreetMap"), sama dengan UC-03. Tidak ada pustaka peta baru dan tidak ada plugin Capacitor.
- **Alasan:**
  - Constitution melarang menambah framework tanpa alasan.
  - Komponen ini sudah teruji di UC-03.
  - Peta di detail tidak perlu digeser (spec hanya meminta peta yang menandai lokasi).
- **Alternatif:**
  - Leaflet/MapLibre: dependensi baru dan fitur geser yang tidak diminta.
  - Membuka aplikasi peta: hanya untuk petugas (FR-20).
- **Deteksi gagal:** `ReportMap.render(location)` menunggu `LocationMap` selesai memuat. Bila satu ubin saja gagal (`onTileError`), promise ditolak dengan `MapLoadError`, lalu `ReportDetailPage.showMapUnavailable()` mengganti area peta dengan "Peta tidak dapat dimuat.". Koordinat dan akurasi tetap tampil sebagai teks.

## R-06 · Endpoint dan saringan (design D-3)

- **Keputusan:**
  - `ApiClient.getMyReports()` memanggil `GET /reports/mine` **tanpa** parameter `status`.
  - `ApiClient.getReportDetail(reportNumber)` memanggil `GET /reports/{no}` (nomor di-*encode*).
  - Saringan chip dijalankan di aplikasi oleh `ReportHistoryService.render()`.
- **Alasan:**
  - Class diagram menetapkan `getMyReports()` tanpa parameter.
  - Chip **Semua** dan **Draf** butuh seluruh daftar plus draf lokal, dengan urutan campuran (clarify T-02).
  - Status baru tampil setelah tab dibuka atau tarik-untuk-segarkan (T-12), jadi tidak perlu panggilan per chip.
- **Alternatif:** memanggil `GET /reports/mine?status=S` per chip, seperti tertulis di batasan peneliti dan `kebutuhan-api-mobile.md` butir 4. Ditolak: chip status menjadi butuh jaringan dan bisa memunculkan pesan 2b hanya karena berganti chip. Parameter `?status=` tetap tercantum di kontrak sebagai opsional dari server (`contracts/get-reports-mine.md`).
- **Catatan CDR:** ini **P-4**. Batasan peneliti menyebut `?status=`, dan plan memilih tidak memakainya. Bila peneliti meminta saringan di server, `getMyReports(status?)` perlu diubah di class diagram lebih dulu.

## R-07 · Bentuk data API dan mock

- **Keputusan:** usulan kontrak ada di `contracts/get-reports-mine.md` dan `contracts/get-report-detail.md`, memakai gaya field UC-03 (snake_case Indonesia: `report_no`, `waktu`, `main_report_no`). Pemetaan ke `ReportSummaryData`, `ReportDetailData`, `StatusHistoryData`, dan `RejectionReason` dilakukan di `shared/api/client.ts` dengan pola `INCIDENT_STATUS_VALUES`.
  - Item dengan `status` tidak dikenal dilewati.
  - Respons tanpa `report_no` dianggap respons tak terduga (2b/4a).
- **Mock** (`shared/api/mock/report-history.ts`, dipilih `handleMockRequest`):
  - menggabungkan laporan yang dikirim lewat mock `POST /reports` di sesi itu dengan data contoh: 7 status, 5 alasan tolak, laporan ganda (termasuk Ditolak dan Pemadaman Selesai), dan 1–3 foto;
  - skenario uji dipilih lewat kunci `localStorage` `mock-riwayat` (`normal`, `kosong`, `gagal`, `lambat`, `401`, `detail-gagal`). Pola ini setara dengan awalan `#…` pada keterangan di mock UC-03, tetapi GET tidak punya isi untuk diberi awalan.
- **Alasan:** constitution "Mock API" dan batasan peneliti. Bila kontrak final berbeda, hanya `client.ts`, `types.ts`, dan mock yang berubah.
- **Alternatif:**
  - Variabel lingkungan `VITE_MOCK_RIWAYAT`: butuh *build* ulang per skenario BBT, jadi ditolak.
  - Parameter URL: rute SPA di APK tidak mudah diubah penguji.

## R-08 · Letak `RejectionReason`, data API, dan `PoliceOfficer`

- **Keputusan:**
  - `enum RejectionReason` dan antarmuka `ReportSummaryData`, `ReportDetailData`, `StatusHistoryData` ditulis di `shared/api/types.ts`, sama dengan `IncidentStatus` dan `ReportSubmissionData`. `entities/incident` mengekspor ulang `RejectionReason`, dan label Indonesianya (BR-13) ada di `entities/incident/config/messages.ts`.
  - `PoliceOfficer` ditulis di `entities/user/model/police-officer.ts` (`extends User`, design D-6) dan dirujuk `entities/incident` lewat `#entities/user/@x/incident`.
- **Alasan:** `shared/api` tidak boleh mengimpor entities. Petugas Polres adalah jenis Pengguna (domain model).
- **Alternatif:** `PoliceOfficer` di `entities/incident`. Ditolak karena konsep Pengguna sudah punya slice `entities/user`.
- **Konfigurasi:** `package.json` "imports" ditambah `#entities/incident/@x/*` dan `#entities/user/@x/*` (pola `#entities/report/@x/*` UC-04).

## R-09 · Navigasi, rute, dan pemuatan ulang

- **Keputusan:**
  - **Navigasi bawah:** komponen baru `shared/ui/BottomNav` ("DS Mobile/Navigasi Bawah", Warga) dengan **dua** tab, Beranda dan Laporan (FR-001). Komponen ini dipasang di `CitizenHomePage` dan `ReportHistoryPage`.
  - **Rute baru:**
    - `src/app/routes/(warga)/riwayat/+page.svelte` (S8);
    - `src/app/routes/(warga)/riwayat/detail/+page.svelte` (S9). Keadaan detail disimpan di model halaman (pola `lapor/terkirim` UC-03), bukan parameter URL. Ini menjaga rute tetap statis untuk `adapter-static`.
  - **Pemuatan:**
    - tab Laporan → `ReportHistoryService.openHistory()`, lalu `ReportHistoryPage.open()` menavigasi ke `/riwayat`;
    - rute `/riwayat` **tidak** memuat ulang di `onMount`. Kembali dari detail dengan tombol Kembali (`history.back()`) mempertahankan `$state` chip, sedangkan posisi gulir dipulihkan SvelteKit (FR-002a);
    - rute `/beranda` memanggil `loadRecentReports()` di `onMount` ("saat Beranda Warga dibuka").
- **Alasan:** urutan panggilan sama dengan `sequence-UC-05.puml`; FR-002a.
- **Catatan:** kembali dari detail ke Beranda akan memicu `onMount` Beranda lagi, sehingga Laporan Terakhir dimuat ulang. Ini menyentuh temuan **DT-1** (design-notes §5) yang belum dijawab clarify. Perilaku ini dicatat sebagai **P-5** untuk CDR, bukan diputuskan diam-diam.

## R-10 · Tarik-untuk-segarkan, kerangka kartu, chip, dan carousel foto

- **Keputusan:** tanpa pustaka.
  - **Tarik-untuk-segarkan:** *pointer events* di `pages/riwayat/ui/ReportHistoryPage.svelte`. Bila daftar di posisi paling atas dan ditarik lebih dari ambang token `--tarik-ambang`, `onRefresh()` → `ReportHistoryService.refresh()`.
  - **Kerangka kartu (D-4):** komponen baru `shared/ui/SkeletonCard` (design.md §7.13).
  - **Chip saringan:** komponen baru `shared/ui/FilterChip` (design.md §7.15), dirangkai sembilan chip di `features/filter-reports/ui/FilterChips.svelte`.
  - **Keadaan kosong:** komponen baru `shared/ui/EmptyState` (design.md §7.13). UC-04 `DraftListPage` tetap memakai gayanya sendiri; penyeragaman tidak termasuk cakupan UC-05.
  - **Foto "1 / N":** `pages/laporan-detail/ui/PhotoCarousel.svelte` (CSS *scroll-snap*, penanda dari indeks).
- **Alasan:** constitution melarang framework UI baru, dan semua kebutuhan ini sederhana.
- **Token baru** di `tokens.css` diturunkan dari design.md: tinggi chip, kerangka, linimasa, ambang tarik.

## R-11 · Draf di daftar riwayat (UC-04 FR-012)

- **Keputusan:** `HistoryItem.ofDraft(draft)` memakai `draft.photo.takenAt` sebagai waktu urut (design D-9).
  - Kartu draf di riwayat adalah komponen `widgets/report-list/ui/DraftHistoryCard.svelte`: foto mini, lencana Draf, waktu lapor, tanpa nomor, status, dan tombol. Ketuk → `onOpenDrafts()` → `DraftResendService.openDraftList()`.
  - `DraftCard` UC-04 (dengan tombol Kirim ulang) tidak dipakai, karena isinya berbeda dan bersifat internal `pages/draf`.
- **Alasan:** clarify UC-04 T-07 (lencana "Draf", tanpa nomor dan status, ketuk → Daftar Draf). Widget boleh mengimpor `entities/draft`.

## R-12 · Linimasa (`Incident.timeline()`)

- **Keputusan:** urutan tetap `received → verified → assigned → in_progress → resolved → closed` (BR-05).
  - Entri `statusHistory` menjadi tahap `done` dengan `changedAt`, dan tahap terakhir yang terjadi menjadi `active`.
  - Tahap urutan tetap yang belum terjadi menjadi `pending` tanpa tanggal. Bila status sekarang `closed` atau `rejected`, tidak ada tahap `pending` (FR-008, BR-07).
  - Dihitung di entity; `StatusTimeline` (widget) hanya menggambar.
- **Alasan:** design D-5 dan sequence `RD -> I : timeline()`. Tidak ada logika transisi status di aplikasi (NFR-02); urutan hanya untuk tampilan.

## R-13 · Perluasan `Report` untuk laporan dari API (D-1, keputusan peneliti 2026-12-01)

- **Keputusan:** `src/entities/report/model/report.ts` diperluas.
  - `photo: Photo | null`, bernilai `null` untuk laporan dari API.
  - `photoUrls: string[]`: kosong untuk laporan lokal, terisi dari `foto_url`/`foto_urls`.
  - `static fromSummary(data)` dan `static fromDetail(data)` membuat `Report` tanpa memanggil `crypto.randomUUID()`, dengan `deviceReportId = ''`. Polanya sama dengan bendera statis privat pada `restore()` UC-04.
  - Getter `location`, `description`, `reportNumber`, dan `incident` UC-03 dipakai tanpa perubahan.
  - `status()` mengembalikan `incident.status`; dipanggil hanya untuk laporan dari API, yang selalu punya `incident`.
- **Penjaga `null`** pada pemakai `report.photo` UC-03/UC-04 (laporan lokal selalu punya foto, jadi perilaku tetap):
  - `Report.validate()`: `photo === null` dianggap foto belum ada;
  - `ReportSubmissionService.submit()`;
  - `DraftSaveService.saveDraft()`;
  - `pages/lapor/model/report-form-page.svelte.ts`.
- **Alasan:** keputusan peneliti, yaitu satu konsep Laporan = satu kelas.
- **Alternatif yang ditolak peneliti:** kelas terpisah `SubmittedReport` (design D-1 semula).
- **Catatan CDR:** PERLU TINJAU ULANG `class-UC-03.puml` (design-notes §7).

## Tidak ada NEEDS CLARIFICATION tersisa

Semua isian Technical Context terisi. Lima butir yang semula perlu keputusan **sudah diputuskan peneliti 2026-12-01** (plan.md "Temuan plan dan keputusan peneliti"), dan semuanya bukan perilaku baru:
- P-1: pindah `Incident`;
- P-2: pindah `StatusBadge`;
- P-3: helper waktu bersama;
- P-4: saringan di aplikasi;
- P-5: DT-1.

D-1 juga sudah diputuskan (R-13).
