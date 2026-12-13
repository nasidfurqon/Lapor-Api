# Catatan Desain · UC-05 Memantau status dan riwayat laporan

> **STATUS:** FIX (CDR-UC-05, 2026-12-01; keputusan D-1, D-4, D-5, P-1 – P-5 di `docs/02-review/CDR-UC-05.md`) · **Berkas:** `sequence-UC-05.puml`, `class-UC-05.puml`, `docs/model/class-model.puml` (bagian UC-05 dan perluasan `CitizenHomePage`, `ReportHistoryPage`, `ApiClient`, `Incident`)
> **Masukan:**
> - `spec.md` (Clarifications 2026-12-01 sesi 1–3, 14 jawaban);
> - `robustness.puml` (FIX, PDR-UC-05);
> - `docs/01-requirements/domain-model.puml` (dengan `Alasan Penolakan` dan atribut UC-05);
> - `docs/aturan-diagram.md` §0.4, §3, §4;
> - `docs/design.md` (nama komponen saja);
> - rancangan dan kode UC-02 – UC-04 (untuk kelas yang dipakai ulang).
>
> **Render:** ketiga diagram lolos cek sintaks PlantUML 1.2024.3 (`plantuml.jar` dari ekstensi VS Code). Sequence berukuran 2907×5088 px, jadi perlu `-DPLANTUML_LIMIT_SIZE=16384` agar tidak terpotong (sama dengan UC-04). `robustness.puml` juga dirender dan terbaca, sehingga butir PDR-UC-05 A-4 tertutup.

## 1. Daftar kelas

