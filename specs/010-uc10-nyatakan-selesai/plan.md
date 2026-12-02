# Implementation Plan: UC-10 · Menyatakan pemadaman selesai

**Status**: FIX (CDR-UC-10, 2026-12-02) | **Branch**: `nasidfurqon/set-resolved` (folder fitur `specs/010-uc10-nyatakan-selesai`) | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**:
- `spec.md` (Clarifications 2026-12-02, 10 jawaban, termasuk DT-1 dan FR-014 data tidak lengkap);
- `robustness.puml` (FIX, PDR-UC-10; revisi label DT-1);
- `sequence-UC-10.puml` dan `class-UC-10.puml` (FIX setelah CDR-UC-10; **batasan teknis**), `design-notes.md` (D-1 – D-15, P-1 – P-7);
- kode UC-05 (`ReportHistoryService`, `reportDetailPage`, `Report.fromDetail`), UC-09 (pola dialog), UC-07 (pembuka detail dari notifikasi);
- constitution **1.3.0**.

## Summary

Warga pelapor laporan utama menutup kejadian berstatus Pemadaman Selesai dari layar Detail Laporan (S9 = S15):
- Detail menampilkan Kotak Info permintaan konfirmasi dengan batas **waktu Pemadaman Selesai + 72 jam** dan tombol **Nyatakan pemadaman selesai**. Laporan ganda melihat teks "Menunggu konfirmasi pelapor utama …" tanpa tombol.
- Tombol membuka dialog (S15d) Batal / **Ya, api sudah padam**. Selama mengirim, dialog tetap terbuka dan Ya memuat. Setelah 200, dialog tertutup, seluruh detail dimuat ulang, lencana menjadi "Ditutup", dan Kotak Info Sukses tampil 4 detik (S15c). Bila muat ulang gagal: pesan 4a UC-05 tanpa Kotak Info Sukses (DT-1).
- **409** → Kotak Info Peringatan + muat ulang (gagal → 4a). **403** → Kotak Info Galat, tombol dan permintaan disembunyikan selama layar terbuka. Jaringan/batas waktu/5xx/lainnya → Kotak Info Galat, tampilan tetap, kirim ulang manual. **401** → \*a UC-02.
- Kejadian Ditutup tanpa Konfirmasi Selesai menampilkan "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari." setiap kali dibuka (S15t). Laporan Ditutup tidak punya tindakan apa pun.

**Pendekatan teknis:**
- Endpoint `POST /incidents/{id}/close` lewat `ApiClient.postIncidentClose()`; `GET /reports/{no}` diperluas dengan `incident_id` dan `konfirmasi_selesai` (R-04). Mock di `shared/api/mock/report-history.ts` dengan skenario BBT (R-12).
- Slice baru `features/close-report`: dialog `closeConfirmationDialog` (model + UI) dan teks UC-10. Dirangkai `pages/laporan-detail` (UI) dan `app/providers/history.ts` (layanan) (R-01, R-02).
- Orkestrasi di `ReportHistoryService` (diperluas: `requestClose()`, `confirmClose()`, `presentDetail()`, `presentClosure()`, `reloadDetail()`); tampilan di `reportDetailPage` (tujuh metode baru); `Incident.confirmationDeadline()`/`isAutoClosed()` dan entity `CloseConfirmation` di `entities/incident`.

## Technical Context

**Language/Version**: TypeScript (strict), Svelte 5 (runes), SvelteKit — sama dengan UC-01 – UC-09.

