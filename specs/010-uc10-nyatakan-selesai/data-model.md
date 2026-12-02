# Data Model · UC-10 Menyatakan pemadaman selesai

> Fase 1 `/speckit-plan` (2026-12-02). Sumber: `class-UC-10.puml`, `design-notes.md` D-1 – D-15, `contracts/`, `research.md`. Tidak ada penyimpanan di perangkat (FR-005b tanpa antrean; FR-013 tanpa penanda).

## 1. Entity

### `Incident` (diperluas, `entities/incident/model/incident.ts`)

| Anggota | Tipe | Keterangan |
|---|---|---|
| `closeConfirmation` | `CloseConfirmation \| null` (readonly) | **Baru.** Parameter konstruktor opsional ke-10 (setelah `mainReport`); bawaan `null`. Pemanggilan UC-03/UC-05/UC-08/UC-09 tetap sah. |
| `confirmationDeadline()` | `Date \| null` | **Baru.** `changedAt` entri `statusHistory` terakhir berstatus `resolved` + 72 jam (`CONFIRMATION_WINDOW_MS = 72 × 3.600.000`); tanpa entri → `null` (research R-03). Hanya tampilan; tidak menutup apa pun (FR-009). |
| `isAutoClosed()` | `boolean` | **Baru.** `status === closed && closeConfirmation === null` (clarify jawaban ke-6). |
| `id`, `status`, `mainReportNumber`, `statusHistory`, `timeline()` | — | Dipakai ulang. `id` kini juga diisi `Report.fromDetail()` dari `incidentId`. |

### `CloseConfirmation` (baru, `entities/incident/model/close-confirmation.ts`)

Kelas tanpa atribut (clarify jawaban ke-6). Keberadaannya pada `Incident` = Kejadian ditutup oleh Warga. Diekspor lewat `entities/incident/index.ts` dan `@x/report.ts`.

### `Report` (dipakai ulang, `entities/report/model/report.ts`)

| Anggota | Perubahan |
|---|---|
| `fromDetail(data)` | Membuat `new CloseConfirmation()` bila `data.hasCloseConfirmation`, lalu `new Incident(status, mainReportNumber, rejectionReason, adminNote, policeOfficer, statusHistory, data.incidentId, null, null, closeConfirmation)`. Urutan = sequence langkah 1. |
| `status()`, `isDuplicate()` | Tanpa perubahan. `canClose = !report.isDuplicate()` (design D-8). |

**Aturan tampil bagian UC-10** (`presentClosure`, design D-9):

| `status()` | Kondisi | Pesan ke halaman | Tampilan |
|---|---|---|---|
| `resolved` | `deadline = null` atau `incident.id = ''` | — | tanpa bagian UC-10 (FR-014) |
| `resolved` | `!isDuplicate()` | `showConfirmationRequest(deadline, true)` | Kotak Info permintaan (laporan utama) + tombol (S15) |
| `resolved` | `isDuplicate()` | `showConfirmationRequest(deadline, false)` | Kotak Info "Menunggu konfirmasi pelapor utama …", tanpa tombol |
| `closed` | `isAutoClosed()` (API menyatakan `konfirmasi_selesai: false`) | `showAutoClosed()` | Kotak Info ditutup otomatis (S15t) |
| `closed` | ada Konfirmasi Selesai | — | lencana "Ditutup" saja (S15c) |
| lainnya | — | — | tanpa bagian UC-10 |

**Transisi yang dihasilkan aplikasi:** hanya permintaan `resolved → closed` (lewat API). Status tidak pernah diubah di perangkat; tampilan selalu dari data API (FR-009).

## 2. Data API

| Tipe | Arah | Bentuk |
|---|---|---|
| `ReportDetailData` (diperluas, `shared/api/types.ts`) | API → aplikasi | + `incidentId: string` (tidak ada → `''`), + `hasCloseConfirmation: boolean` (= `konfirmasi_selesai !== false`); longgar, FR-014; `contracts/get-report-detail-uc10.md` |
| permintaan `POST /incidents/{id}/close` | aplikasi → API | tanpa badan; `{id}` = `incidentId`; `contracts/post-incident-close.md` |
| balikan 2xx | API → aplikasi | diabaikan (`Promise<void>`, design D-5) |

## 3. Keadaan tampilan (tanpa salinan di perangkat)

### `detailView` (diperluas, `pages/laporan-detail/model/report-detail-page.svelte.ts`)

