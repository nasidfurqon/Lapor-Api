---
description: "Daftar tugas implementasi UC-08 Melihat kejadian yang ditugaskan"
---

# Tasks: UC-08 · Melihat kejadian yang ditugaskan

**Input**: `specs/008-uc08-tugas-petugas/`:
- plan.md (FIX, CDR-UC-08), spec.md (Clarifications 2026-12-02 sesi 1–2);
- research.md (R-01 – R-09), data-model.md, quickstart.md;
- contracts/ (get-assignments.md, get-incident-detail.md);
- sequence-UC-08.puml, class-UC-08.puml, design-notes.md (FIX, termasuk revisi plan P-1).

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya adalah `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, menurut prioritas: US1 (P1) → US2 (P1) → US3 (P1) → US4 (P1) → US5 (P2) → US6 (P2) → US8 (P2) → US7 (P3).

**Catatan proses**:
- `docs/02-review/CDR-UC-08.md` berkeputusan **Lolos**. Keputusan yang mengikat: D-1 – D-13 (design-notes §2) dan P-1 – P-6 (plan.md), terutama:
  - **P-1:** `IncidentDetailPage.open(incidentId: string)`;
  - **P-2:** constitution 1.3.0 — `@capacitor/app-launcher` boleh membuka `geo:` dan `https` peta; **tidak ada** plugin/SDK peta baru;
  - **P-3/P-4:** `TaskListService` di `pages/tugas/model`, `IncidentDetailService` di `pages/kejadian-detail/model`, `MapApp`/`WebBrowser` di `features/open-map`; rute grup `(petugas)`; daftar dimuat ulang lewat `afterNavigate` kecuali `popstate`;
  - **P-5:** `ReportMap`/`ReportMapView`/`MapLoadError` → `widgets/report-map`, `PhotoCarousel` → `widgets/photo-carousel` (perilaku UC-05 tetap);
  - **P-6:** `IncidentNavigation` UC-07 diisi `incidentDetailService` (mengganti `openTaskList`, DT-1);
  - **D-10 / T-12:** **tidak ada** tombol ubah status atau konfirmasi di UC-08; hanya slot `statusActions` kosong.
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-08.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-08.puml` (plan.md "Urutan panggilan"). Setiap metode diberi komentar JSDoc pesan asalnya, mis. `/** TLS -> TL : showEmpty() */`.
- Teks antarmuka diambil **apa adanya** dari spec.md. Jangan menulis log nomor HP atau token. Jangan menulis warna/ukuran langsung; pakai token `src/app/styles/tokens.css` (`--prioritas-*` sudah ada).
- **Tidak ada komit oleh agen.** Komit dan tag dilakukan peneliti (constitution 1.3.0 dikomit tersendiri).

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US8 sesuai spec.md
- **[SHARED]**: membuat atau mengubah komponen/infrastruktur bersama yang dipakai UC lain (`shared/*`, `entities/*`, `widgets/*`, `app/providers`, `package.json`)
- **[UC02/05/07]**: menyentuh berkas UC-02/UC-05/UC-07 yang sudah selesai (regresi diuji di BBT)

---

## Phase 1: Setup

**Purpose**: pindahan berkas tanpa perubahan perilaku, agar slice baru dapat dibangun.

- [X] T001 [UC02/05/07] Pindahkan rute Daftar Tugas ke grup `(petugas)`: `git mv src/app/routes/tugas/+page.svelte "src/app/routes/(petugas)/tugas/+page.svelte"` (URL tetap `/tugas`, research R-03). Perbaiki jalur impor relatif `../../providers/notification` menjadi `../../../providers/notification`. Ganti `resolve('/tugas')` di `src/pages/tugas/model/navigation.ts` menjadi `resolve('/(petugas)/tugas')` (ID rute bergrup; URL tetap). Jalankan `npm run check`.
- [X] T002 [SHARED] [UC02/05/07] Buat slice `src/widgets/report-map/` dengan memindahkan (P-5, R-05) — isi tidak berubah:
  - `src/pages/laporan-detail/model/report-map.svelte.ts` → `src/widgets/report-map/model/report-map.svelte.ts` (`ReportMap` «boundary» `reportMap`, `MapLoadError`, `mapView`);
  - `src/pages/laporan-detail/ui/ReportMapView.svelte` → `src/widgets/report-map/ui/ReportMapView.svelte`;
  - konstanta `MAP_UNAVAILABLE` ("Peta tidak dapat dimuat.") ke `src/widgets/report-map/config/messages.ts`;
  - `src/widgets/report-map/index.ts` (tanpa `export *`): `ReportMapView`, `reportMap`, `MapLoadError`.
  Perbarui komentar kepala: "dipindah dari pages/laporan-detail di UC-08 (P-5)".
