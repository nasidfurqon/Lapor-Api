# Implementation Plan: UC-08 · Melihat kejadian yang ditugaskan

**Status**: FIX (CDR-UC-08, 2026-12-02) | **Branch**: `nasidfurqon/view-assigned` (folder fitur `specs/008-uc08-tugas-petugas`) | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**:
- `spec.md` (Clarifications 2026-12-02 sesi 1–2, 9 jawaban);
- `robustness.puml` (FIX, PDR-UC-08);
- `sequence-UC-08.puml` dan `class-UC-08.puml` (DRAF, batasan teknis; **direvisi di plan ini**, lihat P-1), `design-notes.md`;
- batasan peneliti pada perintah `/speckit-plan`;
- constitution **1.3.0** (diamandemen 2026-12-02 atas keputusan peneliti, R-01).

## Summary

Petugas Polres dan Petugas Instansi (termasuk personel Polsek) melihat kejadian yang ditugaskan atau didisposisikan kepadanya dan membuka lokasinya sebagai panduan. Bagiannya:
- **Daftar Tugas (P1, `/tugas`):** dari `GET /assignments`; kartu berisi lencana prioritas (disembunyikan bila kosong), lencana status, nomor laporan utama, "Ditugaskan {waktu}"; terbaru di atas; semua status. Keadaan kosong (2a), gagal + Coba Lagi (2b), tarik-untuk-segarkan; kembali dari detail tidak memuat ulang.
- **Detail kejadian (P2/P2i/P2t, `/tugas/kejadian`):** dari `GET /incidents/{id}`; data laporan utama (foto "1 / N", keterangan, tanggal lapor, koordinat + akurasi + peta mini), lencana, linimasa riwayat. P2t menambah Kotak Info penarikan. Tanpa tombol ubah status/konfirmasi bagi siapa pun sampai UC-09 (slot disiapkan). Gagal + Coba Lagi (4d).
- **Buka peta:** tautan `geo:` lewat `@capacitor/app-launcher`; bila tidak ada aplikasi peta, tautan `https` Google Maps; bila juga gagal, pesan 5a.
- **Notifikasi UC-07:** ketukan Petugas kini membuka P2/P2i/P2t (mengganti tujuan sementara Daftar Tugas).

**Pendekatan teknis:**
- Dua control di segmen `model` halaman: `TaskListService` (`pages/tugas`), `IncidentDetailService` (`pages/kejadian-detail`), dirangkai di `app/providers/assignment.ts` (R-02).
- `MapApp` dan `WebBrowser` di `features/open-map` memakai `AppLauncher.openUrl` (R-01).
- `TaskItem` di `entities/assignment`; `Incident` diperluas + `PriorityBadge` di `entities/incident`; `Report.fromIncidentDetail` di `entities/report`.
- Komponen peta mini dan penggeser foto UC-05 dipindah ke `widgets` agar dipakai dua halaman (R-05).

## Technical Context

**Language/Version**: TypeScript (strict), Svelte 5 (runes), SvelteKit: sama dengan UC-01 – UC-07.

