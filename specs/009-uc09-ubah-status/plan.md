# Implementation Plan: UC-09 · Memperbarui status penanganan

**Status**: FIX (CDR-UC-09, 2026-12-02) | **Branch**: `nasidfurqon/set-status` (folder fitur `specs/009-uc09-ubah-status`) | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**:
- `spec.md` (Clarifications 2026-12-02, 5 jawaban);
- `robustness.puml` (FIX, PDR-UC-09);
- `sequence-UC-09.puml` dan `class-UC-09.puml` (FIX setelah CDR-UC-09; **batasan teknis**; tidak direvisi di plan ini), `design-notes.md`;
- batasan peneliti pada perintah `/speckit-plan`;
- constitution **1.3.0**.

## Summary

Petugas Polres yang ditugaskan memajukan status kejadian satu tahap dari layar detail kejadian (P2):
- **Petugas Ditugaskan → Pemadaman Berlangsung** lewat tombol "Tiba di lokasi · mulai pemadaman", lalu **Pemadaman Berlangsung → Pemadaman Selesai** lewat "Pemadaman selesai". Masing-masing didahului dialog konfirmasi Ya/Batal (T-03).
- Setelah berhasil, aplikasi tetap di detail. Lencana, linimasa, dan tombol diperbarui dari balikan API, lalu muncul Kotak Info Sukses. P4 menambah "Menunggu konfirmasi pelapor." (T-01, T-02).
- **409** memuat ulang detail dan menampilkan Kotak Info Peringatan (P3e); bila pemuatan ulang gagal, pesan 4d UC-08. **403** menampilkan Kotak Info Galat dan menyembunyikan tombol selama layar terbuka. Jaringan, batas waktu, 5xx, dan galat lain menampilkan Kotak Info Galat; status tetap dan pengiriman ulang manual. **401** mengikuti alur \*a UC-02.
- Selama mengirim, tombol dalam keadaan memuat dan permintaan dijaga agar hanya satu (T-07).

**Pendekatan teknis:**
- Endpoint `PATCH /incidents/{id}/status` lewat `ApiClient.patchIncidentStatus()`; balikannya berbentuk `IncidentDetail` (R-01). Mock di `shared/api/mock/assignments.ts` dengan skenario BBT (R-08).
- Slice baru `features/update-incident-status`: `StatusChangeDialog` (model + UI), `StatusActionButton`, dan teks UC-09. Slice ini dirangkai oleh `pages/kejadian-detail` (R-02, R-03).
- Orkestrasi di `IncidentDetailService` (diperluas: `requestStatusChange()`, `confirmStatusChange()`, `presentDetail()`, `reloadDetail()`); tampilan di `incidentDetailPage` (enam metode baru); `Incident.nextOfficerStatus()` di `entities/incident`.
- Tombol tampil dari aturan **peran Petugas Polres + kejadian yang dikirim API kepadanya (ditugaskan) + status saat ini** (R-04).

## Technical Context

**Language/Version**: TypeScript (strict), Svelte 5 (runes), SvelteKit — sama dengan UC-01 – UC-08.