**Primary Dependencies**:
- `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `ssr = false`, `fallback: 'index.html'`), `@capacitor/core` + Android.
- **Tidak ada dependensi atau plugin baru.** Tidak ada framework UI atau pustaka *state* tambahan.

**Storage**: tidak ada. Keadaan hanya di `$state` modul; tanpa antrean penutupan (FR-005b) dan tanpa penanda 403 (FR-013).

**Testing**: Black Box Testing manual oleh peneliti di Android fisik (constitution), dipandu `quickstart.md`. Gerbang: `npm run check`, `npm run build`, dan grep aturan FSD. Tanpa unit test otomatis.

**Target Platform**: Android (Capacitor WebView); peramban untuk pengembangan dengan mock.

**Project Type**: aplikasi mobile SPA (satu proyek `src/`, FSD).

**Performance Goals**: 2 ketukan per penutupan (SC-001); umpan balik memuat tampil seketika saat Ya ditekan.

**Constraints**: batas waktu permintaan 15 s (`REQUEST_TIMEOUT_MS` UC-01) → 6b; tepat satu POST per konfirmasi (SC-004); Kotak Info Sukses 4 s; teks UI persis spec; zona waktu tampilan `Asia/Jakarta` (WIB).

**Scale/Scope**: 1 endpoint baru + 2 field detail, 1 slice fitur baru, 6 kelas/antarmuka diperluas (`ReportDetailPage`, `ReportHistoryService`, `ApiClient`, `Incident`, `Report.fromDetail`, `ReportDetailData`), 2 kelas baru (`CloseConfirmationDialog`, `CloseConfirmation`); S15/S15c/S15t pada satu halaman.

## Constitution Check

*GATE: dicek sebelum Fase 0 dan diulang setelah Fase 1.*

| Prinsip / batasan | Status | Bukti |
|---|---|---|
| I. Satu UC, satu spesifikasi | Lolos | `specs/010-uc10-nyatakan-selesai/spec.md` |
| II. Spec dulu, tanpa perilaku tambahan | Lolos | Semua perilaku dari spec (10 jawaban clarify; FR-014 dicatat di spec sebelum plan diubah). Batal tetap aktif sesuai FR-005a. Mock, pemetaan galat (R-05), dan judul dialog (R-11, ditetapkan peneliti) bukan perilaku baru |
| III. ICONIX: robustness FIX, sequence/class sebelum kode, metode dari pesan | Lolos | PDR-UC-10 lolos (revisi label DT-1). Pengecekan skrip: 0 pesan tanpa metode. Satu revisi tipe balikan pada class DRAF (`reloadDetail(): Promise<boolean>`, R-06), tanpa pesan baru |
| IV. Peran dan kewenangan | Lolos | Rute `/riwayat/detail` hanya untuk Warga (penjaga peran UC-02); tombol hanya bila `resolved` dan laporan utama; kewenangan akhir di API (403) |
| V. Andal di jaringan lemah | Lolos | Gagal kirim → Kotak Info Galat + kirim ulang manual; status tidak berubah sampai API menerima; tanpa kirim otomatis |
| VI. Privasi dan keamanan | Lolos | HTTPS dan token lewat `ApiClient`; tidak ada log token/HP; tidak ada data baru di perangkat (penghitung mock hanya angka, mode mock saja) |
| VII. Antarmuka konsisten | Lolos | Teks di `config/messages.ts`; `Button` (Primer + Memuat; Teks pada dialog), `InfoBox` (info/sukses/peringatan/galat), pola Dialog design.md §7.12; token CSS saja |
| Stack: tanpa framework UI / state baru | Lolos | Tidak ada |
| Backend: logika di API; kode HTTP | Lolos | Penutupan otomatis 3 hari dan validasi transisi/kewenangan di API. `confirmationDeadline()` hanya menghitung **tampilan** batas (clarify T-01, R-03) dan tidak pernah mengubah status (FR-009). 401 → layar Masuk; 403 → sembunyikan tindakan; 409 → muat status terbaru; 422 → Kotak Info Galat (R-05) |
| Plugin Capacitor | Lolos | Tidak ada plugin baru |
| FSD | Lolos | Lihat "Pernyataan aturan lapisan FSD" |
| Mock API selama kontrak belum final | Lolos | `shared/api/mock/report-history.ts` (R-12); `contracts/` |

**Setelah Fase 1 (dicek ulang):** tetap lolos. Tidak ada perilaku baru; satu revisi tipe balikan di class DRAF (P-1).

## Project Structure

### Documentation (this feature)

```text
specs/010-uc10-nyatakan-selesai/
├── spec.md
├── robustness.puml, robustness-notes.md      # FIX (PDR-UC-10; revisi label DT-1)
├── sequence-UC-10.puml, class-UC-10.puml     # FIX (CDR-UC-10)
├── design-notes.md
├── plan.md                                   # berkas ini
├── research.md                               # Fase 0
├── data-model.md                             # Fase 1
├── quickstart.md                             # Fase 1
├── contracts/post-incident-close.md          # Fase 1
├── contracts/get-report-detail-uc10.md       # Fase 1
└── tasks.md                                  # /speckit-tasks (belum dibuat)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── providers/history.ts                            # UBAH: ReportHistoryService(..., closeConfirmationDialog)
│   └── routes/(warga)/riwayat/detail/+page.svelte      # UBAH: onRequestClose, onConfirmClose
├── pages/laporan-detail/
│   ├── config/messages.ts                              # UBAH: CLOSED_NOTICE_MS
│   ├── model/report-detail-page.svelte.ts              # UBAH: 7 metode show*/hide* + field closure, autoClosed, notice
│   └── ui/ReportDetailPage.svelte                      # UBAH: Kotak Info UC-10, tombol, dialog; onDestroy → hideClosedNotice
├── features/close-report/                              # BARU
│   ├── index.ts
│   ├── config/messages.ts
│   ├── model/close-confirmation-dialog.svelte.ts
│   └── ui/CloseConfirmationDialog.svelte
├── features/filter-reports/
│   ├── model/report-history-pages.ts                   # UBAH: ReportDetailPageView + 7 metode; antarmuka CloseConfirmationDialog
│   ├── model/report-history-service.ts                 # UBAH: requestClose, confirmClose, presentDetail, presentClosure, reloadDetail, currentReport, closing
│   └── index.ts                                        # UBAH: ekspor tipe CloseConfirmationDialog
├── entities/incident/
│   ├── model/close-confirmation.ts                     # BARU
│   ├── model/incident.ts                               # UBAH: closeConfirmation, confirmationDeadline(), isAutoClosed()
│   ├── index.ts                                        # UBAH: ekspor CloseConfirmation
│   └── @x/report.ts                                    # UBAH: ekspor CloseConfirmation
├── entities/report/model/report.ts                     # UBAH: fromDetail() mengisi id dan closeConfirmation
└── shared/api/
    ├── types.ts                                        # UBAH: ReportDetailData.incidentId, hasCloseConfirmation
    ├── client.ts                                       # UBAH: postIncidentClose(); getReportDetail() membaca dua field baru
    ├── mock/report-history.ts                          # UBAH: incident_id, konfirmasi_selesai, data contoh UC-10, mockIncidentClose, closedIncidents, skenario
    └── mock/index.ts                                   # UBAH: rute POST /incidents/{id}/close