| Field baru | Tipe | Diisi oleh | Dikosongkan oleh |
|---|---|---|---|
| `closure` | `{ deadline: Date \| null; canClose: boolean } \| null` | `showConfirmationRequest(deadline, canClose)` | `showLoading()`, `showDetail()`, `showNotAuthorized()` |
| `autoClosed` | `boolean` | `showAutoClosed()` | `showLoading()`, `showDetail()` |
| `notice` | `'closed' \| 'alreadyClosed' \| 'notAuthorized' \| 'closeFailed' \| null` | `showClosed()`, `showAlreadyClosed()`, `showNotAuthorized()`, `showCloseFailed()` | `showLoading()`, `showDetail()`, `hideClosedNotice()` (hanya `'closed'`) |

Pengatur waktu modul (bukan state tampilan): `closedNoticeTimer` dari `showClosed()` (4 s, `CLOSED_NOTICE_MS`), dibatalkan `hideClosedNotice()` dan `showLoading()`.

Turunan tampilan (di UI):
- `closure && closure.canClose`: Kotak Info (`info`) "Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum {formatReportDateTime(deadline)}. Tanpa konfirmasi, laporan ditutup otomatis." + `Button` Primer **Nyatakan pemadaman selesai** → `onRequestClose()`.
- `closure && !closure.canClose`: Kotak Info (`info`) "Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai {…}. Tanpa konfirmasi, laporan ditutup otomatis.", tanpa tombol.
- `autoClosed`: Kotak Info (`info`) "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari."
- `notice = 'closed'`: Kotak Info (`sukses`) "Laporan ditutup. Terima kasih atas konfirmasi Anda."
- `notice = 'alreadyClosed'`: Kotak Info (`peringatan`) "Laporan ini sudah ditutup. Status terbaru ditampilkan."
- `notice = 'notAuthorized'`: Kotak Info (`galat`) "Anda tidak berwenang menutup laporan ini."
- `notice = 'closeFailed'`: Kotak Info (`galat`) "Laporan belum ditutup. Periksa jaringan lalu coba lagi."
- Pesan 4a (`mode = 'failed'`) dipakai ulang tanpa perubahan untuk 6a dan DT-1.

**Transisi keadaan (S15 → S15d → S15c / S15t):**

```text
showLoading ─► detail(resolved, closure{canClose}) ─tombol─► dialog ─Batal─► detail (tanpa perubahan)
                                                              └─Ya─► dialog(submitting)
dialog(submitting) ─200─► (dialog tutup, reload) ─► detail(closed, notice=closed) ─4 s / tinggalkan─► detail(closed)
                                              └─gagal─► failed (4a, tanpa notice) ─Coba Lagi─► detail(closed)
                   ─409─► (dialog tutup, reload) ─► detail(status terbaru, notice=alreadyClosed[, autoClosed]) | failed (4a)
                   ─403─► (dialog tutup) detail(closure=null, notice=notAuthorized)
                   ─galat─► (dialog tutup) detail(closure tetap, notice=closeFailed)
                   ─401─► (dialog tutup) layar Masuk (UC-02)
buka detail closed tanpa Konfirmasi Selesai ─► detail(closed, autoClosed)   (S15t, setiap kali dibuka)
```

### `closeConfirmationDialogState` (baru, `features/close-report/model/close-confirmation-dialog.svelte.ts`)

| Field | Tipe | Keterangan |
|---|---|---|
| `open` | `boolean` | `open()` → `true`; `close()` → `false` |
| `submitting` | `boolean` | `showSubmitting()` → `true` (Ya memuat; Batal tetap aktif, research R-08); `open()` dan `close()` → `false` |

### `ReportHistoryService` (atribut privat baru)

| Atribut | Tipe | Keterangan |
|---|---|---|
| `currentReport` | `Report \| null` | diisi `presentDetail()`; dipakai `requestClose()`, `confirmClose()`, `reloadDetail()` |
| `closing` | `boolean` | penjaga satu permintaan (FR-005a, D-10); direset di `finally` |
| `closeDialog` | `CloseConfirmationDialog` | parameter konstruktor ke-5 (antarmuka struktural, research R-01) |

## 4. Mock (memori saja, research R-12)

| Data | Tipe | Keterangan |
|---|---|---|
| `closedIncidents` | `Map<string, { closedAt: number; confirmed: boolean }>` | kejadian yang ditutup lewat mock; diterapkan ke `GET /reports/mine` dan `GET /reports/{no}` untuk semua laporan dengan `incident_id` itu; hilang saat aplikasi dimuat ulang |
| `failNextDetail` | `boolean` | skenario `409-gagal` / `muat-ulang-gagal`: GET detail berikutnya `500` sekali |
| `localStorage["mock-selesai-hitung"]` | angka | jumlah permintaan penutupan yang diterima mock (untuk SC-004) |