**Primary Dependencies**:
- `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `ssr = false`, `fallback: 'index.html'`), `@capacitor/core` + Android.
- **Tidak ada plugin baru.** `@capacitor/app-launcher` `^8` (sudah terpasang, UC-06) dipakai juga untuk `geo:`/`https` peta (constitution 1.3.0, R-01).
- Dipakai ulang: ubin OpenStreetMap lewat `shared/ui/LocationMap` (UC-03/UC-05).

**Storage**: tidak ada penyimpanan baru. Daftar dan detail hanya di `$state` modul halaman (tanpa salinan di perangkat, FR-009b).

**Testing**: Black Box Testing manual oleh peneliti di Android fisik (constitution), dipandu `quickstart.md`. Gerbang: `npm run check`, `npm run build`, grep aturan FSD.

**Target Platform**: Android (Capacitor WebView); peramban untuk pengembangan (`geo:` tidak dikenal peramban; 5a diuji di perangkat).

**Project Type**: mobile-app (SPA SvelteKit + Capacitor), satu proyek `src/` dengan Feature-Sliced Design.

**Performance Goals**: SC-002, dari Daftar Tugas ke aplikasi peta ≤ 2 ketukan. Daftar = satu permintaan `GET /assignments`; detail = satu `GET /incidents/{id}`.

**Constraints**:
- `REQUEST_TIMEOUT_MS` 15 s (UC-01 R-07).
- Tanpa nomor HP pelapor di detail (NFR-09); tanpa log nomor HP/token.
- Token warna/ukuran dari `tokens.css` (`--prioritas-*` sudah ada); area sentuh ≥ 44 dp.
- Tanpa tombol ubah status/konfirmasi di UC-08 (FR-007, FR-008).

**Scale/Scope**:
- 1 layar diisi (P1 `/tugas`, kerangka sejak UC-02) dan 1 layar baru (P2/P2i/P2t `/tugas/kejadian`).
- 2 endpoint (`GET /assignments`, `GET /incidents/{id}`).
- Slice baru: `pages/kejadian-detail`, `features/open-map`, `entities/assignment`, `widgets/report-map`, `widgets/photo-carousel`.
- Puluhan kejadian per Petugas diperkirakan, tanpa paginasi (spec tidak mengatur).

## Constitution Check

*GATE: dicek sebelum Fase 0 dan diulang setelah Fase 1.*

| Prinsip / batasan | Status | Bukti |
|---|---|---|
| I. Satu UC, satu spesifikasi | Lolos | `specs/008-uc08-tugas-petugas/spec.md` |
| II. Spec dulu, tanpa perilaku tambahan | Lolos | Semua perilaku dari spec (9 clarify). Mock dan pemetaan data bukan perilaku baru |
| III. ICONIX: robustness FIX, sequence/class sebelum kode, metode dari pesan | Lolos dengan catatan | PDR-UC-08 lolos. Sequence/class **direvisi** di plan (P-1) dan dicek ulang dengan skrip: 0 pesan tanpa metode. Perlu diterima di CDR |
| IV. Peran dan kewenangan | Lolos | Tidak ada tombol ubah status/konfirmasi di UC-08; Petugas Instansi hanya melihat (FR-008). Slot 4a kosong sampai UC-09 |
| V. Andal di jaringan lemah | Lolos | Gagal → pesan + Coba Lagi (2b, 4d); peta mini gagal tidak menggagalkan detail; tidak ada pelacakan lokasi (Buka peta hanya membuka koordinat kejadian) |
| VI. Privasi dan keamanan | Lolos | HTTPS lewat `ApiClient`; detail tanpa nomor HP pelapor; tidak ada posisi petugas ke warga (layar hanya untuk Petugas) |
| VII. Antarmuka konsisten | Lolos | Teks di `config/messages.ts`; `StatusBadge`, `PriorityBadge`, `InfoBox`, `EmptyState`, `SkeletonCard`, `Button`, `AppBar`, `BottomNav`; token `--prioritas-*` |
| Stack: tanpa framework UI / state baru | Lolos | Tidak ada |
| Backend: logika status/wilayah di API; kode HTTP | Lolos | Penyaringan, penarikan, satu entri per kejadian ditentukan API. 401 → layar Masuk; 403/404/5xx → 2b/4d; 409/422 tidak relevan (hanya GET) |
| Plugin Capacitor | **Lolos setelah amandemen** | `@capacitor/app-launcher` untuk `geo:`/`https` peta diizinkan constitution **1.3.0** (sebelumnya hanya `tel:`). Amandemen disetujui peneliti 2026-12-02; dikomit tersendiri (R-01). Tidak ada plugin/SDK peta |
| FSD | Lolos | Lihat "Pernyataan aturan lapisan FSD" |
| Mock API selama kontrak belum final | Lolos | `shared/api/mock/assignments.ts` (R-07) |

**Setelah Fase 1 (dicek ulang):** tetap lolos. Revisi P-1 hanya menambah parameter `incidentId` pada `IncidentDetailPage.open()`; tidak mengubah perilaku spec.

## Project Structure

### Documentation (this feature)

```text
specs/008-uc08-tugas-petugas/
├── spec.md                  # specify + clarify (sesi 1–2)
├── robustness.puml          # FIX (PDR-UC-08)
├── robustness-notes.md      # FIX (PDR-UC-08)
├── sequence-UC-08.puml      # /speckit-design + revisi plan P-1 (DRAF → CDR)
├── class-UC-08.puml         # /speckit-design + revisi plan P-1 (DRAF → CDR)
├── design-notes.md          # /speckit-design (§4a revisi plan)
├── plan.md                  # berkas ini
├── research.md              # Fase 0
├── data-model.md            # Fase 1
├── quickstart.md            # Fase 1
├── contracts/
│   ├── get-assignments.md
│   └── get-incident-detail.md
├── checklists/requirements.md
└── tasks.md                 # /speckit-tasks (belum dibuat)
```

### Source Code (repository root)

Tanda: **[B]** baru · **[U]** diubah · **[P]** dipindah · tanpa tanda = sudah ada, dipakai ulang.

```text
src/
├── app/
│   ├── providers/
│   │   ├── assignment.ts                                 [B] instans TaskListService, IncidentDetailService
│   │   └── notification.ts                               [U] incidentNavigation: incidentDetailService (ganti DT-1)
│   └── routes/
│       ├── tugas/+page.svelte                            [P] → (petugas)/tugas/+page.svelte
│       └── (petugas)/
│           └── tugas/
│               ├── +page.svelte                          [P][U] merangkai TaskListPage; afterNavigate → openList() kecuali popstate (R-04)
│               └── kejadian/+page.svelte                 [B] merangkai IncidentDetailPage (P2/P2i/P2t)
├── pages/
│   ├── tugas/                                            P1
│   │   ├── index.ts                                      [U] + taskListPage, TaskListService
│   │   ├── config/messages.ts                            [B] "Belum ada tugas.", pesan 2b, "Ditugaskan"
│   │   ├── model/navigation.ts                           open() (UC-02, tetap)
│   │   ├── model/task-list-page.svelte.ts                [B] TaskListPage (metode «boundary») + taskListView $state
│   │   ├── model/task-list-service.ts                    [B] TaskListService «control»
│   │   ├── ui/TaskListPage.svelte                        [U] kartu, kerangka, kosong, gagal, tarik-untuk-segarkan
│   │   └── ui/TaskCard.svelte                            [B] kartu kejadian (PriorityBadge, StatusBadge, LA-xxxx, Ditugaskan)
│   ├── kejadian-detail/                                  [B] P2 / P2i / P2t
│   │   ├── index.ts
│   │   ├── config/messages.ts                            pesan 4d, Kotak Info penarikan, pesan 5a, "Buka peta"
│   │   ├── model/incident-detail-page.svelte.ts          IncidentDetailPage (metode «boundary») + incidentDetailView $state
│   │   ├── model/incident-detail-service.ts              IncidentDetailService «control» (implements IncidentNavigation)
│   │   └── ui/IncidentDetailPage.svelte                  isi detail + slot statusActions (UC-09)
│   └── laporan-detail/                                   [U] impor ReportMap/PhotoCarousel dari widgets (perilaku UC-05 tetap)
│       ├── index.ts, config/messages.ts                  [U] teks peta/foto pindah ke widget
│       ├── model/report-detail-page.svelte.ts            [U] impor reportMap, MapLoadError dari #widgets/report-map
│       ├── model/report-map.svelte.ts                    [P] → widgets/report-map
│       └── ui/{PhotoCarousel,ReportMapView}.svelte       [P] → widgets/photo-carousel, widgets/report-map
├── widgets/
│   ├── report-map/                                       [B][P] ReportMap «boundary» (UC-05), MapLoadError, ReportMapView
│   │   ├── index.ts, config/messages.ts
│   │   ├── model/report-map.svelte.ts
│   │   └── ui/ReportMapView.svelte
│   └── photo-carousel/                                   [B][P]
│       ├── index.ts, config/messages.ts
│       └── ui/PhotoCarousel.svelte
├── features/
│   └── open-map/                                         [B]
│       ├── index.ts
│       ├── model/map-app.ts                              MapApp «boundary» (geo:)
│       └── model/web-browser.ts                          WebBrowser «boundary» (https Google Maps)
├── entities/
│   ├── incident/
│   │   ├── index.ts                                      [U] + Priority, PriorityBadge, PRIORITY_LABELS
│   │   ├── @x/assignment.ts                              [B] Incident untuk entities/assignment
│   │   ├── config/messages.ts                            [U] PRIORITY_LABELS
│   │   ├── model/incident.ts                             [U] id, priority, mainReport, fromTask(), fromDetail()
│   │   └── ui/PriorityBadge.svelte                       [B]
│   ├── report/
│   │   ├── @x/incident.ts                                [B] Report untuk entities/incident
│   │   └── model/report.ts                               [U] fromIncidentDetail()
│   └── assignment/                                       [B]
│       ├── index.ts
│       └── model/task-item.ts                            TaskItem
└── shared/
    ├── api/
    │   ├── client.ts                                     [U] getAssignments(), getIncidentDetail()
    │   ├── types.ts                                      [U] Priority, PRIORITY_VALUES, TaskData, IncidentDetailData
    │   ├── index.ts                                      [U]
    │   └── mock/{index.ts [U], assignments.ts [B]}
    └── ui/Icon/Icon.svelte                               [U] + ikon `peringatan` (segitiga, lencana Darurat; belum ada di 21 ikon yang ada)