| Kelas | Stereotip | Asal | Konsep / layar | Keterangan |
|---|---|---|---|---|
| `CitizenHomePage` | boundary | robustness `Layar Beranda Warga`; **dipakai ulang dari UC-02** | S3 | Ditambah `showRecentReports()` dan `hideRecentReports()` (Laporan Terakhir). Navigasi bawah [Beranda, Laporan] adalah komponen UI (`docs/design.md` Navigasi Bawah), bukan kelas. |
| `ReportHistoryPage` | boundary | robustness `Layar Riwayat Laporan`; **dipakai ulang dari UC-04** (D-3 UC-04) | S8 | `showDraftCards()` UC-04 tetap; UC-05 menambah `open()`, `showLoading()`, `showHistory()`, `showEmpty()`, `showNoDrafts()`, `showFilterEmpty()`, `showLoadFailed()`. |
| `ReportDetailPage` | boundary (baru) | robustness `Layar Detail Laporan` | S9 (keadaan S9b, S9c, S15 UC-10) | Satu layar untuk semua status (clarify T-10/T-13). Kotak Info 5a/5b lewat `showRejection()` / `showMainReport()`. |
| `ReportMap` | boundary (baru) | robustness `Tampilkan peta lokasi` (CP) | komponen peta di Data Laporan | Objek tambahan §3.2 butir 9; hanya menandai lokasi laporan (BR-14). Lihat D-8. |
| `ApiClient` | boundary | robustness `API Lapor Api`; **dipakai ulang** | — | Ditambah `getMyReports()` (`GET /reports/mine`) dan `getReportDetail()` (`GET /reports/{no}`). |
| `ReportHistoryService` | control (baru) | robustness `Ambil daftar laporan`, `Tampilkan riwayat laporan`, `2a`, `2b`, `Saring menurut status`, `Ambil detail laporan`, `Tampilkan detail laporan`, `4a`, `5a`, `5b`, `5c`, `Tampilkan laporan terakhir` | — | Kelas pengelola yang diusulkan robustness-notes §1. Lihat D-2. |
| `DraftResendService` | control | robustness `Tampilkan daftar draf`; **dipakai ulang dari UC-04 tanpa perubahan** | — | `openDraftList()` saat kartu Draf diketuk. |
| `ReportService` | control | robustness `2a Lanjut ke kirim laporan UC-03`; **dipakai ulang dari UC-03 tanpa perubahan** | — | `startReport()` untuk tombol Buat Laporan. |
| `AuthService` | control | robustness `~*a Lanjut ke sesi berakhir UC-02` dan entity `Warga`; **dipakai ulang tanpa perubahan** | — | `handleSessionExpired()` (lewat handler 401 `ApiClient`), `currentUserId()` (ownerProvider). |
| `DraftRepository` | utility | robustness `Tampilkan draf di riwayat` (CR); **dipakai ulang dari UC-04 tanpa perubahan** | — | `listDrafts(ownerId)`. |
| `Report` | entity | robustness `Laporan`, `Foto`; **dipakai ulang dari UC-03, diperluas** | Laporan | D-1 (keputusan peneliti 2026-12-01): `photoUrls`, `fromSummary()`, `fromDetail()`, `status()`, `isRejected()`, `isDuplicate()`; `photo` menjadi `Photo \| null`. **PERLU TINJAU ULANG UC-03** (§7). |
| `Incident` | entity | robustness `Kejadian`; **dipakai ulang dari UC-03, diperluas** | Kejadian | Ditambah `rejectionReason`, `adminNote`, `policeOfficer`, `statusHistory`, `timeline()`; konstruktor diperluas dengan parameter opsional (D-5). |
| `StatusHistory` | entity (baru) | robustness `Riwayat Status` | Riwayat Status (§0.4 `StatusHistory`) | `status` + `changedAt`; tanpa nama pengubah (clarify T-07). |
| `PoliceOfficer` | entity (baru) | robustness `Petugas Polres` | Petugas Polres (§0.4 `PoliceOfficer`) | Hanya `name` (BR-14). Mewarisi `User`; kelas `Officer` belum dibuat (D-6). |
| `RejectionReason` | enum (baru) | robustness `Alasan Penolakan` (EAP) | Alasan Penolakan (§0.4 `RejectionReason`) | Lima nilai BR-13; kode akhir mengikuti kontrak API (D-7). |
| `IncidentStatus` | enum | **dipakai ulang** | Status Penanganan | Dasar chip saringan dan linimasa. |
| `GeoLocation` | entity | robustness `Lokasi`; **dipakai ulang tanpa perubahan** | Lokasi | Koordinat dan akurasi di Data Laporan dan peta. |
| `ReportDraft` | entity | robustness `Draf Laporan`; **dipakai ulang dari UC-04 tanpa perubahan** | Draf Laporan | Kartu draf; waktu = `photo.takenAt` (D-9). |
| `HistoryItem`, `HistoryItemKind` | utility, enum (baru) | urutan campuran laporan + draf (clarify T-02) | — | Lihat D-9. |
| `HistoryFilter`, `HistoryFilterKind` | utility, enum (baru) | chip Semua / Draf / 7 status (FR-006) | — | — |
| `TimelineStep`, `TimelineStepState` | utility, enum (baru) | linimasa dengan tahap redup (FR-008) | — | `done` / `active` / `pending`. |
| `ReportHistoryPages` | utility (interface) | pola `AuthPages` / `ReportPages` / `DraftResendPages` | — | Halaman disuntikkan dari lapisan app (FSD). |
| `ReportSummaryData`, `ReportDetailData`, `StatusHistoryData` | utility (interface) | bentuk data API (`docs/03-api/kebutuhan-api-mobile.md` butir 4–5) | — | Pola sama dengan `ReportSubmissionData`. |
| `MapLoadError` | utility (baru) | keadaan "Peta tidak dapat dimuat." (FR-007a) | — | — |
| `NetworkError`, `ApiError` | utility | **dipakai ulang dari UC-01** | — | Dasar 2b dan 4a; `ApiError(401)` untuk \*a. |

`Penugasan` (robustness `EPn`) tidak menjadi kelas, karena API langsung mengirim nama Petugas Polres (D-6).

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