```

**Structure Decision**: satu proyek SvelteKit `src/` dengan FSD seperti UC-01 – UC-09. UC-10 menambah satu slice fitur dan memperluas slice yang sudah ada; tidak ada rute atau halaman baru (S15/S15c/S15t = halaman Detail Laporan, design D-2).

### Berkas per slice dan isinya

| Lapisan / slice | Berkas | Dibuat / diubah | Isi |
|---|---|---|---|
| `shared/api` | `types.ts` | diubah | `ReportDetailData.incidentId: string`, `hasCloseConfirmation: boolean` (data-model §2) |
| | `client.ts` | diubah | `getReportDetail()`: baca `incident_id` (tidak ada → `''`) dan `konfirmasi_selesai` (`hasCloseConfirmation = konfirmasi_selesai !== false`); tanpa aturan wajib baru (longgar, FR-014, R-04). `postIncidentClose(incidentId)`: `request('POST', '/incidents/{id}/close')`, balikan diabaikan (R-05) |
| | `mock/report-history.ts` | diubah | `incident_id`/`konfirmasi_selesai` di `MockDetail`; data contoh LA-0115 – LA-0121 (R-12); `closedIncidents`, `failNextDetail`, `mockIncidentClose()`, skenario `localStorage["mock-selesai"]`, penghitung `mock-selesai-hitung`; `mockMyReports`/`mockReportDetail` menerapkan `closedIncidents` |
| | `mock/index.ts` | diubah | rute `POST` berakhiran `/close` sebelum rute `/incidents/` lain |
| `entities/incident` | `model/close-confirmation.ts` | dibuat | `class CloseConfirmation {}` «entity» |
| | `model/incident.ts` | diubah | parameter konstruktor ke-10 `closeConfirmation`; `confirmationDeadline()`, `isAutoClosed()`; konstanta `CONFIRMATION_WINDOW_MS` |
| | `index.ts`, `@x/report.ts` | diubah | ekspor bernama `CloseConfirmation` |
| `entities/report` | `model/report.ts` | diubah | `fromDetail()`: `new CloseConfirmation()` bila `hasCloseConfirmation`; `Incident` dengan `id = incidentId` dan `closeConfirmation` |
| `features/close-report` | `model/close-confirmation-dialog.svelte.ts` | dibuat | `closeConfirmationDialogState` (`open`, `submitting`); `closeConfirmationDialog` «boundary» `open()`, `close()`, `showSubmitting()` |
| | `ui/CloseConfirmationDialog.svelte` | dibuat | DS Mobile/Dialog (§7.12): judul + isi; Batal (Teks, **tetap aktif** saat `submitting`, R-08) → `closeConfirmationDialog.close()`; Ya (Primer, `loading = submitting`) → prop `onConfirm()` (dialog **tidak** ditutup sendiri, design D-4); `onDestroy` → `close()` |
| | `config/messages.ts` | dibuat | label tombol, judul/isi dialog, label Ya/Batal, dua teks permintaan (fungsi bertanggal), teks ditutup otomatis, empat teks Kotak Info hasil — persis spec |
| | `index.ts` | dibuat | ekspor bernama: `closeConfirmationDialog`, `CloseConfirmationDialogView` (komponen), konstanta pesan |
| `features/filter-reports` | `model/report-history-pages.ts` | diubah | `ReportDetailPageView` + `showConfirmationRequest`, `showAutoClosed`, `showClosed`, `hideClosedNotice`, `showAlreadyClosed`, `showNotAuthorized`, `showCloseFailed`; antarmuka struktural `CloseConfirmationDialog` (`open`, `close`, `showSubmitting`) |
| | `model/report-history-service.ts` | diubah | konstruktor + `closeDialog`; `currentReport`, `closing`; `requestClose()`, `confirmClose()`, `presentDetail()`, `presentClosure()`, `reloadDetail()`; `openDetail()` memanggil `presentDetail()` sebagai ganti `showDetail()` + 5a/5b + titik 5c (design D-9) |
| | `index.ts` | diubah | `export type { CloseConfirmationDialog }` |
| `pages/laporan-detail` | `model/report-detail-page.svelte.ts` | diubah | field `closure`, `autoClosed`, `notice`; tujuh metode; pengatur waktu 4 s; `showLoading`/`showDetail` mengosongkan field UC-10 (data-model §3) |
| | `config/messages.ts` | diubah | `CLOSED_NOTICE_MS = 4000` |
| | `ui/ReportDetailPage.svelte` | diubah | prop `onRequestClose`, `onConfirmClose`; Kotak Info UC-10 di bawah lencana/nomor (sebelum Kotak Info 5a/5b); tombol Primer lebar penuh di dalam bagian permintaan; `CloseConfirmationDialogView`; `onDestroy` → `reportDetailPage.hideClosedNotice()` |
| `app` | `providers/history.ts` | diubah | `new ReportHistoryService({ … }, apiClient, draftRepository, ownerProvider, closeConfirmationDialog)` |
| | `routes/(warga)/riwayat/detail/+page.svelte` | diubah | meneruskan `reportHistoryService.requestClose()` / `confirmClose()`; tanpa logika |

`app/providers/notification.ts` (UC-07) **tidak berubah**: ia memakai instans `reportHistoryService` yang sama, jadi detail dari notifikasi otomatis mendapat bagian UC-10 (design P-6 terjawab).

## Tabel pemetaan kelas/metode → slice/segmen/berkas

| Kelas (class-UC-10) | Anggota | Slice / segmen | Berkas |
|---|---|---|---|
| `CloseConfirmationDialog` «boundary» | `open(): void` | `features/close-report` / `model` | `model/close-confirmation-dialog.svelte.ts` (`closeConfirmationDialog.open`) |
| | `close(): void` | `features/close-report` / `model` + `ui` | idem; dipanggil `ui/CloseConfirmationDialog.svelte` (Batal) |
| | `showSubmitting(): void` | `features/close-report` / `model` | idem |
| | (antarmuka struktural untuk injeksi) | `features/filter-reports` / `model` | `model/report-history-pages.ts` (`interface CloseConfirmationDialog`) |
| `ReportDetailPage` «boundary» | `showDetail(report)`, `showLoadFailed()` | `pages/laporan-detail` / `model` | `model/report-detail-page.svelte.ts` (UC-05; `showDetail` mengosongkan field UC-10) |
| | `showConfirmationRequest(deadline: Date \| null, canClose: boolean): void` | idem | idem |
| | `showAutoClosed(): void` | idem | idem |
| | `showClosed(): void` | idem | idem |
| | `hideClosedNotice(): void` | idem | idem; dipanggil juga `ui/ReportDetailPage.svelte` (`onDestroy`) |
| | `showAlreadyClosed(): void` | idem | idem |
| | `showNotAuthorized(): void` | idem | idem |
| | `showCloseFailed(): void` | idem | idem |
| | (tampilan S15/S15c/S15t) | `pages/laporan-detail` / `ui` | `ui/ReportDetailPage.svelte` |
| `ApiClient` «boundary» | `getReportDetail(reportNumber)` | `shared/api` | `client.ts` (UC-05; dua field baru) |
| | `postIncidentClose(incidentId: string): Promise<void>` | `shared/api` | `client.ts`; mock `mock/report-history.ts`, `mock/index.ts` |
| `CitizenHomePage` «boundary» | (tombol LAPOR) | `pages/beranda-warga` | dipakai ulang tanpa perubahan |
| `ReportHistoryService` «control» | `openDetail(reportNumber)` | `features/filter-reports` / `model` | `model/report-history-service.ts` (UC-05; kini memanggil `presentDetail`) |
| | `- currentReport: Report \| null`, `- closing: boolean` | idem | idem |
| | `ReportHistoryService(pages, api, drafts, ownerProvider, closeDialog)` | idem; instans di `app/providers` | idem; `app/providers/history.ts` |
| | `requestClose(): void` | idem | idem |
| | `confirmClose(): Promise<void>` | idem | idem |
| | `- presentDetail(report: Report): void` | idem | idem |
| | `- presentClosure(report: Report): void` | idem | idem |
| | `- reloadDetail(): Promise<boolean>` | idem | idem (revisi tipe balikan, R-06) |
| `ReportService` «control» | `startReport()` | `features/submit-report` (UC-03) | dipakai ulang tanpa perubahan |
| `AuthService` «control» | `handleSessionExpired()` | `app/providers/auth.ts` (UC-02) | dipakai ulang tanpa perubahan |
| `Report` «entity» | `fromDetail()`, `status()`, `isDuplicate()` | `entities/report` / `model` | `model/report.ts` (`fromDetail` diubah) |
| `Incident` «entity» | `closeConfirmation`, konstruktor (+ `closeConfirmation?`) | `entities/incident` / `model` | `model/incident.ts` |
| | `confirmationDeadline(): Date \| null` | idem | idem |
| | `isAutoClosed(): boolean` | idem | idem |
| `CloseConfirmation` «entity» | `CloseConfirmation()` | `entities/incident` / `model` | `model/close-confirmation.ts` |
| `ReportDetailData` «utility» | `incidentId`, `hasCloseConfirmation` | `shared/api` | `types.ts` |
| `StatusHistory`, `IncidentStatus`, `ReportHistoryPages`, `ApiError`, `NetworkError` | — | `entities/incident`, `features/filter-reports`, `shared/api` | dipakai ulang tanpa perubahan |

Komponen UI pendukung (bukan kelas di class diagram): `CloseConfirmationDialog.svelte` (tampilan boundary `CloseConfirmationDialog`). Tidak ada metode publik di luar tabel ini.

### Urutan panggilan (sama dengan `sequence-UC-10.puml`)

1. **Prasyarat / langkah 1 (`openDetail()`):** `open()` → `showLoading()` → `api.getReportDetail(no)` → `Report.fromDetail(data)` (`new StatusHistory` …, opt `new CloseConfirmation()`, `new Incident(…, id, …, closeConfirmation)`) → `presentDetail(report)`.
2. **`presentDetail(report)`:** `currentReport = report` → `page.showDetail(report)` → 5a/5b UC-05 (`showRejection`, `showMainReport`) → `presentClosure(report)`.
3. **Langkah 2 (`presentClosure`):** `report.status()`; `resolved` → `incident.confirmationDeadline()` → bila `null` atau `incident.id = ''`: tanpa pesan (FR-014) → selain itu `report.isDuplicate()` → `page.showConfirmationRequest(deadline, !duplicate)`; `closed` → `incident.isAutoClosed()` → bila `true` `page.showAutoClosed()`; lainnya → tanpa pesan.
4. **Langkah 3–4:** tombol → `onRequestClose` → `requestClose()` (keluar bila `closing` atau `currentReport` bukan `resolved`) → `closeDialog.open()`. **5a:** Batal → `closeConfirmationDialog.close()` saja.
5. **Langkah 5–6:** Ya → `onConfirm` → `confirmClose()`: keluar bila `closing`; `closing = true` → `closeDialog.showSubmitting()` → `api.postIncidentClose(incident.id)`.
6. **Langkah 7 (2xx):** `closeDialog.close()` → `reloadDetail()`; `true` → `page.showClosed()` (→ `hideClosedNotice()` setelah 4 s); `false` → (sudah `showLoadFailed()` atau 401).
7. **6a (409):** `closeDialog.close()` → `reloadDetail()`; `true` → `page.showAlreadyClosed()`.
8. **6c (403):** `closeDialog.close()` → `page.showNotAuthorized()`. **6b (lainnya):** `closeDialog.close()` → `page.showCloseFailed()`. **401:** `closeDialog.close()` saja (handler UC-02 sudah berjalan di `ApiClient`).
9. `finally`: `closing = false`.
10. **`reloadDetail()`:** `api.getReportDetail(currentReport.reportNumber)` (tanpa `showLoading`) → `Report.fromDetail()` → `presentDetail()` → `true`; 401 → `false`; galat lain → `page.showLoadFailed()` → `false`.
11. **\*b:** tombol LAPOR Beranda → `ReportService.startReport()` (UC-03, tanpa perubahan).

## Komponen dipakai ulang

| Komponen / kelas | Asal | Dipakai untuk |
|---|---|---|
| `Button` (`shared/ui`) | UC-01 | tombol Nyatakan pemadaman selesai (Primer), Ya (Primer, `loading`) dan Batal (Teks, selalu aktif) pada dialog |
| `InfoBox` (`shared/ui`) | UC-03 | Kotak Info permintaan dan ditutup otomatis (`info`), Sukses, Peringatan (409), Galat (403, gagal kirim) |
| Pola `StatusChangeDialog` / `LogoutDialog` | UC-09 / UC-04 | struktur dialog `open/close` + `onConfirm`, gaya redup/kotak (design.md §7.12), `onDestroy → close()` |
| `formatReportDateTime` (`shared/lib`) | UC-04/UC-05 | tanggal-jam batas "20 Nov 2026 · 10.02 WIB" |
| `StatusBadge`, `StatusTimeline` | UC-05 | lencana "Ditutup" dan linimasa dari data muat ulang |
| `ReportDetailPage`, `ReportHistoryService`, `detailView`, pesan 4a + Coba Lagi | UC-05 | halaman S15/S15c/S15t, orkestrasi, 6a/DT-1 |
| `ApiClient.request()`, handler 401, `ApiError`, `NetworkError` | UC-01/UC-02 | POST dan pemetaan galat |
| Pola skenario mock `localStorage` | UC-05/UC-09 | `mock-selesai` |

## Pernyataan aturan lapisan FSD

Tidak ada impor yang melanggar aturan lapisan. Impor baru/berubah:

| Dari | Ke | Arah |
|---|---|---|
| `app/providers/history.ts` | `#features/close-report` (`closeConfirmationDialog`), `#features/filter-reports` | app → features ✓ |
| `app/routes/(warga)/riwayat/detail/+page.svelte` | `#pages/laporan-detail`, `app/providers` | app → pages ✓ (rute hanya merangkai) |
| `pages/laporan-detail/ui/ReportDetailPage.svelte` | `#features/close-report` (`CloseConfirmationDialogView`, pesan), `#entities/incident`, `#shared/ui`, `#shared/lib` | pages → features/entities/shared ✓ |
| `pages/laporan-detail/model/report-detail-page.svelte.ts` | `#entities/report` (tipe), `#shared/api` (tipe) | pages → entities/shared ✓ |
| `features/filter-reports/model/*` | `#entities/report`, `#entities/incident` (tipe bila perlu), `#shared/api` | features → entities/shared ✓; **tidak** mengimpor `features/close-report` (antarmuka struktural, R-01) |
| `features/close-report/*` | `#shared/ui` (`Button`) | features → shared ✓ |
| `entities/report/model/report.ts` | `#entities/incident/@x/report` (`CloseConfirmation`) | rujukan antar-entity lewat `@x` ✓ |
| `entities/incident/model/*` | `#shared/api` | entities → shared ✓ |
| `shared/api/*` | — | ✓ |