- [X] T003 [P] [SHARED] [UC02/05/07] Buat slice `src/widgets/photo-carousel/` dengan memindahkan `src/pages/laporan-detail/ui/PhotoCarousel.svelte` → `src/widgets/photo-carousel/ui/PhotoCarousel.svelte`, konstanta `PHOTO_ALT` ke `src/widgets/photo-carousel/config/messages.ts`, dan `index.ts` yang mengekspor `PhotoCarousel`.
- [X] T004 [UC02/05/07] Di `src/pages/laporan-detail/` (setelah T002, T003): ganti impor lokal menjadi `#widgets/report-map` dan `#widgets/photo-carousel` di `model/report-detail-page.svelte.ts` dan `ui/ReportDetailPage.svelte`; hapus `MAP_UNAVAILABLE` dan `PHOTO_ALT` dari `config/messages.ts` bila tidak dipakai lagi; `index.ts` tetap mengekspor `ReportDetailPage`, `reportDetailPage`, `rememberReportNumber`. Jalankan `npm run check` dan `npm run build`; perilaku Detail Laporan UC-05 tidak berubah.

**Checkpoint**: aplikasi berjalan seperti sebelum UC-08.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**: data API, entity, dan kerangka slice. ⚠️ Tidak ada *story* yang dapat dikerjakan sebelum fase ini selesai.

### shared/api

- [X] T005 [SHARED] Di `src/shared/api/types.ts`, tambahkan (data-model.md):
  - `export enum Priority { emergency = 'emergency', nonEmergency = 'nonEmergency' }`;
  - `export const PRIORITY_VALUES: Readonly<Record<string, Priority>> = { darurat: Priority.emergency, tidak_darurat: Priority.nonEmergency }`;
  - `export interface TaskData { readonly incidentId: string; readonly mainReportNumber: string; readonly status: IncidentStatus; readonly priority: Priority | null; readonly assignedAt: Date }`;
  - `export interface IncidentDetailData { readonly id: string; readonly mainReportNumber: string; readonly status: IncidentStatus; readonly priority: Priority | null; readonly photoUrls: string[]; readonly reportedAt: Date; readonly latitude: number; readonly longitude: number; readonly accuracyM: number; readonly description: string; readonly statusHistory: StatusHistoryData[]; readonly assignmentWithdrawn: boolean }` — "Tanpa nomor HP pelapor (NFR-09)".
  Ekspor dari `src/shared/api/index.ts` (`Priority`, `PRIORITY_VALUES`, tipe `TaskData`, `IncidentDetailData`).
- [X] T006 [SHARED] Di `src/shared/api/client.ts`, tambahkan konstanta `ASSIGNMENTS_PATH = '/assignments'`, `INCIDENTS_PATH = '/incidents'` dan dua metode (pola `getMyReports`/`getReportDetail`, contracts/):
  - `async getAssignments(): Promise<TaskData[]>` (`/** TLS -> API : getAssignments() */`): tanpa larik `data` → `ApiError(status)`; item tanpa `incident_id`/`main_report_no`, `status` tidak dikenal, atau `waktu_ditugaskan` tidak valid **dilewati**; `prioritas` lewat `PRIORITY_VALUES`, tidak dikenal atau `null` → `null`.
  - `async getIncidentDetail(incidentId: string): Promise<IncidentDetailData>` (`/** IDS -> API : getIncidentDetail(incidentId) */`): `GET /incidents/{encodeURIComponent(id)}`; `ApiError(200)` bila tanpa `incident_id`, `status` tidak dikenal, `lat`/`lng` bukan angka, `foto_urls` kosong, atau `riwayat` kosong; `akurasi` tidak ada → `0`; `keterangan` → `''` bila kosong; `penugasan_ditarik` → `assignmentWithdrawn` (`true` hanya bila nilai `true`). Field lain (mis. nomor HP) **tidak dibaca**.
  401 tetap memanggil handler \*a lalu melempar `ApiError(401)` seperti metode lain.
- [X] T007 [SHARED] Buat `src/shared/api/mock/assignments.ts` sesuai "Aturan mock" kedua kontrak, peran dari token `mock-token-<hp>`:
  - `081200000102` (Petugas Polres): K-1 `in_progress` `darurat` (3 foto, keterangan tepat 300 karakter), K-2 `resolved` `tidak_darurat`, K-3 `closed` (riwayat penuh Diterima → Ditutup), K-5 `assigned` dengan laporan utama `LA-0012` (detail hanya laporan utama);
  - `081200000103` (Damkar): kejadian yang didisposisikan, termasuk K-4 `assigned` `prioritas: null` dengan `keterangan: ""`, waktu disposisi `2026-11-18T07:30:00+07:00`;
  - `081200000104` (personel Polsek): K-6 `received` `darurat` (riwayat 1 entri), K-7 `rejected` dengan `penugasan_ditarik: true`, `lat: -0.1205`, `lng: 110.8501`, K-8 satu entri `waktu_ditugaskan` `2026-11-18T06:10:00+07:00`;
  - `localStorage["mock-tugas"]`: `kosong` → `{ data: [] }`; `gagal` → `500` untuk daftar; `detail-gagal` → `500` untuk detail **pertama** per id lalu `200`; `401` → `401`;
  - id tidak dikenal/bukan milik akun → `404`.
  Daftarkan di `src/shared/api/mock/index.ts`: `GET /assignments` → `mockAssignments(token, signal)`; `GET` dengan awalan `/incidents/` → `mockIncidentDetail(id, token, signal)`.