| Kode | Keputusan | Alasan | Status |
|---|---|---|---|
| **D-1** | **Laporan terkirim memakai kelas `Report` UC-03 yang diperluas** (keputusan peneliti 2026-12-01). `Report` ditambah `photoUrls: string[]`, pabrik `fromSummary()`/`fromDetail()`, serta `status()`, `isRejected()`, `isDuplicate()`. `photo` menjadi `Photo \| null` (null untuk laporan dari API). `deviceReportId` = `''` bila API tidak mengirimnya. | Satu konsep *Laporan* = satu kelas (§0.4 tidak berubah). Laporan dari API tidak membawa `Blob` foto maupun nomor unik perangkat. | **Diputuskan peneliti 2026-12-01.** Alternatif yang ditolak: kelas terpisah `SubmittedReport`. Dampak ke UC-03/UC-04 di §7 (PERLU TINJAU ULANG). |
| D-2 | Satu control baru, `ReportHistoryService`, untuk daftar, saringan, detail, dan Laporan Terakhir. | Robustness-notes §1 mencatat control-control ini sebagai calon satu kelas pengelola; semuanya memegang `Report`–`Incident`. | Usulan |
| D-3 | **Saringan dilakukan di aplikasi** atas daftar yang sudah dimuat; `getMyReports()` tanpa parameter status. | Chip Draf dan urutan campuran (T-02) butuh seluruh daftar plus draf. Status baru terlihat setelah tab dibuka atau tarik-untuk-segarkan (FR-002, T-12). Tidak ada panggilan API tambahan per chip. | Usulan. `GET /reports/mine?status=` di kontrak tetap boleh ada, hanya tidak dipakai. |
| D-4 | **Keadaan memuat:** `showLoading()` di `ReportHistoryPage` dan `ReportDetailPage` memakai kerangka kartu (`docs/design.md` §7.13). | Butir PDR-UC-05 E-3d. Hanya tampilan selama menunggu API; tidak mengubah hasil apa pun. | Usulan; bila peneliti menganggapnya perilaku, masuk clarify. |
| D-5 | Konstruktor `Incident` diperluas dengan empat parameter **opsional** (`rejectionReason`, `adminNote`, `policeOfficer`, `statusHistory`), ditambah `timeline()`. | Atribut domain *Kejadian* (catatan admin, nomor laporan utama) dan hubungan *Alasan Penolakan*, *Riwayat Status* melekat di Kejadian. Pemanggilan UC-03 `new Incident(status, mainReportNumber)` tetap sah. | Perluasan kelas UC-03 FIX yang kompatibel ke belakang; dicatat di sini dan di CDR. |
| D-6 | `PoliceOfficer --|> User` langsung; kelas `Officer` (Petugas) dan `Assignment` (Penugasan) belum dibuat. | UC-05 hanya butuh nama petugas, dan API mengirim nama itu langsung (`policeOfficerName`). `Officer` dan `Assignment` dibuat saat UC-08/UC-09 yang membutuhkannya. | Usulan |
| D-7 | Nilai `RejectionReason` sementara: `wasteBurningOrControlled`, `locationMismatch`, `unclearOrNotFire`, `prank`, `other`. Label Indonesia tetap dari BR-13. | Kode dari API belum disepakati. Pemetaannya dibuat di `ApiClient`, seperti `INCIDENT_STATUS_VALUES`. | Menunggu kontrak tim web |
| D-8 | `ReportMap` adalah komponen UI yang memuat gambar peta dan melempar `MapLoadError` bila gagal; `ReportDetailPage` lalu menampilkan "Peta tidak dapat dimuat.". | FR-007a. Sumber gambar peta (pustaka dan penyedia petanya) adalah keputusan plan (`/speckit-plan`) dan harus memenuhi constitution. Bila perlu plugin Capacitor, plugin itu harus disetujui. | Diputuskan di plan |
| D-9 | `HistoryItem` membungkus `Report` atau `ReportDraft` dengan satu `time`: `reportedAt` untuk laporan, `photo.takenAt` untuk draf (waktu lapor UC-04). | Urutan campuran terbaru di atas (T-02) memerlukan satu kunci urut. | Usulan |
| D-10 | `showDraftCards()` UC-04 dipakai ulang untuk chip Draf dan untuk 2b (draf tetap tampil saat daftar gagal). | Tidak perlu metode baru; isi kartu draf sama (UC-04 FR-012). | Usulan |
| D-11 | 401 (\*a) ditangani pola UC-02 yang sudah ada: `ApiClient` memanggil handler `AuthService.handleSessionExpired()`, lalu melempar `ApiError(401)`. `ReportHistoryService` mengabaikan galat itu, sehingga pesan 2b/4a tidak tampil, dan untuk Laporan Terakhir cukup menyembunyikan bagian itu. | Sama dengan UC-03/UC-04 (`SubmitOutcomeKind.sessionExpired`). | Mengikuti pola FIX |
| D-12 | Kembali dari Detail Laporan tidak memanggil `ReportHistoryService` (FR-002a). Chip dan posisi gulir tetap dipegang `ReportHistoryPage`. | Tidak ada pesan, jadi tidak ada metode baru. | Usulan |

## 3. Operasi baru

