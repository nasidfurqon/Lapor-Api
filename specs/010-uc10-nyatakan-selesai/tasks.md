---
description: "Daftar tugas implementasi UC-10 Menyatakan pemadaman selesai"
---

# Tasks: UC-10 · Menyatakan pemadaman selesai

**Input**: `specs/010-uc10-nyatakan-selesai/`:
- plan.md (FIX, CDR-UC-10), spec.md (Clarifications 2026-12-02, 10 jawaban, termasuk DT-1 dan FR-014);
- research.md (R-01 – R-12), data-model.md, quickstart.md;
- contracts/post-incident-close.md, contracts/get-report-detail-uc10.md;
- sequence-UC-10.puml, class-UC-10.puml, design-notes.md (FIX, CDR-UC-10; D-1 – D-16).

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md § Gerbang, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, menurut prioritas: US1 (P1) → US2 (P1) → US3 (P2) → US4 (P2) → US5 (P2) → US8 (P2) → US6 (P3) → US7 (P3) → US9 (P3).

**Catatan proses**:
- CDR-UC-10 **Lolos** (2026-12-02, `docs/02-review/CDR-UC-10.md`); sequence, class, design-notes, dan plan berstatus FIX. Perubahan diagram sesudah ini wajib diberi penanda `PERLU TINJAU ULANG`.
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-10.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-10.puml` (plan.md "Urutan panggilan"). Setiap metode diberi komentar JSDoc pesan asalnya, mis. `/** RHS -> RD : showAlreadyClosed() */`.
- Teks antarmuka diambil **apa adanya** dari spec.md (dan judul/isi dialog dari research R-11). Jangan menulis log nomor HP atau token. Jangan menulis warna/ukuran langsung; pakai token `src/app/styles/tokens.css` dan komponen `shared/ui`.
- Impor hanya ke lapisan bawah, antar-slice lewat `index.ts` dengan ekspor bernama (tanpa `export *`). `features/filter-reports` **tidak** mengimpor `features/close-report` (antarmuka struktural, research R-01).
- **Tidak ada komit oleh agen.** Komit dan tag dilakukan peneliti.

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US9 sesuai spec.md
- **[SHARED]**: mengubah komponen/infrastruktur bersama (`shared/*`, `entities/*`, `app/providers`)
- **[UC05]**: menyentuh berkas UC-05 yang sudah selesai (regresi S9 diuji di BBT, plan P-4)

---

## Phase 1: Setup

**Purpose**: kerangka slice fitur baru (plan.md "Berkas per slice").

- [X] T001 Buat `src/features/close-report/config/messages.ts` berisi konstanta teks **persis** spec.md (FR-001 – FR-008, FR-013) dan research R-11:
  - `CLOSE_ACTION_LABEL` = "Nyatakan pemadaman selesai";
  - `DIALOG_TITLE` = "Nyatakan pemadaman selesai?"; `DIALOG_BODY` = "Laporan akan ditutup dan tidak dapat dibuka kembali."; `CONFIRM_LABEL` = "Ya, api sudah padam"; `CANCEL_LABEL` = "Batal";
  - `CONFIRMATION_REQUEST_MESSAGE(deadline: string)` = `` `Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum ${deadline}. Tanpa konfirmasi, laporan ditutup otomatis.` ``;
  - `DUPLICATE_WAITING_MESSAGE(deadline: string)` = `` `Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai ${deadline}. Tanpa konfirmasi, laporan ditutup otomatis.` ``;
  - `AUTO_CLOSED_MESSAGE` = "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari.";
  - `CLOSED_MESSAGE` = "Laporan ditutup. Terima kasih atas konfirmasi Anda.";
  - `ALREADY_CLOSED_MESSAGE` = "Laporan ini sudah ditutup. Status terbaru ditampilkan.";
  - `NOT_AUTHORIZED_MESSAGE` = "Anda tidak berwenang menutup laporan ini.";
  - `CLOSE_FAILED_MESSAGE` = "Laporan belum ditutup. Periksa jaringan lalu coba lagi.".
- [X] T002 Buat `src/features/close-report/index.ts` (ekspor bernama, tanpa `export *`) dengan konstanta dari T001; ekspor model/komponen ditambahkan di T010 dan T016. Kepala berkas: "features/close-report — tindakan menyatakan pemadaman selesai (UC-10; plan R-01)".

**Checkpoint**: slice ada; `npm run check` lolos.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**: data API, mock jalur normal, entity, antarmuka, keadaan tampilan, dan perangkaian layanan. ⚠️ Tidak ada *story* yang dapat dikerjakan sebelum fase ini selesai.

- [X] T003 [SHARED] Di `src/shared/api/types.ts`: tambah ke `ReportDetailData` `readonly incidentId: string;` (komentar: "tidak ada → '' (FR-014)") dan `readonly hasCloseConfirmation: boolean;` (komentar: "= konfirmasi_selesai !== false; hanya false eksplisit = ditutup otomatis (FR-007, FR-014)") dengan blok komentar `// UC-10 (contracts/get-report-detail-uc10.md)`.
- [X] T004 [SHARED] Di `src/shared/api/client.ts`:
  - `getReportDetail()`: baca `raw.incident_id` → `incidentId: toText(raw.incident_id)` (tidak ada → `''`) dan `raw.konfirmasi_selesai` → `hasCloseConfirmation: raw.konfirmasi_selesai !== false`; tambah kedua field ke tipe `ReportDetailBody`. **Tanpa** aturan wajib baru (longgar, research R-04): data tidak lengkap tidak boleh melempar `ApiError`.
  - metode baru `async postIncidentClose(incidentId: string): Promise<void>` = `await this.request('POST', \`${INCIDENTS_PATH}/${encodeURIComponent(incidentId)}/close\`)`; isi balikan diabaikan (design D-5). JSDoc `/** RHS -> API : postIncidentClose(incident.id) — POST /incidents/{id}/close (contracts/post-incident-close.md) */`. Galat tetap lewat `request()` (401 handler, `ApiError`, `NetworkError`).
- [X] T005 [SHARED] Di `src/shared/api/mock/report-history.ts` (research R-12, contracts § Aturan mock — jalur normal saja):
  - `MockDetail` + `incident_id?: string` dan `konfirmasi_selesai?: boolean`; `fixtureDetail()` mengisi `incident_id = 'K-' + (f.main ?? f.no)` dan, untuk `closed`, `konfirmasi_selesai: f.autoClosed ? false : true`; laporan sesi (`sessionDetails`) mengisi `incident_id = 'K-' + mainReportNumber`;
  - `Fixture` + opsi `autoClosed?: boolean`, `resolvedAt?: number | string` (waktu entri `resolved`: jam lalu atau ISO tetap), `noIncidentId?: boolean`, `noCloseConfirmation?: boolean`; `history()` memakai `resolvedAt` untuk entri `resolved` dan entri sesudahnya bila diisi;
  - data contoh baru (status dan nomor **persis**): `LA-0115` `resolved` laporan utama, `resolved` 2 jam lalu; `LA-0116` `resolved`, `main: 'LA-0115'`; `LA-0117` `closed` dengan Konfirmasi Selesai; `LA-0118` `closed`, `autoClosed: true`; `LA-0119` `resolved`, entri `resolved` = `2026-11-30T23:30:00+07:00`; `LA-0120` `resolved` 73 jam lalu; `LA-0121` `resolved` 71 jam lalu; `LA-0122` `resolved` tanpa `incident_id`; `LA-0123` `closed` tanpa `konfirmasi_selesai`. Data contoh lama tidak diubah statusnya (BBT UC-05 tetap berlaku);
  - peta memori `closedIncidents: Map<string, { closedAt: number; confirmed: boolean }>`; `allDetails()` menerapkannya ke semua laporan dengan `incident_id` itu (status `closed`, entri riwayat `closed` waktu `closedAt`, `konfirmasi_selesai = confirmed`), sehingga `mockMyReports` dan `mockReportDetail` ikut berubah (BR-09);
  - `export async function mockIncidentClose(id: string, signal: AbortSignal): Promise<MockResponse>`: tambah `localStorage["mock-selesai-hitung"]` satu (angka saja, try/catch); jeda 500 ms (hormati `signal`); `incident_id` tidak dikenal → `404`; status kejadian saat ini `resolved` → catat `closedIncidents.set(id, { closedAt: Date.now(), confirmed: true })` dan balas `200 {}`; selain itu `409`. Tanpa log.
- [X] T006 [SHARED] Di `src/shared/api/mock/index.ts`: rute `if (method === 'POST' && path.startsWith('/incidents/') && path.endsWith('/close'))` → `mockIncidentClose(decodeURIComponent(<id di antara '/incidents/' dan '/close'>), signal)`, ditulis **sebelum** rute `/incidents/` lain. Komentar `// UC-10 (contracts/post-incident-close.md)`.
- [X] T007 [P] [SHARED] Buat `src/entities/incident/model/close-confirmation.ts`: `export class CloseConfirmation {}` dengan JSDoc «entity» — class-UC-10, domain "Konfirmasi Selesai"; tanpa atribut (clarify jawaban ke-6); `/** SR -> KS : new CloseConfirmation() */`. Ekspor bernama di `src/entities/incident/index.ts` dan `src/entities/incident/@x/report.ts`.
- [X] T008 [SHARED] Di `src/entities/incident/model/incident.ts` (data-model §1):
  - parameter konstruktor ke-10 `readonly closeConfirmation: CloseConfirmation | null = null` (setelah `mainReport`); pemanggilan lama tetap sah;
  - konstanta `CONFIRMATION_WINDOW_MS = 72 * 60 * 60 * 1000` (komentar: tampilan batas saja, clarify T-01; penutupan otomatis di API, FR-009);
  - `confirmationDeadline(): Date | null` — `/** RHS -> I : confirmationDeadline() */`; `changedAt` entri `statusHistory` **terakhir** berstatus `resolved` + `CONFIRMATION_WINDOW_MS`; tanpa entri → `null`;
  - `isAutoClosed(): boolean` — `/** RHS -> I : isAutoClosed() */`; `this.status === IncidentStatus.closed && this.closeConfirmation === null`.
  Tambah catatan UC-10 di komentar kepala kelas.