**Primary Dependencies**:
- `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `ssr = false`, `fallback: 'index.html'`), `@capacitor/core` + Android.
- **Tidak ada dependensi atau plugin baru.** Tidak ada framework UI atau pustaka *state* tambahan.

**Storage**: tidak ada. Keadaan hanya di `$state` modul (tanpa antrean atau penanda tersimpan, T-05, T-06).

**Testing**: Black Box Testing manual oleh peneliti di Android fisik (constitution), dipandu `quickstart.md`. Gerbang: `npm run check`, `npm run build`, dan grep aturan FSD. Tanpa unit test otomatis.

**Target Platform**: Android (Capacitor WebView); peramban untuk pengembangan dengan mock.

**Project Type**: aplikasi mobile SPA (satu proyek `src/`, FSD).

**Performance Goals**: 2 ketukan per perubahan status (SC-001); umpan balik memuat tampil seketika saat Ya ditekan.

**Constraints**: batas waktu permintaan 15 s (`REQUEST_TIMEOUT_MS` UC-01) → 2c/5c; tepat satu PATCH per konfirmasi; teks UI persis spec.

**Scale/Scope**: 1 endpoint baru, 1 slice fitur baru, 4 kelas diperluas, 1 kelas boundary baru; layar P2/P3/P4/P3e pada satu halaman.

## Constitution Check

*GATE: dicek sebelum Fase 0 dan diulang setelah Fase 1.*

| Prinsip / batasan | Status | Bukti |
|---|---|---|
| I. Satu UC, satu spesifikasi | Lolos | `specs/009-uc09-ubah-status/spec.md` |
| II. Spec dulu, tanpa perilaku tambahan | Lolos | Semua perilaku dari spec (5 clarify). Mock, pemetaan galat (R-06), dan bentuk balikan (R-01) bukan perilaku baru |
| III. ICONIX: robustness FIX, sequence/class sebelum kode, metode dari pesan | Lolos | PDR-UC-09 lolos. Sequence/class **tidak direvisi**; nama dan urutan di tabel pemetaan sama persis. Pengecekan skrip: 0 pesan tanpa metode |
| IV. Peran dan kewenangan | Lolos | Tombol hanya dari `presentDetail()` bila `UserRole.policeOfficer`; Petugas Instansi tidak pernah menerima `showStatusAction()`; kewenangan akhir di API (403) |
| V. Andal di jaringan lemah | Lolos | Gagal kirim → Kotak Info + kirim ulang manual; status tidak berubah sampai berhasil; tanpa pelacakan lokasi |
| VI. Privasi dan keamanan | Lolos | HTTPS dan token lewat `ApiClient`; tidak ada log token/HP; tidak ada data baru di perangkat |
| VII. Antarmuka konsisten | Lolos | Teks di `config/messages.ts`; `Button` (Primer + Memuat; Teks pada dialog), `InfoBox` (sukses/peringatan/galat/info), pola Dialog design.md §7.12; token CSS saja, area sentuh ≥ 44 dp dari `Button` |
| Stack: tanpa framework UI / state baru | Lolos | Tidak ada |
| Backend: logika status di API; kode HTTP | Lolos | Validasi transisi/kewenangan di API; `nextOfficerStatus()` hanya pemetaan tampilan. 401 → layar Masuk; 403 → sembunyikan tindakan; 409 → muat status terbaru; 422 → Kotak Info Galat (R-06) |
| Plugin Capacitor | Lolos | Tidak ada plugin baru |
| FSD | Lolos | Lihat "Pernyataan aturan lapisan FSD" |
| Mock API selama kontrak belum final | Lolos | `shared/api/mock/assignments.ts` (R-08); `contracts/patch-incident-status.md` |

**Setelah Fase 1 (dicek ulang):** tetap lolos. Tidak ada revisi diagram dan tidak ada perilaku baru.

## Project Structure

### Documentation (this feature)

```text
specs/009-uc09-ubah-status/
├── spec.md
├── robustness.puml, robustness-notes.md      # FIX (PDR-UC-09)
├── sequence-UC-09.puml, class-UC-09.puml     # FIX (CDR-UC-09)
├── design-notes.md
├── plan.md                                   # berkas ini
├── research.md                               # Fase 0
├── data-model.md                             # Fase 1
├── quickstart.md                             # Fase 1
├── contracts/patch-incident-status.md        # Fase 1
└── tasks.md                                  # /speckit-tasks (belum dibuat)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── providers/assignment.ts                         # UBAH: IncidentDetailService(..., statusChangeDialog)
│   └── routes/(petugas)/tugas/kejadian/+page.svelte    # UBAH: onRequestStatusChange, onConfirmStatusChange
├── pages/kejadian-detail/
│   ├── model/incident-detail-service.ts                # UBAH: requestStatusChange, confirmStatusChange, presentDetail, reloadDetail, submitting
│   ├── model/incident-detail-page.svelte.ts            # UBAH: 6 metode show* + field view baru
│   └── ui/IncidentDetailPage.svelte                    # UBAH: Kotak Info UC-09, StatusActionButton, StatusChangeDialog; slot statusActions dihapus
├── features/update-incident-status/                    # BARU
│   ├── index.ts
│   ├── config/messages.ts
│   ├── model/status-change-dialog.svelte.ts
│   ├── ui/StatusChangeDialog.svelte
│   └── ui/StatusActionButton.svelte
├── entities/incident/model/incident.ts                 # UBAH: nextOfficerStatus()
└── shared/api/
    ├── client.ts                                       # UBAH: patchIncidentStatus(); pengurai detail dipakai bersama
    ├── mock/assignments.ts                             # UBAH: mockPatchIncidentStatus, statusOverride, skenario
    └── mock/index.ts                                   # UBAH: rute PATCH /incidents/{id}/status