| Kelas | Metode | Pesan asal di sequence |
|---|---|---|
| `CitizenHomePage` | `showRecentReports(reports: Report[]): void` | `RHS -> CH : showRecentReports(reports)` (Laporan Terakhir) |
| `CitizenHomePage` | `hideRecentReports(): void` | `RHS -> CH : hideRecentReports()` |
| `ReportHistoryPage` | `open(): void` | `RHS -> RH : open()` (1) |
| `ReportHistoryPage` | `showLoading(): void` | `RHS -> RH : showLoading()` (1, D-4) |
| `ReportHistoryPage` | `showHistory(items: HistoryItem[]): void` | `RHS -> RH : showHistory(items)` (2, 3) |
| `ReportHistoryPage` | `showEmpty(): void` | `RHS -> RH : showEmpty()` (2a) |
| `ReportHistoryPage` | `showNoDrafts(): void` | `RHS -> RH : showNoDrafts()` (3, chip Draf kosong) |
| `ReportHistoryPage` | `showFilterEmpty(status: IncidentStatus): void` | `RHS -> RH : showFilterEmpty(status)` (3) |
| `ReportHistoryPage` | `showLoadFailed(): void` | `RHS -> RH : showLoadFailed()` (2b) |
| `ReportDetailPage` | `open()`, `showLoading()` | `RHS -> RD : open()`, `showLoading()` (4) |
| `ReportDetailPage` | `showLoadFailed(): void` | `RHS -> RD : showLoadFailed()` (4a) |
| `ReportDetailPage` | `showDetail(report: Report): void` | `RHS -> RD : showDetail(report)` (5) |
| `ReportDetailPage` | `showMapUnavailable(): void` | `RD -> RD : showMapUnavailable()` (5, peta gagal) |
| `ReportDetailPage` | `showRejection(reason, adminNote): void` | `RHS -> RD : showRejection(rejectionReason, adminNote)` (5a) |
| `ReportDetailPage` | `showMainReport(mainReportNumber: string): void` | `RHS -> RD : showMainReport(mainReportNumber)` (5b) |
| `ReportMap` | `render(location: GeoLocation): Promise<void>` | `RD -> MAP : render(location)` (5) |
| `ApiClient` | `getMyReports(): Promise<ReportSummaryData[]>` | `RHS -> API : getMyReports()` (2, Laporan Terakhir) |
| `ApiClient` | `getReportDetail(reportNumber: string): Promise<ReportDetailData>` | `RHS -> API : getReportDetail(reportNumber)` (4) |
| `ReportHistoryService` | konstruktor | `note over RHS` (dibuat lapisan app) |
| `ReportHistoryService` | `openHistory(): Promise<void>` | `CH -> RHS : openHistory()` (1) |
| `ReportHistoryService` | `refresh(): Promise<void>` | `RH -> RHS : refresh()` (tarik-untuk-segarkan, Coba Lagi 2b) |
| `ReportHistoryService` | `applyFilter(filter: HistoryFilter): void` | `RH -> RHS : applyFilter(filter)` (3) |
| `ReportHistoryService` | `openDetail(reportNumber: string): Promise<void>` | `RH -> RHS`, `CH -> RHS`, `RD -> RHS : openDetail(reportNumber)` (4, Laporan Terakhir, Coba Lagi 4a) |
| `ReportHistoryService` | `loadRecentReports(): Promise<void>` | `CH -> RHS : loadRecentReports()` |
| `ReportHistoryService` | `- loadHistory()`, `- render()`, `- sortNewestFirst(items)` | `RHS -> RHS : …` (2, 3) |
| `Report` | `{static} fromSummary(data)`, `{static} fromDetail(data)` | `RHS -> SR : Report.fromSummary/fromDetail(data)` |
| `Report` | `status()`, `isRejected()`, `isDuplicate()` | `RHS -> SR : status()`, `isRejected()`, `isDuplicate()` (3, 5a, 5b, 5c) |
| `Incident` | konstruktor diperluas | `SR -> I : new Incident(…)` |
| `Incident` | `timeline(): TimelineStep[]` | `RD -> I : timeline()` (5) |
| `StatusHistory` | konstruktor | `SR -> SH : new StatusHistory(status, changedAt)` |
| `PoliceOfficer` | konstruktor | `SR -> PO : new PoliceOfficer(name)` |
| `HistoryItem` | `{static} ofReport(report)`, `{static} ofDraft(draft)` | `RHS -> HI : HistoryItem.ofReport/ofDraft(…)` (2, 3) |