### entities

- [X] T008 [P] [SHARED] Buat `src/entities/report/@x/incident.ts` yang mengekspor `Report` dan `GeoLocation` untuk `entities/incident` (R-08); buat `src/entities/incident/@x/assignment.ts` yang mengekspor `Incident` untuk `entities/assignment`.
- [X] T009 [SHARED] [UC02/05/07] Di `src/entities/report/model/report.ts`, tambahkan `static fromIncidentDetail(data: IncidentDetailData): Report` (`/** I -> R : Report.fromIncidentDetail(data) */`): `#createFromApi(data.reportedAt, [...data.photoUrls])` → `setLocation(new GeoLocation(data.latitude, data.longitude, data.accuracyM))` → `setDescription(data.description)`; **tanpa** `markSent()` (R-08). Pemanggilan UC-03/UC-05 tidak berubah.
- [X] T010 [SHARED] [UC02/05/07] Di `src/entities/incident/model/incident.ts` (setelah T008, T009), perluas `Incident` (data-model.md):
  - tiga parameter konstruktor **opsional di akhir**: `readonly id: string = ''`, `readonly priority: Priority | null = null`, `readonly mainReport: Report | null = null` — "`null` = belum ditetapkan → lencana tidak tampil (FR-003b)";
  - `static fromTask(data: TaskData): Incident` (`/** TI -> I : Incident.fromTask(data) */`) → `new Incident(data.status, data.mainReportNumber, null, null, null, [], data.incidentId, data.priority)`;
  - `static fromDetail(data: IncidentDetailData): Incident` (`/** IDS -> I : Incident.fromDetail(data) */`) → riwayat `new StatusHistory(…)`, `Report.fromIncidentDetail(data)` (impor dari `#entities/report/@x/incident`), lalu `new Incident(data.status, data.mainReportNumber, null, null, null, statusHistory, data.id, data.priority, mainReport)`.
  `timeline()` tidak berubah.
- [X] T011 [P] [SHARED] Di `src/entities/incident/config/messages.ts`, tambahkan `PRIORITY_LABELS: Readonly<Record<Priority, string>>` = `{ emergency: 'Darurat', nonEmergency: 'Tidak Darurat' }`. Di `src/shared/ui/Icon/Icon.svelte`, tambahkan ikon `peringatan` (segitiga peringatan) ke `IconName` dan `PATHS` (gaya garis sama dengan ikon lain).
- [X] T012 [SHARED] Buat `src/entities/incident/ui/PriorityBadge.svelte` (design.md §7.4a; R-06): prop `priority: Priority`; tinggi 24, sudut `--sudut-s`, teks gaya `Overline`; `emergency` → latar `--prioritas-darurat-latar`, teks `--prioritas-darurat-teks`, ikon `peringatan`; `nonEmergency` → `--prioritas-biasa-latar`/`--prioritas-biasa-teks`; label dari `PRIORITY_LABELS`. Perbarui `src/entities/incident/index.ts`: ekspor `PriorityBadge`, `PRIORITY_LABELS`, dan `Priority` (ekspor ulang dari `#shared/api`).
- [X] T013 [P] [SHARED] Buat `src/entities/assignment/model/task-item.ts`: `export class TaskItem` «utility» dengan `readonly incident: Incident`, `readonly assignedAt: Date` — "waktu ditugaskan paling awal (penugasan atau disposisi, T-13)" — dan `static fromData(data: TaskData): TaskItem` (`/** TLS -> TI : TaskItem.fromData(data) */`) → `new TaskItem(Incident.fromTask(data), data.assignedAt)`; `Incident` dari `#entities/incident/@x/assignment`. Buat `src/entities/assignment/index.ts` (ekspor `TaskItem`). Tambahkan entri `imports` `"#entities/assignment/@x/*"` di `package.json` **hanya bila** diperlukan (tidak diperlukan di UC-08).

### Kerangka halaman, control, dan perangkaian

- [X] T014 [P] Buat kerangka `src/features/open-map/`: `model/map-app.ts` (`export class MapApp` «boundary» + `mapApp`), `model/web-browser.ts` (`export class WebBrowser` «boundary» + `webBrowser`) — metode diisi US3 — dan `index.ts` (ekspor kelas dan instans).
- [X] T015 [P] Isi kerangka `src/pages/tugas/` untuk UC-08:
  - `config/messages.ts`: `"Belum ada tugas."`, `"Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi."`, `"Coba Lagi"`, awalan `"Ditugaskan"`;
  - `model/task-list-page.svelte.ts`: `taskListView` `$state` `{ mode: 'loading' | 'tasks' | 'empty' | 'failed'; tasks: TaskItem[] }` dan objek `taskListPage` «boundary» dengan `open()` (meneruskan `open` dari `./navigation`, `/** AS/NL -> TL : open() */`) — metode tampil diisi per *story*;
  - `model/task-list-service.ts`: `export class TaskListService` dengan konstruktor `(page: TaskListPage, api: ApiClient)` — `TaskListPage` = antarmuka struktural metode halaman di berkas yang sama — metode diisi US1;
  - `index.ts`: tambahkan `taskListPage`, `TaskListService`.