- [X] T009 [SHARED] Di `src/entities/report/model/report.ts` `fromDetail()`: sesudah `statusHistory`/`policeOfficer`, `const closeConfirmation = data.hasCloseConfirmation ? new CloseConfirmation() : null;` lalu `new Incident(data.status, data.mainReportNumber, data.rejectionReason, data.adminNote, policeOfficer, statusHistory, data.incidentId, null, null, closeConfirmation)` (urutan sequence langkah 1). Impor `CloseConfirmation` dari `#entities/incident/@x/report`. Perbarui JSDoc (`SR -> KS : new CloseConfirmation()` opt).
- [X] T010 [P] [SHARED] Buat `src/features/close-report/model/close-confirmation-dialog.svelte.ts` (pola `status-change-dialog.svelte.ts` UC-09): `closeConfirmationDialogState = $state<{ open: boolean; submitting: boolean }>({ open: false, submitting: false })`; `closeConfirmationDialog` «boundary» dengan
  - `open(): void` — `/** RHS -> CD : open() */`; `open = true`, `submitting = false`;
  - `close(): void` — `/** CD -> CD : close() (Batal); RHS -> CD : close() (setiap hasil) */`; `open = false`, `submitting = false`;
  - `showSubmitting(): void` — `/** RHS -> CD : showSubmitting() */`; `submitting = true` (dialog tetap terbuka, FR-005a).
  Ekspor `closeConfirmationDialog` dan `closeConfirmationDialogState` lewat `index.ts`.