**Dipakai ulang tanpa perubahan:**
- `ReportHistoryPage.showDraftCards()` (UC-04);
- `DraftResendService.openDraftList()` (UC-04);
- `ReportService.startReport()` (UC-03);
- `AuthService.handleSessionExpired()` (UC-02) dan `currentUserId()` (UC-04);
- `DraftRepository.listDrafts()` (UC-04);
- `CitizenHomePage.open()` (UC-02).

## 4. Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| 1. Warga membuka tab Riwayat (= tab Laporan) | `A -> CH : tekan tab "Laporan"`; `CH -> RHS : openHistory()`; `RHS -> RH : open()`, `showLoading()` | Warga → Layar Beranda Warga → *Ambil daftar laporan* (C2) | `ReportHistoryService.openHistory()`, `ReportHistoryPage.open()`, `showLoading()` |
| 2. Daftar laporan milik Warga dari API, termasuk draf lokal | `RHS -> AS : currentUserId()`; `RHS -> DR : listDrafts(ownerId)`; `RHS -> API : getMyReports()`; `RHS -> SR : fromSummary(data)`; `SR -> I : new Incident(…)`; `RHS -> HI : ofReport/ofDraft`; `RHS -> RHS : sortNewestFirst(items)`; `RHS -> RH : showHistory(items)` | C2 → API Lapor Api, Warga, Laporan, Kejadian, Status Penanganan; C2 → *Tampilkan riwayat laporan* (C2t) → *Tampilkan draf di riwayat* (CR) → Draf Laporan; C2t → Layar Riwayat Laporan | `AuthService.currentUserId()`, `DraftRepository.listDrafts()`, `ApiClient.getMyReports()`, `Report.fromSummary()`, `Incident()`, `HistoryItem.ofReport()/ofDraft()`, `ReportHistoryService.loadHistory()/render()/sortNewestFirst()`, `ReportHistoryPage.showHistory()` |
| 2 – kartu Draf diketuk (UC-04 FR-012) | `RH -> DRS : openDraftList()`; `ref UC-04 langkah 4` | Layar Riwayat Laporan → *Tampilkan daftar draf* (CD) → Layar Daftar Draf | `DraftResendService.openDraftList()` |
| 2 – tab Beranda | `RH -> CH : open()` | Layar Riwayat Laporan → *Kembali ke beranda* (CB) → Layar Beranda Warga | `CitizenHomePage.open()` |
| 2 – tarik-untuk-segarkan (T-12) | `RH -> RHS : refresh()`; `RHS -> RHS : loadHistory()` | Layar Riwayat Laporan → C2 | `ReportHistoryService.refresh()` |
| 3. Saring menurut status (Semua / Draf / 7 status) | `RH -> RHS : applyFilter(filter)`; `RHS -> RHS : render()`; `RHS -> SR : status()`; `RHS -> RH : showHistory(items)` / `showDraftCards(drafts)` / `showNoDrafts()` / `showFilterEmpty(status)` | Layar Riwayat Laporan → *Saring menurut status* (C3) → Status Penanganan, Laporan; C3 → CR (Semua/Draf); C3 → Layar Riwayat Laporan | `ReportHistoryService.applyFilter()`, `Report.status()`, `ReportHistoryPage.showHistory()/showDraftCards()/showNoDrafts()/showFilterEmpty()` |
| 4. Warga memilih satu laporan | `RH -> RHS : openDetail(reportNumber)`; `RHS -> RD : open()`, `showLoading()`; `RHS -> API : getReportDetail(reportNumber)` | Layar Riwayat Laporan → *Ambil detail laporan* (C4) → API Lapor Api | `ReportHistoryService.openDetail()`, `ReportDetailPage.open()/showLoading()`, `ApiClient.getReportDetail()` |
| 5. Detail: foto, keterangan, lokasi, status, Petugas Polres, riwayat bertanggal | `RHS -> SR : fromDetail(data)`; `SR -> SH : new StatusHistory(…)`; `SR -> PO : new PoliceOfficer(name)`; `SR -> I : new Incident(…)`; `RHS -> RD : showDetail(report)`; `RD -> I : timeline()`; `RD -> MAP : render(location)`; `RD -> RD : showMapUnavailable()` (peta gagal) | C4 → Laporan, Foto, Lokasi, Kejadian, Status Penanganan, Riwayat Status, Penugasan, Petugas Polres; C4 → *Tampilkan detail laporan* (C5) → Layar Detail Laporan; C5 → *Tampilkan peta lokasi* (CP) → Lokasi, Layar Detail Laporan | `Report.fromDetail()`, `StatusHistory()`, `PoliceOfficer()`, `Incident()`, `ReportDetailPage.showDetail()/showMapUnavailable()`, `Incident.timeline()`, `ReportMap.render()` |
| 2a. Belum ada laporan | `RHS -> RH : showEmpty()`; `A -> RH : Buat Laporan`; `RH -> RS : startReport()` | C2t → *2a Tampilkan keadaan kosong* → Layar Riwayat Laporan; Layar Riwayat Laporan → *2a Lanjut ke kirim laporan UC-03* | `ReportHistoryPage.showEmpty()`, `ReportService.startReport()` |
| 2b. Daftar gagal dimuat | `API --> RHS : NetworkError \| ApiError`; `RHS -> RH : showLoadFailed()`, `showDraftCards(drafts)`; Coba Lagi → `refresh()` | C2 → *2b Tampilkan gagal memuat daftar* → Layar Riwayat Laporan, CR; Layar Riwayat Laporan → C2 | `ReportHistoryPage.showLoadFailed()/showDraftCards()`, `ReportHistoryService.refresh()` |
| 4a. Detail gagal dimuat | `RHS -> RD : showLoadFailed()`; `RD -> RHS : openDetail(reportNumber)` (Coba Lagi) | C4 → *4a Tampilkan gagal memuat detail* → Layar Detail Laporan; Layar Detail Laporan → C4 | `ReportDetailPage.showLoadFailed()`, `ReportHistoryService.openDetail()` |
| 5a. Laporan ditolak | `RHS -> SR : isRejected()`; `RHS -> RD : showRejection(rejectionReason, adminNote)` | C5 → *5a Tampilkan alasan penolakan* → Kejadian (catatan admin), Alasan Penolakan, Layar Detail Laporan | `Report.isRejected()`, `ReportDetailPage.showRejection()` |
| 5b. Laporan ganda | `RHS -> SR : isDuplicate()`; `RHS -> RD : showMainReport(mainReportNumber)` | C5 → *5b Tampilkan laporan utama* → Kejadian, Laporan, Layar Detail Laporan | `Report.isDuplicate()`, `ReportDetailPage.showMainReport()` |
| 5c. Pemadaman Selesai → UC-10 | `RHS -> SR : status()`; `ref over RD : UC-10` | C5 → *5c Lanjut ke pemadaman selesai UC-10* | `Report.status()` |
| \*a. 401 | `API -> AS : handleSessionExpired()`; `API --> RHS : ApiError(401)` | C2, C4 → *~\*a Lanjut ke sesi berakhir UC-02* | `AuthService.handleSessionExpired()` |
| Kembali dari detail (FR-002a) | `A -> RD : tekan Kembali` + `note` (tanpa memuat ulang) | — (tidak ada panah BDL → C2) | — (D-12) |
| Tambahan: Laporan Terakhir (T-15) | `CH -> RHS : loadRecentReports()`; `RHS -> API : getMyReports()`; `RHS -> CH : showRecentReports(reports)` / `hideRecentReports()`; `CH -> RHS : openDetail(reportNumber)` | Layar Beranda Warga → C2 → *Tampilkan laporan terakhir* (CLT) → Laporan, Layar Beranda Warga; Layar Beranda Warga → C4 | `ReportHistoryService.loadRecentReports()`, `CitizenHomePage.showRecentReports()/hideRecentReports()`, `ReportHistoryService.openDetail()` |

