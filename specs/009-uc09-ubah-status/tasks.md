---
description: "Daftar tugas implementasi UC-09 Memperbarui status penanganan"
---

# Tasks: UC-09 · Memperbarui status penanganan

**Input**: `specs/009-uc09-ubah-status/`:
- plan.md (FIX, CDR-UC-09), spec.md (Clarifications 2026-12-02, 5 jawaban);
- research.md (R-01 – R-08), data-model.md, quickstart.md;
- contracts/patch-incident-status.md;
- sequence-UC-09.puml, class-UC-09.puml, design-notes.md (FIX, CDR-UC-09; D-1 – D-11).

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md § Gerbang, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, menurut prioritas: US1 (P1) → US2 (P1) → US3 (P1) → US4 (P2) → US5 (P2) → US6 (P2) → US7 (P3).

**Catatan proses**:
- CDR-UC-09 **Lolos** (2026-12-02, `docs/02-review/CDR-UC-09.md`); sequence, class, design-notes, dan plan berstatus FIX. Perubahan diagram sesudah ini wajib diberi penanda `PERLU TINJAU ULANG`.
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-09.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-09.puml` (plan.md "Urutan panggilan"). Setiap metode diberi komentar JSDoc pesan asalnya, mis. `/** IDS -> ID : showStatusChanged() */`.
- Teks antarmuka diambil **apa adanya** dari spec.md. Jangan menulis log nomor HP atau token. Jangan menulis warna/ukuran langsung; pakai token `src/app/styles/tokens.css` dan komponen `shared/ui`.
- Impor hanya ke lapisan bawah, antar-slice lewat `index.ts` dengan ekspor bernama (tanpa `export *`).
- **Tidak ada komit oleh agen.** Komit dan tag dilakukan peneliti.

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US7 sesuai spec.md
- **[SHARED]**: mengubah komponen/infrastruktur bersama (`shared/*`, `entities/*`, `app/providers`)
- **[UC08]**: menyentuh berkas UC-08 yang sudah selesai (regresi P2/P2i/P2t diuji di BBT)

---

## Phase 1: Setup

**Purpose**: kerangka slice fitur baru (plan.md "Berkas per slice").

- [X] T001 Buat `src/features/update-incident-status/config/messages.ts` berisi konstanta teks **persis** spec.md (Rujukan langkah 1–2/4–5, Rincian 2a–2c, FR-005/FR-005a):
  - `ACTION_LABELS: Record<'in_progress' | 'resolved', string>` = `in_progress` → "Tiba di lokasi · mulai pemadaman", `resolved` → "Pemadaman selesai" (kunci = nilai `IncidentStatus` yang akan dikirim);
  - `DIALOG_TITLES` = `in_progress` → "Tandai tiba di lokasi?", `resolved` → "Nyatakan pemadaman selesai?";
  - `DIALOG_BODIES` = `in_progress` → "Status akan menjadi Pemadaman Berlangsung dan tidak dapat dikembalikan.", `resolved` → "Pelapor akan diminta mengonfirmasi. Status tidak dapat dikembalikan.";
  - `CONFIRM_LABELS` = `in_progress` → "Ya, mulai pemadaman", `resolved` → "Ya, selesai"; `CANCEL_LABEL` = "Batal";
  - `STATUS_UPDATED_MESSAGE(label: string)` = `` `Status diperbarui menjadi ${label}.` ``;
  - `STATUS_CHANGED_MESSAGE` = "Status kejadian sudah berubah. Status terbaru ditampilkan.";
  - `NOT_AUTHORIZED_MESSAGE` = "Anda tidak berwenang mengubah status kejadian ini.";
  - `SEND_FAILED_MESSAGE` = "Status belum terkirim. Periksa jaringan lalu coba lagi.";
  - `AWAITING_CONFIRMATION_MESSAGE` = "Menunggu konfirmasi pelapor.";
  - ~~`SUBMITTING_LABEL`~~ — tidak dibuat saat implement: `Button` `shared/ui` sudah memberi `aria-busy` saat `loading`, sehingga teks baru tidak diperlukan.
- [X] T002 Buat `src/features/update-incident-status/index.ts` (ekspor bernama, tanpa `export *`) dengan konstanta dari T001; ekspor komponen/model ditambahkan di T009–T011. Kepala berkas: "features/update-incident-status — tindakan perubahan status (UC-09; plan R-02)".

**Checkpoint**: slice ada; `npm run check` lolos.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Purpose**: API, mock jalur normal, entity, keadaan tampilan, dan perangkaian layanan. ⚠️ Tidak ada *story* yang dapat dikerjakan sebelum fase ini selesai.

- [X] T003 [SHARED] Di `src/shared/api/client.ts`: ekstrak isi penguraian `getIncidentDetail()` menjadi fungsi modul `toIncidentDetailData(status: number, body: unknown): IncidentDetailData` (aturan "tidak memenuhi kontrak → `ApiError(status)`" tetap sama, contracts UC-08). `getIncidentDetail()` memanggilnya; perilaku UC-08 tidak berubah. Tambah metode `async patchIncidentStatus(incidentId: string, status: IncidentStatus): Promise<IncidentDetailData>` = `this.request('PATCH', \`${INCIDENTS_PATH}/${encodeURIComponent(incidentId)}/status\`, { status })` lalu `toIncidentDetailData(...)` (contracts/patch-incident-status.md; research R-01). JSDoc `/** IDS -> API : patchIncidentStatus(incident.id, in_progress | resolved) — PATCH /incidents/{id}/status */`. Galat tetap lewat `request()` (401 handler, `ApiError`, `NetworkError`).
- [X] T004 [SHARED] Di `src/shared/api/mock/assignments.ts` (research R-08, contracts § Aturan mock — jalur normal saja):
  - peta memori `statusOverride: Map<string, { status: Status; history: { status: Status; waktu: string }[] }>`; `mockAssignments` dan `mockIncidentDetail` memakai status + riwayat tambahan dari peta ini bila ada;
  - `export async function mockPatchIncidentStatus(id: string, body: unknown, token: string | null, signal: AbortSignal): Promise<MockResponse>`: hanya akun Petugas Polres (`081200000102`) dan id milik akunnya, selain itu `403`; `body.status` harus tahap berikut dari status saat ini (`assigned → in_progress`, `in_progress → resolved`), selain itu `409`; berhasil → simpan ke `statusOverride` dengan entri riwayat waktu sekarang (ISO +07:00), balas `200` berbentuk sama dengan `mockIncidentDetail`;
  - jeda tiruan sama dengan mock UC-08; hormati `signal`; tanpa log.
- [X] T005 [SHARED] Di `src/shared/api/mock/index.ts`: rute `if (method === 'PATCH' && path.startsWith('/incidents/') && path.endsWith('/status'))` → `mockPatchIncidentStatus(decodeURIComponent(<id di antara '/incidents/' dan '/status'>), body, token, signal)`, ditulis **sebelum** rute `GET /incidents/`. Komentar `// UC-09 (contracts/patch-incident-status.md)`.
- [X] T006 [P] [SHARED] Di `src/entities/incident/model/incident.ts`: tambah `nextOfficerStatus(): IncidentStatus | null` — `assigned` → `in_progress`, `in_progress` → `resolved`, selain itu `null` (data-model §1; BR-05, BR-06). JSDoc `/** IDS -> I : nextOfficerStatus() — UC-09; pemetaan tampilan, bukan validasi transisi (NFR-02) */`. Tambah catatan UC-09 di komentar kepala kelas.
- [X] T007 [UC08] Di `src/pages/kejadian-detail/model/incident-detail-page.svelte.ts`: tambah field `statusAction: IncidentStatus | null`, `officerView: boolean`, `submitting: boolean`, `notice: 'updated' | 'changed' | 'notAuthorized' | 'sendFailed' | null` ke `IncidentDetailView` (awal `null`/`false`/`false`/`null`). `showLoading()` mengosongkan keempatnya; `showLoadFailed()` juga mengosongkan `submitting` (data-model §3). Tambah keenam metode (JSDoc pesan asal):
  - `showStatusAction(nextStatus: IncidentStatus | null)` → `statusAction = nextStatus`, `officerView = true`;
  - `showSubmitting()` → `submitting = true`, `notice = null`;
  - `showStatusUpdated()` → `submitting = false`, `notice = 'updated'`;
  - `showStatusChanged()` → `submitting = false`, `notice = 'changed'`;
  - `showNotAuthorized()` → `submitting = false`, `statusAction = null`, `notice = 'notAuthorized'`;
  - `showSendFailed()` → `submitting = false`, `notice = 'sendFailed'` (`statusAction` tetap).