- [X] T011 [UC05] Di `src/features/filter-reports/model/report-history-pages.ts`:
  - tambah ke `ReportDetailPageView`: `showConfirmationRequest(deadline: Date | null, canClose: boolean): void`, `showAutoClosed(): void`, `showClosed(): void`, `hideClosedNotice(): void`, `showAlreadyClosed(): void`, `showNotAuthorized(): void`, `showCloseFailed(): void`; perbarui komentar (S15, S15c, S15t);
  - antarmuka struktural baru `export interface CloseConfirmationDialog { open(): void; close(): void; showSubmitting(): void; }` dengan komentar "«boundary» class-UC-10; diwujudkan `closeConfirmationDialog` di features/close-report, disuntik lapisan app (research R-01)".
  Ekspor `type CloseConfirmationDialog` di `src/features/filter-reports/index.ts`.
- [X] T012 [UC05] Di `src/pages/laporan-detail/model/report-detail-page.svelte.ts` dan `src/pages/laporan-detail/config/messages.ts` (data-model §3; research R-09, R-10):
  - `CLOSED_NOTICE_MS = 4000` di `config/messages.ts` (komentar: durasi Toast design.md §7.14; clarify jawaban ke-8);
  - `DetailView` + `closure: { deadline: Date | null; canClose: boolean } | null`, `autoClosed: boolean`, `notice: 'closed' | 'alreadyClosed' | 'notAuthorized' | 'closeFailed' | null` (awal `null`/`false`/`null`);
  - pengatur waktu modul `closedNoticeTimer: ReturnType<typeof setTimeout> | null`;
  - `showLoading()` mengosongkan ketiga field dan membatalkan pengatur waktu; `showDetail()` mengosongkan `closure`, `autoClosed`, `notice` **sebelum** mengisi detail (R-10);
  - tujuh metode (JSDoc pesan asal): `showConfirmationRequest(deadline, canClose)` → `closure = { deadline, canClose }`; `showAutoClosed()` → `autoClosed = true`; `showClosed()` → `notice = 'closed'` + `setTimeout(() => this.hideClosedNotice(), CLOSED_NOTICE_MS)`; `hideClosedNotice()` → batalkan pengatur waktu, `notice = null` **hanya** bila `notice === 'closed'`; `showAlreadyClosed()` → `notice = 'alreadyClosed'`; `showNotAuthorized()` → `closure = null`, `notice = 'notAuthorized'` (tanpa penyimpanan, FR-013); `showCloseFailed()` → `notice = 'closeFailed'` (`closure` tetap, FR-005b).