```

**Structure Decision**: satu proyek SvelteKit `src/` dengan FSD seperti UC-01 – UC-08. UC-09 menambah satu slice fitur dan memperluas slice yang sudah ada; tidak ada rute atau halaman baru (P3/P4/P3e = halaman detail yang sama, design D-2).

### Berkas per slice dan isinya

| Lapisan / slice | Berkas | Dibuat / diubah | Isi |
|---|---|---|---|
| `shared/api` | `client.ts` | diubah | `patchIncidentStatus(incidentId, status)`: `request('PATCH', '/incidents/{id}/status', { status })` lalu fungsi modul `toIncidentDetailData(status, body)` (diekstrak dari `getIncidentDetail()`, dipakai keduanya; R-01). Galat lewat `request()` yang ada (401 handler, `ApiError`, `NetworkError`) |
| `shared/api` | `mock/assignments.ts` | diubah | `mockPatchIncidentStatus()`, peta `statusOverride` (dibaca juga oleh `mockAssignments`/`mockIncidentDetail`), skenario `localStorage["mock-ubah-status"]` (R-08) |
| `shared/api` | `mock/index.ts` | diubah | rute `PATCH` dengan akhiran `/status`, sebelum rute `GET /incidents/` |
| `entities/incident` | `model/incident.ts` | diubah | `nextOfficerStatus(): IncidentStatus \| null` (data-model §1) |
| `features/update-incident-status` | `model/status-change-dialog.svelte.ts` | dibuat | `statusChangeDialogState` (`open`, `nextStatus`) dan `statusChangeDialog` «boundary» `open(nextStatus)`, `close()`; tipe `StatusChangeDialog = typeof statusChangeDialog` |
| | `ui/StatusChangeDialog.svelte` | dibuat | DS Mobile/Dialog (§7.12): judul + isi dari `nextStatus`; Batal (Teks) → `statusChangeDialog.close()`; Ya (Primer) → `statusChangeDialog.close()` lalu prop `onConfirm()` |
| | `ui/StatusActionButton.svelte` | dibuat | `Button` Primer lebar penuh; label dari `nextStatus`; `loading` dari prop `submitting`; `onclick` prop |
| | `config/messages.ts` | dibuat | label tombol, judul/isi dialog, label Ya/Batal, empat teks Kotak Info, "Menunggu konfirmasi pelapor." — persis spec |
| | `index.ts` | dibuat | ekspor bernama: `statusChangeDialog`, `StatusChangeDialog` (tipe), `StatusChangeDialogView` (komponen, alias), `StatusActionButton`, konstanta pesan |
| `pages/kejadian-detail` | `model/incident-detail-page.svelte.ts` | diubah | field `statusAction`, `officerView`, `submitting`, `notice`; metode `showStatusAction`, `showSubmitting`, `showStatusUpdated`, `showStatusChanged`, `showNotAuthorized`, `showSendFailed`; `showLoading`/`showLoadFailed` ikut mengosongkan field baru (data-model §3) |
| | `model/incident-detail-service.ts` | diubah | konstruktor + `dialog: StatusChangeDialog`; `submitting`; `requestStatusChange()`, `confirmStatusChange()`, `presentDetail()`, `reloadDetail()`; `openDetail()` memanggil `presentDetail()` sebagai ganti `currentRole()` + `showDetail()` langsung (design D-3) |
| | `ui/IncidentDetailPage.svelte` | diubah | prop `onRequestStatusChange`, `onConfirmStatusChange`; Kotak Info UC-09 di bawah lencana/nomor; `StatusActionButton` di atas Buka peta bila `statusAction`; `StatusChangeDialog`; slot `statusActions` UC-08 dihapus (R-03) |
| `app` | `providers/assignment.ts` | diubah | `new IncidentDetailService(incidentDetailPage, apiClient, authService, mapApp, webBrowser, statusChangeDialog)` |
| | `routes/(petugas)/tugas/kejadian/+page.svelte` | diubah | meneruskan `incidentDetailService.requestStatusChange()` / `confirmStatusChange()` ke prop halaman; tanpa logika |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

| Kelas (class-UC-09) | Anggota | Slice / segmen | Berkas |
|---|---|---|---|
| `StatusChangeDialog` «boundary» | `open(nextStatus: IncidentStatus): void` | `features/update-incident-status` / `model` | `model/status-change-dialog.svelte.ts` (`statusChangeDialog.open`) |
| | `close(): void` | `features/update-incident-status` / `model` + `ui` | `model/status-change-dialog.svelte.ts`; dipanggil `ui/StatusChangeDialog.svelte` |
| `IncidentDetailPage` «boundary» | `showDetail(incident)`, `showLoadFailed()` | `pages/kejadian-detail` / `model` | `model/incident-detail-page.svelte.ts` (UC-08; `showLoadFailed` juga mengosongkan `submitting`) |
| | `showStatusAction(nextStatus: IncidentStatus \| null): void` | `pages/kejadian-detail` / `model` | `model/incident-detail-page.svelte.ts` |
| | `showSubmitting(): void` | idem | idem |
| | `showStatusUpdated(): void` | idem | idem |
| | `showStatusChanged(): void` | idem | idem |
| | `showNotAuthorized(): void` | idem | idem |
| | `showSendFailed(): void` | idem | idem |
| | (tampilan P2/P3/P4/P3e) | `pages/kejadian-detail` / `ui` | `ui/IncidentDetailPage.svelte` |
| `ApiClient` «boundary» | `getIncidentDetail(incidentId)` | `shared/api` | `client.ts` (UC-08; pengurai diekstrak) |
| | `patchIncidentStatus(incidentId: string, status: IncidentStatus): Promise<IncidentDetailData>` | `shared/api` | `client.ts`; mock `mock/assignments.ts`, `mock/index.ts` |
| `IncidentDetailService` «control» | `- incident`, `openDetail(incidentId)` | `pages/kejadian-detail` / `model` | `model/incident-detail-service.ts` (UC-08; `openDetail` memakai `presentDetail`) |
| | `- submitting: boolean` | idem | idem |
| | `IncidentDetailService(page, api, session, mapApp, browser, dialog)` | idem; instans di `app/providers` | idem; `app/providers/assignment.ts` |
| | `requestStatusChange(): void` | idem | idem |
| | `confirmStatusChange(): Promise<void>` | idem | idem |
| | `- presentDetail(incident: Incident): void` | idem | idem |
| | `- reloadDetail(): Promise<void>` | idem | idem |
| `AuthService` «control» | `currentRole()`, `handleSessionExpired()` | `app/providers` (UC-02/UC-07) | `app/providers/auth.ts` — dipakai ulang tanpa perubahan |
| `SessionAccess` «utility» | `currentRole()` | `features/push-notifications` (UC-07) | dipakai ulang tanpa perubahan |
| `Incident` «entity» | `id`, `status`, `statusHistory`, `fromDetail()` | `entities/incident` / `model` | `model/incident.ts` (UC-05/UC-08) |
| | `nextOfficerStatus(): IncidentStatus \| null` | `entities/incident` / `model` | `model/incident.ts` |
| `StatusHistory`, `IncidentStatus`, `UserRole`, `IncidentDetailData`, `ApiError`, `NetworkError` | — | `entities/incident`, `shared/api` | dipakai ulang tanpa perubahan |

Komponen UI pendukung (bukan kelas di class diagram, sama seperti komponen `.svelte` UC lain): `StatusChangeDialog.svelte` (tampilan boundary `StatusChangeDialog`), `StatusActionButton.svelte` (tombol di dalam `IncidentDetailPage`). Tidak ada metode publik di luar tabel ini.

### Urutan panggilan (sama dengan `sequence-UC-09.puml`)

1. **Prasyarat / `openDetail()`:** … `Incident.fromDetail(data)` → `presentDetail(incident)` → `page.showDetail(incident)` → `session.currentRole()` → bila `policeOfficer`: `incident.nextOfficerStatus()` → `page.showStatusAction(next)` → (UC-08) bila `assignmentWithdrawn`: `page.showWithdrawn()`.
2. **Langkah 1/4:** tombol → `onRequestStatusChange` → `requestStatusChange()` → `incident.nextOfficerStatus()` → `dialog.open(next)`. Batal → `statusChangeDialog.close()` saja. Ya → `statusChangeDialog.close()` → `onConfirm` → `confirmStatusChange()`.
3. **Langkah 2/5:** `confirmStatusChange()`: keluar bila `submitting`; `submitting = true` → `page.showSubmitting()` → `api.patchIncidentStatus(incident.id, next)` (next dari `nextOfficerStatus()`; keluar bila `null`).
4. **Langkah 3/6–7 (200):** `Incident.fromDetail(data)` → `presentDetail(incident)` → `page.showStatusUpdated()`.
5. **2a/5a (409):** `reloadDetail()` → `api.getIncidentDetail(incident.id)` → `Incident.fromDetail()` → `presentDetail()` → `page.showStatusChanged()`; 401 → keluar; galat lain → `page.showLoadFailed()`.
6. **2b/5b (403):** `page.showNotAuthorized()`. **2c/5c (lainnya):** `page.showSendFailed()`. **\*a (401):** keluar (handler UC-02 sudah berjalan di `ApiClient`).
7. `finally`: `submitting = false`.

## Komponen dipakai ulang

| Komponen / kelas | Asal | Dipakai untuk |
|---|---|---|
| `Button` (`shared/ui`) | UC-01 | tombol perubahan status (Primer, `loading`), Ya (Primer) dan Batal (Teks) pada dialog |
| `InfoBox` (`shared/ui`) | UC-03 | Kotak Info Sukses, Peringatan (P3e), Galat (403, gagal kirim), Info ("Menunggu konfirmasi pelapor.") |
| Pola dialog `LogoutDialog` | UC-04 | struktur `open/close` + `onConfirm` dan gaya redup/kotak (design.md §7.12) |
| `STATUS_LABELS`, `StatusBadge` | `entities/incident` (UC-05) | label pada Kotak Info Sukses dan lencana |
| `StatusTimeline` (`widgets/status-timeline`) | UC-05/UC-08 | linimasa diperbarui dari `incident.timeline()` |
| `IncidentDetailPage`, `IncidentDetailService`, `incidentDetailView` | UC-08 | halaman P2/P3/P4/P3e dan orkestrasi |
| `ApiClient.request()`, handler 401, `ApiError`, `NetworkError` | UC-01/UC-02 | PATCH dan pemetaan galat |
| `authService` sebagai `SessionAccess` | UC-02/UC-07 | `currentRole()` |
| Pola skenario mock `localStorage` | UC-08 (`mock-tugas`) | `mock-ubah-status` |

## Pernyataan aturan lapisan FSD

Tidak ada impor yang melanggar aturan lapisan. Impor baru/berubah:

| Dari | Ke | Arah |
|---|---|---|
| `app/providers/assignment.ts` | `#features/update-incident-status` (`statusChangeDialog`) | app → features ✓ |
| `app/routes/(petugas)/tugas/kejadian/+page.svelte` | `#pages/kejadian-detail`, `app/providers` | app → pages ✓ (rute hanya merangkai) |
| `pages/kejadian-detail/model/incident-detail-service.ts` | `#features/update-incident-status` (tipe `StatusChangeDialog`), `#entities/incident`, `#shared/api` | pages → features/entities/shared ✓ |
| `pages/kejadian-detail/ui/IncidentDetailPage.svelte` | `#features/update-incident-status` (`StatusActionButton`, `StatusChangeDialogView`, pesan), `#entities/incident`, `#shared/ui` | pages → features/entities/shared ✓ |
| `features/update-incident-status/*` | `#entities/incident` (`STATUS_LABELS` bila perlu), `#shared/api` (`IncidentStatus`), `#shared/ui` (`Button`) | features → entities/shared ✓ |
| `entities/incident/model/incident.ts` | `#shared/api` (`IncidentStatus`) | entities → shared ✓ |
| `shared/api/*` | — (tanpa impor lapisan atas) | ✓ |