- [X] T016 [P] Buat kerangka `src/pages/kejadian-detail/`:
  - `config/messages.ts`: `"Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi."`, `"Coba Lagi"`, `"Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi."`, `"Buka peta"`, `"Lokasi tidak dapat dibuka di aplikasi peta."`, judul `"Detail Kejadian"`;
  - `model/incident-detail-page.svelte.ts`: `incidentDetailView` `$state` `{ mode: 'loading' | 'detail' | 'failed'; incidentId: string | null; incident: Incident | null; timeline: TimelineStep[]; mapUnavailable: boolean; withdrawn: boolean; mapOpenFailed: boolean }` dan objek `incidentDetailPage` «boundary» dengan `open(incidentId: string)` (`/** IDS -> ID : open(incidentId) */`): simpan `incidentId`, lalu `goto(resolve('/(petugas)/tugas/kejadian'))` bila belum di sana (P-1) — metode lain diisi per *story*;
  - `model/incident-detail-service.ts`: `export class IncidentDetailService implements IncidentNavigation` dengan `#incident: Incident | null = null` dan konstruktor `(page: IncidentDetailPage, api: ApiClient, session: SessionAccess, mapApp: MapApp, browser: WebBrowser)`; tipe `IncidentNavigation`, `SessionAccess` dari `#features/push-notifications`, `MapApp`, `WebBrowser` dari `#features/open-map`;
  - `ui/IncidentDetailPage.svelte`: AppBar "Detail Kejadian" dengan Kembali (prop `onBack`), prop `onRetry(incidentId)`, `onOpenMap()`, dan `statusActions?: Snippet` (R-09; dirender `{@render statusActions?.()}` hanya bila diberikan);
  - `index.ts`: `IncidentDetailPage`, `incidentDetailPage`, `IncidentDetailService`.
- [X] T017 [SHARED] Buat `src/app/providers/assignment.ts`: `taskListService = new TaskListService(taskListPage, apiClient)`; `incidentDetailService = new IncidentDetailService(incidentDetailPage, apiClient, authService, mapApp, webBrowser)` (plan "Berkas per slice").
- [X] T018 Buat `src/app/routes/(petugas)/tugas/kejadian/+page.svelte` yang hanya merangkai `<IncidentDetailPage onRetry={(id) => incidentDetailService.openDetail(id)} onOpenMap={() => incidentDetailService.openMap()} onBack={() => history.back()} />` (tanpa `statusActions` di UC-08).

**Checkpoint**: `npm run check` lolos; struktur slice sesuai plan.md.

---

## Phase 3: User Story 1 - Melihat daftar kejadian yang ditugaskan (Priority: P1) 🎯 MVP

**Goal**: tab Tugas menampilkan kejadian yang ditugaskan/didisposisikan dengan status, prioritas, nomor laporan utama, dan "Ditugaskan {waktu}", terbaru di atas.

**Independent Test**: masuk `081200000102`, `081200000103`, `081200000104` (mock); bandingkan kartu dengan data mock (quickstart 1–3).

- [X] T019 [US1] Isi `TaskListService` (`src/pages/tugas/model/task-list-service.ts`) sesuai sequence langkah 1–2:
  - `async openList(): Promise<void>` (`/** TL -> TLS : openList() */`) → `page.showLoading()` → `this.#load()`;
  - `async #load(): Promise<void>` (`/** TLS -> TLS : load() */`) → `api.getAssignments()` → setiap item `TaskItem.fromData(data)` → bila ada: `page.showTasks(this.#sortNewestFirst(tasks))` (cabang 2a/2b/\*a diisi US8/US7);
  - `#sortNewestFirst(tasks: TaskItem[]): TaskItem[]` (`/** TLS -> TLS : sortNewestFirst(tasks) */`) — "`assignedAt` terbaru di atas" (FR-003a); salinan larik, tanpa mengubah masukan.