- [X] T013 [UC05] Di `src/features/filter-reports/model/report-history-service.ts` (design D-9, D-10; plan P-4):
  - konstruktor menerima parameter kelima `private readonly closeDialog: CloseConfirmationDialog` (tipe dari `./report-history-pages`);
  - atribut `private currentReport: Report | null = null;` dan `private closing = false;`;
  - `private presentDetail(report: Report): void` — `/** RHS -> RHS : presentDetail(report) */`; `this.currentReport = report` → `detailPage.showDetail(report)` → 5a (`isRejected` → `showRejection`) → 5b (`isDuplicate` → `showMainReport`) persis seperti kode UC-05 sekarang;
  - di `openDetail()`: ganti blok `showDetail` + 5a + 5b + placeholder 5c (`if (report.status() === IncidentStatus.resolved) return;`) dengan `this.presentDetail(report)`; hapus impor `IncidentStatus` bila tidak terpakai lagi.
  Perbarui komentar kepala (UC-10, D-1, D-9). Perilaku UC-05 tidak berubah.
- [X] T014 [SHARED] Di `src/app/providers/history.ts`: impor `closeConfirmationDialog` dari `#features/close-report` dan berikan sebagai argumen kelima `new ReportHistoryService(...)`; perbarui komentar kepala (UC-10, research R-01). `src/app/providers/notification.ts` tidak diubah. Jalankan `npm run check`.

**Checkpoint**: aplikasi berjalan seperti UC-05; detail Pemadaman Selesai belum menampilkan bagian UC-10.

---

## Phase 3: User Story 1 — Menyatakan pemadaman selesai (Priority: P1) 🎯 MVP

**Goal**: pelapor laporan utama melihat permintaan + batas, menekan tombol, mengonfirmasi, dan detail menampilkan Ditutup dengan Kotak Info Sukses 4 detik; muat ulang gagal = 4a tanpa Kotak Info Sukses (langkah 1–7, DT-1).

**Independent Test**: quickstart #1, #2, #5, #6, #7, #15, #21 (LA-0115, LA-0119; `mock-selesai` = `muat-ulang-gagal`).

- [X] T015 [US1] Di `src/features/filter-reports/model/report-history-service.ts`: tambah `private presentClosure(report: Report): void` — `/** RHS -> RHS : presentClosure(report) */`; panggil di akhir `presentDetail()`. Cabang `report.status() === IncidentStatus.resolved`: `const deadline = report.incident.confirmationDeadline()`; bila `deadline === null` atau `report.incident.id === ''` → keluar tanpa pesan (FR-014); selain itu `detailPage.showConfirmationRequest(deadline, !report.isDuplicate())` (design D-8). Cabang `closed` ditambah di T024.
- [X] T016 [P] [US1] Buat `src/features/close-report/ui/CloseConfirmationDialog.svelte` (design.md §7.12; pola `StatusChangeDialog.svelte` UC-09): tampil bila `closeConfirmationDialogState.open`; `role="alertdialog"`, `aria-modal`, judul `DIALOG_TITLE`, isi `DIALOG_BODY`; tombol sebaris rata kanan:
  - **Batal** `Button variant="teks"` → `closeConfirmationDialog.close()`; **tetap aktif** saat `submitting` (research R-08; FR-005a hanya menyebut Ya);
  - **Ya, api sudah padam** `Button variant="primer"` `loading={closeConfirmationDialogState.submitting}` → prop `onConfirm()` saja (dialog **tidak** ditutup sendiri, design D-4);
  - `onDestroy(() => closeConfirmationDialog.close())` (pelajaran UC-09 T034: tombol Kembali Android saat dialog terbuka).
  Gaya redup/kotak memakai token yang sama dengan `StatusChangeDialog.svelte`. Ekspor sebagai `CloseConfirmationDialogView` di `index.ts`.
