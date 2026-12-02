# Data Model · UC-09 Memperbarui status penanganan

> Fase 1 `/speckit-plan` (2026-12-02). Sumber: `class-UC-09.puml`, `design-notes.md` D-2 – D-11, `contracts/patch-incident-status.md`. Tidak ada entity baru dan tidak ada penyimpanan di perangkat (clarify T-05, T-06).

## 1. Entity

### `Incident` (diperluas, `entities/incident/model/incident.ts`)

| Anggota | Tipe | Keterangan |
|---|---|---|
| `nextOfficerStatus()` | `IncidentStatus \| null` | **Baru (UC-09).** Tahap berikutnya yang diubah Petugas Polres (BR-05, BR-06). Tabel di bawah. Tidak memvalidasi kewenangan atau transisi di server (NFR-02). |
| `id`, `status`, `statusHistory`, `fromDetail()` | — | Dipakai ulang (UC-05/UC-08). |

| `status` saat ini | `nextOfficerStatus()` | Tombol (FR-001) |
|---|---|---|
| `assigned` | `in_progress` | "Tiba di lokasi · mulai pemadaman" |
| `in_progress` | `resolved` | "Pemadaman selesai" |
| `received`, `verified`, `resolved`, `closed`, `rejected` | `null` | tidak ada (FR-002) |

**Transisi yang dihasilkan aplikasi:** hanya `assigned → in_progress` dan `in_progress → resolved` (pascakondisi: maju satu tahap). Transisi lain terjadi di luar aplikasi dan tampil lewat 409 (2a/5a).

## 2. Data API

| Tipe | Arah | Bentuk |
|---|---|---|
| permintaan PATCH | aplikasi → API | `{ status: "in_progress" \| "resolved" }` |
| `IncidentDetailData` | API → aplikasi | dipakai ulang dari UC-08 (`shared/api/types.ts`); balikan 200 PATCH dan GET detail diurai fungsi modul yang sama (research R-01) |

## 3. Keadaan tampilan (tanpa salinan di perangkat)

### `incidentDetailView` (diperluas, `pages/kejadian-detail/model/incident-detail-page.svelte.ts`)

| Field baru | Tipe | Diisi oleh | Dikosongkan oleh |
|---|---|---|---|
| `statusAction` | `IncidentStatus \| null` | `showStatusAction(next)` | `showLoading()`, `showNotAuthorized()` |
| `officerView` | `boolean` | `showStatusAction()` (= tampilan Petugas Polres; syarat Kotak Info "Menunggu konfirmasi pelapor." bila `incident.status = resolved`, FR-005a) | `showLoading()` |
| `submitting` | `boolean` | `showSubmitting()` | `showStatusUpdated()`, `showStatusChanged()`, `showNotAuthorized()`, `showSendFailed()`, `showLoadFailed()`, `showLoading()` |
| `notice` | `'updated' \| 'changed' \| 'notAuthorized' \| 'sendFailed' \| null` | metode hasil di atas | `showSubmitting()`, `showLoading()` |

Turunan tampilan (di UI, bukan state):
- Kotak Info Sukses `notice = 'updated'`: "Status diperbarui menjadi {STATUS_LABELS[incident.status]}."
- Kotak Info Peringatan `notice = 'changed'`: "Status kejadian sudah berubah. Status terbaru ditampilkan."
- Kotak Info Galat `notice = 'notAuthorized'`: "Anda tidak berwenang mengubah status kejadian ini."
- Kotak Info Galat `notice = 'sendFailed'`: "Status belum terkirim. Periksa jaringan lalu coba lagi."
- Kotak Info "Menunggu konfirmasi pelapor." bila `officerView && incident.status = resolved`.
- `StatusActionButton` dirender bila `statusAction !== null`; `loading = submitting`.

**Transisi keadaan tampilan (P2 → P3 → P4, P3e):**

```text
showLoading ─► detail(P2, statusAction=in_progress) ─tombol─► dialog ─Batal─► detail(P2)
                                                               └─Ya─► submitting
submitting ─200─► detail(P3, statusAction=resolved, notice=updated)
           ─409─► (reload) ─► detail(status terbaru, notice=changed) | failed (4d)
           ─403─► detail(statusAction=null, notice=notAuthorized)
           ─galat─► detail(statusAction tetap, notice=sendFailed)
P3 ─tombol─► dialog ─Ya─► submitting ─200─► detail(P4, statusAction=null, notice=updated, "Menunggu konfirmasi pelapor.")
```

### `statusChangeDialogState` (baru, `features/update-incident-status/model/status-change-dialog.svelte.ts`)

| Field | Tipe | Keterangan |
|---|---|---|
| `open` | `boolean` | `open(nextStatus)` → `true`; `close()` → `false` |
| `nextStatus` | `IncidentStatus \| null` | memilih teks dialog: `in_progress` → langkah 1, `resolved` → langkah 4 |

### `IncidentDetailService` (atribut privat)

| Atribut | Tipe | Keterangan |
|---|---|---|
| `incident` | `Incident \| null` | UC-08; diganti hasil `Incident.fromDetail()` sesudah PATCH 200 dan reload 409 |
| `submitting` | `boolean` | **Baru.** Penjaga satu permintaan (FR-008a, D-8) |

## 4. Mock (memori saja, research R-08)

| Data | Tipe | Keterangan |
|---|---|---|
| `statusOverride` | `Map<string, { status; history: { status; waktu }[] }>` | status dan riwayat tambahan per `incident_id` sesudah PATCH; dibaca `mockAssignments` dan `mockIncidentDetail`; hilang saat aplikasi dimuat ulang |