- [X] T008 [UC08] Di `src/pages/kejadian-detail/model/incident-detail-service.ts`:
  - konstruktor menerima parameter keenam `private readonly dialog: StatusChangeDialog` (tipe dari `#features/update-incident-status`, T009);
  - tambah `private submitting = false`;
  - tambah `private presentDetail(incident: Incident): void` sesuai sequence Prasyarat: `this.page.showDetail(incident)` → `this.session.currentRole()` → bila `UserRole.policeOfficer`: `this.page.showStatusAction(incident.nextOfficerStatus())`; selain itu tidak memanggil `showStatusAction` (FR-002, FR-24);
  - di `openDetail()`: ganti `this.session.currentRole(); this.page.showDetail(this.incident);` dengan `this.presentDetail(this.incident)`; `showWithdrawn()` tetap sesudahnya (plan P-3; design D-3).
  Perbarui komentar kepala (UC-09, D-1, D-3).
- [X] T009 [SHARED] Buat `src/features/update-incident-status/model/status-change-dialog.svelte.ts` (pola `LogoutDialog` UC-04): `statusChangeDialogState = $state<{ open: boolean; nextStatus: IncidentStatus | null }>({ open: false, nextStatus: null })`; `statusChangeDialog` «boundary» dengan `open(nextStatus: IncidentStatus): void` (`/** IDS -> SCD : open(nextStatus) */`) dan `close(): void` (`/** SCD -> SCD : close() */`); `export type StatusChangeDialog = typeof statusChangeDialog`. Ekspor `statusChangeDialog`, tipe `StatusChangeDialog`, dan `statusChangeDialogState` lewat `index.ts`.
- [X] T010 [SHARED] Di `src/app/providers/assignment.ts`: impor `statusChangeDialog` dari `#features/update-incident-status` dan berikan sebagai argumen keenam `new IncidentDetailService(...)`. Jalankan `npm run check`.

