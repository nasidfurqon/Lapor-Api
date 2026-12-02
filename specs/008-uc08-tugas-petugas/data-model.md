# Data Model · UC-08 Melihat kejadian yang ditugaskan

> Fase 1 `/speckit-plan` (2026-12-02). Turunan `class-UC-08.puml` (DRAF, revisi P-1). Nama kelas/atribut sama persis dengan diagram; lokasi berkas di `plan.md` "Tabel pemetaan".

## Entity

### `Incident` (diperluas; domain: Kejadian) — `entities/incident/model/incident.ts`

| Atribut | Tipe | Sumber | Catatan |
|---|---|---|---|
| `status` | `IncidentStatus` | ada (UC-03) | label `STATUS_LABELS` (§2.3) |
| `mainReportNumber` | `string` | ada | `LA-xxxx` di kartu dan detail |
| `statusHistory` | `StatusHistory[]` | ada (UC-05) | terlama dahulu; `timeline()` UC-05 |
| `id` | `string` | **baru** | `incident_id` API; `''` untuk pemanggilan UC-03/UC-05 |
| `priority` | `Priority \| null` | **baru** | `null` = belum ditetapkan → lencana tidak tampil (FR-003b) |
| `mainReport` | `Report \| null` | **baru** | laporan utama; hanya diisi `fromDetail()` |

Konstruktor: tiga parameter opsional di akhir `(…, statusHistory?, id?, priority?, mainReport?)`; pemanggilan lama tetap sah.

| Metode | Pesan | Isi |
|---|---|---|
| `{static} fromTask(data: TaskData): Incident` | `TI -> I : Incident.fromTask(data)` | `new Incident(data.status, data.mainReportNumber, null, null, null, [], data.incidentId, data.priority)` |
| `{static} fromDetail(data: IncidentDetailData): Incident` | `IDS -> I : Incident.fromDetail(data)` | riwayat → `StatusHistory`; `Report.fromIncidentDetail(data)` → `mainReport` |
| `timeline()` | (UC-05, dipakai di `showDetail`) | tidak berubah |

### `Report` (diperluas; domain: Laporan) — `entities/report/model/report.ts`

| Metode | Pesan | Isi |
|---|---|---|
| `{static} fromIncidentDetail(data: IncidentDetailData): Report` | `I -> R : Report.fromIncidentDetail(data)` | `#createFromApi(reportedAt, photoUrls)`; `setLocation(new GeoLocation(latitude, longitude, accuracyM))`; `setDescription(description)`; nomor dan kejadian tidak diisi (R-08) |

### `Priority` (enum baru; domain: Prioritas) — `shared/api/types.ts`, diekspor ulang `entities/incident`

| Nilai | Label (`PRIORITY_LABELS`) | Token |
|---|---|---|
| `emergency` | Darurat (+ ikon segitiga) | `--prioritas-darurat-latar`, `--prioritas-darurat-teks` |
| `nonEmergency` | Tidak Darurat | `--prioritas-biasa-latar`, `--prioritas-biasa-teks` |

Dipakai ulang tanpa perubahan: `GeoLocation`, `StatusHistory`, `IncidentStatus`, `UserRole`.

## Utility

### `TaskItem` — `entities/assignment/model/task-item.ts`

| Anggota | Tipe | Catatan |
|---|---|---|
| `incident` | `Incident` | dari `Incident.fromTask(data)` |
| `assignedAt` | `Date` | waktu ditugaskan paling awal (penugasan atau disposisi, T-13); "Ditugaskan {waktu}" dan urutan |
| `{static} fromData(data: TaskData): TaskItem` | — | `TLS -> TI : TaskItem.fromData(data)` |

### `TaskData` — `shared/api/types.ts`

`incidentId: string`, `mainReportNumber: string`, `status: IncidentStatus`, `priority: Priority | null`, `assignedAt: Date` (kontrak `contracts/get-assignments.md`).

### `IncidentDetailData` — `shared/api/types.ts`

`id`, `mainReportNumber`, `status`, `priority: Priority | null`, `photoUrls: string[]` (≥ 1), `reportedAt: Date`, `latitude`, `longitude`, `accuracyM: number`, `description: string` (boleh kosong, ≤ 300), `statusHistory: StatusHistoryData[]` (≥ 1), `assignmentWithdrawn: boolean` (kontrak `contracts/get-incident-detail.md`). Tanpa nomor HP pelapor (NFR-09).

## Aturan dan keadaan

| Aturan | Di mana | Sumber |
|---|---|---|
| Semua kejadian yang pernah ditugaskan/didisposisikan tampil, apa pun statusnya | API; aplikasi tidak menyaring | FR-002, T-07 |
| Satu kartu per kejadian; `assignedAt` paling awal | API | FR-003c, T-13 |
| Urutan `assignedAt` terbaru di atas | `TaskListService.sortNewestFirst()` | FR-003a |
| Lencana prioritas tidak dirender bila `priority === null` | `TaskListPage.svelte`, `IncidentDetailPage.svelte` | FR-003b |
| P2t bila `assignmentWithdrawn` | `IncidentDetailService.openDetail()` → `showWithdrawn()` | FR-009, D-4 |
| Tanpa tombol ubah status/konfirmasi bagi siapa pun di UC-08 (P2 = P2i sampai UC-09) | `IncidentDetailPage.svelte` (slot kosong) | FR-007, FR-008, T-12 |
| Koordinat Buka peta = `incident.mainReport.location` | `IncidentDetailService.openMap()` | FR-006, T-09 |

**Keadaan tampilan** (`$state`, bukan kelas diagram):
- `taskListView` (`pages/tugas/model/task-list-page.svelte.ts`): `mode: 'loading' | 'tasks' | 'empty' | 'failed'`, `tasks: TaskItem[]`.
- `incidentDetailView` (`pages/kejadian-detail/model/incident-detail-page.svelte.ts`): `mode: 'loading' | 'detail' | 'failed'`, `incidentId: string | null`, `incident: Incident | null`, `timeline: TimelineStep[]`, `mapUnavailable: boolean`, `withdrawn: boolean`, `mapOpenFailed: boolean`.

Tidak ada transisi status di aplikasi (NFR-02); status hanya ditampilkan.