Semua 18 control robustness terwujud sebagai pesan: C2, C2t, CR, CB, C2a, C2a3, C2b, C3, C4, C4a, C5, CP, CLT, CD, C5a, C5b, C5c, CXa.

## 5. Temuan

**Temuan untuk /speckit-clarify:**

| Kode | Langkah | Temuan | Pertanyaan |
|---|---|---|---|
| DT-1 (**terjawab 2026-12-01**: dimuat ulang, spec sesi 4) | Tambahan T-15, FR-002a | FR-002a hanya mengatur "kembali dari Detail Laporan ke Riwayat Laporan". Bila detail dibuka dari kartu Laporan Terakhir di Beranda, kembali membawa Warga ke Beranda. Belum diatur apakah Beranda memuat ulang Laporan Terakhir ("saat Beranda Warga dibuka") atau tetap menampilkan kartu sebelumnya. | Saat kembali dari Detail Laporan ke Beranda Warga, apakah Laporan Terakhir dimuat ulang dari API? |

Temuan ini kecil dan tidak menghalangi CDR. Sequence saat ini menggambar pemuatan hanya pada "buka Beranda", tanpa memutuskan kasus kembali dari detail.

**Butir untuk CDR (keputusan desain, bukan perilaku):** D-1 diputuskan peneliti 2026-12-01 (perluas `Report`, §7). Yang tersisa: D-5 (perluasan konstruktor `Incident` UC-03) dan D-8 (sumber peta, diputuskan di plan R-05: `LocationMap`).