- [X] T017 [US1] Di `src/features/filter-reports/model/report-history-service.ts`: tambah
  - `requestClose(): void` — `/** RD -> RHS : requestClose() */`; keluar bila `this.closing` atau `this.currentReport?.status() !== IncidentStatus.resolved`; `this.closeDialog.open()`;
  - `private async reloadDetail(): Promise<boolean>` — `/** RHS -> RHS : reloadDetail() */`; tanpa `showLoading()` (research R-07); `const report = Report.fromDetail(await this.api.getReportDetail(<nomor currentReport>))` → `this.presentDetail(report)` → `return true`; `ApiError` 401 → `return false`; galat lain → `detailPage.showLoadFailed()` → `return false` (research R-06);
  - `async confirmClose(): Promise<void>` — `/** CD -> RHS : confirmClose() */`; keluar bila `this.closing` atau tidak ada `currentReport`/`incident`; `this.closing = true`; `this.closeDialog.showSubmitting()`; `try { await this.api.postIncidentClose(incident.id); this.closeDialog.close(); if (await this.reloadDetail()) detailPage.showClosed(); } catch (error) { this.closeDialog.close(); /* cabang galat diisi US5, US8, US7, US9; sementara: 401 → return, lainnya → detailPage.showCloseFailed() */ } finally { this.closing = false; }` (langkah 5–7; DT-1: `showClosed()` hanya bila muat ulang berhasil).
- [X] T018 [US1] [UC05] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte`:
  - prop baru `onRequestClose: () => void` dan `onConfirmClose: () => void`;
  - di bawah lencana + nomor, **sebelum** Kotak Info 5a/5b: `InfoBox kind="sukses"` berisi `CLOSED_MESSAGE` bila `detailView.notice === 'closed'`; lalu bila `detailView.closure?.canClose` dan `deadline`: `InfoBox kind="info"` berisi `CONFIRMATION_REQUEST_MESSAGE(formatReportDateTime(deadline))` dan `Button variant="primer"` lebar penuh berlabel `CLOSE_ACTION_LABEL` → `onRequestClose()`;
  - render `CloseConfirmationDialogView onConfirm={onConfirmClose}` sekali di halaman;
  - `onDestroy(() => reportDetailPage.hideClosedNotice())` (layar ditinggalkan, research R-09);
  - `$effect`: bila `detailView.mode === 'loading'` → `closeConfirmationDialog.close()` (pelajaran UC-09 T035: notifikasi membuka laporan lain tanpa melepas halaman).
  Perbarui komentar kepala (S15/S15c/S15t, UC-10 D-2).
- [X] T019 [US1] Di `src/app/routes/(warga)/riwayat/detail/+page.svelte`: teruskan `onRequestClose={() => reportHistoryService.requestClose()}` dan `onConfirmClose={() => reportHistoryService.confirmClose()}`; tanpa logika lain.
- [X] T020 [US1] [SHARED] Di `src/shared/api/mock/report-history.ts`: pembaca skenario `localStorage["mock-selesai"]` (try/catch, pola `mock-riwayat`) dan skenario `"muat-ulang-gagal"` → jalur normal, lalu set `failNextDetail = true` sehingga `mockReportDetail` berikutnya membalas `500` **sekali** (cek `failNextDetail` sebelum skenario `mock-riwayat`). Jalankan `npm run check`; verifikasi quickstart #1, #2, #5, #6, #7, #15, #21.

**Checkpoint**: US1 dapat diuji dengan mock `normal` dan `muat-ulang-gagal`.

---

## Phase 4: User Story 2 — Tombol hanya pada Pemadaman Selesai; laporan Ditutup tidak dapat diubah (Priority: P1)

**Goal**: tombol dan permintaan hanya pada `resolved` laporan utama; laporan ganda melihat teks menunggu pelapor utama tanpa tombol; data tidak lengkap tanpa bagian UC-10 (FR-001, FR-002, FR-010, FR-014).

**Independent Test**: quickstart #8, #9, #11, #23 (LA-0116, `mock-riwayat` = `tujuh-status`, LA-0117, LA-0122, LA-0123).

- [X] T021 [US2] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte`: bila `detailView.closure` ada, `canClose === false`, dan `deadline`: `InfoBox kind="info"` berisi `DUPLICATE_WAITING_MESSAGE(formatReportDateTime(deadline))` **tanpa** tombol (clarify T-07, jawaban ke-7). Pastikan tidak ada tombol/tindakan lain pada status `closed` (FR-010).
- [X] T022 [US2] Periksa di `src/features/filter-reports/model/report-history-service.ts` bahwa `showConfirmationRequest()` **hanya** dipanggil dari `presentClosure()` pada `resolved` dengan `deadline` dan `incident.id` terisi, dan `showLoading()` (buka laporan lain) menghapus bagian UC-10. Verifikasi quickstart #8, #9, #11, #23 (US2-1 – US2-7).

**Checkpoint**: US1 + US2 = alur utama dan aturan tampil lengkap.

---