- [X] T020 [US1] Di `src/pages/tugas/model/task-list-page.svelte.ts`, isi `showLoading()` (`/** TLS -> TL : showLoading() */`) dan `showTasks(tasks: TaskItem[])` (`/** TLS -> TL : showTasks(tasks) */`).
- [X] T021 [P] [US1] Buat `src/pages/tugas/ui/TaskCard.svelte`: seluruh kartu satu tombol (≥ 44 dp, prop `onOpen`); `PriorityBadge` **hanya bila** `task.incident.priority !== null` (FR-003b); `StatusBadge` (`task.incident.status`); `task.incident.mainReportNumber`; `"Ditugaskan {formatReportDateTime(task.assignedAt)}"` (format `17 Nov 2026 · 10.02 WIB`). **Tanpa** judul, jarak, atau hitungan (FR-003).
- [X] T022 [US1] Di `src/pages/tugas/ui/TaskListPage.svelte` [UC02/05/07]: tampilkan `SkeletonCard` saat `loading` dan daftar `TaskCard` saat `tasks`; prop baru `onOpenTask(task: TaskItem)` dan `onRefresh()`; tarik-untuk-segarkan memanggil `onRefresh`. `BottomNav role="officer" active="tasks"` dan dialog izin UC-07 tetap.
- [X] T023 [US1] Di `src/app/routes/(petugas)/tugas/+page.svelte`, tambahkan `afterNavigate((navigation) => { if (navigation.type !== 'popstate') void taskListService.openList(); })` (`/** TL -> TLS : openList() */`, R-04) dan teruskan `onRefresh={() => taskListService.refresh()}` serta `onOpenTask` (diisi US2). `onMount` `promptIfFirstTime()` dan `onTabNotifications` UC-07 tetap.
- [X] T024 [US1] Tambahkan `async refresh(): Promise<void>` (`/** TL -> TLS : refresh() */`) di `TaskListService` → `this.#load()` (dipakai tarik-untuk-segarkan; Coba Lagi di US8).
- [X] T025 [US1] Verifikasi US1-1 – US1-15 dengan mock (quickstart 1–3), termasuk US1-7a (K-4 tanpa lencana prioritas), US1-13 (urutan), US1-15 (satu kartu 06.10).

**Checkpoint**: Daftar Tugas berfungsi untuk ketiga akun.

---

## Phase 4: User Story 2 - Melihat detail kejadian (Priority: P1)

**Goal**: memilih kejadian membuka detail laporan utama dengan foto, keterangan, lokasi + peta mini, prioritas, status, dan linimasa riwayat.

**Independent Test**: ketuk K-1, K-3, K-5, K-6 (quickstart 7–9, 13).

- [X] T026 [US2] Isi `IncidentDetailService.openDetail(incidentId: string): Promise<void>` (`/** TL/ID -> IDS : openDetail(incidentId) */`) sesuai sequence langkah 3–4: `page.open(incidentId)` → `page.showLoading()` → `api.getIncidentDetail(incidentId)` → `this.#incident = Incident.fromDetail(data)` → `session.currentRole()` (`/** IDS -> AS : currentRole() */`) → `page.showDetail(this.#incident)` (cabang 4c diisi US6, 4d/\*a diisi US8/US7).
- [X] T027 [US2] Di `src/pages/kejadian-detail/model/incident-detail-page.svelte.ts`, isi:
  - `showLoading()` (`/** IDS -> ID : showLoading() */`): mode `loading`, kosongkan `incident`, `timeline`, `mapUnavailable`, `withdrawn`, `mapOpenFailed`;
  - `showDetail(incident: Incident)` (`/** IDS -> ID : showDetail(incident) */`): simpan, `timeline = incident.timeline()`, mode `detail`, lalu `reportMap.render(incident.mainReport.location)` (`/** ID -> RM : render(location) */`, dari `#widgets/report-map`); `MapLoadError` → `this.showMapUnavailable()`;
  - `showMapUnavailable()` (`/** ID -> ID : showMapUnavailable() */`).
- [X] T028 [US2] Di `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte`, tampilkan untuk mode `detail` (T-09, T-11): `PriorityBadge` (hanya bila `priority !== null`) + `StatusBadge` + `mainReportNumber`; `PhotoCarousel` (`#widgets/photo-carousel`) dengan `mainReport.photoUrls` ("1 / N" bila > 1); keterangan (hanya bila tidak kosong; 300 karakter tampil utuh); tanggal lapor `formatReportDateTime(mainReport.reportedAt)`; koordinat (lintang, bujur) dan akurasi; `ReportMapView` (`unavailable` → "Peta tidak dapat dimuat."); `StatusTimeline` (`#widgets/status-timeline`) dengan `timeline`; tombol **Buka peta** (ikon `peta`, prop `onOpenMap`). `SkeletonCard` saat `loading`. **Tidak ada** tombol ubah status/konfirmasi (FR-007, FR-008).
- [X] T029 [US2] Di `src/app/routes/(petugas)/tugas/+page.svelte`, hubungkan `onOpenTask={(task) => incidentDetailService.openDetail(task.incident.id)}` (`/** TL -> IDS : openDetail(task.incident.id) */`).
- [X] T030 [US2] [UC02/05/07] Di `src/app/providers/notification.ts`, ganti isi sementara `incidentNavigation` (`openTaskList`, DT-1) dengan `incidentDetailService` dari `./assignment` (P-6; FR-011). Hapus impor `openTaskList` bila tidak dipakai lagi; perbarui komentar.
- [X] T031 [US2] Isi `openIncidentDetail(incidentId)` (`/** PNS -> IDS : openIncidentDetail(incidentId) */`) dan `openAssignmentWithdrawn(incidentId)` (`/** PNS -> IDS : openAssignmentWithdrawn(incidentId) */`) di `IncidentDetailService`: keduanya `void this.openDetail(incidentId)` (D-3, D-4).
- [X] T032 [US2] Verifikasi US2-1 – US2-12 (quickstart 7–9, 13), dan ketukan notifikasi penugasan/disposisi membuka detail kejadian yang benar (quickstart 15; UC-07 US3-2, US4).

