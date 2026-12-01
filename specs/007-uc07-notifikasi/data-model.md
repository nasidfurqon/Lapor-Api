# Data Model · UC-07 Menerima notifikasi

> Fase 1 `/speckit-plan`. Sumber: `class-UC-07.puml` (DRAF, revisi plan P-2/P-3/P-4), *domain model* (Notifikasi: judul, isi, waktu, jenis peristiwa; Notifikasi–Kejadian, –Laporan, –Pengguna), kontrak di `contracts/`.

## Notification «entity» — `entities/notification/model/notification.ts`

Konsep domain *Notifikasi* (§0.4 `Notification`).

| Atribut | Tipe | Domain | Aturan |
|---|---|---|---|
| `id` | `string` | identitas | tidak kosong |
| `title` | `string` | judul | apa adanya dari API (T-01) |
| `body` | `string` | isi | apa adanya dari API (T-01) |
| `sentAt` | `Date` | waktu | dasar urutan terbaru di atas (FR-003a); tampil `17 Nov 2026 · 10.02 WIB` lewat `formatReportDateTime` (shared/lib) |
| `eventType` | `NotificationEventType` | jenis peristiwa | lima nilai di bawah |
| `incidentId` | `string` | Notifikasi 0..\* — 1 Kejadian | tujuan Petugas (UC-08) |
| `reportNumber` | `string \| null` | Notifikasi 0..\* — 0..1 Laporan | wajib untuk Warga (laporan terbaru Warga, T-10); `null` untuk Petugas |
| `recipientId` | `string` | Notifikasi 0..\* — 1 Pengguna | dibandingkan dengan `currentUserId()` untuk 3a (T-11) |

- Konstruktor menerima kedelapan atribut; `{static} fromData(data: NotificationData)` menyalin dari bentuk data API/push.
- Tidak ada status baca (T-04). Tidak ada perubahan keadaan; objek hanya-baca.

## NotificationEventType (enum) — `shared/api/types.ts`, diekspor ulang `entities/notification`

| Nilai | Kode API (`jenis`) | Peristiwa | Tujuan ketukan |
|---|---|---|---|
| `statusChanged` | `status_berubah` | 1a, termasuk permintaan konfirmasi Pemadaman Selesai | Warga → Detail Laporan `reportNumber` |
| `policeOfficerAssigned` | `penugasan_polres` | 1b | Petugas Polres → `openIncidentDetail` (P2; sementara Daftar Tugas) |
| `disposition` | `disposisi` | 1c | Petugas Instansi → `openIncidentDetail` (P2i; sementara Daftar Tugas) |
| `polsekPersonnelAssigned` | `penugasan_polsek` | 1c | Petugas Instansi → `openIncidentDetail` (P2i; sementara Daftar Tugas) |
| `assignmentWithdrawn` | `penarikan` | 1c | Petugas Instansi → `openAssignmentWithdrawn` (P2t; sementara Daftar Tugas) |

## NotificationData «utility» — `shared/api/types.ts`

Bentuk bersama hasil `GET /notifications` dan `data` muatan push: `id`, `title`, `body`, `sentAt: Date`, `eventType`, `incidentId`, `reportNumber: string | null`, `recipientId`. Pemetaan field API ada di `contracts/get-notifications.md`; dari push di `contracts/push-payload.md` (string → `Date`, `""` → `null`).

## Data lain

| Data | Letak | Isi | Umur |
|---|---|---|---|
| Penanda izin sudah diminta (`PermissionPromptStore`) | Preferences, kunci `notification_permission_asked` | `"1"` | per perangkat; tidak dihapus saat keluar (T-05) |
| Daftar notifikasi | memori (`$state` halaman) | `Notification[]` terakhir dari API | hilang saat layar ditutup; tidak disimpan di perangkat (T-02) |
| Token perangkat | tidak disimpan aplikasi | dikirim ke `POST /devices` | diminta ulang dari plugin setiap pendaftaran (T-06) |
| Sesi | `SecureStorage` (UC-02) | token, peran, `userId` | tidak berubah |

## Aturan tampilan daftar (`NotificationListService.load()`)

1. `isGranted()` → `showPermissionOff()` bila izin tidak `granted`, selain itu `hidePermissionOff()` (FR-009b; Kotak Info tetap ada pada 2a/2b).
2. `getNotifications()`:
   - galat selain 401 → `showLoadFailed()` (daftar lama dibuang, FR-003d);
   - 401 → tanpa tampilan (handler UC-02);
   - kosong → `showEmpty()` (FR-003c);
   - ada → `showNotifications(sortNewestFirst(…))`.

## Aturan tujuan ketukan (`PushNotificationService`)

`handleTap(data)`: `sessionRestored()` → `currentUserId()`:
- `null` → `pages.loginPage.open()` (3a);
- `≠ data.recipientId` → `session.openCurrentHome()` (3a);
- sama → `openTarget(Notification.fromData(data))`.

`openTarget(n)`: `currentRole()`:
- `citizen` → `pages.reportDetail.openDetail(n.reportNumber)`;
- `agencyOfficer` dan `n.eventType = assignmentWithdrawn` → `pages.incidentNavigation.openAssignmentWithdrawn(n.incidentId)`;
- `policeOfficer` / `agencyOfficer` lainnya → `pages.incidentNavigation.openIncidentDetail(n.incidentId)`.

Sampai UC-08 selesai, kedua metode `IncidentNavigation` membuka Daftar Tugas (DT-1).