- Dialog tidak mengimpor `pages` atau layanan: Ya memanggil prop `onConfirm` (R-02).
- Antar-slice hanya lewat `index.ts` dengan ekspor bernama (tanpa `export *`).
- Diverifikasi saat implementasi dengan grep di `quickstart.md` § Gerbang.

## Temuan plan untuk CDR

| Kode | Temuan | Dampak diagram |
|---|---|---|
| P-1 | `reloadDetail()` mengembalikan `Promise<boolean>` agar cabang berhasil/gagal di sequence dapat diikuti (R-06). | **Direvisi:** `class-UC-10.puml` dan `docs/model/class-model.puml` (DRAF); tanpa pesan baru di sequence |
| P-2 | Judul dialog "Nyatakan pemadaman selesai?" dan isi "Laporan akan ditutup dan tidak dapat dibuka kembali." **ditetapkan final** oleh peneliti (2026-12-02); Figma S15/S15d/S15c/S15t disesuaikan belakangan oleh peneliti (PDR E-3a). | Tidak ada |
| P-3 | Kontrak `incident_id`, `konfirmasi_selesai`, `resolved_at`, dan `POST /incidents/{id}/close` (403/409/422) masih usulan (R-03 – R-05). Bila tim web memilih bentuk lain sebelum implementasi, hanya `shared/api` yang berubah. | Tidak ada sekarang |
| P-4 | `openDetail()` UC-05 kini memanggil `presentDetail()` (design D-9); placeholder 5c dihapus. Urutan UC-05 (`showDetail` → 5a → 5b) tetap; BBT UC-05 US6 diuji ulang bersama BBT UC-10 (SC-006). | Tidak ada; dicatat di design-notes §6 |
| P-6 | Keputusan peneliti 2026-12-02: data detail API tidak lengkap → tanpa bagian UC-10 (FR-014, R-03/R-04); Batal tetap aktif selama mengirim (R-08); BBT memakai tabel pemetaan nomor (quickstart). | **Direvisi:** catatan `presentClosure` di `sequence-UC-10.puml` (DRAF); tanpa pesan atau metode baru |
| P-5 | Antarmuka struktural `CloseConfirmationDialog` di `features/filter-reports` dan objek `closeConfirmationDialog` di `features/close-report` mewujudkan satu kelas diagram (R-01). | Tidak ada |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.
