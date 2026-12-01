# Implementation Plan: UC-05 · Memantau status dan riwayat laporan

**Status**: FIX (CDR-UC-05, 2026-12-01) | **Branch**: `nasidfurqon/monitoring_history` (folder fitur `specs/005-uc05-riwayat-status`) | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**:
- `spec.md` (Clarifications 2026-12-01 sesi 1–3);
- `robustness.puml` (FIX, PDR-UC-05);
- `sequence-UC-05.puml` dan `class-UC-05.puml` (DRAF, batasan teknis), `design-notes.md`;
- batasan peneliti pada perintah `/speckit-plan`.

## Summary

Warga memantau laporannya lewat tab **Laporan** (= "tab Riwayat"). Layar Riwayat Laporan (S8) menggabungkan laporan dari `GET /reports/mine` dengan draf lokal UC-04, diurutkan menurut waktu lapor (terbaru di atas), dan dapat disaring dengan chip Semua / Draf / 7 status. Satu layar Detail Laporan (S9, dengan keadaan S9b/S9c/S15) menampilkan:
- lencana status dan nomor;
- Data Laporan: foto "1 / N", koordinat dan akurasi beserta peta, keterangan, tanggal;
- nama Petugas Polres sejak Petugas Ditugaskan;
- linimasa Riwayat Status dengan tahap berikutnya redup;
- Kotak Info alasan penolakan (5a) dan laporan utama (5b).

Beranda menampilkan maksimal 3 laporan terakhir. Kegagalan memuat ditangani dengan pesan + Coba Lagi (2b/4a); 401 mengikuti \*a UC-02.

**Pendekatan teknis:**
- Satu control `ReportHistoryService` di `features/filter-reports`. Saringan dijalankan di aplikasi atas daftar yang sudah dimuat (R-06).
- Entity `Report` UC-03 diperluas untuk laporan dari API (D-1, keputusan peneliti), sedangkan `Incident`, `StatusHistory`, dan `TimelineStep` berada di slice baru `entities/incident` (R-02).
- Widget `report-list` dan `status-timeline`; halaman `pages/riwayat` dan `pages/laporan-detail`.
- Peta memakai `shared/ui/LocationMap` UC-03 (R-05). Tidak ada dependensi baru.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Svelte 5 (runes), SvelteKit 2: sama dengan UC-01 – UC-04.