## Phase 5: User Story 3 — Membatalkan pada dialog konfirmasi (Priority: P2)

**Goal**: Batal menutup dialog tanpa mengirim (5a, FR-004).

**Independent Test**: quickstart #3–#4 (hitung `mock-selesai-hitung` = 0).

- [X] T023 [US3] Periksa `src/features/close-report/ui/CloseConfirmationDialog.svelte`: Batal hanya memanggil `closeConfirmationDialog.close()` (`CD -> CD : close()`), tanpa pesan ke `ReportHistoryService`; tampilan detail tidak berubah; tombol membuka dialog lagi. Verifikasi quickstart #3–#4.

---

## Phase 6: User Story 4 — Ditutup otomatis setelah 3 hari (Priority: P2)

**Goal**: Ditutup tanpa Konfirmasi Selesai (dinyatakan API) → Kotak Info ditutup otomatis setiap kali dibuka; batas lewat tidak mengubah tampilan (\*a, FR-007, FR-009).

**Independent Test**: quickstart #10, #11, #12 (LA-0118, LA-0117, LA-0121, LA-0120).

- [X] T024 [US4] Di `src/features/filter-reports/model/report-history-service.ts` `presentClosure()`: cabang `report.status() === IncidentStatus.closed` → `if (report.incident.isAutoClosed()) detailPage.showAutoClosed();` (status lain: tanpa pesan, FR-001).
- [X] T025 [US4] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte`: `InfoBox kind="info"` berisi `AUTO_CLOSED_MESSAGE` bila `detailView.autoClosed` (posisi sama dengan Kotak Info permintaan). Verifikasi quickstart #10–#12 (US4-1 – US4-4; tidak ada perubahan status dari aplikasi).

---

## Phase 7: User Story 5 — Laporan sudah ditutup saat mengirim, 409 (Priority: P2)

**Goal**: 409 → muat ulang → status terbaru + Kotak Info Peringatan; gagal → 4a (6a, FR-008).

**Independent Test**: quickstart #13–#14 (`mock-selesai` = `409`, `409-gagal`).

- [X] T026 [US5] Di `src/features/filter-reports/model/report-history-service.ts` cabang `catch` `confirmClose()`: `error instanceof ApiError && error.status === 409` → `if (await this.reloadDetail()) detailPage.showAlreadyClosed();` (`closeDialog.close()` sudah dipanggil lebih dulu).
- [X] T027 [US5] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte`: `InfoBox kind="peringatan"` berisi `ALREADY_CLOSED_MESSAGE` bila `detailView.notice === 'alreadyClosed'` (posisi sama dengan Kotak Info Sukses).
- [X] T028 [US5] [SHARED] Di `src/shared/api/mock/report-history.ts` `mockIncidentClose`: skenario `"409"` → `closedIncidents.set(id, { closedAt: Date.now(), confirmed: false })` lalu `409`; `"409-gagal"` → seperti `"409"` dan `failNextDetail = true`. Verifikasi quickstart #13–#14 (US5-1 – US5-3).

---

## Phase 8: User Story 8 — Penutupan gagal terkirim (Priority: P2)

**Goal**: jaringan/batas waktu/5xx/galat lain → Kotak Info Galat; tampilan tetap; kirim ulang manual; tepat satu permintaan; Batal tetap aktif (6b, FR-005a, FR-005b).

**Independent Test**: quickstart #17, #18, #19, #24 (`gagal`, `batas-waktu`, `lambat`, mode pesawat).