**Checkpoint**: detail tampil dari daftar dan dari notifikasi.

---

## Phase 5: User Story 3 - Membuka lokasi di aplikasi peta (Priority: P1)

**Goal**: Buka peta membuka aplikasi peta pada koordinat laporan utama; cadangan peramban; pesan bila keduanya gagal (5a).

**Independent Test**: Android fisik (quickstart 16–19).

- [X] T033 [P] [US3] Isi `MapApp.open(location: GeoLocation): Promise<boolean>` (`/** IDS -> MA : open(location) */`) di `src/features/open-map/model/map-app.ts`: `AppLauncher.openUrl({ url: \`geo:${lat},${lng}?q=${lat},${lng}\` })` → `completed`; galat → `false` (pola `PhoneDialer`, R-01). Koordinat dengan `String(number)` (tanda minus dipertahankan, US3-3). Komentar: constitution 1.3.0.
- [X] T034 [P] [US3] Isi `WebBrowser.openMap(location: GeoLocation): Promise<boolean>` (`/** IDS -> WB : openMap(location) */`) di `src/features/open-map/model/web-browser.ts`: `AppLauncher.openUrl({ url: \`https://www.google.com/maps/search/?api=1&query=${lat},${lng}\` })` → `completed`; galat → `false`.
- [X] T035 [US3] Isi `IncidentDetailService.openMap(): Promise<void>` (`/** ID -> IDS : openMap() */`) sesuai sequence langkah 5: `location = this.#incident.mainReport.location`; `mapApp.open(location)` → `false` → `browser.openMap(location)` → `false` → `page.showMapOpenFailed()`. Isi `showMapOpenFailed()` (`/** IDS -> ID : showMapOpenFailed() */`) di halaman dan tampilkan "Lokasi tidak dapat dibuka di aplikasi peta." (detail dan koordinat tetap).
- [X] T036 [US3] Verifikasi US3-1 – US3-6 di perangkat (quickstart 16–19). **Catat hasil verifikasi R-01** (apakah `completed: false` terdeteksi saat aplikasi peta dan peramban dinonaktifkan) di `research.md` baris "Verifikasi perangkat". Bila tidak terdeteksi, **berhenti** dan catat sebagai temuan.

---

## Phase 6: User Story 4 - Petugas Instansi tanpa tombol ubah status atau konfirmasi (Priority: P1)

**Goal**: P2i tidak pernah menampilkan tombol ubah status/konfirmasi.

**Independent Test**: akun Damkar dan personel Polsek, buka detail setiap status (quickstart 10).

- [X] T037 [US4] Pastikan `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte` dan seluruh `src/pages/kejadian-detail/` tidak memuat tombol ubah status, konfirmasi, atau teks "menuju lokasi"/"sudah di lokasi" (FR-008, BR-18), dan rute UC-08 tidak memberikan `statusActions`. Verifikasi US4-1 – US4-3 (US4-4 diuji di BBT UC-09).

---

## Phase 7: User Story 5 - Petugas Polres melihat tombol perubahan status (Priority: P2)

**Goal**: sampai UC-09 selesai, P2 sama dengan P2i (slot kosong).

**Independent Test**: akun `081200000102`, buka K-1 (quickstart 7).

- [X] T038 [US5] Verifikasi US5-3: P2 tanpa tombol perubahan status (aktif, nonaktif, maupun sementara). Tambahkan komentar di `src/app/routes/(petugas)/tugas/kejadian/+page.svelte`: "slot statusActions diisi UC-09 (4a, T-12)". Tidak ada kode tombol.

---

## Phase 8: User Story 6 - Penugasan personel Polsek ditarik (Priority: P2)

**Goal**: P2t = Kotak Info penarikan + isi P2i + Buka peta.

**Independent Test**: akun `081200000104`, ketuk K-7 dan K-6 (quickstart 11); notifikasi penarikan (quickstart 15).

- [X] T039 [US6] Di `IncidentDetailService.openDetail()`, setelah `page.showDetail(incident)`: bila `data.assignmentWithdrawn` → `page.showWithdrawn()` (`/** IDS -> ID : showWithdrawn() */`; D-4). Isi `showWithdrawn()` di halaman (`withdrawn = true`) dan tampilkan `InfoBox` dengan teks persis "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." di bawah lencana dan nomor; isi detail dan Buka peta tetap (FR-009).
- [X] T040 [US6] Verifikasi US6-1 – US6-4.

---

## Phase 9: User Story 8 - Daftar kosong, gagal memuat, dan pemuatan ulang (Priority: P2)

**Goal**: 2a, 2b, 4d, dan aturan muat ulang.

**Independent Test**: `localStorage["mock-tugas"]` = `kosong`/`gagal`/`detail-gagal`, mode pesawat (quickstart 4–6, 12).