**Checkpoint**: aplikasi berjalan seperti UC-08; P2 belum menampilkan tombol karena UI belum merendernya.

---

## Phase 3: User Story 1 — Tiba di lokasi dan mulai pemadaman (Priority: P1) 🎯 MVP

**Goal**: Petugas Polres pada kejadian Petugas Ditugaskan menekan tombol, mengonfirmasi, dan status menjadi Pemadaman Berlangsung (langkah 1–3).

**Independent Test**: quickstart #1–#3 (K-0105): tombol tampil, Batal tidak mengirim, Ya → P3 dengan Kotak Info Sukses dan tombol Pemadaman selesai.

- [X] T011 [P] [US1] Buat `src/features/update-incident-status/ui/StatusChangeDialog.svelte` (design.md §7.12; pola `LogoutDialog.svelte`): tampil bila `statusChangeDialogState.open`; `role="alertdialog"`, judul `DIALOG_TITLES[nextStatus]`, isi `DIALOG_BODIES[nextStatus]`; tombol sebaris rata kanan: **Batal** `Button variant="teks"` → `statusChangeDialog.close()`; **Ya** `Button variant="primer"` label `CONFIRM_LABELS[nextStatus]` → `statusChangeDialog.close()` lalu prop `onConfirm()` (urutan sequence `SCD -> SCD : close()` lalu `SCD -> IDS : confirmStatusChange()`). Gaya redup/kotak memakai token yang sama dengan `LogoutDialog`. Ekspor sebagai `StatusChangeDialogView` di `index.ts`.
- [X] T012 [P] [US1] Buat `src/features/update-incident-status/ui/StatusActionButton.svelte`: prop `nextStatus: IncidentStatus` (hanya `in_progress`/`resolved`), `submitting: boolean`, `onclick: () => void`; merender `Button variant="primer"` lebar penuh, label `ACTION_LABELS[nextStatus]`, `loading={submitting}` (sentuhan nonaktif selama memuat, FR-008a). Ekspor `StatusActionButton` di `index.ts`.
- [X] T013 [US1] Di `src/pages/kejadian-detail/model/incident-detail-service.ts`: tambah
  - `requestStatusChange(): void` — `/** ID -> IDS : requestStatusChange() */`; `const next = this.incident?.nextOfficerStatus() ?? null`; bila `null` keluar; `this.dialog.open(next)`;
  - `async confirmStatusChange(): Promise<void>` — `/** SCD -> IDS : confirmStatusChange() */`; keluar bila `this.submitting` atau `next === null`; `this.submitting = true`; `this.page.showSubmitting()`; `try { const data = await this.api.patchIncidentStatus(incident.id, next); this.incident = Incident.fromDetail(data); this.presentDetail(this.incident); this.page.showStatusUpdated(); } catch (error) { /* cabang galat diisi US4–US7; sementara: 401 → return, lainnya → this.page.showSendFailed() */ } finally { this.submitting = false; }`.