**Butir untuk tim web:**
- `GET /reports/mine` harus memuat URL foto pertama untuk kartu (`photoUrl`), selain nomor, waktu lapor, status kejadian, dan nomor laporan utama.
- `GET /reports/{no}` harus memuat kode alasan penolakan yang dapat dipetakan ke lima nilai BR-13 (D-7).

## 6. Daftar cek

### §3.4 Sequence
- [x] Semua langkah spec.md ada sebagai pembatas `== … ==` (1, 2, 3, 2 lanjutan, 4, 5, kembali dari detail, Laporan Terakhir). Alternatif 2a, 2b, 4a, 5a, 5b, 5c, dan \*a berada di blok `alt`/`opt` di dalam langkahnya.
- [x] Semua alur alternatif ada di blok `alt`/`opt`: 2b/\*a/berhasil (langkah 2); Semua/2a, Draf, status (langkah 3); 4a/\*a/berhasil (langkah 4); peta gagal, 5a, 5b, 5c (langkah 5); gagal-atau-kosong/ada (Laporan Terakhir).
- [x] Setiap pesan dapat dipetakan ke control robustness (§4; 18/18 control).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness. Objek tambahan §3.2 butir 9 (`ReportMap`, `HistoryItem`, `DraftRepository`) dijelaskan di §1–§2. Keadaan memuat (D-4) dicatat sebagai keputusan tampilan.
- [x] Teks *use case* ditempel sebagai `note left of A` (§3.2 butir 2).

### §4.4 Class
- [x] Setiap metode punya pesan asal di sequence. Dicek dengan skrip: **46 metode di `class-UC-05.puml`, 0 tanpa pesan asal**. Konstruktor `ReportHistoryService` berasal dari `note over RHS`, pola yang sama dengan UC-04.
- [x] Atribut bertipe TypeScript; enum status sesuai §0.4 (`IncidentStatus`); `RejectionReason` sesuai §0.4 (UC-05).
- [x] Stereotip lengkap. Tidak ada kelas ganda di model bersama: 91 deklarasi, 0 duplikat, lolos cek sintaks.
- [x] Hubungan entity sesuai *domain model*:
  - Kejadian *-- Riwayat Status;
  - Kejadian — 0..1 Alasan Penolakan;
  - Kejadian o-- Laporan (`Report` → `Incident`);
  - Laporan *-- Lokasi;
  - Warga — 0..* Laporan.

  Penyimpangan yang dicatat: multiplisitas `Incident *-- 0..* StatusHistory` (domain `1..*`). Data ringkasan `GET /reports/mine` belum memuat riwayat, sehingga `Incident` dari ringkasan tidak punya entri.
- [ ] Nama kelas dan metode dapat ditemukan dengan nama yang sama di kode. Ini dicek saat CDR dan converge; kode UC-05 belum ada.

## 7. PERLU TINJAU ULANG · perluasan `Report` UC-03 (D-1, keputusan peneliti 2026-12-01)

`Report` (class-UC-03, FIX CDR-UC-03) diperluas untuk laporan yang dibaca dari API. Diagram UC-03 (`class-UC-03.puml`, `sequence-UC-03.puml`) **tidak** diubah langsung; perubahan dicatat juga di `specs/003-uc03-kirim-laporan/design-notes.md` dan diterapkan di `docs/model/class-model.puml` dengan komentar penanda.