**Primary Dependencies**: `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `ssr = false`, `fallback: 'index.html'`), `@capacitor/core` + Android. **Tidak ada dependensi atau plugin baru.** Peta = ubin OpenStreetMap lewat `LocationMap` yang sudah ada.

**Storage**:
- Tidak ada penyimpanan baru. Draf dibaca lewat `DraftRepository.listDrafts()` (UC-04, `DraftStore`).
- Daftar laporan **tidak** disimpan di perangkat (clarify T-05: tanpa salinan data lama).
- Keadaan tampilan disimpan di modul `$state` selama aplikasi berjalan.

**Testing**: Black Box Testing manual oleh peneliti di Android fisik (constitution), dipandu `quickstart.md`. Tanpa unit test otomatis. Gerbang: `npm run check` dan `npm run build`.

**Target Platform**: Android (Capacitor WebView), dan peramban untuk pengembangan.

**Project Type**: mobile-app (SPA SvelteKit + Capacitor), satu proyek `src/` dengan Feature-Sliced Design.

**Performance Goals**: SC-005, status dan petugas sebuah laporan terlihat dalam ≤ 2 ketukan dari tab Laporan. Daftar dan detail masing-masing satu permintaan API. Ganti chip tanpa permintaan API (R-06).

**Constraints**:
- `REQUEST_TIMEOUT_MS` 15 s (UC-01 R-07); lewat batas → 2b/4a.
- Tidak menampilkan posisi petugas (BR-14, constitution VI).
- Tanpa log nomor HP atau token (FR-015).
- Token dan warna dari `tokens.css` (constitution VII).
- Area sentuh ≥ 44 dp.

**Scale/Scope**:
- 2 layar baru (S8, S9) dan 1 layar diperluas (S3).
- 2 endpoint GET.
- 4 slice baru: `pages/riwayat`, `pages/laporan-detail`, `widgets/report-list`, `widgets/status-timeline`.
- 2 slice baru lainnya: `features/filter-reports`, `entities/incident`.
- Data per Warga diperkirakan puluhan laporan, tanpa paginasi (spec tidak mengatur).

## Constitution Check

*GATE: dicek sebelum Fase 0 dan diulang setelah Fase 1.*

| Prinsip / batasan | Status | Bukti |
|---|---|---|
| I. Satu UC, satu spesifikasi | Lolos | `specs/005-uc05-riwayat-status/spec.md` |
| II. Spec dulu, tanpa perilaku tambahan | Lolos dengan catatan | Semua perilaku berasal dari spec (14 clarify). Keadaan memuat (D-4) adalah tampilan. DT-1 / P-5 dicatat, tidak diputuskan diam-diam |
| III. ICONIX: robustness FIX, sequence/class sebelum kode, metode dari pesan | Lolos | PDR-UC-05 lolos. 46/46 metode class punya pesan asal (design-notes §6). Sequence/class menunggu CDR |
| IV. Peran dan kewenangan | Lolos | Warga hanya melihat; tidak ada aksi ubah status di UC-05. Bagian konfirmasi UC-10 tidak dibuat |
| V. Andal di jaringan lemah | Lolos | Draf tetap tampil saat daftar gagal (2b). Pesan + Coba Lagi. Peta gagal tidak menggagalkan detail |
| VI. Privasi dan keamanan | Lolos | HTTPS lewat `ApiClient`; posisi petugas tidak pernah diminta maupun ditampilkan; tanpa log isi respons; nomor laporan utama tidak dapat dibuka (T-11) |
| VII. Antarmuka konsisten | Lolos | Teks Indonesia di `config/messages.ts`; label status hanya di `StatusBadge`; token baru diturunkan dari design.md (R-10) |
| Stack: tanpa framework UI / state baru | Lolos | Tanpa dependensi baru (R-05, R-10) |
| Backend: logika status di API; kode HTTP | Lolos | Aplikasi tidak menghitung status. `timeline()` hanya urutan tampilan (R-12). 401 → layar Masuk; 403/409/422 tidak relevan untuk GET (→ 2b/4a) |
| Plugin Capacitor | Lolos | Tidak ada plugin baru |
| FSD: impor ke bawah, `index.ts` tanpa `export *`, `@x` antar-entity, rute hanya merangkai, API lewat `shared/api` | Lolos | Lihat "Pernyataan aturan lapisan FSD" |
| Mock API selama kontrak belum final | Lolos | `shared/api/mock/report-history.ts` (R-07) |

**Setelah Fase 1 (dicek ulang):** tetap lolos. Pemindahan `Incident` dan `StatusBadge` (P-1, P-2) mengubah impor di kode UC-03/UC-04 tanpa mengubah perilaku. Keduanya dicatat untuk CDR, bukan pelanggaran constitution.

## Project Structure

### Documentation (this feature)

```text
specs/005-uc05-riwayat-status/
├── spec.md                 # specify + clarify (sesi 1–3)
├── robustness.puml         # FIX (PDR-UC-05)
├── robustness-notes.md     # FIX (PDR-UC-05)
├── sequence-UC-05.puml     # /speckit-design (DRAF → CDR)
├── class-UC-05.puml        # /speckit-design (DRAF → CDR)
├── design-notes.md         # /speckit-design
├── plan.md                 # berkas ini
├── research.md             # Fase 0
├── data-model.md           # Fase 1
├── quickstart.md           # Fase 1
├── contracts/
│   ├── get-reports-mine.md # Fase 1
│   └── get-report-detail.md
├── checklists/requirements.md
└── tasks.md                # /speckit-tasks (belum dibuat)
```

### Source Code (repository root)

Tanda: **[B]** baru · **[U]** diubah · tanpa tanda = sudah ada, dipakai ulang.

```text
src/
├── app/
│   ├── providers/
│   │   └── history.ts                                   [B] instans ReportHistoryService
│   ├── routes/(warga)/
│   │   ├── beranda/+page.svelte                         [U] onTabReports, onMount loadRecentReports, onOpenReport
│   │   └── riwayat/
│   │       ├── +page.svelte                             [B] merangkai ReportHistoryPage
│   │       └── detail/+page.svelte                      [B] merangkai ReportDetailPage
│   └── styles/tokens.css                                [U] token chip, kerangka, linimasa, navigasi bawah, tarik
├── pages/
│   ├── beranda-warga/
│   │   ├── index.ts                                     [U] ekspor citizenHomePage
│   │   ├── config/messages.ts                           [U] "LAPORAN TERAKHIR", label tab
│   │   ├── model/recent-reports.svelte.ts               [B] showRecentReports(), hideRecentReports()
│   │   └── ui/CitizenHomePage.svelte                    [U] BottomNav + bagian Laporan Terakhir (ReportCard)
│   ├── riwayat/                                         [B] S8
│   │   ├── index.ts
│   │   ├── config/messages.ts
│   │   ├── model/report-history-page.svelte.ts
│   │   └── ui/ReportHistoryPage.svelte
│   ├── laporan-detail/                                  [B] S9 (S9b, S9c, S15)
│   │   ├── index.ts
│   │   ├── config/messages.ts
│   │   ├── model/report-detail-page.svelte.ts
│   │   ├── model/report-map.svelte.ts                   ReportMap, MapLoadError
│   │   └── ui/{ReportDetailPage,ReportMapView,PhotoCarousel}.svelte
│   ├── lapor/model/report-form-page.svelte.ts          [U] penjaga report.photo null (D-1)
│   ├── draf/ui/DraftCard.svelte                         [U] impor StatusBadge dari entities/incident; format waktu dari shared/lib (P-2, P-3)
│   └── lapor-hasil/ui/{ReportSentPage,DuplicateReportPage}.svelte   [U] impor StatusBadge (P-2)
├── widgets/                                             [B] lapisan baru (sudah ada alias #widgets/*)
│   ├── report-list/
│   │   ├── index.ts
│   │   └── ui/{ReportList,DraftHistoryCard}.svelte
│   └── status-timeline/
│       ├── index.ts
│       └── ui/StatusTimeline.svelte
├── features/
│   ├── filter-reports/                                  [B]
│   │   ├── index.ts
│   │   ├── model/{report-history-service,report-history-pages,history-item,history-filter}.ts
│   │   └── ui/FilterChips.svelte
│   ├── submit-report/model/report-submission-service.ts [U] impor Incident dari #entities/incident (P-1); penjaga report.photo null (D-1)
│   └── save-draft/model/draft-save-service.ts       [U] penjaga report.photo null (D-1)
├── entities/
│   ├── incident/                                        [B]
│   │   ├── index.ts
│   │   ├── @x/report.ts                                 Incident untuk entities/report
│   │   ├── config/messages.ts                           label RejectionReason (BR-13)
│   │   ├── model/{incident,status-history,timeline-step}.ts   incident.ts dipindah dari entities/report (P-1)
│   │   └── ui/StatusBadge.svelte                        dipindah dari shared/ui (P-2)
│   ├── report/
│   │   ├── index.ts                                     [U] + ReportCard; − Incident
│   │   ├── model/report.ts                              [U] D-1: photoUrls, fromSummary/fromDetail, status/isRejected/isDuplicate, photo: Photo | null; impor Incident lewat @x (P-1)
│   │   ├── model/incident.ts                            [dihapus → entities/incident]
│   │   └── ui/ReportCard.svelte                         [B]
│   └── user/
│       ├── index.ts                                     [U] + PoliceOfficer
│       ├── @x/incident.ts                               [B]
│       └── model/police-officer.ts                      [B]
└── shared/
    ├── api/
    │   ├── client.ts                                    [U] getMyReports(), getReportDetail()
    │   ├── types.ts                                     [U] RejectionReason, ReportSummaryData, ReportDetailData, StatusHistoryData, kode → enum
    │   ├── index.ts                                     [U] ekspor tipe baru
    │   └── mock/{index.ts [U], report-history.ts [B], report.ts [U] akses baca laporan sesi}
    ├── lib/
    │   ├── format-date-time.ts                          [B] "17 Nov 2026 · 10.02 WIB" (P-3)
    │   └── index.ts                                     [U]
    └── ui/
        ├── BottomNav/BottomNav.svelte                   [B]
        ├── FilterChip/FilterChip.svelte                 [B]
        ├── SkeletonCard/SkeletonCard.svelte             [B]
        ├── EmptyState/EmptyState.svelte                [B]
        ├── LocationMap/LocationMap.svelte               [U] prop opsional onTileError (R-04)
        ├── StatusBadge/                                 [dihapus → entities/incident/ui] (P-2)
        └── index.ts                                     [U]
package.json                                             [U] "imports": #entities/incident/@x/*, #entities/user/@x/*
```

**Structure Decision**: satu proyek SvelteKit dengan FSD seperti UC-01 – UC-04. Lapisan `widgets` mulai dipakai di UC-05 (aliasnya sudah ada di `package.json`).

### Berkas per slice dan isinya

| Slice | Berkas | Isi |
|---|---|---|
| app | `providers/history.ts` [B] | `new ReportHistoryService({ citizenHomePage, reportHistoryPage, reportDetailPage }, apiClient, draftRepository, () => authService.currentUserId())`, mengikuti `note over RHS` |
| app | `routes/(warga)/riwayat/+page.svelte` [B] | `<ReportHistoryPage onFilter onRefresh onOpenReport onOpenDrafts onCreateReport onHome />` → `reportHistoryService.applyFilter / refresh / openDetail`, `draftResendService.openDraftList`, `reportService.startReport`, `openCitizenHome`. **Tanpa** `onMount` load (FR-002a, R-09) |
| app | `routes/(warga)/riwayat/detail/+page.svelte` [B] | `<ReportDetailPage onRetry={(no) => reportHistoryService.openDetail(no)} onBack={() => history.back()} />` |
| app | `routes/(warga)/beranda/+page.svelte` [U] | `onMount(() => reportHistoryService.loadRecentReports())`; `onTabReports` → `openHistory()`; `onOpenReport` → `openDetail(no)` |
| pages/riwayat | `model/report-history-page.svelte.ts` | objek `reportHistoryPage` (metode «boundary») + `historyView` `$state`; `open()` → `goto('/riwayat')` bila belum di sana |
| pages/riwayat | `ui/ReportHistoryPage.svelte` | AppBar "Riwayat Laporan", `FilterChips`, `SkeletonCard`, `ReportList`, `InfoBox` 2b + Coba Lagi, `EmptyState` 2a + Buat Laporan, tarik-untuk-segarkan, `BottomNav` |
| pages/laporan-detail | `model/report-detail-page.svelte.ts` | objek `reportDetailPage` + `detailView`; `open()` → `goto('/riwayat/detail')`; `showDetail()` memanggil `report.incident.timeline()` dan `reportMap.render()` |
| pages/laporan-detail | `model/report-map.svelte.ts` | objek `reportMap.render(location)` + `class MapLoadError` |
| pages/laporan-detail | `ui/ReportDetailPage.svelte`, `ui/ReportMapView.svelte`, `ui/PhotoCarousel.svelte` | lencana + nomor; `InfoBox` 5a/5b/4a; Data Laporan; petugas (bila ada); `StatusTimeline` |
| pages/beranda-warga | `model/recent-reports.svelte.ts`, `ui/CitizenHomePage.svelte` | `recentReportsView` + `showRecentReports/hideRecentReports`; bagian Laporan Terakhir (`ReportCard`) dan `BottomNav` |
| widgets/report-list | `ui/ReportList.svelte`, `ui/DraftHistoryCard.svelte` | daftar `HistoryItem[]` atau `ReportDraft[]`; kartu laporan = `ReportCard`, kartu draf = `DraftHistoryCard` (lencana Draf, tanpa nomor/status, ketuk → `onOpenDrafts`) |
| widgets/status-timeline | `ui/StatusTimeline.svelte` | menggambar `TimelineStep[]` (design.md §7.11): done / active / pending |
| features/filter-reports | `model/report-history-service.ts` | `ReportHistoryService` (semua metode class-UC-05) |
| features/filter-reports | `model/report-history-pages.ts` | `ReportHistoryPages` + interface struktural `ReportHistoryPageView`, `ReportDetailPageView`, `RecentReportsView` |
| features/filter-reports | `model/history-item.ts`, `model/history-filter.ts` | `HistoryItem`, `HistoryItemKind`, `HistoryFilter`, `HistoryFilterKind` |
| features/filter-reports | `ui/FilterChips.svelte` | sembilan `FilterChip` (Semua, Draf, 7 status) → `onFilter(HistoryFilter)` |
| entities/incident | `model/incident.ts`, `model/status-history.ts`, `model/timeline-step.ts`, `config/messages.ts`, `ui/StatusBadge.svelte`, `@x/report.ts` | lihat data-model.md |
| entities/report | `model/report.ts` [U], `ui/ReportCard.svelte` | perluasan `Report` (D-1); kartu: foto mini, `StatusBadge` (impor `#entities/incident/@x/report`), nomor, "Dikirim …" |
| entities/user | `model/police-officer.ts`, `@x/incident.ts` | `PoliceOfficer extends User` |
| shared/api | `client.ts`, `types.ts`, `mock/report-history.ts` | kontrak `contracts/` |
| shared/ui, shared/lib | lihat struktur | komponen dasar baru dan helper waktu |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

Kolom "Status": **baru**, **perluasan** (anggota baru pada kelas yang ada), **ulang** (dipakai tanpa perubahan), **pindah** (berkas berpindah slice, isi sama).

| Kelas (class-UC-05) | Anggota | Slice | Segmen | Berkas | Status | Pesan sequence |
|---|---|---|---|---|---|---|
| `CitizenHomePage` «boundary» | `open()` | pages/beranda-warga | model | `model/navigation.ts` | ulang | `RH -> CH : open()` (tab Beranda) |
| `CitizenHomePage` | `showRecentReports(reports)` | pages/beranda-warga | model, ui | `model/recent-reports.svelte.ts`, `ui/CitizenHomePage.svelte` | perluasan | `RHS -> CH : showRecentReports(reports)` |
| `CitizenHomePage` | `hideRecentReports()` | pages/beranda-warga | model | `model/recent-reports.svelte.ts` | perluasan | `RHS -> CH : hideRecentReports()` |
| `ReportHistoryPage` «boundary» | `showDraftCards(drafts)` | pages/riwayat | model, ui | `model/report-history-page.svelte.ts`; kartu di `widgets/report-list` | baru (ditetapkan UC-04, dibuat UC-05) | `RHS -> RH : showDraftCards(drafts)` |
| `ReportHistoryPage` | `open()` | pages/riwayat | model | 〃 | baru | `RHS -> RH : open()` |
| `ReportHistoryPage` | `showLoading()` | pages/riwayat | model, ui | 〃 + `shared/ui/SkeletonCard` | baru | `RHS -> RH : showLoading()` |
| `ReportHistoryPage` | `showHistory(items)` | pages/riwayat | model, ui | 〃 + `widgets/report-list` | baru | `RHS -> RH : showHistory(items)` |
| `ReportHistoryPage` | `showEmpty()` | pages/riwayat | model, ui | 〃 + `shared/ui/EmptyState` | baru | `RHS -> RH : showEmpty()` |
| `ReportHistoryPage` | `showNoDrafts()` | pages/riwayat | model | 〃 | baru | `RHS -> RH : showNoDrafts()` |
| `ReportHistoryPage` | `showFilterEmpty(status)` | pages/riwayat | model | 〃 | baru | `RHS -> RH : showFilterEmpty(status)` |
| `ReportHistoryPage` | `showLoadFailed()` | pages/riwayat | model, ui | 〃 + `shared/ui/InfoBox` | baru | `RHS -> RH : showLoadFailed()` |
| `ReportDetailPage` «boundary» | `open()`, `showLoading()` | pages/laporan-detail | model | `model/report-detail-page.svelte.ts` | baru | `RHS -> RD : open()`, `showLoading()` |
| `ReportDetailPage` | `showLoadFailed()` | pages/laporan-detail | model, ui | 〃, `ui/ReportDetailPage.svelte` | baru | `RHS -> RD : showLoadFailed()` |
| `ReportDetailPage` | `showDetail(report)` | pages/laporan-detail | model, ui | 〃 + `ui/PhotoCarousel.svelte`, `widgets/status-timeline` | baru | `RHS -> RD : showDetail(report)` |
| `ReportDetailPage` | `showMapUnavailable()` | pages/laporan-detail | model, ui | 〃 + `ui/ReportMapView.svelte` | baru | `RD -> RD : showMapUnavailable()` |
| `ReportDetailPage` | `showRejection(reason, adminNote)` | pages/laporan-detail | model, ui | 〃 + `shared/ui/InfoBox` | baru | `RHS -> RD : showRejection(…)` |
| `ReportDetailPage` | `showMainReport(mainReportNumber)` | pages/laporan-detail | model, ui | 〃 + `shared/ui/InfoBox` | baru | `RHS -> RD : showMainReport(…)` |
| `ReportMap` «boundary» | `render(location)` | pages/laporan-detail | model, ui | `model/report-map.svelte.ts`, `ui/ReportMapView.svelte` (memakai `shared/ui/LocationMap`) | baru | `RD -> MAP : render(location)` |
| `ApiClient` «boundary» | `getMyReports()` | shared/api | — | `client.ts` | perluasan | `RHS -> API : getMyReports()` |
| `ApiClient` | `getReportDetail(reportNumber)` | shared/api | — | `client.ts` | perluasan | `RHS -> API : getReportDetail(reportNumber)` |
| `ReportHistoryService` «control» | `reports`, `drafts`, `filter` (field), konstruktor `(pages, api, drafts, ownerProvider)` | features/filter-reports | model | `model/report-history-service.ts` | baru | `note over RHS` |
| `ReportHistoryService` | `openHistory()` | 〃 | model | 〃 | baru | `CH -> RHS : openHistory()` |
| `ReportHistoryService` | `refresh()` | 〃 | model | 〃 | baru | `RH -> RHS : refresh()` |
| `ReportHistoryService` | `applyFilter(filter)` | 〃 | model | 〃 | baru | `RH -> RHS : applyFilter(filter)` |
| `ReportHistoryService` | `openDetail(reportNumber)` | 〃 | model | 〃 | baru | `RH/CH/RD -> RHS : openDetail(reportNumber)` |
| `ReportHistoryService` | `loadRecentReports()` | 〃 | model | 〃 | baru | `CH -> RHS : loadRecentReports()` |
| `ReportHistoryService` | `- loadHistory()`, `- render()`, `- sortNewestFirst(items)` | 〃 | model | 〃 | baru | `RHS -> RHS : …` |
| `DraftResendService` «control» | `openDraftList()` | features/resend-draft | model | `model/draft-resend-service.ts` | ulang | `RH -> DRS : openDraftList()` (lewat prop rute) |
| `ReportService` «control» | `startReport()` | features/submit-report | model | `model/report-service.ts` | ulang | `RH -> RS : startReport()` (lewat prop rute) |
| `AuthService` «control» | `handleSessionExpired()` | features/login | model | `model/auth-service.ts` | ulang | `API -> AS : handleSessionExpired()` |
| `AuthService` | `currentUserId()` | features/login | model | 〃 | ulang | `RHS -> AS : currentUserId()` (ownerProvider) |
| `Report` «entity» | `photoUrls`, `{static} fromSummary(data)`, `{static} fromDetail(data)`; `photo: Photo \| null` | entities/report | model | `model/report.ts` | perluasan (D-1; PERLU TINJAU ULANG UC-03) | `RHS -> SR : Report.fromSummary/fromDetail(data)` |
| `Report` | `status()`, `isRejected()`, `isDuplicate()` | entities/report | model | 〃 | perluasan | `RHS -> SR : status()`, `isRejected()`, `isDuplicate()` |
| `Incident` «entity» | `status`, `mainReportNumber` | entities/incident | model | `model/incident.ts` | **pindah** dari entities/report (P-1) | — |
| `Incident` | `rejectionReason`, `adminNote`, `policeOfficer`, `statusHistory`, konstruktor diperluas | entities/incident | model | 〃 | perluasan | `SR -> I : new Incident(…)` |
| `Incident` | `timeline()` | entities/incident | model | 〃 | perluasan | `RD -> I : timeline()` |
| `StatusHistory` «entity» | atribut, konstruktor | entities/incident | model | `model/status-history.ts` | baru | `SR -> SH : new StatusHistory(…)` |
| `PoliceOfficer` «entity» | `name`, konstruktor | entities/user | model | `model/police-officer.ts` | baru | `SR -> PO : new PoliceOfficer(name)` |
| `RejectionReason` (enum) | 5 nilai | shared/api (ekspor ulang entities/incident) | — | `types.ts`; label `entities/incident/config/messages.ts` | baru | parameter `showRejection` |
| `IncidentStatus` (enum) | — | shared/api | — | `types.ts` | ulang | — |
| `Photo`, `GeoLocation`, `ReportDraft`, `User`, `Citizen` «entity» | — | entities/report, entities/draft, entities/user | model | berkas yang ada | ulang | — (`Citizen 1 — 0..* Report` konseptual; di kode lewat token sesi pemilik, sama dengan UC-04 D-1) |
| `ReportHistoryPages` «utility» | 3 properti | features/filter-reports | model | `model/report-history-pages.ts` | baru | `note over RHS` |
| `DraftRepository` «utility» | `listDrafts(ownerId)` | entities/draft | model | `model/draft-repository.ts` | ulang | `RHS -> DR : listDrafts(ownerId)` |
| `HistoryItem` «utility», `HistoryItemKind` | atribut, `ofReport()`, `ofDraft()` | features/filter-reports | model | `model/history-item.ts` | baru | `RHS -> HI : HistoryItem.ofReport/ofDraft(…)` |
| `HistoryFilter` «utility», `HistoryFilterKind` | atribut | features/filter-reports | model | `model/history-filter.ts` | baru | parameter `applyFilter` |
| `TimelineStep` «utility», `TimelineStepState` | atribut | entities/incident | model | `model/timeline-step.ts` | baru | balikan `timeline()` |
| `ReportSummaryData`, `ReportDetailData`, `StatusHistoryData` «utility» | atribut | shared/api | — | `types.ts` | baru | balikan `getMyReports()`, `getReportDetail()` |
| `MapLoadError` «utility» | — | pages/laporan-detail | model | `model/report-map.svelte.ts` | baru | `MAP --> RD : MapLoadError` |
| `NetworkError`, `ApiError` «utility» | — | shared/api | — | `errors.ts` | ulang | `API --> RHS : NetworkError \| ApiError` |

**Komponen UI (bukan kelas diagram; tidak punya metode sendiri):** `StatusBadge` (entities/incident/ui), `ReportCard` (entities/report/ui), `ReportList` dan `DraftHistoryCard` (widgets/report-list), `StatusTimeline` (widgets/status-timeline), `FilterChips` (features/filter-reports/ui), `ReportMapView` dan `PhotoCarousel` (pages/laporan-detail/ui), serta `BottomNav`, `FilterChip`, `SkeletonCard`, `EmptyState` (shared/ui).

### Urutan panggilan (sama dengan `sequence-UC-05.puml`)

1. **Tab Laporan:** `CitizenHomePage` (`onTabReports`) → `openHistory()`.
   - `filter = all`, lalu `reportHistoryPage.open()`, lalu `showLoading()`.
   - `loadHistory()`: `currentUserId()` → `listDrafts(ownerId)` → `getMyReports()`.
   - Bila gagal (bukan 401): `showLoadFailed()` + `showDraftCards(drafts)`. Bila 401: tidak ada pesan (*handler* UC-02 sudah membuka layar Masuk).
   - Bila berhasil: `Report.fromSummary()` per item (→ `new Incident(status, mainReportNumber)`), lalu `render()`.
2. **`render()`:** menurut `filter`, memanggil `showEmpty()`, `showHistory(sortNewestFirst(HistoryItem.ofReport/ofDraft…))`, `showNoDrafts()`, `showDraftCards()`, atau `showFilterEmpty(status)` (data-model.md "Aturan render").
3. **Chip:** `applyFilter(filter)` → `render()`, tanpa API.
4. **Tarik-untuk-segarkan / Coba Lagi:** `refresh()` → `loadHistory()`; filter tetap.
5. **Ketuk kartu** (Riwayat atau Beranda): `openDetail(no)`.
   - `reportDetailPage.open()`, `showLoading()`, `getReportDetail(no)`.
   - Gagal: `showLoadFailed()` (Coba Lagi → `openDetail(no)`). 401: tidak ada pesan.
   - Berhasil: `Report.fromDetail()` (→ `new StatusHistory` …, `new PoliceOfficer` bila ada, `new Incident(…)`).
   - Lalu `showDetail(report)` (→ `incident.timeline()`, `reportMap.render(location)`; gagal → `showMapUnavailable()`), `isRejected()` → `showRejection()`, `isDuplicate()` → `showMainReport()`, `status()` (Pemadaman Selesai → bagian UC-10, belum dibuat).
6. **Beranda dibuka:** `loadRecentReports()` → `getMyReports()`.
   - Gagal atau 0 laporan → `hideRecentReports()`.
   - Selainnya → `showRecentReports(3 terbaru)`.

## Komponen dipakai ulang

| Komponen / kelas | Asal | Pemakaian di UC-05 | Perubahan |
|---|---|---|---|
| `InfoBox` | shared/ui (UC-03) | 2b, 4a, 5a, 5b | tidak ada (R-04; permintaan "komponen baru" sudah terpenuhi) |
| `LocationMap` | shared/ui (UC-03) | peta Data Laporan lewat `ReportMapView` | prop opsional `onTileError` (R-04) |
| `AppBar`, `Button`, `Icon` | shared/ui | semua layar baru | tidak ada |
| `StatusBadge` | shared/ui (UC-03) | kartu, detail, Laporan Terakhir | **pindah** ke entities/incident/ui (P-2) |
| `ApiClient` (401, `NetworkError`, `ApiError`, mock) | shared/api | dua GET | perluasan |
| `DraftRepository.listDrafts`, `ReportDraft` | entities/draft (UC-04) | draf di riwayat | tidak ada |
| `DraftResendService.openDraftList` | features/resend-draft (UC-04) | ketuk kartu Draf | tidak ada |
| `ReportService.startReport` | features/submit-report (UC-03) | Buat Laporan (2a) | tidak ada |
| `AuthService.handleSessionExpired/currentUserId` | features/login (UC-02/04) | \*a, ownerProvider | tidak ada |
| `CitizenHomePage.open` | pages/beranda-warga (UC-02) | tab Beranda | tidak ada |
| `GeoLocation` | entities/report (UC-03) | lokasi laporan | tidak ada |

## Pernyataan aturan lapisan FSD

**Tidak ada impor yang melanggar aturan lapisan.** Semua impor baru dan yang diubah menuju lapisan yang lebih rendah, lewat `index.ts` slice tujuan (tanpa `export *`), atau lewat `@x` antar-entity:

| Dari | Ke | Lewat | Sah karena |
|---|---|---|---|
| app/routes, app/providers | pages/*, features/*, entities/draft, shared/api | `#pages/…`, `#features/…`, `#entities/…`, `#shared/…` | app di atas semua lapisan; rute hanya merangkai |
| pages/riwayat | widgets/report-list, features/filter-reports (tipe, `FilterChips`), entities/report, entities/draft (tipe), shared/ui | `index.ts` | pages → lapisan bawah |
| pages/laporan-detail | widgets/status-timeline, entities/report, entities/incident, shared/ui, shared/lib | `index.ts` | 〃 |
| pages/beranda-warga | entities/report (`ReportCard`, tipe), shared/ui (`BottomNav`) | `index.ts` | 〃 |
| pages/draf, pages/lapor-hasil | entities/incident (`StatusBadge`) | `#entities/incident` | 〃 (P-2) |
| widgets/report-list | features/filter-reports (tipe `HistoryItem`), entities/report (`ReportCard`), entities/draft (tipe), entities/incident (`StatusBadge`), shared/* | `index.ts` | widgets di atas features |
| widgets/status-timeline | entities/incident (tipe `TimelineStep`, label), shared/* | `index.ts` | 〃 |
| features/filter-reports | entities/report, entities/draft, entities/incident (tipe), shared/api | `index.ts` | features → entities/shared. **Tidak** mengimpor pages atau features lain: halaman disuntikkan lewat `ReportHistoryPages` (interface struktural), `DraftResendService` dan `ReportService` dipanggil dari rute |
| features/submit-report | entities/incident | `#entities/incident` | 〃 (P-1) |
| entities/report | entities/incident | `#entities/incident/@x/report` | rujukan antar-entity memakai `@x` |
| entities/incident | entities/user | `#entities/user/@x/incident` | 〃 |
| entities/* | shared/api, shared/lib | `#shared/…` | entities → shared |
| shared/api | shared/config | relatif dalam slice `shared` | shared tidak mengimpor lapisan atas |

Pemeriksaan otomatis (grep) ada di `quickstart.md` "Gerbang kualitas" dan diulang saat converge.

## Temuan plan dan keputusan peneliti (2026-12-01)

Diputuskan lewat dialog pertanyaan setelah plan:

| Kode | Butir | Keputusan peneliti | Diterapkan di |
|---|---|---|---|
| D-1 | Kelas untuk laporan terkirim | **Perluas `Report` UC-03** (bukan kelas terpisah `SubmittedReport`) | sequence/class UC-05, `class-model.puml`, design-notes §7 (PERLU TINJAU ULANG UC-03), research R-13 |
| P-1 | `Incident` → `entities/incident` | **Setuju** | R-02; impor di `report.ts`, `report-submission-service.ts` |
| P-2 | `StatusBadge` → `entities/incident/ui` | **Setuju** | R-03; impor di `DraftCard`, `ReportSentPage`, `DuplicateReportPage` |
| P-3 | Helper format waktu bersama | **Ya, termasuk `DraftCard` UC-04** | `shared/lib/format-date-time.ts` |
| P-4 | Letak saringan | **Di aplikasi**; `?status=` opsional di kontrak | R-06 |
| P-5 | DT-1: kembali dari detail ke Beranda | **Laporan Terakhir dimuat ulang** | spec.md Clarifications sesi 4, FR-012c, US8-9 |
| — | Nama slice `features/filter-reports` | **Tetap** | R-01 |

Sisa untuk CDR: penerimaan sequence/class/plan secara keseluruhan, termasuk D-5 (perluasan konstruktor `Incident`) dan PERLU TINJAU ULANG `Report` UC-03 (design-notes §7).

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan. Butir D-1 dan P-1 – P-5 adalah keputusan rancangan (sudah diputuskan peneliti), bukan pelanggaran.