- [X] T014 [US1] [UC08] Di `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte`:
  - hapus prop/slot `statusActions` beserta komentarnya (plan P-2, R-03); tambah prop `onRequestStatusChange: () => void` dan `onConfirmStatusChange: () => void`;
  - di bawah lencana + nomor (setelah Kotak Info P2t): `InfoBox kind="sukses"` bila `notice === 'updated'` dengan `STATUS_UPDATED_MESSAGE(STATUS_LABELS[incident.status])`;
  - di atas tombol Buka peta: `StatusActionButton` bila `incidentDetailView.statusAction` (tidak `null`), `submitting={incidentDetailView.submitting}`, `onclick={onRequestStatusChange}`;
  - render `StatusChangeDialogView onConfirm={onConfirmStatusChange}` sekali di halaman.
  Perbarui komentar kepala (P3/P4/P3e, UC-09 D-2).
- [X] T015 [US1] Di `src/app/routes/(petugas)/tugas/kejadian/+page.svelte`: teruskan `onRequestStatusChange={() => incidentDetailService.requestStatusChange()}` dan `onConfirmStatusChange={() => incidentDetailService.confirmStatusChange()}`; hapus komentar slot UC-08. Tanpa logika lain. Jalankan `npm run check`, lalu quickstart #1–#3.

**Checkpoint**: US1 dapat diuji dengan mock `normal`.

---

## Phase 4: User Story 2 — Menyatakan pemadaman selesai (Priority: P1)

**Goal**: dari P3, Pemadaman selesai → konfirmasi → P4 tanpa tombol dengan "Menunggu konfirmasi pelapor." (langkah 4–7).

**Independent Test**: quickstart #4–#5 (K-0100 atau K-0105 setelah US1).

