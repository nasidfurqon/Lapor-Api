# Catatan Desain · UC-08 Melihat kejadian yang ditugaskan

> **STATUS:** FIX (CDR-UC-08, 2026-12-02); keputusan D-1 – D-13 dan P-1 – P-6 di `docs/02-review/CDR-UC-08.md` · **Berkas:** `sequence-UC-08.puml`, `class-UC-08.puml`, `docs/model/class-model.puml` (bagian UC-08 dan perluasan `TaskListPage`, `ApiClient`, `Incident`, `Report`)
> **Masukan:**
> - `spec.md` (Clarifications 2026-12-02 sesi 1–2, 9 jawaban);
> - `robustness.puml` (FIX, PDR-UC-08);
> - `docs/01-requirements/domain-model.puml` (tanpa perubahan; usulan atribut UC-08 ditolak peneliti 2026-12-02);
> - `docs/aturan-diagram.md` §0.4, §3, §4;
> - `docs/design.md` (nama komponen saja);
> - rancangan dan kode UC-02, UC-05, UC-07 (kelas yang dipakai ulang).
>
> **Render:** `sequence-UC-08.puml` (2588 × 4105 px, perlu `-DPLANTUML_LIMIT_SIZE=16384`; tanpa opsi itu gambar terpotong 9 px di bawah), `class-UC-08.puml` (3145 × 1582 px), dan `docs/model/class-model.puml` (`-checkonly`) lolos PlantUML (`plantuml.jar` dari ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`).

## 1. Daftar kelas

| Kelas | Stereotip | Asal robustness | Layar / konsep | Keterangan |
|---|---|---|---|---|
| `TaskListPage` | boundary | `Layar Daftar Tugas` | P1 | **Diperluas** (UC-02/UC-07): `showLoading()`, `showTasks()`, `showEmpty()`, `showLoadFailed()`. |
| `IncidentDetailPage` | boundary (baru) | `Layar Detail Kejadian Petugas Polres`, `Layar Detail Kejadian Petugas Instansi`, `Layar Penugasan Ditarik` | P2, P2i, P2t | Satu kelas untuk tiga layar (D-2). |
| `ReportMap` | boundary | bagian layar detail (peta mini) | — | **Dipakai ulang dari UC-05** tanpa perubahan. |
| `MapApp` | boundary (baru) | `Aplikasi Peta` | sistem luar | D-6. |
| `WebBrowser` | boundary (baru) | `Peramban` | sistem luar | D-6 (5a). |
| `ApiClient` | boundary | `API Lapor Api` | — | **Diperluas**: `getAssignments()`, `getIncidentDetail()`. |
| `TaskListService` | control (baru) | `Ambil daftar tugas`, `Tampilkan daftar tugas`, `2a …`, `2b …` | — | D-1. |
| `IncidentDetailService` | control (baru) | `Ambil detail kejadian`, `Periksa peran dan penugasan`, `Tampilkan detail kejadian`, `4a …`, `4b …`, `4c …`, `4d …`, `Buka peta`, `5a …` (dua) | — | D-1; mewujudkan `IncidentNavigation` UC-07 (D-3). |
| `AuthService` | control | `~*a Lanjut ke sesi berakhir UC-02`; peran untuk `Periksa peran dan penugasan` | Sesi | **Dipakai ulang** (UC-02/UC-07): `handleSessionExpired()`, `currentRole()` lewat `SessionAccess`. |
| `PushNotificationService` | control | — (pemanggil dari UC-07) | — | **Dipakai ulang** tanpa perubahan; memanggil `IncidentNavigation` (FR-011). |
| `Incident` | entity | `Kejadian`, `Prioritas`, `Status Penanganan`, `Riwayat Status` | Kejadian | **Diperluas**: `id`, `priority`, `mainReport`, `fromTask()`, `fromDetail()` (D-4). `timeline()` UC-05 dipakai ulang. |
| `Report` | entity | `Laporan`, `Foto`, `Lokasi` | Laporan (laporan utama) | **Diperluas**: `fromIncidentDetail()` (D-5). |
| `Priority` | enum (baru) | `Prioritas` | Prioritas (BR-08) | `emergency`, `nonEmergency` (peta §0.4). |
| `GeoLocation`, `StatusHistory`, `IncidentStatus`, `UserRole` | entity, enum | `Lokasi`, `Riwayat Status`, `Status Penanganan`, `Sesi` | — | **Dipakai ulang** tanpa perubahan. |
| `TaskItem` | utility (baru) | `Penugasan`, `Disposisi` (waktu ditugaskan) | satu kartu Daftar Tugas | D-7. |
| `TaskData`, `IncidentDetailData` | utility (baru) | — | bentuk data API | D-8; menunggu kontrak tim web. |
| `IncidentNavigation`, `SessionAccess`, `StatusHistoryData`, `MapLoadError`, `ApiError`, `NetworkError` | utility | — | — | **Dipakai ulang** (UC-05, UC-07). |

**Tidak dibuat:** `Assignment` (Penugasan), `Disposition` (Disposisi), `Officer`/`AgencyOfficer` (Petugas). Lihat D-7.

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

| Kode | Keputusan | Alasan | Status |
|---|---|---|---|
| D-1 | Dua control baru: `TaskListService` (daftar) dan `IncidentDetailService` (detail + Buka peta). | Mengikuti calon kelas pengelola di `robustness-notes.md` §1. "Pengelola peta" (`Buka peta`, `5a …`) digabung ke `IncidentDetailService` karena hanya memakai lokasi kejadian yang sedang terbuka; kelas terpisah tidak menambah nilai. | Usulan |
| D-2 | **Satu boundary `IncidentDetailPage` untuk P2, P2i, dan P2t.** Bedanya hanya pesan tambahan: P2t memanggil `showWithdrawn()`; P2 menerima tombol perubahan status di UC-09; P2i tanpa pesan tambahan. | Isi ketiga layar sama (spec langkah 4, T-08, T-12), sama seperti S9/S9b/S9c di UC-05 yang menjadi satu `ReportDetailPage`. Robustness tetap tiga boundary (satu per layar storyboard); pemetaan tiga → satu dicatat di sini. | Usulan |
| D-3 | `IncidentDetailService` **mewujudkan `IncidentNavigation`** (UC-07 D-6). `openIncidentDetail()` dan `openAssignmentWithdrawn()` sama-sama memanggil `openDetail(incidentId)`. Lapisan app mengganti pemetaan sementara `TaskListPage.open()` (UC-07 DT-1) dengan layanan ini. | FR-011; UC-07 sengaja menunda isi `IncidentNavigation` ke UC-08. Tidak ada metode baru di kelas UC-07. | Usulan |
| D-4 | **Penentu P2t adalah data detail** (`IncidentDetailData.assignmentWithdrawn`), bukan jenis notifikasi atau kartu. Urutan cabang langkah 4: Petugas Polres (4a) → penugasan ditarik (4c) → Petugas Instansi (4b). | Satu sumber kebenaran untuk dua jalan masuk P2t (daftar dan notifikasi, T-08). Penolakan atribut `Penugasan.ditarik` (2026-12-02) berarti keadaan ini dibawa sebagai data API saja. | Usulan; menunggu kontrak tim web |
| D-5 | Detail memakai **`Incident.mainReport: Report`** yang dibuat `Report.fromIncidentDetail(data)` (foto, keterangan, waktu lapor, lokasi laporan utama). Konstruktor `Incident` ditambah tiga parameter **opsional** di akhir (`id`, `priority`, `mainReport`). | Domain: Foto/keterangan/lokasi milik Laporan, dan Kejadian mengelompokkan 1 laporan utama (T-09). Parameter opsional menjaga pemanggilan UC-03/UC-05 tetap sah (pola UC-05 D-5). | Usulan |
| D-6 | Buka peta lewat dua boundary sistem luar: `MapApp.open(location)` lalu, bila `false`, `WebBrowser.openMap(location)`; bila keduanya `false`, `showMapOpenFailed()`. | Robustness 5a memisahkan `Aplikasi Peta` dan `Peramban`. Balikan `boolean` (pola `PhoneDialer.open()` UC-06) memberi cabang 5a tanpa galat teknis di sequence. Mekanisme (intent geo, URL peta web, plugin) diputuskan di plan. | Usulan |
| D-7 | **`TaskItem` (utility) membungkus `Incident` + `assignedAt`.** Kelas `Assignment`/`Disposition` tidak dibuat. | API mengirim satu entri per kejadian dengan waktu ditugaskan paling awal (T-13), baik dari penugasan maupun disposisi; aplikasi tidak perlu membedakan keduanya. Usulan atribut waktu penugasan/disposisi di *domain model* ditolak (2026-12-02), jadi waktu ini hanya data tampilan (pola `HistoryItem` UC-05, D-9 UC-05). | Usulan |
| D-8 | Bentuk data: `TaskData` (`incidentId`, `mainReportNumber`, `status`, `priority`, `assignedAt`) dan `IncidentDetailData` (`id`, `mainReportNumber`, `status`, `priority`, `photoUrls`, `reportedAt`, `latitude`, `longitude`, `accuracyM`, `description`, `statusHistory`, `assignmentWithdrawn`). Tanpa nomor HP pelapor (NFR-09). `priority` boleh `null` (T-06). | Hanya data yang ditampilkan langkah 2 dan 4. `TaskData` tidak membawa penanda penarikan karena kartu cukup menampilkan status Ditolak (T-07) dan P2t ditentukan data detail (D-4). | Menunggu kontrak tim web |
| D-9 | Kembali dari detail **tidak** memanggil `TaskListService` (FR-009c); posisi gulir dipegang `TaskListPage`. | Pola UC-05 D-12. Tidak ada pesan, jadi tidak ada metode. | Usulan |
| D-10 | 4a **tanpa pesan** di UC-08: cabang `UserRole = policeOfficer` hanya berisi `note` "UC-09 menambah pesan tombol perubahan status di sini". | T-12: sampai UC-09 selesai P2 tanpa tombol. Metode tombol (mis. `showStatusActions()`) baru ditambah di design UC-09, jadi tidak ada metode tanpa pesan asal. | Usulan |
| D-11 | 401 (\*a) memakai pola UC-02 yang sudah ada: `ApiClient` memanggil `AuthService.handleSessionExpired()` lalu melempar `ApiError(401)`; layanan UC-08 tidak menampilkan pesan 2b/4d. | Sama dengan UC-05 D-11 dan UC-07. | Usulan |
| D-12 | Keadaan memuat `showLoading()` di `TaskListPage` dan `IncidentDetailPage` memakai kerangka kartu (`docs/design.md` §7.13). | Hanya tampilan selama menunggu API, pola UC-05 D-4; bukan perilaku baru. | Usulan |
| D-13 | Lencana prioritas disembunyikan bila `priority = null` diputuskan di `TaskListPage.showTasks()` dan `IncidentDetailPage.showDetail()`, tanpa metode tambahan. | FR-003b (T-06) adalah aturan tampilan atas data yang sama. | Usulan |

## 3. Operasi baru

| Kelas | Operasi | Pesan asal di sequence |
|---|---|---|
| `TaskListPage` | `showLoading()`, `showTasks(tasks)`, `showEmpty()`, `showLoadFailed()` | `TLS -> TL : …` (langkah 1–2, 2a, 2b) |
| `TaskListService` | `openList()`, `refresh()`, `load()` (privat), `sortNewestFirst(tasks)` (privat) | `TL -> TLS : openList()`, `TL -> TLS : refresh()`, `TLS -> TLS : load()`, `TLS -> TLS : sortNewestFirst(tasks)` |
| `IncidentDetailPage` | `open(incidentId)`, `showLoading()`, `showLoadFailed()`, `showDetail(incident)`, `showMapUnavailable()`, `showWithdrawn()`, `showMapOpenFailed()` | `IDS -> ID : …`, `ID -> ID : showMapUnavailable()` |
| `IncidentDetailService` | `openDetail(incidentId)`, `openIncidentDetail(incidentId)`, `openAssignmentWithdrawn(incidentId)`, `openMap()` | `TL/ID -> IDS : openDetail()`, `IDS -> IDS : openDetail()`, `PNS -> IDS : openIncidentDetail()/openAssignmentWithdrawn()`, `ID -> IDS : openMap()` |
| `MapApp` | `open(location)` | `IDS -> MA : open(…)` |
| `WebBrowser` | `openMap(location)` | `IDS -> WB : openMap(…)` |
| `ApiClient` | `getAssignments()`, `getIncidentDetail(incidentId)` | `TLS -> API`, `IDS -> API` |
| `Incident` | `fromTask(data)`, `fromDetail(data)` (statis) | `TI -> I : Incident.fromTask(data)`, `IDS -> I : Incident.fromDetail(data)` |
| `Report` | `fromIncidentDetail(data)` (statis) | `I -> R : Report.fromIncidentDetail(data)` |
| `TaskItem` | `fromData(data)` (statis) | `TLS -> TI : TaskItem.fromData(data)` |

Pesan yang dipakai ulang tanpa operasi baru: `AS -> TL : open()` (UC-02), `NL -> TL : open()` (UC-07, di `note`), `ID -> RM : render(location)` (UC-05), `IDS -> AS : currentRole()` (UC-07, lewat `SessionAccess`), `API -> AS : handleSessionExpired()` (UC-02). Pesan dari aktor (`A -> …`) dan dari sistem luar ke aktor (`MA/WB -> A`) bukan metode.

Kecocokan pesan ↔ metode dicek dengan skrip: **0 pesan tanpa metode**. Metode tanpa pesan di `class-UC-08.puml` hanya konstruktor, `Incident.timeline()` (UC-05, dipakai `IncidentDetailPage` di `note` langkah 4), dan metode antarmuka `IncidentNavigation`/`SessionAccess` yang pesannya diterima kelas pewujudnya.

## 4. Tabel cek: spec → sequence → robustness → class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| Prasyarat (sudah masuk) | `AS -> TL : open()`; peran `IDS -> AS : currentRole()` | `Sesi` (dibaca `Ambil daftar tugas`, `Periksa peran dan penugasan`) | `TaskListPage.open()`; `AuthService.currentRole()` |
| 1. Membuka tab Tugas (FR-001, FR-009c) | `A -> TL : tekan tab "Tugas"`; `TL -> TLS : openList()`; `TLS -> TL : showLoading()`; `TLS -> TLS : load()` | `Layar Daftar Tugas`, `Ambil daftar tugas` | `TaskListService.openList()`, `load()`; `TaskListPage.showLoading()` |
| 2. Daftar dengan status dan prioritas (FR-002, FR-003, FR-003a–c; T-01, T-02, T-06, T-07, T-13) | `TLS -> API : getAssignments()`; `TLS -> TI : TaskItem.fromData()`; `TI -> I : Incident.fromTask()`; `TLS -> TLS : sortNewestFirst()`; `TLS -> TL : showTasks(tasks)` | `Ambil daftar tugas`, `API Lapor Api`, `Kejadian`, `Tampilkan daftar tugas`, `Prioritas`, `Status Penanganan`, `Laporan`, `Penugasan`, `Disposisi` | `ApiClient.getAssignments()`; `TaskItem.fromData()`; `Incident.fromTask()`; `TaskListService.sortNewestFirst()`; `TaskListPage.showTasks()` |
| 2 – tarik-untuk-segarkan (FR-009c) | `TL -> TLS : refresh()`; `ref load()` | `Layar Daftar Tugas → Ambil daftar tugas` | `TaskListService.refresh()` |
| 2a. Belum ada tugas (FR-009a) | `TLS -> TL : showEmpty()` | `2a Tampilkan belum ada tugas` | `TaskListPage.showEmpty()` |
| 2b. Daftar gagal dimuat (FR-009b) | `API --> TLS : NetworkError \| ApiError`; `TLS -> TL : showLoadFailed()`; Coba Lagi `TL -> TLS : refresh()` | `2b Tampilkan gagal memuat daftar`; `Layar Daftar Tugas → Ambil daftar tugas` | `TaskListPage.showLoadFailed()`; `TaskListService.refresh()` |
| 3. Memilih satu kejadian (FR-004, FR-011) | `TL -> IDS : openDetail(id)`; notifikasi `PNS -> IDS : openIncidentDetail()/openAssignmentWithdrawn()`; `IDS -> ID : open(incidentId)`, `showLoading()`; `IDS -> API : getIncidentDetail(id)` | `Layar Daftar Tugas`, `Ambil detail kejadian`, `API Lapor Api`, `Kejadian` | `IncidentDetailService.openDetail()`, `openIncidentDetail()`, `openAssignmentWithdrawn()`; `IncidentDetailPage.open(incidentId)`, `showLoading()`; `ApiClient.getIncidentDetail()` |
| 4. Detail: foto, keterangan, lokasi, prioritas, status, riwayat (FR-005; T-09, T-11) | `IDS -> I : Incident.fromDetail()`; `I -> R : Report.fromIncidentDetail()`; `IDS -> AS : currentRole()`; `IDS -> ID : showDetail(incident)`; `ID -> RM : render(location)`; peta gagal `ID -> ID : showMapUnavailable()` | `Periksa peran dan penugasan`, `Tampilkan detail kejadian`, `Foto`, `Laporan`, `Lokasi`, `Prioritas`, `Status Penanganan`, `Riwayat Status`, `Petugas`, `Penugasan` | `Incident.fromDetail()`, `timeline()`; `Report.fromIncidentDetail()`; `AuthService.currentRole()`; `IncidentDetailPage.showDetail()`, `showMapUnavailable()`; `ReportMap.render()` |
| 4a. Petugas Polres: tombol perubahan status (FR-007; T-12) | `alt 4a` berisi `note` saja (sampai UC-09 selesai tanpa tombol) | `4a Tampilkan tombol ubah status`, `Layar Detail Kejadian Petugas Polres`, `4a Lanjut ke perbarui status UC-09` | — (ditambah di design UC-09; D-10) |
| 4b. Petugas Instansi tanpa tombol (FR-008) | `else 4b` berisi `note` saja (tanpa pesan tambahan) | `4b Tampilkan detail tanpa tombol`, `Layar Detail Kejadian Petugas Instansi` | `IncidentDetailPage.showDetail()` (tanpa metode tombol) |
| 4c. Penugasan ditarik: P2t (FR-009; T-08) | `else 4c` `IDS -> ID : showWithdrawn()` | `Periksa peran dan penugasan → Penugasan`, `4c Tampilkan pesan penarikan`, `Layar Penugasan Ditarik` | `IncidentDetailPage.showWithdrawn()` |
| 4d. Detail gagal dimuat (FR-009b) | `IDS -> ID : showLoadFailed()`; Coba Lagi `ID -> IDS : openDetail(id)` | `4d Tampilkan gagal memuat detail`; `Layar Detail → Ambil detail kejadian` | `IncidentDetailPage.showLoadFailed()`; `IncidentDetailService.openDetail()` |
| Kembali dari detail (FR-009c) | `A -> ID : tekan Kembali` + `note` | — (tidak ada panah layar detail → `Ambil daftar tugas`) | — (D-9) |
| 5. Buka peta (FR-006; T-09) | `A -> ID : tekan "Buka peta"`; `ID -> IDS : openMap()`; `IDS -> MA : open(location)`; `MA -> A` | `Buka peta`, `Lokasi`, `Aplikasi Peta` | `IncidentDetailService.openMap()`; `MapApp.open()` |
| 5a. Tanpa aplikasi peta (FR-006; T-10) | `IDS -> WB : openMap(location)`; `WB -> A`; gagal `IDS -> ID : showMapOpenFailed()` | `5a Buka peta web`, `Peramban`, `5a Tampilkan lokasi tidak dapat dibuka` | `WebBrowser.openMap()`; `IncidentDetailPage.showMapOpenFailed()` |
| \*a. 401 (FR-010) | `API -> AS : handleSessionExpired()`; `API --> TLS/IDS : ApiError(401)` | `~*a Lanjut ke sesi berakhir UC-02` | `AuthService.handleSessionExpired()` (UC-02) |
| Pascakondisi | `TLS -> TL : showTasks()`, `IDS -> ID : showDetail()`, `MA/WB -> A` | layar → aktor; `Aplikasi Peta`/`Peramban` → aktor | — |

Semua 16 control robustness terwujud sebagai pesan (ditambah `4a …` dan `4b …` sebagai cabang `alt` yang disengaja tanpa pesan, D-10 dan D-13).

## 4a. Revisi dari `/speckit-plan` (2026-12-02, untuk CDR)

| Kode | Revisi | Berkas |
|---|---|---|
| P-1 | `IncidentDetailPage.open()` menjadi `open(incidentId: string)`. Halaman detail (rute `/tugas/kejadian`) perlu mengingat kejadian yang dibuka agar Coba Lagi 4d (`ID -> IDS : openDetail(incidentId)`) memakai nomor yang sama, termasuk saat dibuka dari notifikasi. Pada UC-05 hal ini ditangani fungsi pembantu di luar diagram (`rememberReportNumber`); di UC-08 dibuat tertelusur lewat parameter. | `sequence-UC-08.puml`, `class-UC-08.puml`, `docs/model/class-model.puml` |

## 5. Temuan

**Untuk `/speckit-clarify`:** tidak ada. Semua langkah dan alternatif spec dapat digambarkan tanpa menebak perilaku.

**Untuk `/speckit-plan` (keputusan teknis, bukan perilaku):**
- **P-1 · Membuka aplikasi peta dan peramban (D-6).** Pilih mekanisme Android: intent `geo:lat,lng?q=lat,lng` untuk `MapApp` dan URL peta web (mis. `https://www.google.com/maps/search/?api=1&query=lat,lng`) untuk `WebBrowser`, beserta plugin Capacitor yang dibutuhkan (mis. `@capacitor/app-launcher`, `@capacitor/browser`). Pastikan balikan `false` dapat dideteksi bila tidak ada aplikasi yang menangani.
- **P-2 · Pakai ulang komponen UC-05.** `PhotoCarousel` dan `ReportMapView` kini berada di `pages/laporan-detail`; FSD melarang impor antar-page, jadi keduanya perlu dipindah ke `widgets`/`shared`. Linimasa `status-timeline` sudah di `widgets`. Lencana Prioritas dibuat di UC-08 (`docs/design.md` §7.4a).
- **P-3 · Rute** (mis. `/tugas` untuk P1, `/tugas/[id]` untuk P2/P2i/P2t; adapter-static perlu `fallback` atau rute dinamis tanpa prerender) dan pengisian `IncidentNavigation` di lapisan app (D-3).
- **P-4 · API tiruan** untuk `GET /assignments` dan `GET /incidents/{id}` di `shared/api/mock`, termasuk data uji BBT (status akhir, prioritas kosong, laporan ganda, penarikan, lintang negatif).

**Butir untuk tim web:** bentuk `TaskData` dan `IncidentDetailData` (D-8): satu entri per kejadian dengan waktu ditugaskan paling awal (T-13), prioritas boleh `null` (T-06), semua status (T-07), data laporan utama saja (T-09), `assignmentWithdrawn` bagi Petugas yang meminta (D-4), tanpa nomor HP pelapor (NFR-09). P-09 masih terbuka.

## 6. Dampak ke UC lain

| UC | Artefak | Dampak | Kapan |
|---|---|---|---|
| UC-02 | class `TaskListPage` (CDR FIX) | Ditambah `showLoading()`, `showTasks()`, `showEmpty()`, `showLoadFailed()`; perilaku UC-02 (Daftar Tugas sebagai tujuan masuk) tidak berubah. Diagram UC-02 tidak disentuh; perluasan dicatat di `class-model.puml` (`' --- UC-08 ---`). | Diputuskan di CDR-UC-08 |
| UC-03 / UC-05 | class `Incident`, `Report` (CDR FIX) | Tiga parameter konstruktor opsional dan dua metode statis di `Incident`; satu metode statis di `Report`. Pemanggilan UC-03/UC-05 tetap sah (D-5). | Diputuskan di CDR-UC-08 |
| UC-05 | kode `PhotoCarousel`, `ReportMapView` | Dipindah ke lapisan bersama agar dapat dipakai `IncidentDetailPage` (P-2). | Plan/implement UC-08 |
| UC-07 | lapisan app (`IncidentNavigation`) | Pemetaan sementara ke `TaskListPage.open()` (DT-1) diganti `IncidentDetailService` (D-3). Skenario tujuan Petugas UC-07 (US3-2, US4) diuji ulang di BBT UC-08. Diagram UC-07 tidak berubah. | Implement UC-08 |
| UC-09 | rancangan | Menambah pesan dan metode tombol perubahan status pada cabang 4a (`IncidentDetailPage`, `IncidentDetailService`); menguji US4-4, US5-1/2 UC-08. | Saat `/speckit-design` UC-09 |

## 7. Daftar cek

**Sequence (§3.4)**
- [x] Semua langkah spec.md ada sebagai pembatas `== … ==` (1, 2, 3, 4, kembali dari detail, 5).
- [x] Semua alur alternatif ada di blok `alt`/`opt`: 2a, 2b, 4a, 4b, 4c, 4d, 5a, \*a; tarik-untuk-segarkan dan Coba Lagi di `opt`.
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness, kecuali objek pembantu `TaskItem` (§3.2 butir 9; D-7) dan pemanggil UC-07 `PushNotificationService` (FR-011).
- [x] Teks *use case* ditempel sebagai `note left of A`.

**Class (§4.4)**
- [x] Setiap metode punya pesan asal di sequence (dicek dengan skrip; metode yang dipakai ulang tanpa pesan UC-08 tidak dicantumkan di `class-UC-08.puml`).
- [x] Atribut bertipe TypeScript; enum `Priority` baru, `IncidentStatus` sesuai §0.4.
- [x] Stereotip lengkap; tidak ada kelas ganda di model bersama (`TaskListPage`, `ApiClient`, `Incident`, `Report` hanya diperluas).
- [x] Hubungan entity sesuai *domain model*: Kejadian 0..\* — 0..1 Prioritas, Kejadian 1 \*— 1..\* Riwayat Status, Kejadian 1 o— Laporan (laporan utama, D-5), Laporan \*— Lokasi.
- [ ] Nama kelas dan metode dapat ditemukan di kode: dicek saat CDR dan converge.

## 8. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-08.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 9. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- Kelas `ReportMap` berganti nama menjadi `ReportMapView` di class dan sequence.
- `ApiClient.loadPhoto(url: string): Promise<string>` ditambahkan ke class (dependensi dari `IncidentDetailPage`) dan sequence (setelah `showDetail(incident)`).

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Pascakondisi "mengetahui" tidak dapat diamati.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").