- Dialog tidak mengimpor `pages`: Ya memanggil prop `onConfirm` (R-02).
- Antar-slice hanya lewat `index.ts` dengan ekspor bernama (tanpa `export *`); tidak ada impor ke samping (`features/update-incident-status` tidak mengimpor fitur lain). Tidak ada rujukan antar-entity baru, jadi tidak ada `@x` baru.
- Diverifikasi saat implementasi dengan grep di `quickstart.md` § Gerbang.

## Temuan plan untuk CDR

| Kode | Temuan | Dampak diagram |
|---|---|---|
| P-1 | Balikan PATCH = `IncidentDetail` masih usulan (R-01). Bila tim web memilih 204/status saja sebelum implementasi, sequence langkah 3/6 dan `patchIncidentStatus()` direvisi. | Tidak ada sekarang |
| P-2 | Slot `statusActions` UC-08 (R-09 UC-08) dihapus; tombol dirender halaman dari `incidentDetailView.statusAction`. Perubahan kode UC-08, bukan diagram (slot tidak ada di class-UC-08). | Tidak ada |
| P-3 | `openDetail()` UC-08 kini memanggil `presentDetail()` (design D-3). Urutan UC-08 tetap: `showDetail` → (peran) → `showWithdrawn`. | Tidak ada; dicatat di design-notes §6 |

Tidak ada revisi `sequence-UC-09.puml` atau `class-UC-09.puml` dari plan ini.

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.