- [X] T016 [US2] Di `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte`: `InfoBox kind="info"` berisi `AWAITING_CONFIRMATION_MESSAGE` bila `incidentDetailView.officerView && incident.status === IncidentStatus.resolved` (FR-005a), ditempatkan sesudah Kotak Info Sukses; tampil juga saat P4 dibuka dari Daftar Tugas (tanpa Kotak Info Sukses, US2-4).
- [X] T017 [US2] Periksa jalur `resolved` tanpa kode baru di `src/pages/kejadian-detail/model/incident-detail-service.ts` dan `src/features/update-incident-status/ui/StatusChangeDialog.svelte`: `nextOfficerStatus()` = `resolved` pada `in_progress`, dialog memakai teks langkah 4, PATCH mengirim `resolved`, `presentDetail()` memanggil `showStatusAction(null)`. Verifikasi quickstart #4–#5 dan riwayat mock Petugas Ditugaskan → Pemadaman Berlangsung → Pemadaman Selesai (US2-5).

**Checkpoint**: US1 + US2 = alur utama lengkap.

---

## Phase 5: User Story 3 — Tombol hanya untuk yang berhak dan sesuai urutan (Priority: P1)

**Goal**: tombol hanya untuk Petugas Polres, satu tombol sesuai status, tidak ada pada status lain maupun bagi Petugas Instansi (FR-001, FR-002; UC-08 US4-4, US5-1/2).

**Independent Test**: quickstart #6–#7; buka K-0105, K-0100, K-0106, K-0103 (Petugas Polres) dan K-0104, K-0100, K-0112 (Petugas Instansi).

- [X] T018 [US3] Pastikan di `src/pages/kejadian-detail/model/incident-detail-service.ts` bahwa `showStatusAction()` **hanya** dipanggil dari `presentDetail()` dan hanya bila `UserRole.policeOfficer`; Petugas Instansi (P2i) dan P2t tidak pernah menerima tombol (FR-002, FR-24). Pastikan `showLoading()` membuat tombol hilang saat berpindah kejadian.
- [X] T019 [US3] [UC08] Periksa `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte`: tidak ada jalur lain yang merender `StatusActionButton`/dialog; Kotak Info "Menunggu konfirmasi pelapor." tidak tampil bagi Petugas Instansi (`officerView = false`). Verifikasi quickstart #6–#7.

**Checkpoint**: aturan tampil tombol lengkap (sekaligus regresi UC-08 4a/4b/4c).

---

## Phase 6: User Story 4 — Status sudah diubah pengguna lain, 409 (Priority: P2)

**Goal**: 409 → muat ulang detail → P3e dengan Kotak Info Peringatan; gagal memuat → 4d UC-08 (FR-006; T-04).

**Independent Test**: quickstart #8–#9 (`mock-ubah-status` = `409`, `409-gagal`).

- [X] T020 [US4] Di `src/pages/kejadian-detail/model/incident-detail-service.ts`: tambah `private async reloadDetail(): Promise<void>` — `/** IDS -> IDS : reloadDetail() */`; tanpa `showLoading()` (research R-07); `const data = await this.api.getIncidentDetail(incident.id)` → `this.incident = Incident.fromDetail(data)` → `this.presentDetail(this.incident)` → `this.page.showStatusChanged()`; `ApiError` 401 → keluar; galat lain → `this.page.showLoadFailed()`. Di `confirmStatusChange()` cabang `catch`: `error instanceof ApiError && error.status === 409` → `await this.reloadDetail()`.
- [X] T021 [US4] Di `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte`: `InfoBox kind="peringatan"` berisi `STATUS_CHANGED_MESSAGE` bila `notice === 'changed'` (posisi sama dengan Kotak Info Sukses).
- [X] T022 [US4] [SHARED] Di `src/shared/api/mock/assignments.ts`: skenario `localStorage["mock-ubah-status"]` = `"409"` (majukan status kejadian di `statusOverride` satu tahap dengan entri riwayat, lalu balas `409`) dan `"409-gagal"` (seperti `"409"`, dan `mockIncidentDetail` berikutnya untuk id itu membalas `500` **sekali**). Pembaca skenario aman bila `localStorage` tidak tersedia (try/catch, pola `mock-tugas`). Verifikasi quickstart #8–#9 dan US4-3 (majukan K-0105 ke `closed` lewat dua kali `"409"`/ubah manual → tanpa tombol).