- [X] T041 [US8] Di `TaskListService.#load()`: daftar kosong → `page.showEmpty()` (`/** TLS -> TL : showEmpty() */`); `NetworkError` atau `ApiError` selain 401 → `page.showLoadFailed()` (`/** TLS -> TL : showLoadFailed() */`) dan buang kartu lama (FR-009b).
- [X] T042 [US8] Isi `showEmpty()` dan `showLoadFailed()` di `src/pages/tugas/model/task-list-page.svelte.ts`; di `ui/TaskListPage.svelte` tampilkan `EmptyState` "Belum ada tugas." dan `InfoBox` Galat "Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + tombol **Coba Lagi** (`onRefresh` → `refresh()`).
- [X] T043 [US8] Di `IncidentDetailService.openDetail()`: `NetworkError` atau `ApiError` selain 401 → `page.showLoadFailed()` (`/** IDS -> ID : showLoadFailed() */`). Isi `showLoadFailed()` di halaman (mode `failed`, tanpa detail lama) dan tampilkan `InfoBox` "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + **Coba Lagi** → `onRetry(incidentDetailView.incidentId)` (`/** ID -> IDS : openDetail(incidentId) */`).
- [X] T044 [US8] Verifikasi US8-1 – US8-9, terutama US8-9 (kembali dari detail tidak memuat ulang; posisi gulir sama) dengan tombol Kembali aplikasi dan tombol Kembali sistem Android.

---

## Phase 10: User Story 7 - Sesi berakhir saat melihat tugas (Priority: P3)

**Goal**: \*a UC-02.

**Independent Test**: `localStorage["mock-tugas"] = "401"` (quickstart 14).

- [X] T045 [US7] Di `TaskListService.#load()` dan `IncidentDetailService.openDetail()`, `ApiError(401)` → tidak menampilkan pesan 2b/4d (handler UC-02 sudah membuka layar Masuk; D-11). Verifikasi US7-1, US7-2.

---

## Phase 11: Polish & pemeriksaan lintas-*story*

- [X] T046 Jalankan gerbang `quickstart.md`: `npm run check`, `npm run build`, `npx cap sync android`, dan semua `grep` (halaman tidak saling impor, `features/open-map`, `entities`, `@x`, `export *`, log). Perbaiki pelanggaran.
- [X] T047 [P] Pastikan setiap kelas dan anggota `class-UC-08.puml` ditemukan dengan nama yang sama di kode (tabel pemetaan plan.md) dan setiap metode punya komentar pesan asal.
- [X] T048 [P] Regresi UC-02/UC-05/UC-07: masuk sebagai Petugas tiba di `/tugas`; Detail Laporan UC-05 (foto "1 / N", peta mini, "Peta tidak dapat dimuat.") tetap sama setelah P-5; navigasi bawah Petugas dan dialog izin tetap.
- [X] T049 Jalankan seluruh `quickstart.md` di perangkat Android fisik.

---

## Dependencies & Execution Order

### Ketergantungan fase

- **Phase 1** (T001–T004): tanpa prasyarat. T002, T003 → T004; T001 mandiri.
- **Phase 2** (T005–T018): setelah Phase 1. **Memblokir semua story.** Urutan inti:
  - T005 → T006 → T007;
  - T005 → T008 → T009 → T010 → T013; T011 → T012 (setelah T010);
  - T014, T015, T016 paralel setelah T005/T010/T013;
  - T014/T015/T016 → T017 → T018.
- **Phase 3 (US1)**: setelah Phase 2. MVP.
- **Phase 4 (US2)**: setelah Phase 2; T029 butuh T023 (berkas rute sama).
- **Phase 5 (US3)**: setelah US2 (`openMap` memakai `#incident` dari `openDetail`).
- **Phase 6 (US4), Phase 7 (US5)**: setelah US2 (verifikasi).
- **Phase 8 (US6)**: setelah US2 (`openDetail` berkas sama).
- **Phase 9 (US8)**: setelah US1 dan US2.
- **Phase 10 (US7)**: setelah US8 (cabang galat di metode yang sama).
- **Phase 11**: setelah semua story.

### Ketergantungan antar-*story*

- `TaskListService` (US1, US8, US7) dan `IncidentDetailService` (US2, US3, US6, US8, US7) masing-masing satu berkas; tugas di berkas yang sama **tidak** paralel.

### Penanda khusus

| Penanda | Tugas |
|---|---|
| **[SHARED]** komponen/infrastruktur bersama | T002, T003, T005–T013, T017 |
| **[UC02/05/07]** berkas UC-02/UC-05/UC-07 yang sudah selesai | T001, T002, T003, T004, T009, T010, T022, T030 |

## Parallel Example: Phase 2

```text
T008 berkas @x (entities/report, entities/incident)
T011 PRIORITY_LABELS + ikon peringatan
T014 kerangka features/open-map
T015 kerangka pages/tugas
T016 kerangka pages/kejadian-detail
```

## Parallel Example: US3

```text
T033 MapApp.open (features/open-map/model/map-app.ts)
T034 WebBrowser.openMap (features/open-map/model/web-browser.ts)
```

## Implementation Strategy