.specify/memory/constitution.md                           [U] 1.3.0 (R-01; dikomit tersendiri oleh peneliti)
```

**Structure Decision**: satu proyek SvelteKit dengan FSD seperti UC-01 – UC-07.

### Berkas per slice dan isinya

| Slice | Berkas | Isi |
|---|---|---|
| app | `providers/assignment.ts` [B] | `taskListService = new TaskListService(taskListPage, apiClient)`; `incidentDetailService = new IncidentDetailService(incidentDetailPage, apiClient, authService, mapApp, webBrowser)` |
| app | `providers/notification.ts` [U] | `incidentNavigation: incidentDetailService` (FR-011; menghapus pemetaan sementara `openTaskList`) |
| app | `routes/(petugas)/tugas/+page.svelte` [P][U] | `afterNavigate((nav) => { if (nav.type !== 'popstate') taskListService.openList(); })`; `<TaskListPage onRefresh={() => taskListService.refresh()} onOpenTask={(t) => incidentDetailService.openDetail(t.incident.id)} …UC-07 props />`; `onMount` `promptIfFirstTime()` UC-07 tetap |
| app | `routes/(petugas)/tugas/kejadian/+page.svelte` [B] | `<IncidentDetailPage onRetry={(id) => incidentDetailService.openDetail(id)} onOpenMap={() => incidentDetailService.openMap()} onBack={() => history.back()} />` (tanpa `statusActions` di UC-08) |
| pages/tugas | `model/task-list-page.svelte.ts` [B] | objek `taskListPage` (`open` = `navigation.open`, `showLoading`, `showTasks`, `showEmpty`, `showLoadFailed`) + `taskListView` |
| pages/tugas | `model/task-list-service.ts` [B] | `TaskListService` (tabel pemetaan) |
| pages/tugas | `ui/TaskListPage.svelte`, `ui/TaskCard.svelte` | AppBar "Daftar Tugas"; `SkeletonCard`; `TaskCard` (seluruh kartu dapat diketuk, ≥ 44 dp); `EmptyState` 2a; `InfoBox` 2b + Coba Lagi; tarik-untuk-segarkan; `BottomNav role="officer"`; dialog izin UC-07 |
| pages/kejadian-detail | `model/incident-detail-page.svelte.ts` | objek `incidentDetailPage` (7 metode) + `incidentDetailView`; `open(incidentId)` → simpan id, `goto('/tugas/kejadian')`; `showDetail(incident)` → `timeline()`, `reportMap.render(location)` (galat → `showMapUnavailable()`) |
| pages/kejadian-detail | `model/incident-detail-service.ts` | `IncidentDetailService` (tabel pemetaan) |
| pages/kejadian-detail | `ui/IncidentDetailPage.svelte` | AppBar Kembali; lencana prioritas (bila ada) + status + `LA-xxxx`; `InfoBox` penarikan (P2t); `PhotoCarousel`; keterangan; tanggal lapor `formatReportDateTime`; koordinat + akurasi; `ReportMapView`; `StatusTimeline`; `Button` "Buka peta"; pesan 5a; `{@render statusActions?.()}`; `SkeletonCard`; `InfoBox` 4d + Coba Lagi |
| features/open-map | `model/map-app.ts`, `model/web-browser.ts` | `AppLauncher.openUrl` → `completed` (R-01) |
| entities/assignment | `model/task-item.ts` | `TaskItem` + `fromData()` |
| entities/incident | `model/incident.ts`, `ui/PriorityBadge.svelte` | perluasan `Incident`; lencana `Overline`, tinggi 24, sudut 8 (design.md §7.4a) |
| entities/report | `model/report.ts` | `fromIncidentDetail()` |
| shared/api | `client.ts`, `types.ts`, `mock/assignments.ts` | kontrak `contracts/` |
| widgets/report-map, widgets/photo-carousel | dipindah dari `pages/laporan-detail` | isi tidak berubah (R-05) |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

Kolom "Status": **baru**, **perluasan** (anggota baru pada kelas yang ada), **ulang** (dipakai tanpa perubahan), **pindah** (berkas dipindah, isi tetap).

| Kelas (class-UC-08) | Anggota | Slice | Segmen | Berkas | Status | Pesan sequence |
|---|---|---|---|---|---|---|
| `TaskListPage` «boundary» | `open()` | pages/tugas | model | `model/navigation.ts` (diteruskan `taskListPage.open`) | ulang | `AS -> TL : open()`, `NL -> TL : open()` |
| `TaskListPage` | `showLoading()` | pages/tugas | model, ui | `model/task-list-page.svelte.ts` + `shared/ui/SkeletonCard` | perluasan | `TLS -> TL : showLoading()` |
| `TaskListPage` | `showTasks(tasks)` | pages/tugas | model, ui | 〃 + `ui/TaskListPage.svelte`, `ui/TaskCard.svelte` | perluasan | `TLS -> TL : showTasks(tasks)` |
| `TaskListPage` | `showEmpty()` | pages/tugas | model, ui | 〃 + `shared/ui/EmptyState` | perluasan | `TLS -> TL : showEmpty()` |
| `TaskListPage` | `showLoadFailed()` | pages/tugas | model, ui | 〃 + `shared/ui/InfoBox` | perluasan | `TLS -> TL : showLoadFailed()` |
| `IncidentDetailPage` «boundary» | `open(incidentId)` | pages/kejadian-detail | model | `model/incident-detail-page.svelte.ts` | baru (P-1) | `IDS -> ID : open(incidentId)` |
| `IncidentDetailPage` | `showLoading()` | 〃 | model, ui | 〃 + `shared/ui/SkeletonCard` | baru | `IDS -> ID : showLoading()` |
| `IncidentDetailPage` | `showLoadFailed()` | 〃 | model, ui | 〃 + `shared/ui/InfoBox` | baru | `IDS -> ID : showLoadFailed()` |
| `IncidentDetailPage` | `showDetail(incident)` | 〃 | model, ui | 〃 + `ui/IncidentDetailPage.svelte` | baru | `IDS -> ID : showDetail(incident)`; di dalamnya `ID -> RM : render(…)` |
| `IncidentDetailPage` | `showMapUnavailable()` | 〃 | model | 〃 | baru | `ID -> ID : showMapUnavailable()` |
| `IncidentDetailPage` | `showWithdrawn()` | 〃 | model, ui | 〃 + `shared/ui/InfoBox` | baru | `IDS -> ID : showWithdrawn()` |
| `IncidentDetailPage` | `showMapOpenFailed()` | 〃 | model, ui | 〃 | baru | `IDS -> ID : showMapOpenFailed()` |
| `ReportMap` «boundary» | `render(location)` | widgets/report-map | model, ui | `model/report-map.svelte.ts`, `ui/ReportMapView.svelte` | ulang (pindah, R-05) | `ID -> RM : render(…)` |
| `MapApp` «boundary» | `open(location)` | features/open-map | model | `model/map-app.ts` | baru | `IDS -> MA : open(…)` |
| `WebBrowser` «boundary» | `openMap(location)` | features/open-map | model | `model/web-browser.ts` | baru | `IDS -> WB : openMap(…)` |
| `ApiClient` «boundary» | `getAssignments()` | shared/api | — | `client.ts` | perluasan | `TLS -> API : getAssignments()` |
| `ApiClient` | `getIncidentDetail(incidentId)` | shared/api | — | `client.ts` | perluasan | `IDS -> API : getIncidentDetail(incidentId)` |
| `TaskListService` «control» | konstruktor `(page, api)` | pages/tugas | model | `model/task-list-service.ts` | baru | — (`app/providers/assignment.ts`) |
| `TaskListService` | `openList()` | 〃 | model | 〃 | baru | `TL -> TLS : openList()` (rute, R-04) |
| `TaskListService` | `refresh()` | 〃 | model | 〃 | baru | `TL -> TLS : refresh()` |
| `TaskListService` | `- load()` | 〃 | model | 〃 | baru | `TLS -> TLS : load()` |
| `TaskListService` | `- sortNewestFirst(tasks)` | 〃 | model | 〃 | baru | `TLS -> TLS : sortNewestFirst(tasks)` |
| `IncidentDetailService` «control» | `- incident`, konstruktor `(page, api, session, mapApp, browser)` | pages/kejadian-detail | model | `model/incident-detail-service.ts` | baru | — (`app/providers/assignment.ts`) |
| `IncidentDetailService` | `openDetail(incidentId)` | 〃 | model | 〃 | baru | `TL -> IDS`, `ID -> IDS` (Coba Lagi), `IDS -> IDS : openDetail(…)` |
| `IncidentDetailService` | `openIncidentDetail(incidentId)` | 〃 | model | 〃 | baru | `PNS -> IDS : openIncidentDetail(incidentId)` |
| `IncidentDetailService` | `openAssignmentWithdrawn(incidentId)` | 〃 | model | 〃 | baru | `PNS -> IDS : openAssignmentWithdrawn(incidentId)` |
| `IncidentDetailService` | `openMap()` | 〃 | model | 〃 | baru | `ID -> IDS : openMap()` |
| `AuthService` «control» | `currentRole()`, `handleSessionExpired()` | features/login | model | `model/auth-service.ts` | ulang | `IDS -> AS : currentRole()` (lewat `SessionAccess`), `API -> AS : handleSessionExpired()` |
| `PushNotificationService` «control» | — | features/push-notifications | model | `model/push-notification-service.ts` | ulang | pemanggil `IncidentNavigation` |
| `Incident` «entity» | `id`, `priority`, `mainReport`; konstruktor + 3 parameter opsional | entities/incident | model | `model/incident.ts` | perluasan | — |
| `Incident` | `{static} fromTask(data)` | 〃 | model | 〃 | perluasan | `TI -> I : Incident.fromTask(data)` |
| `Incident` | `{static} fromDetail(data)` | 〃 | model | 〃 | perluasan | `IDS -> I : Incident.fromDetail(data)` |
| `Incident` | `timeline()`, `status`, `mainReportNumber`, `statusHistory` | 〃 | model | 〃 | ulang | dipakai `showDetail()` |
| `Report` «entity» | `{static} fromIncidentDetail(data)` | entities/report | model | `model/report.ts` | perluasan | `I -> R : Report.fromIncidentDetail(data)` |
| `Report` | `photoUrls`, `reportedAt` | 〃 | model | 〃 | ulang | dibaca `IncidentDetailPage.svelte` |
| `Priority` (enum) | `emergency`, `nonEmergency` | shared/api (diekspor ulang entities/incident) | — | `types.ts` | baru | — |
| `GeoLocation`, `StatusHistory` «entity» | — | entities/report, entities/incident | model | berkas yang ada | ulang | — |
| `IncidentStatus`, `UserRole` (enum) | — | shared/api | — | `types.ts` | ulang | — |
| `TaskItem` «utility» | `incident`, `assignedAt`, `{static} fromData(data)` | entities/assignment | model | `model/task-item.ts` | baru | `TLS -> TI : TaskItem.fromData(data)` |
| `TaskData` «utility» | 5 atribut | shared/api | — | `types.ts` | baru | balikan `getAssignments()` |
| `IncidentDetailData` «utility» | 12 atribut | shared/api | — | `types.ts` | baru | balikan `getIncidentDetail()` |
| `IncidentNavigation` «utility» | 2 metode | features/push-notifications | model | `model/notification-pages.ts` | ulang | direalisasi `IncidentDetailService` |
| `SessionAccess` «utility» | `currentRole()` | features/push-notifications | model | `model/notification-pages.ts` | ulang | direalisasi `AuthService` |
| `StatusHistoryData` «utility» | — | shared/api | — | `types.ts` | ulang | `IncidentDetailData.statusHistory` |
| `MapLoadError` «utility» | — | widgets/report-map | model | `model/report-map.svelte.ts` | ulang (pindah) | `RM --> ID : MapLoadError` |
| `ApiError`, `NetworkError` «utility» | — | shared/api | — | `errors.ts` | ulang | `API --> … : NetworkError \| ApiError` |

**Komponen UI (bukan kelas diagram):** `TaskCard` (pages/tugas), `PriorityBadge` (entities/incident), `PhotoCarousel` (widgets/photo-carousel), slot `statusActions` (R-09).

### Urutan panggilan (sama dengan `sequence-UC-08.puml`)

1. **Langkah 1:** `AuthService.openHome()` / tab Tugas / `NL -> TL : open()` → `goto('/tugas')` → rute `afterNavigate` (bukan `popstate`) → `taskListService.openList()` → `page.showLoading()` → `load()`.
2. **Langkah 2:** `load()` → `api.getAssignments()` → `NetworkError | ApiError` → `page.showLoadFailed()` | 401: diam (handler \*a sudah berjalan) | `TaskItem.fromData(d)` (→ `Incident.fromTask(d)`) untuk setiap entri → kosong: `page.showEmpty()` | `page.showTasks(sortNewestFirst(tasks))`. Tarik / Coba Lagi → `refresh()` → `load()`.
3. **Langkah 3:** ketuk kartu → rute → `incidentDetailService.openDetail(task.incident.id)`; notifikasi → `openIncidentDetail(id)` / `openAssignmentWithdrawn(id)` → `openDetail(id)`. `openDetail` → `page.open(id)` → `page.showLoading()` → `api.getIncidentDetail(id)`.
4. **Langkah 4:** galat → `page.showLoadFailed()` (Coba Lagi → `openDetail(id)`) | 401: diam | `Incident.fromDetail(data)` (→ `Report.fromIncidentDetail(data)`) → `session.currentRole()` → `page.showDetail(incident)` (→ `timeline()`, `reportMap.render(location)`; galat → `showMapUnavailable()`) → bila `data.assignmentWithdrawn`: `page.showWithdrawn()`. Cabang 4a/4b tanpa pesan tambahan (slot kosong).
5. **Kembali:** `history.back()` → rute daftar `afterNavigate` bertipe `popstate` → tidak memuat ulang.
6. **Langkah 5:** "Buka peta" → `openMap()` → `mapApp.open(incident.mainReport.location)` → `false` → `webBrowser.openMap(location)` → `false` → `page.showMapOpenFailed()`.

## Komponen dipakai ulang

| Komponen / kelas | Asal | Pemakaian di UC-08 | Perubahan |
|---|---|---|---|
| `StatusBadge` | entities/incident (UC-03/05) | kartu dan detail | tidak ada |
| `StatusTimeline` | widgets/status-timeline (UC-05) | linimasa Riwayat Status | tidak ada |
| `ReportMap` + `ReportMapView`, `MapLoadError` | pages/laporan-detail (UC-05) | peta mini + "Peta tidak dapat dimuat." | **dipindah** ke widgets/report-map (R-05) |
| `PhotoCarousel` | pages/laporan-detail (UC-05) | foto "1 / N" | **dipindah** ke widgets/photo-carousel (R-05) |
| `LocationMap` | shared/ui (UC-03) | lewat `ReportMapView` | tidak ada |
| `InfoBox`, `EmptyState`, `SkeletonCard`, `Button`, `AppBar`, `Icon` | shared/ui | 2a, 2b, 4d, P2t, Buka peta, pesan 5a | `Icon`: + ikon `peringatan` |
| `BottomNav` | shared/ui (UC-05/07) | Petugas [Tugas, Notifikasi] | tidak ada |
| `formatReportDateTime` | shared/lib (UC-05) | "Ditugaskan …" dan tanggal lapor `17 Nov 2026 · 10.02 WIB` | tidak ada |
| `Incident.timeline()`, `StatusHistory`, `GeoLocation` | entities (UC-03/05) | detail | `Incident` diperluas |
| `ApiClient` (401, `NetworkError`, `ApiError`, mock) | shared/api | dua endpoint | perluasan |
| `AuthService` (`SessionAccess`, `handleSessionExpired`) | features/login (UC-02/07) | peran, \*a | tidak ada |
| `IncidentNavigation` | features/push-notifications (UC-07) | diwujudkan `IncidentDetailService` | tidak ada |
| `TaskListPage.open` | pages/tugas (UC-02) | navigasi ke `/tugas` | tidak ada |
| `@capacitor/app-launcher` | paket (UC-06) | `geo:` dan `https` peta | kegunaan diperluas (constitution 1.3.0) |

## Pernyataan aturan lapisan FSD

**Tidak ada impor yang melanggar aturan lapisan.** Semua impor baru dan yang diubah menuju lapisan yang lebih rendah lewat `index.ts` slice tujuan (tanpa `export *`), dan rujukan antar-entity memakai `@x`:

| Dari | Ke | Lewat | Sah karena |
|---|---|---|---|
| app/providers/assignment.ts, app/providers/notification.ts, app/routes/(petugas) | pages/tugas, pages/kejadian-detail, pages/notifikasi, features/open-map, features/login, widgets/notification-permission, shared/* | `#pages/…`, `#features/…`, `#widgets/…`, `#shared/…` | app di atas semua lapisan; hanya merangkai. Kartu → detail dan notifikasi → detail dirangkai di sini (R-02) |
| pages/tugas | entities/assignment, entities/incident, shared/api, shared/ui, shared/lib | `index.ts` | pages → lapisan bawah. **Tidak** mengimpor `pages/kejadian-detail` (pemanggilan lewat prop dari rute) |
| pages/kejadian-detail | features/open-map (tipe `MapApp`, `WebBrowser`), features/push-notifications (tipe `IncidentNavigation`, `SessionAccess`), widgets/report-map, widgets/photo-carousel, widgets/status-timeline, entities/incident, entities/report (tipe), shared/* | `index.ts` | pages → widgets/features/entities/shared. Instans disuntikkan dari app |
| pages/laporan-detail | widgets/report-map, widgets/photo-carousel | `index.ts` | pages → widgets (sebelumnya berkas lokal) |
| widgets/report-map | entities/report (tipe `GeoLocation`), shared/ui | `index.ts` | widgets → entities/shared |
| widgets/photo-carousel | shared/ui | `index.ts` | widgets → shared |
| features/open-map | entities/report (tipe `GeoLocation`), `@capacitor/app-launcher` | `index.ts` / paket | features → entities; tidak mengimpor features lain |
| entities/assignment | entities/incident | `#entities/incident/@x/assignment` | antar-entity lewat `@x` |
| entities/incident | entities/report (`Report`), entities/user, shared/api | `#entities/report/@x/incident`, `@x` yang ada, `#shared/api` | antar-entity lewat `@x` (R-08) |
| entities/report | entities/incident, shared/api | `#entities/incident/@x/report` (ada) | tidak berubah arah |
| shared/api | — | — | tidak mengimpor lapisan atas |

Pemeriksaan otomatis ada di `quickstart.md` "Gerbang kualitas" dan diulang saat converge.

## Temuan plan untuk CDR (diterapkan ke design DRAF)

| Kode | Butir | Status |
|---|---|---|
| P-1 | `IncidentDetailPage.open()` → `open(incidentId: string)` agar Coba Lagi 4d dan pembukaan dari notifikasi tertelusur ke nomor kejadian (design-notes §4a) | Diterapkan ke sequence/class/class-model; perlu diterima CDR |
| P-2 | **Amandemen constitution 1.3.0**: `@capacitor/app-launcher` untuk `geo:` dan `https` peta (R-01). Disetujui peneliti 2026-12-02 | Diterapkan ke `.specify/memory/constitution.md`; komit tersendiri oleh peneliti (`docs: amend constitution to v1.3.0 (peluncur aplikasi untuk Buka peta UC-08)`) |
| P-3 | Control UC-08 di segmen `model` halaman, bukan di `features` (R-02); `MapApp`/`WebBrowser` di `features/open-map` | Usulan |
| P-4 | Rute `/tugas` dipindah ke grup `(petugas)`; detail di `/tugas/kejadian` tanpa parameter URL; muat ulang daftar lewat `afterNavigate` kecuali `popstate` (R-03, R-04) | Usulan |
| P-5 | Pindah `ReportMap`/`ReportMapView`/`MapLoadError` dan `PhotoCarousel` dari `pages/laporan-detail` ke `widgets` (R-05). Menyentuh kode UC-05 tanpa mengubah perilaku; class-model tidak berubah (diagram tanpa lokasi folder). **BBT UC-05 US2 (foto, peta) dicek ulang singkat** | Usulan |
| P-6 | Pemetaan sementara `IncidentNavigation` → `openTaskList` (UC-07 DT-1) diganti `incidentDetailService`; UC-07 US3-2/US4 diuji di BBT UC-08 | Usulan |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan. Penggunaan `@capacitor/app-launcher` untuk peta sudah sah lewat amandemen 1.3.0 (P-2), bukan pengecualian.