---

## Phase 7: User Story 5 — Akun tidak berwenang, 403 (Priority: P2)

**Goal**: 403 → Kotak Info Galat, tombol disembunyikan selama layar terbuka, tanpa muat ulang (FR-007; T-05).

**Independent Test**: quickstart #10 (`mock-ubah-status` = `403`).

- [X] T023 [US5] Di `src/pages/kejadian-detail/model/incident-detail-service.ts` cabang `catch` `confirmStatusChange()`: `error instanceof ApiError && error.status === 403` → `this.page.showNotAuthorized()` (tanpa `getIncidentDetail`).
- [X] T024 [US5] Di `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte`: `InfoBox kind="galat"` berisi `NOT_AUTHORIZED_MESSAGE` bila `notice === 'notAuthorized'`. Tombol hilang karena `statusAction = null` (T007).
- [X] T025 [US5] [SHARED] Di `src/shared/api/mock/assignments.ts`: skenario `"403"` → `403`. Verifikasi quickstart #10 termasuk buka ulang kejadian (tombol kembali, US5-4).

---

## Phase 8: User Story 6 — Jaringan tidak tersedia (Priority: P2)

**Goal**: gagal kirim (jaringan, batas waktu, 5xx, galat lain) → Kotak Info Galat; status dan tombol tetap; kirim ulang manual; tepat satu permintaan saat ketukan ganda (FR-008, FR-008a; T-06, T-07).

**Independent Test**: quickstart #11–#13 (`gagal`, `batas-waktu`, `lambat`, mode pesawat).

- [X] T026 [US6] Di `src/pages/kejadian-detail/model/incident-detail-service.ts` cabang `catch` `confirmStatusChange()` (urutan akhir): 409 → `reloadDetail()`; 403 → `showNotAuthorized()`; 401 → keluar (handler UC-02); **semua galat lain** (`NetworkError`, `ApiError` 404/422/5xx/respons tak terduga, galat lain) → `this.page.showSendFailed()` (research R-06). Pastikan `submitting` direset di `finally` dan tidak ada antrean/kirim otomatis.
- [X] T027 [US6] Di `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte`: `InfoBox kind="galat"` berisi `SEND_FAILED_MESSAGE` bila `notice === 'sendFailed'`; tombol tetap tampil dan aktif.
- [X] T028 [US6] [SHARED] Di `src/shared/api/mock/assignments.ts`: skenario `"gagal"` → `500`; `"batas-waktu"` → tidak menjawab sampai `signal` dibatalkan klien (reject saat `abort`); `"lambat"` → tunggu 5000 ms (hormati `signal`) lalu jalur normal. Verifikasi quickstart #11–#13 (US6-1 – US6-6).

---

## Phase 9: User Story 7 — Sesi berakhir saat mengirim (Priority: P3)

**Goal**: 401 → alur \*a UC-02 (FR-011).

**Independent Test**: quickstart #14 (`mock-ubah-status` = `401`).

- [X] T029 [US7] [SHARED] Di `src/shared/api/mock/assignments.ts`: skenario `"401"` → `401`. Pastikan `confirmStatusChange()` dan `reloadDetail()` keluar tanpa pesan UC-09 saat `ApiError(401)` (handler `ApiClient` UC-02 sudah menampilkan "Sesi Anda telah berakhir. Silakan masuk kembali." dan membuka layar Masuk). Verifikasi quickstart #14.

---

## Phase 10: Polish & Cross-Cutting