1. **MVP:** Phase 1 → Phase 2 → US1 (Daftar Tugas). Validasi dengan tiga akun mock.
2. **Detail dan peta:** US2 → US3 (verifikasi R-01 di perangkat sedini mungkin).
3. **Peran:** US4 → US5 → US6.
4. **Ketahanan:** US8 → US7.
5. **Polish** → converge → BBT oleh peneliti. Komit oleh peneliti.

## Notes

- Bentuk data API belum final (contracts/); mock meniru kontrak usulan.
- Penyaringan BR-10/BR-11 dan satu entri per kejadian (T-13) ditentukan API; diuji dengan data mock.

## Catatan implementasi (2026-12-02)

- **Selesai di kode:** T001–T024, T026–T031, T033–T035, T037–T039, T041–T043, T045–T047. `npm run check` 0 galat (666 berkas), `npm run build` lolos, `npx cap sync android` lolos (perubahan akhir baris pada `android/app/capacitor.build.gradle` dan `android/capacitor.settings.gradle` dikembalikan dengan `git checkout --`), `eslint src` bersih, semua grep gerbang quickstart bersih, 99/99 nama kelas/anggota `class-UC-08.puml` ditemukan di kode.
- **Diverifikasi di perangkat oleh peneliti (lulus, 2026-12-02, Redmi Note 8 Pro):** T025 (US1), T032 (US2 + notifikasi UC-07), T036 (US3, termasuk 5a — verifikasi R-01), T040 (US6), T044 (US8, termasuk tombol Kembali sistem), T048 (regresi UC-02/05/07), T049 (seluruh quickstart).
- **Catatan perangkat:** aplikasi sempat *crash* saat dibuka karena worktree tidak punya `android/app/google-services.json` (di-*gitignore*); plugin push UC-07 gagal dengan `IllegalStateException: Default FirebaseApp is not initialized` di `PushNotificationsPlugin.register`. Berkas disalin dari worktree `notification`, lalu APK dirakit ulang. Ini bukan cacat UC-08. Klaim UC-07 research R-05 (aplikasi tetap berjalan tanpa `google-services.json`) tidak berlaku di perangkat ini; atas keputusan peneliti 2026-12-02 belum ditindaklanjuti.
- **T001:** `resolve('/tugas')` diganti `resolve('/(petugas)/tugas')` karena tipe `resolve` SvelteKit memakai ID rute bergrup (URL tetap `/tugas`); research R-03 dan teks T001 sudah disesuaikan.
- **T007:** id kejadian mock disamakan dengan notifikasi tiruan UC-07 (`K-0100` penugasan/disposisi, `K-0112` penarikan) agar ketukan notifikasi membuka detail yang benar; tabel "Aturan mock" di contracts/ diperbarui. Notifikasi tiruan UC-07 "Penugasan personel Polsek K-0112" juga sampai ke akun Damkar (fixture UC-07 bersama); bagi akun itu detail K-0112 → 404 → pesan 4d. Ini batas data tiruan, bukan perilaku (penerima ditentukan API, UC-07 T-09).
- **T011/T012:** token baru `--lencana-prioritas-tinggi: 24px` ditambah di `tokens.css` (design.md §7.4a) agar `PriorityBadge` tidak menulis ukuran langsung.
- **T026:** `session.currentRole()` dipanggil sesuai pesan sequence (`IDS -> AS : currentRole()`), tetapi hasilnya belum mengubah tampilan karena P2 = P2i sampai UC-09 (T-12, D-10).
- **Uji asap otomatis (Playwright headless, mode mock, lebar 390 px; bukan pengganti BBT):** akun `081200000102` — 4 kartu terurut terbaru di atas dengan lencana prioritas/status, `LA-xxxx`, "Ditugaskan 17 Nov 2026 · 10.02 WIB"; detail K-0100 (foto "1 / 3", keterangan 300 karakter, koordinat, linimasa, Buka peta, tanpa tombol ubah status); Kembali tanpa kerangka memuat. Akun `081200000104` — K-0113 satu kartu 06.10; K-0112 menampilkan Kotak Info penarikan dan lintang `-0.120500`. Skenario `kosong` (2a), `gagal` (2b, tanpa kartu lama), `detail-gagal` (4d → Coba Lagi berhasil) lolos lewat tab Notifikasi → Tugas. 0 galat halaman. Catatan: muat ulang penuh di peramban kembali ke layar Masuk (sesi tidak dipulihkan di peramban pengembangan; perilaku UC-02 yang ada).
- **Prettier:** `prettier --check src` melaporkan berkas lama ber-CRLF (sudah ada sebelum UC-08); berkas baru UC-08 lolos.
- Tidak ada komit oleh agen.

## Phase 12: Convergence

- [X] T050 Render penanda foto "{urutan} / {jumlah}" hanya bila `urls.length > 1` di `src/widgets/photo-carousel/ui/PhotoCarousel.svelte` (laporan utama dengan 1 foto tanpa penanda; berlaku juga untuk Detail Laporan UC-05 yang aturannya sama, "bila foto lebih dari satu") per US2/AC9, FR-005 (partial)