| Perubahan | Sebelum (UC-03) | Sesudah (UC-05) | Dampak kode UC-03/UC-04 |
|---|---|---|---|
| `photo` | `Photo` | `Photo \| null` | Pemakai `report.photo` harus menangani `null`, walaupun laporan lokal selalu punya foto: `Report.validate()`, `ReportSubmissionService.submit()` (`compress(report.photo)`), `DraftSaveService.saveDraft()`, `reportFormPage` (`URL.createObjectURL(report.photo.blob)`) |
| `Report "1" *-- "1" Photo` | `1` | `0..1` | — |
| `deviceReportId` | selalu UUID | `''` untuk laporan dari API | tidak dipakai jalur UC-05 |
| `photoUrls`, `fromSummary()`, `fromDetail()`, `status()`, `isRejected()`, `isDuplicate()` | — | baru | tidak ada |
| Konstruktor `Report(photo)`, `restore()`, `markSent()` | — | tetap | tidak ada |

Perilaku UC-03/UC-04 tidak berubah. Keputusan akhir di CDR-UC-05; bila diterima, `class-UC-03.puml` diperbarui dengan catatan revisi.

## 8. PERLU TINJAU ULANG · `render()` saat 2b (clarify sesi 5, U2, 2026-12-01) · DITERIMA CDR REVISI 2026-12-01

Hasil `/speckit-analyze` U2 dijawab peneliti: selama 2b, memilih chip tetap menampilkan pesan 2b.

- **Perubahan sequence:** langkah 3 diberi cabang pertama `alt 2b daftar terakhir gagal dimuat`, yaitu `RHS -> RH : showLoadFailed()` lalu `opt chip Semua / Draf` → `showDraftCards(drafts)`. Perubahan ini sudah diterapkan di `sequence-UC-05.puml` dengan penanda di kepala berkas.
- **Metode:** tidak ada metode baru; pesan yang dipakai sudah ada di class diagram.
- **Implementasi:** `ReportHistoryService` memegang penanda privat `loadFailed: boolean` (detail implementasi, bukan atribut class; pola UC-04 analyze I3 `lastDrafts`). Penanda bernilai `true` saat `loadHistory()` gagal dan `false` saat berhasil.
- **Kontrak tampilan (`ReportHistoryPage`, dari analyze U1):** `showLoadFailed()` memasang mode `failed` dan mengosongkan daftar draf tampilan. `showDraftCards(drafts)` dalam mode `failed` hanya mengisi kartu draf **tanpa** mengganti mode; di luar `failed`, ia memasang mode `drafts`.

**Status:** diterima peneliti sebagai CDR revisi 2026-12-01 (`docs/02-review/CDR-UC-05.md` "Catatan revisi setelah CDR"). Matriks robustness tidak berubah, karena panah `C3 → BR` dan `C2b → BR` sudah ada.

## 9. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-05.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 10. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- Tipe atribut `ReportHistoryPages` mengikuti kode (`RecentReportsView`, `ReportHistoryPageView`, `ReportDetailPageView`).
- Kelas `ReportMap` berganti nama menjadi `ReportMapView` (nama komponen di kode) di class dan sequence; `render()` ada di objek `reportMap` (`widgets/report-map/model/report-map.svelte.ts`).
- `ApiClient.loadPhoto(url: string): Promise<string>` ditambahkan ke class (dengan dependensi dari `ReportHistoryPage`, `ReportDetailPage`, `CitizenHomePage`) dan sequence (setelah `showHistory`, `showDetail`, `showRecentReports`).
- `ApiError.code: string` ditambahkan.

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## PERLU TINJAU ULANG · Laporan Terakhir di Beranda menjadi alternatif 1a (2026-12-13) · DIPUTUSKAN 2026-12-13

> Penyuntingan teks, bukan sesi clarify: perilaku, FR-012c, dan US8 tidak berubah.

Bagian "Tambahan hasil clarify: Laporan Terakhir di Beranda Warga" (T-15) berada di luar langkah teks use case. R&S (2007) menulis teks use case sebagai alur utama dan alur alternatif saja.

Bagian itu kini menjadi alternatif **1a**: Warga membuka Beranda Warga, memilih satu laporan di Laporan Terakhir, lalu alur berlanjut ke langkah 5. Nomor langkah lain tidak bergeser.

Di `robustness.puml` label panah bagian itu diberi awalan `1a` dan catatan teks use case diperbarui. Di `sequence-UC-05.puml` judul bagian, label `alt`, dan catatan diperbarui. Objek, pesan, dan hubungan tidak berubah.

**Keputusan peneliti (2026-12-13):** dipilih lewat dialog ("Alternatif 1a").

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Prasyarat "pernah mengirim laporan" bertentangan dengan alternatif 2a dan 1a (Warga belum punya laporan); pascakondisi "mengetahui" tidak dapat diamati.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").