- [X] T030 Periksa kecocokan kode di `src/features/update-incident-status/`, `src/pages/kejadian-detail/`, `src/entities/incident/model/incident.ts`, `src/shared/api/client.ts` ↔ `specs/009-uc09-ubah-status/class-UC-09.puml`: setiap metode di `class-UC-09.puml` ada dengan nama persis (`StatusChangeDialog.open/close`, enam `show*`, `patchIncidentStatus`, `requestStatusChange`, `confirmStatusChange`, `presentDetail`, `reloadDetail`, `submitting`, `nextOfficerStatus`); tidak ada metode publik tambahan; JSDoc pesan asal lengkap.
- [X] T031 Jalankan gerbang `specs/009-uc09-ubah-status/quickstart.md` atas `src/`: `npm run check`, `npm run build`, dan kedua `grep` FSD (keluaran kosong). Pastikan tidak ada warna/ukuran tertulis langsung di berkas `.svelte` baru dan tidak ada log token/HP.
- [X] T032 [P] Siapkan `docs/04-testing/BBT-UC-09.md` (pola `docs/04-testing/BBT-UC-08.md`): tabel kasus uji dari skenario US1–US7 spec.md (teknik *equivalence partitioning*, *boundary value*, *decision table* peran × status, *state transition* P2 → P3 → P4/P3e), kolom hasil dikosongkan untuk peneliti; sertakan regresi UC-08 US4-4, US5-1/2.
- [X] T033 Uji regresi UC-08 (`specs/008-uc08-tugas-petugas/quickstart.md`) di peramban atas `src/pages/kejadian-detail/` dan `src/app/routes/(petugas)/tugas/`: Daftar Tugas, P2i, P2t, 4d, Buka peta tetap berjalan (quickstart UC-08).

---

## Dependencies & Execution Order

- **Setup (T001–T002)** → **Foundational (T003–T010)** → *story*.
- Di Foundational: T003 → T004 → T005 (berkas `shared/api` berurutan); T006 [P]; T009 sebelum T008 dan T010; T007 sebelum T008.
- **US1 (T011–T015)** bergantung pada Foundational; T011 dan T012 paralel; T013 → T014 → T015.
- **US2** dan **US3** bergantung pada US1 (memakai tombol, dialog, dan `confirmStatusChange`).
- **US4, US5, US6, US7** bergantung pada US1 (`confirmStatusChange()` cabang `catch`); keempatnya mengubah berkas yang sama (`incident-detail-service.ts`, `IncidentDetailPage.svelte`, `mock/assignments.ts`), jadi dikerjakan berurutan: US4 → US5 → US6 → US7.
- **Polish** setelah semua *story*.

## Parallel Opportunities

- T006 (entity) paralel dengan T003–T005 (shared/api).
- T011 dan T012 (dua komponen fitur) paralel.
- T032 (lembar BBT) paralel dengan T030–T031.
- Di luar itu hampir semua tugas menyentuh `incident-detail-service.ts`, `IncidentDetailPage.svelte`, atau `mock/assignments.ts`, sehingga berurutan.

```text
# Contoh paralel US1
T011 StatusChangeDialog.svelte   ║   T012 StatusActionButton.svelte
```

## Implementation Strategy

1. **MVP = Setup + Foundational + US1** → BBT US1 (tiba di lokasi).
2. Tambah **US2** (alur utama lengkap) dan **US3** (aturan tombol + regresi UC-08) → BBT P1.
3. Tambah **US4 → US5 → US6 → US7** (alternatif) → BBT penuh.
4. Polish, lalu `/speckit-converge`.

## Catatan implement (2026-12-02)