- [X] T029 [US8] Di `src/features/filter-reports/model/report-history-service.ts` cabang `catch` `confirmClose()` (urutan akhir ditetapkan di T034): **semua galat lain** (`NetworkError`, `ApiError` 404/422/5xx/respons tak terduga, galat lain) → `detailPage.showCloseFailed()` (research R-05). Pastikan `closing` direset di `finally`, `requestClose()` diabaikan selama `closing`, dan tidak ada antrean/kirim otomatis.
- [X] T030 [US8] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte`: `InfoBox kind="galat"` berisi `CLOSE_FAILED_MESSAGE` bila `detailView.notice === 'closeFailed'`; Kotak Info permintaan dan tombol tetap tampil dan aktif.
- [X] T031 [US8] [SHARED] Di `src/shared/api/mock/report-history.ts` `mockIncidentClose`: skenario `"gagal"` → `500`; `"batas-waktu"` → tidak menjawab sampai `signal` dibatalkan (reject saat `abort`); `"lambat"` → tunggu 5000 ms (hormati `signal`) lalu jalur normal. Verifikasi quickstart #17–#19 dan #24 (Batal saat memuat: dialog tertutup, hasil tetap tampil, hitung = 1).

---

## Phase 9: User Story 6 — Api menyala lagi setelah ditutup (Priority: P3)

**Goal**: laporan Ditutup tanpa tindakan/ajakan; laporan baru lewat UC-03 (\*b, FR-010).

**Independent Test**: quickstart #11, #22.

- [X] T032 [US6] Tanpa kode baru: periksa `src/pages/laporan-detail/ui/ReportDetailPage.svelte` tidak merender tombol/ajakan apa pun pada status `closed`, dan alur LAPOR (`src/features/submit-report/model/report-service.ts`, UC-03) tidak diubah. Verifikasi quickstart #22 (LA-0115 tetap "Ditutup" setelah laporan baru).

---

## Phase 10: User Story 7 — Sesi berakhir (Priority: P3)

**Goal**: 401 → alur \*a UC-02 (FR-012).

**Independent Test**: quickstart #20 (`mock-selesai` = `401`).

- [X] T033 [US7] [SHARED] Di `src/shared/api/mock/report-history.ts` `mockIncidentClose`: skenario `"401"` → `401`. Pastikan `confirmClose()` (setelah `closeDialog.close()`) dan `reloadDetail()` keluar tanpa pesan UC-10 saat `ApiError(401)` (handler `ApiClient` UC-02 menampilkan "Sesi Anda telah berakhir. Silakan masuk kembali." dan membuka layar Masuk). Verifikasi quickstart #20.

---

## Phase 11: User Story 9 — Akun tidak berwenang, 403 (Priority: P3)

**Goal**: 403 → Kotak Info Galat; tombol dan permintaan disembunyikan selama layar terbuka; tanpa muat ulang (6c, FR-013).

**Independent Test**: quickstart #16 (`mock-selesai` = `403`).

- [X] T034 [US9] Di `src/features/filter-reports/model/report-history-service.ts` cabang `catch` `confirmClose()` — urutan akhir (sesuai sequence): `closeDialog.close()` lalu 409 → `reloadDetail()` + `showAlreadyClosed()`; 403 → `detailPage.showNotAuthorized()` (tanpa `getReportDetail`); 401 → keluar; lainnya → `showCloseFailed()`.
- [X] T035 [US9] Di `src/pages/laporan-detail/ui/ReportDetailPage.svelte`: `InfoBox kind="galat"` berisi `NOT_AUTHORIZED_MESSAGE` bila `detailView.notice === 'notAuthorized'`. Tombol dan Kotak Info permintaan hilang karena `closure = null` (T012).
- [X] T036 [US9] [SHARED] Di `src/shared/api/mock/report-history.ts` `mockIncidentClose`: skenario `"403"` → `403`. Verifikasi quickstart #16 termasuk buka ulang (tombol kembali, US9-2).

---

## Phase 12: Polish & Cross-Cutting

- [X] T037 Periksa kecocokan kode di `src/features/close-report/`, `src/features/filter-reports/`, `src/pages/laporan-detail/`, `src/entities/incident/`, `src/entities/report/model/report.ts`, `src/shared/api/` ↔ `specs/010-uc10-nyatakan-selesai/class-UC-10.puml`: setiap anggota ada dengan nama persis (`CloseConfirmationDialog.open/close/showSubmitting`, tujuh metode `ReportDetailPage`, `postIncidentClose`, `requestClose`, `confirmClose`, `presentDetail`, `presentClosure`, `reloadDetail(): Promise<boolean>`, `currentReport`, `closing`, `closeConfirmation`, `confirmationDeadline`, `isAutoClosed`, `CloseConfirmation`, `incidentId`, `hasCloseConfirmation`); tidak ada metode publik tambahan; JSDoc pesan asal lengkap.
- [X] T038 Jalankan gerbang `specs/010-uc10-nyatakan-selesai/quickstart.md` atas `src/`: `npm run check`, `npm run build`, dan ketiga `grep` FSD (keluaran kosong). Pastikan tidak ada warna/ukuran tertulis langsung di berkas `.svelte` baru/berubah dan tidak ada log token/HP.
- [X] T039 [P] Siapkan `docs/04-testing/BBT-UC-10.md` (pola `docs/04-testing/BBT-UC-09.md`): tabel kasus uji dari US1–US9 spec.md (teknik *equivalence partitioning* status × laporan utama/ganda, *boundary value* batas 72 jam: 71 jam, 73 jam, pergantian bulan, 4 detik Kotak Info Sukses, *decision table* kode jawaban 200/409/403/401/galat × muat ulang berhasil/gagal, *state transition* S15 → S15d → S15c/S15t); kolom nomor spec + nomor mock (tabel pemetaan quickstart); kolom hasil dikosongkan untuk peneliti; sertakan regresi UC-05 US6 dan UC-07 US2-2 (SC-006).
- [X] T040 Uji regresi UC-05 (`specs/005-uc05-riwayat-status/quickstart.md`) dan jalur notifikasi UC-07 di peramban atas `src/features/filter-reports/`, `src/pages/laporan-detail/`, `src/app/routes/(warga)/riwayat/`: daftar, saringan, detail status lain, 5a/5b, 4a + Coba Lagi, Laporan Terakhir, dan detail dari notifikasi tetap berjalan.

---

## Dependencies & Execution Order

- **Setup (T001–T002)** → **Foundational (T003–T014)** → *story*.
- Di Foundational: T003 → T004 (shared/api); T005 → T006 (mock); T007 → T008 → T009 (entity, berurutan karena `@x`); T010 [setelah T002]; T011 → T013 → T014; T012 setelah T011 (antarmuka); T014 setelah T010 dan T013.
- **US1 (T015–T020)** bergantung pada Foundational; T016 paralel dengan T015/T017; T015 → T017 → T018 → T019 → T020.
- **US2** bergantung pada US1 (`presentClosure`, UI permintaan).
- **US3** bergantung pada US1 (dialog).
- **US4** bergantung pada US1 (`presentClosure`).
- **US5, US8, US7, US9** bergantung pada US1 (`confirmClose()` cabang `catch`); keempatnya mengubah berkas yang sama (`report-history-service.ts`, `ReportDetailPage.svelte`, `mock/report-history.ts`), jadi dikerjakan berurutan: US5 → US8 → US7 → US9 (T034 menetapkan urutan akhir cabang `catch`).
- **US6** tanpa kode; setelah US1.
- **Polish** setelah semua *story*.

## Parallel Opportunities

- T007 (entity baru) paralel dengan T003–T006 (shared/api).
- T010 (model dialog) paralel dengan T011–T012.
- T016 (komponen dialog) paralel dengan T015 dan T017.
- T039 (lembar BBT) paralel dengan T037–T038.
- Di luar itu hampir semua tugas menyentuh `report-history-service.ts`, `ReportDetailPage.svelte`, atau `mock/report-history.ts`, sehingga berurutan.

```text
# Contoh paralel Foundational
T003–T006 shared/api + mock   ║   T007 close-confirmation.ts   ║   T010 close-confirmation-dialog.svelte.ts
# Contoh paralel US1
T015/T017 report-history-service.ts   ║   T016 CloseConfirmationDialog.svelte
```

## Implementation Strategy

1. **MVP = Setup + Foundational + US1** → BBT US1 (menutup laporan, Kotak Info Sukses, DT-1).
2. Tambah **US2** (aturan tampil, laporan ganda, FR-014) → BBT P1.
3. Tambah **US3 → US4 → US5 → US8** (P2), lalu **US6 → US7 → US9** (P3) → BBT penuh.
4. Polish, lalu `/speckit-converge`.

---

## Phase 13: Convergence

- [X] T041 Di `src/features/filter-reports/model/report-history-service.ts` `confirmClose()`: simpan nomor laporan yang ditutup (`this.currentReport.reportNumber`) di awal; setelah jawaban API (2xx atau 409), bila `this.currentReport?.reportNumber` bukan nomor itu lagi (Warga sudah membuka laporan lain setelah Batal/Kembali selama mengirim), jangan panggil `reloadDetail()`, `showClosed()`, maupun `showAlreadyClosed()`, agar Kotak Info hasil tidak tampil di laporan yang tidak ditutup; catat kasus "meninggalkan detail saat penutupan dikirim" sebagai temuan untuk `/speckit-clarify` di `specs/010-uc10-nyatakan-selesai/design-notes.md` §5; verifikasi dengan `mock-selesai = lambat` → Ya → Batal → Kembali → buka `LA-0121` (tanpa Kotak Info Sukses di LA-0121; `LA-0115` Ditutup saat dibuka ulang) per FR-006, FR-008 (partial)
- [X] T042 Catat di `specs/010-uc10-nyatakan-selesai/design-notes.md` sebagai detail implementasi (tanpa mengubah diagram FIX): `showDetail()` di `src/pages/laporan-detail/model/report-detail-page.svelte.ts` juga mengosongkan `rejection` dan `mainReportNumber` sebelum mengisi ulang (muat ulang tanpa `showLoading()`, R-10), dan `openDetail()` mengosongkan `currentReport` di awal (D-10); atau kembalikan keduanya ke rincian plan bila peneliti tidak menyetujui per plan R-10, design D-10 (unrequested)