- T001–T032 selesai. Gerbang: `npm run check` 0 galat/0 peringatan; `npm run build` berhasil; kedua `grep` FSD tanpa keluaran; tidak ada `console.*`, warna heksadesimal, atau ukuran `px` di berkas baru/berubah UC-09.
- Kecocokan kode ↔ `class-UC-09.puml` (T030): 21 anggota ada dengan nama persis; tidak ada metode publik tambahan.
- Mock PATCH diuji langsung di Node (`--experimental-strip-types`): 200 `assigned→in_progress→resolved` dengan riwayat bertambah, transisi ulang/status akhir → 409, akun Petugas Instansi → 403, skenario `409` (maju satu tahap), `409-gagal` (detail 500 sekali lalu 200), `403`, `gagal` (500), `401`, `batas-waktu` (menolak saat dibatalkan), Daftar Tugas ikut berubah.
- Pemeriksaan "Verifikasi quickstart #…" dan **T033** (regresi UC-08) dijalankan peneliti lewat `docs/04-testing/BBT-UC-09.md` (TC-09-01 – TC-09-29): **Lulus** 2026-12-02 (28 lulus, 1 tidak diuji: TC-09-17).
- Keterbatasan mock: skenario `409` memajukan status satu tahap, sehingga US4-3 (lompat ke Ditutup) ditandai Tidak diuji (BBT integrasi). Mock berjalan di dalam aplikasi, jadi mode pesawat tidak memicu galat pada mode mock; US6-1 ditiru dengan skenario `gagal`.


## Phase 11: Convergence

- [X] T034 Tutup `StatusChangeDialog` saat layar detail ditinggalkan, agar tombol Kembali Android (riwayat WebView) ketika dialog terbuka tidak membuat `statusChangeDialogState.open = true` tertinggal lalu dialog muncul sendiri saat detail kejadian berikutnya dibuka — termasuk bagi Petugas Instansi (P2i) dan pada kejadian yang tombolnya tidak tampil; pilih penutupan yang tidak menambah pesan di luar `sequence-UC-09.puml` (mis. `statusChangeDialog.close()` pada saat komponen `src/features/update-incident-status/ui/StatusChangeDialog.svelte` dilepas), lalu catat di `design-notes.md` bila dianggap pesan baru per FR-002a, FR-002 (contradicts)

**Catatan implement T034 (2026-12-02):** `StatusChangeDialog.svelte` memanggil `statusChangeDialog.close()` lewat `onDestroy`, sehingga dialog tertutup saat halaman detail dilepas. Pesan yang dipakai sama dengan `SCD -> SCD : close()` di `sequence-UC-09.puml`; tidak ada metode atau pesan antarobjek baru, jadi diagram dan `design-notes.md` (FIX) tidak diubah. Gerbang: `npm run check` 0 galat, `npm run build` berhasil, Prettier dan grep FSD bersih. Uji ulang: `docs/04-testing/BBT-UC-09.md` TC-09-30.


## Phase 12: Convergence

- [X] T035 Tutup `StatusChangeDialog` saat layar detail memuat kejadian lain tanpa dilepas — mis. notifikasi penugasan/disposisi diketuk (UC-07 → `openIncidentDetail()`) ketika dialog terbuka; `incidentDetailPage.open()` tidak berpindah rute karena path sudah `/tugas/kejadian`, sehingga `onDestroy` (T034) tidak terpanggil dan dialog berteks kejadian lama tetap tampil di atas kejadian baru, lalu Ya mengirim `nextOfficerStatus()` kejadian baru (mis. `resolved` di bawah teks "Tandai tiba di lokasi?"); pilih penutupan yang tidak menambah pesan di luar `sequence-UC-09.puml` (mis. `statusChangeDialog.close()` di `src/features/update-incident-status/ui/StatusChangeDialog.svelte` atau `src/pages/kejadian-detail/ui/IncidentDetailPage.svelte` saat `incidentDetailView.mode` menjadi `loading`) per FR-002a, FR-003, FR-004 (partial)

**Catatan implement T035 (2026-12-02):** `IncidentDetailPage.svelte` memakai `$effect` yang memanggil `statusChangeDialog.close()` saat `incidentDetailView.mode` menjadi `loading` (kejadian lain dimuat tanpa halaman dilepas, mis. notifikasi diketuk). Pesan sama dengan `SCD -> SCD : close()`; diagram dan `design-notes.md` (FIX) tidak diubah. Gerbang: `npm run check` 0 galat, `npm run build` berhasil, Prettier dan grep FSD bersih. Uji ulang: `docs/04-testing/BBT-UC-09.md` TC-09-31.

