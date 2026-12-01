# Implementation Plan: UC-07 · Menerima notifikasi

**Status**: FIX (CDR-UC-07, 2026-12-01) | **Branch**: `nasidfurqon/notification` (folder fitur `specs/007-uc07-notifikasi`) | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**:
- `spec.md` (Clarifications 2026-12-01 sesi 1–4, 13 jawaban);
- `robustness.puml` (FIX, PDR-UC-07);
- `sequence-UC-07.puml` dan `class-UC-07.puml` (DRAF, batasan teknis; **direvisi di plan ini**, lihat P-2 – P-4), `design-notes.md`;
- batasan peneliti pada perintah `/speckit-plan`.

## Summary

Pengguna (Warga, Petugas Polres, Petugas Instansi) menerima notifikasi push dari API dan dapat membuka detail terkait. Bagiannya:
- **Izin:** diminta sekali per perangkat saat pertama tiba di beranda sesuai peran, didahului penjelasan + Lanjutkan.
- **Pendaftaran perangkat:** `POST /devices` setiap masuk dan setiap aplikasi dibuka, apa pun izinnya; gagal tanpa pesan.
- **Tampil di perangkat:** oleh sistem operasi lewat plugin, juga saat aplikasi di layar depan.
- **Daftar Notifikasi:** satu layar `/notifikasi` (S11 untuk Warga, P0 untuk Petugas) dari `GET /notifications`, terbaru di atas, dengan keadaan kosong (2a), gagal + Coba Lagi (2b), dan Kotak Info izin dimatikan (1d).
- **Ketukan:** Warga → Detail Laporan UC-05; Petugas → Daftar Tugas sampai UC-08 selesai (DT-1); tanpa sesi atau akun lain → layar Masuk / beranda akun itu (3a).
- **Navigasi bawah:** Warga [Beranda, Laporan, Notifikasi], Petugas [Tugas, Notifikasi].

**Pendekatan teknis:**
- Plugin `@capacitor/push-notifications` (R-01), dengan `presentationOptions` untuk tampilan layar depan (R-02).
- Tiga control di `features/push-notifications`; entity `Notification` di `entities/notification`; dialog izin sebagai widget; layar di `pages/notifikasi`.
- Adaptor perangkat `DeviceNotifications` dan `PermissionPromptStore` di `shared/lib`.
- Tujuan lintas fitur lewat antarmuka yang dirangkai di `app/providers/notification.ts` (`SessionAccess`, `ReportDetailOpener`, `IncidentNavigation`; P-4).

## Technical Context

**Language/Version**: TypeScript 5 (strict), Svelte 5 (runes), SvelteKit 2: sama dengan UC-01 – UC-06.

**Primary Dependencies**:
- `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `ssr = false`, `fallback: 'index.html'`), `@capacitor/core` + Android.
- **Plugin baru:** `@capacitor/push-notifications` `^8` (diizinkan constitution: "push notifications"). Butuh `android/app/google-services.json` dari proyek Firebase (P-08, tim web).
- Dipakai ulang: `@capacitor/preferences` (penanda izin), plugin pengaturan aplikasi UC-03 (`DeviceSettings`).

**Storage**:
- Preferences: kunci `notification_permission_asked` (per perangkat, R-04).
- Daftar notifikasi **tidak** disimpan di perangkat (T-02); hanya `$state` halaman.
- Token perangkat tidak disimpan aplikasi (R-05).

**Testing**: Black Box Testing manual oleh peneliti di Android fisik (constitution), dipandu `quickstart.md`. Gerbang: `npm run check`, `npm run build`, grep aturan FSD. Push sungguhan diuji dengan pesan uji Firebase.

**Target Platform**: Android (Capacitor WebView), dan peramban untuk pengembangan (fungsi push tidak aktif di peramban; `DeviceNotifications` menangkap galat).

**Project Type**: mobile-app (SPA SvelteKit + Capacitor), satu proyek `src/` dengan Feature-Sliced Design.

**Performance Goals**: SC-005, detail terkait tercapai dengan 1 ketukan dari notifikasi. Daftar = satu permintaan `GET /notifications`.

**Constraints**:
- `REQUEST_TIMEOUT_MS` 15 s (UC-01 R-07), juga untuk menunggu token perangkat.
- Tanpa log nomor HP, token sesi, maupun token perangkat (FR-012).
- Token warna/ukuran dari `tokens.css` (constitution VII); area sentuh ≥ 44 dp.
- Notifikasi tanpa tombol aksi (FR-008).

**Scale/Scope**:
- 1 layar baru (`/notifikasi`, S11 dan P0) dan 1 dialog baru.
- 2 layar diperluas: Beranda Warga, Daftar Tugas.
- 2 endpoint (`POST /devices`, `GET /notifications`).
- Slice baru: `entities/notification`, `features/push-notifications`, `widgets/notification-permission`, `pages/notifikasi`.
- Puluhan notifikasi per pengguna diperkirakan, tanpa paginasi (spec tidak mengatur).

## Constitution Check

*GATE: dicek sebelum Fase 0 dan diulang setelah Fase 1.*

| Prinsip / batasan | Status | Bukti |
|---|---|---|
| I. Satu UC, satu spesifikasi | Lolos | `specs/007-uc07-notifikasi/spec.md` |
| II. Spec dulu, tanpa perilaku tambahan | Lolos dengan catatan | Semua perilaku dari spec (13 clarify). Muatan push tidak valid → aplikasi dibuka seperti biasa (contracts/push-payload.md) adalah penanganan data, bukan perilaku baru; dicatat untuk CDR |
| III. ICONIX: robustness FIX, sequence/class sebelum kode, metode dari pesan | Lolos dengan catatan | PDR-UC-07 lolos. Sequence/class **direvisi** di plan (P-2 – P-4) dan dicek ulang: semua metode punya pesan asal (skrip). Perlu diterima di CDR |
| IV. Peran dan kewenangan | Lolos | Notifikasi Petugas Instansi tanpa tombol aksi (FR-008); UC-07 tidak menambah tindakan ubah status |
| V. Andal di jaringan lemah | Lolos | Pendaftaran gagal diam dan diulang; daftar gagal → pesan + Coba Lagi; muatan `priority: high` |
| VI. Privasi dan keamanan | Lolos | HTTPS lewat `ApiClient`; token tidak di-log; detail tidak dibuka tanpa sesi akun penerima (3a); perangkat milik akun terakhir (T-06) |
| VII. Antarmuka konsisten | Lolos | Teks Indonesia di `config/messages.ts`; `InfoBox`, `EmptyState`, `SkeletonCard`, `BottomNav` dari `shared/ui` |
| Stack: tanpa framework UI / state baru | Lolos | Tidak ada |
| Backend: peristiwa/penerima di API; kode HTTP | Lolos | Aplikasi tidak memilih penerima (FR-010). 401 → layar Masuk; 403/409/422 tidak relevan (GET/POST perangkat → 2b atau diam) |
| Plugin Capacitor | Lolos | `@capacitor/push-notifications` termasuk daftar yang diizinkan dan dicatat di plan ini. `@capacitor/local-notifications` **tidak** dipakai (R-02) |
| FSD | Lolos | Lihat "Pernyataan aturan lapisan FSD" |
| Mock API selama kontrak belum final | Lolos | `shared/api/mock/notifications.ts` (R-11) |

**Setelah Fase 1 (dicek ulang):** tetap lolos. Revisi P-2 – P-4 mengurangi metode dan menghapus impor antar-fitur; tidak mengubah perilaku spec.

## Project Structure

### Documentation (this feature)

```text
specs/007-uc07-notifikasi/
├── spec.md                  # specify + clarify (sesi 1–4)
├── robustness.puml          # FIX (PDR-UC-07)
├── robustness-notes.md      # FIX (PDR-UC-07)
├── sequence-UC-07.puml      # /speckit-design + revisi plan (DRAF → CDR)
├── class-UC-07.puml         # /speckit-design + revisi plan (DRAF → CDR)
├── design-notes.md          # /speckit-design (§4a revisi plan)
├── plan.md                  # berkas ini
├── research.md              # Fase 0
├── data-model.md            # Fase 1
├── quickstart.md            # Fase 1
├── contracts/
│   ├── get-notifications.md
│   ├── post-devices.md
│   └── push-payload.md
├── checklists/requirements.md
└── tasks.md                 # /speckit-tasks (belum dibuat)
```

### Source Code (repository root)

Tanda: **[B]** baru · **[U]** diubah · tanpa tanda = sudah ada, dipakai ulang.

```text
src/
├── app/
│   ├── providers/
│   │   ├── auth.ts                                       [U] (tanpa perubahan isi; dipakai notification.ts)
│   │   └── notification.ts                               [B] instans NotificationPermissionService, PushNotificationService, NotificationListService
│   └── routes/
│       ├── +layout.svelte                                [U] impor '../providers/notification' sebelum restoreSession()
│       ├── notifikasi/+page.svelte                       [B] merangkai NotificationListPage (Warga dan Petugas)
│       ├── tugas/+page.svelte                            [U] onTabNotifications; dialog izin; onMount promptIfFirstTime
│       ├── (warga)/beranda/+page.svelte                  [U] onTabNotifications; dialog izin; onMount promptIfFirstTime
│       └── (warga)/riwayat/+page.svelte                  [U] onTabNotifications (navigasi bawah 3 tab)
├── pages/
│   ├── notifikasi/                                       [B] S11 / P0
│   │   ├── index.ts
│   │   ├── config/messages.ts
│   │   ├── model/notification-list-page.svelte.ts       NotificationListPage (metode «boundary») + view $state
│   │   └── ui/NotificationListPage.svelte
│   ├── beranda-warga/ui/CitizenHomePage.svelte           [U] BottomNav role=citizen 3 tab; slot dialog izin
│   ├── riwayat/ui/ReportHistoryPage.svelte               [U] BottomNav 3 tab
│   └── tugas/
│       ├── index.ts                                      [U] ekspor tetap
│       └── ui/TaskListPage.svelte                        [U] BottomNav role=officer [Tugas, Notifikasi]; slot dialog izin
├── widgets/
│   └── notification-permission/                          [B]
│       ├── index.ts
│       ├── config/messages.ts                            "Izinkan notifikasi agar Anda segera tahu …", "Lanjutkan"
│       ├── model/notification-permission-dialog.svelte.ts   NotificationPermissionDialog (open/close) + $state
│       └── ui/NotificationPermissionDialog.svelte
├── features/
│   ├── push-notifications/                               [B]
│   │   ├── index.ts
│   │   ├── model/notification-permission-service.ts
│   │   ├── model/push-notification-service.ts
│   │   ├── model/notification-list-service.ts
│   │   └── model/notification-pages.ts                   NotificationPages, IncidentNavigation, SessionAccess, ReportDetailOpener, view interface
│   └── login/model/auth-service.ts                       [U] setSessionStartedHandler, sessionRestored, currentRole, openCurrentHome
├── entities/
│   └── notification/                                     [B]
│       ├── index.ts                                      Notification, NotificationEventType (ekspor ulang), NotificationData (tipe)
│       └── model/notification.ts
└── shared/
    ├── api/
    │   ├── client.ts                                     [U] registerDevice(), getNotifications()
    │   ├── types.ts                                      [U] NotificationEventType, NotificationData, NOTIFICATION_EVENT_VALUES
    │   ├── index.ts                                      [U]
    │   └── mock/{index.ts [U], notifications.ts [B]}
    ├── lib/
    │   ├── device-notifications.ts                       [B] DeviceNotifications (plugin push)
    │   ├── permission-prompt-store.ts                    [B] PermissionPromptStore (Preferences)
    │   └── index.ts                                      [U]
    └── ui/BottomNav/BottomNav.svelte                     [U] role citizen/officer; tab Notifikasi, Tugas
capacitor.config.ts                                       [U] plugins.PushNotifications.presentationOptions ['alert','sound']
package.json                                              [U] + @capacitor/push-notifications ^8
android/                                                  [U] npx cap sync; google-services.json (tidak dikomit, P-08)
```

**Structure Decision**: satu proyek SvelteKit dengan FSD seperti UC-01 – UC-06.

### Berkas per slice dan isinya

| Slice | Berkas | Isi |
|---|---|---|
| app | `providers/notification.ts` [B] | `notificationPermissionService = new NotificationPermissionService(notificationPermissionDialog, deviceNotifications, permissionPromptStore)`; `pushNotificationService = new PushNotificationService({ loginPage: { open }, reportDetail: reportHistoryService, incidentNavigation: { openIncidentDetail: () => openTaskList(), openAssignmentWithdrawn: () => openTaskList() } }, apiClient, deviceNotifications, authService)` (sementara DT-1); `notificationListService = new NotificationListService(notificationListPage, apiClient, notificationPermissionService)` |
| app | `routes/+layout.svelte` [U] | `import '../providers/notification'` sebelum `restoreSession()` (R-06) |
| app | `routes/notifikasi/+page.svelte` [B] | `<NotificationListPage role onRefresh onRetry onOpen onOpenSettings onHome onReports onTasks />` → `notificationListService.refresh()`, `pushNotificationService.openTarget(n)`, `deviceSettings.openAppPermissionSettings()`, `openCitizenHome`, `reportHistoryService.openHistory`, `openTaskList`. Peran dari `authService.currentRole()` |
| app | `routes/(warga)/beranda`, `routes/tugas`, `routes/(warga)/riwayat` [U] | tab Notifikasi → `notificationListService.openList()`; Beranda dan Tugas: `onMount(() => notificationPermissionService.promptIfFirstTime())`; dialog dirangkai dengan `onContinue={() => notificationPermissionService.continueRequest()}` |
| pages/notifikasi | `model/notification-list-page.svelte.ts` | objek `notificationListPage` (7 metode «boundary») + `notificationListView` `$state`; `open()` → `goto('/notifikasi')` |
| pages/notifikasi | `ui/NotificationListPage.svelte` | AppBar "Notifikasi"; `InfoBox` Peringatan 1d + Buka Pengaturan; `SkeletonCard`; entri (judul, isi, waktu, seluruh entri dapat diketuk); `EmptyState` 2a; `InfoBox` 2b + Coba Lagi; tarik-untuk-segarkan; `BottomNav` per peran |
| widgets/notification-permission | `model/…svelte.ts`, `ui/…svelte` | `notificationPermissionDialog.open()/close()` + `$state`; dialog modal teks penjelasan + tombol Lanjutkan |
| features/push-notifications | `model/*.ts` | tiga control + antarmuka (tabel pemetaan) |
| features/login | `model/auth-service.ts` [U] | tambahan UC-07; `restoreSession()` dan `login()` berhasil memanggil `sessionStartedHandler`; `restoreSession()` menyelesaikan `sessionRestored()` |
| entities/notification | `model/notification.ts` | `Notification` + `fromData()` |
| shared/api | `client.ts`, `types.ts`, `mock/notifications.ts` | kontrak `contracts/` |
| shared/lib | `device-notifications.ts`, `permission-prompt-store.ts` | adaptor plugin push dan Preferences |
| shared/ui | `BottomNav.svelte` [U] | prop `role`, `active`, `onNotifications`, `onTasks` (R-09) |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

Kolom "Status": **baru**, **perluasan** (anggota baru pada kelas yang ada), **ulang** (dipakai tanpa perubahan).

| Kelas (class-UC-07) | Anggota | Slice | Segmen | Berkas | Status | Pesan sequence |
|---|---|---|---|---|---|---|
| `NotificationListPage` «boundary» | `open()` | pages/notifikasi | model | `model/notification-list-page.svelte.ts` | baru | `NLS -> NL : open()` |
| `NotificationListPage` | `showLoading()` | pages/notifikasi | model, ui | 〃 + `shared/ui/SkeletonCard` | baru | `NLS -> NL : showLoading()` |
| `NotificationListPage` | `showNotifications(notifications)` | pages/notifikasi | model, ui | 〃 + `ui/NotificationListPage.svelte` | baru | `NLS -> NL : showNotifications(notifications)` |
| `NotificationListPage` | `showEmpty()` | pages/notifikasi | model, ui | 〃 + `shared/ui/EmptyState` | baru | `NLS -> NL : showEmpty()` |
| `NotificationListPage` | `showLoadFailed()` | pages/notifikasi | model, ui | 〃 + `shared/ui/InfoBox` | baru | `NLS -> NL : showLoadFailed()` |
| `NotificationListPage` | `showPermissionOff()`, `hidePermissionOff()` | pages/notifikasi | model, ui | 〃 + `shared/ui/InfoBox` | baru | `NLS -> NL : showPermissionOff()` / `hidePermissionOff()` |
| `NotificationPermissionDialog` «boundary» | `open()`, `close()` | widgets/notification-permission | model, ui | `model/notification-permission-dialog.svelte.ts`, `ui/NotificationPermissionDialog.svelte` | baru | `NPS -> PD : open()` / `close()` |
| `DeviceNotifications` «boundary» | `checkPermission()` | shared/lib | — | `device-notifications.ts` | baru | `NPS -> DN : checkPermission()` |
| `DeviceNotifications` | `requestPermission()` | shared/lib | — | 〃 | baru | `NPS -> DN : requestPermission()` |
| `DeviceNotifications` | `getDeviceToken()` | shared/lib | — | 〃 | baru | `PNS -> DN : getDeviceToken()` |
| `DeviceNotifications` | `onTapped(handler)` | shared/lib | — | 〃 | baru | `PNS -> DN : onTapped(…)` |
| `CitizenHomePage` «boundary» | `open()` | pages/beranda-warga | model | `model/navigation.ts` | ulang | `AS -> CH : open()` |
| `TaskListPage` «boundary» | `open()` | pages/tugas | model | `model/navigation.ts` | ulang | `AS -> TL : open()`, `NL -> TL : open()`, sementara `IncidentNavigation` (DT-1) |
| `LoginPage` «boundary» | `open()` | pages/masuk | model | `model/navigation.ts` | ulang | `PNS -> LP : open()` (lewat `PageNavigation`) |
| `DeviceSettings` «boundary» | `openAppPermissionSettings()` | shared/lib | — | `device-settings.ts` | ulang | `NL -> DS : openAppPermissionSettings()` |
| `ApiClient` «boundary» | `registerDevice(deviceToken)` | shared/api | — | `client.ts` | perluasan | `PNS -> API : registerDevice(deviceToken)` |
| `ApiClient` | `getNotifications()` | shared/api | — | `client.ts` | perluasan | `NLS -> API : getNotifications()` |
| `NotificationPermissionService` «control» | konstruktor `(dialog, device, store)` | features/push-notifications | model | `model/notification-permission-service.ts` | baru | — (`providers/notification.ts`) |
| `NotificationPermissionService` | `promptIfFirstTime()` | 〃 | model | 〃 | baru | `CH/TL -> NPS : promptIfFirstTime()` |
| `NotificationPermissionService` | `continueRequest()` | 〃 | model | 〃 | baru | `PD -> NPS : continueRequest()` |
| `NotificationPermissionService` | `isGranted()` | 〃 | model | 〃 | baru | `NLS -> NPS : isGranted()` |
| `PushNotificationService` «control» | konstruktor `(pages, api, device, session)` | features/push-notifications | model | `model/push-notification-service.ts` | baru | `note over PNS`; `PNS -> AS : setSessionStartedHandler(…)`, `PNS -> DN : onTapped(…)` |
| `PushNotificationService` | `registerDevice()` | 〃 | model | 〃 | baru | `AS -> PNS : registerDevice()` |
| `PushNotificationService` | `handleTap(data)` | 〃 | model | 〃 | baru | `DN -> PNS : handleTap(data)` |
| `PushNotificationService` | `openTarget(notification)` | 〃 | model | 〃 | baru | `PNS -> PNS : openTarget()`, `NL -> PNS : openTarget(notification)` |
| `NotificationListService` «control» | konstruktor `(page, api, permissions)` | features/push-notifications | model | `model/notification-list-service.ts` | baru | — (`providers/notification.ts`) |
| `NotificationListService` | `openList()` | 〃 | model | 〃 | baru | `NL -> NLS : openList()` (tab Notifikasi) |
| `NotificationListService` | `refresh()` | 〃 | model | 〃 | baru | `NL -> NLS : refresh()` |
| `NotificationListService` | `- load()`, `- sortNewestFirst(notifications)` | 〃 | model | 〃 | baru | `NLS -> NLS : load()`, `sortNewestFirst()` |
| `AuthService` «control» | `setSessionStartedHandler(handler)` | features/login | model | `model/auth-service.ts` | perluasan | `PNS -> AS : setSessionStartedHandler(…)` |
| `AuthService` | `sessionRestored()` | features/login | model | 〃 | perluasan (P-3) | `PNS -> AS : sessionRestored()` |
| `AuthService` | `currentRole()` | features/login | model | 〃 | perluasan | `PNS -> AS : currentRole()` |
| `AuthService` | `openCurrentHome()` | features/login | model | 〃 | perluasan | `PNS -> AS : openCurrentHome()` |
| `AuthService` | `currentUserId()`, `handleSessionExpired()` | features/login | model | 〃 | ulang | `PNS -> AS : currentUserId()`, `API -> AS : handleSessionExpired()` |
| `ReportHistoryService` «control» | `openDetail(reportNumber)` | features/filter-reports | model | `model/report-history-service.ts` | ulang | `PNS -> RHS : openDetail(reportNumber)` (lewat `ReportDetailOpener`) |
| `Notification` «entity» | 8 atribut, konstruktor | entities/notification | model | `model/notification.ts` | baru | — |
| `Notification` | `{static} fromData(data)` | 〃 | model | 〃 | baru | `PNS/NLS -> N : Notification.fromData(data)` |
| `NotificationEventType` (enum) | 5 nilai | shared/api (ekspor ulang entities/notification) | — | `types.ts` | baru | — |
| `Session` «entity», `UserRole` (enum) | — | entities/user, shared/api | model | berkas yang ada | ulang | — |
| `NotificationData` «utility» | 8 atribut | shared/api | — | `types.ts` | baru | balikan `getNotifications()`, parameter `handleTap()` |
| `NotificationPages` «utility» | `loginPage`, `reportDetail`, `incidentNavigation` | features/push-notifications | model | `model/notification-pages.ts` | baru | `note over PNS` |
| `SessionAccess` «utility» | 5 metode | features/push-notifications | model | 〃 | baru (P-4) | direalisasi `AuthService` |
| `ReportDetailOpener` «utility» | `openDetail(reportNumber)` | features/push-notifications | model | 〃 | baru (P-4) | direalisasi `ReportHistoryService` |
| `IncidentNavigation` «utility» | `openIncidentDetail(incidentId)`, `openAssignmentWithdrawn(incidentId)` | features/push-notifications | model | 〃; isi sementara di `app/providers/notification.ts` | baru | `PNS -> IN : …` |
| `PageNavigation` «utility» | `open()` | features/login (ada) | model | `model/auth-service.ts` | ulang (impor tipe tidak dilakukan; antarmuka struktural lokal di `notification-pages.ts`, lihat FSD) | `PNS -> LP : open()` |
| `PermissionPromptStore` «utility» | `wasAsked()`, `markAsked()` | shared/lib | — | `permission-prompt-store.ts` | baru | `NPS -> PPS : wasAsked()` / `markAsked()` |
| `PermissionState` (enum) | — | shared/lib | — | `device-permissions.ts` | ulang | balikan `checkPermission()`, `requestPermission()` |
| `ApiError`, `NetworkError` «utility» | — | shared/api | — | `errors.ts` | ulang | `API --> … : NetworkError \| ApiError` |

**Komponen UI (bukan kelas diagram):** `BottomNav` (shared/ui, diperluas), entri notifikasi di `NotificationListPage.svelte` (tidak dijadikan komponen terpisah karena hanya dipakai satu layar).

### Urutan panggilan (sama dengan `sequence-UC-07.puml`)

1. **Persiapan** (`providers/notification.ts`, saat diimpor `+layout.svelte`, sebelum `restoreSession()`): konstruktor `PushNotificationService` → `session.setSessionStartedHandler(() => this.registerDevice())` → `device.onTapped((d) => this.handleTap(d))`.
2. **Prasyarat izin:** `AuthService.openHome()` → `CitizenHomePage`/`TaskListPage` dibuka → `onMount` → `promptIfFirstTime()` → `wasAsked()`; bila belum → `dialog.open()`; Lanjutkan → `continueRequest()` → `markAsked()` → `requestPermission()` → `dialog.close()`.
3. **Prasyarat sesi:** `restoreSession()` (sesi tersimpan) atau `login()` berhasil → `sessionStartedHandler` → `registerDevice()` → `getDeviceToken()` → `api.registerDevice(token)`; galat selain 401 ditangkap diam.
4. **Langkah 2 (tampil):** oleh sistem operasi/plugin; tidak ada kode aplikasi (R-02).
5. **Langkah 2 (daftar):** tab Notifikasi → `openList()` → `page.open()`, `showLoading()` → `load()`: `isGranted()` → `showPermissionOff()`/`hidePermissionOff()` → `getNotifications()` → `showLoadFailed()` | (401: diam) | `showEmpty()` | `showNotifications(sortNewestFirst(Notification.fromData(...)))`. Tarik / Coba Lagi → `refresh()` → `load()`.
6. **Langkah 3–4:** ketukan perangkat → `handleTap(data)` → `sessionRestored()` → `currentUserId()` → 3a (`loginPage.open()` / `openCurrentHome()`) atau `openTarget(Notification.fromData(data))`. Ketukan entri → `openTarget(n)`. `openTarget` → `currentRole()` → `reportDetail.openDetail(no)` / `incidentNavigation.openAssignmentWithdrawn(id)` / `openIncidentDetail(id)`.

## Komponen dipakai ulang

| Komponen / kelas | Asal | Pemakaian di UC-07 | Perubahan |
|---|---|---|---|
| `InfoBox` | shared/ui (UC-03) | Kotak Info 1d (Peringatan), 2b (Galat) | tidak ada |
| `EmptyState` | shared/ui (UC-05) | 2a "Belum ada notifikasi." | tidak ada |
| `SkeletonCard` | shared/ui (UC-05) | keadaan memuat daftar | tidak ada |
| `AppBar`, `Button`, `Icon` (`notifikasi`) | shared/ui | layar Notifikasi, dialog | tidak ada |
| `BottomNav` | shared/ui (UC-05) | Warga 3 tab, Petugas 2 tab | perluasan (R-09) |
| `formatReportDateTime` | shared/lib (UC-05) | waktu entri `17 Nov 2026 · 10.02 WIB` | tidak ada |
| `DeviceSettings.openAppPermissionSettings` | shared/lib (UC-03) | Buka Pengaturan (1d) | tidak ada |
| `PermissionState` | shared/lib (UC-03) | hasil izin | tidak ada |
| `ApiClient` (401, `NetworkError`, `ApiError`, mock) | shared/api | dua endpoint | perluasan |
| `AuthService` | features/login (UC-02) | sesi, peran, beranda, \*a | perluasan |
| `ReportHistoryService.openDetail` | features/filter-reports (UC-05) | tujuan Warga | tidak ada |
| `TaskListPage.open`, `CitizenHomePage.open`, `LoginPage.open` | pages (UC-02) | navigasi | tidak ada |

## Pernyataan aturan lapisan FSD

**Tidak ada impor yang melanggar aturan lapisan.** Semua impor baru dan yang diubah menuju lapisan yang lebih rendah lewat `index.ts` slice tujuan (tanpa `export *`):

| Dari | Ke | Lewat | Sah karena |
|---|---|---|---|
| app/providers/notification.ts, app/routes | pages/notifikasi, pages/tugas, pages/masuk, pages/beranda-warga, widgets/notification-permission, features/push-notifications, features/login, features/filter-reports, shared/* | `#pages/…`, `#widgets/…`, `#features/…`, `#shared/…` | app di atas semua lapisan; hanya merangkai |
| pages/notifikasi | entities/notification (tipe), shared/ui, shared/lib (`formatReportDateTime`) | `index.ts` | pages → lapisan bawah. Panggilan ke service lewat prop dari rute |
| pages/beranda-warga, pages/tugas, pages/riwayat | shared/ui (`BottomNav`) | `#shared/ui` | 〃 |
| widgets/notification-permission | shared/ui | `#shared/ui` | widgets → shared |
| features/push-notifications | entities/notification, shared/api, shared/lib | `index.ts` | features → entities/shared. **Tidak** mengimpor `features/login`, `features/filter-reports`, `pages`, atau `widgets`: halaman, dialog, sesi, dan pembuka detail disuntikkan lewat antarmuka struktural (`NotificationPages`, `SessionAccess`, `ReportDetailOpener`, `IncidentNavigation`, antarmuka tampilan dialog/halaman) — revisi P-4 |
| features/login | shared/* | `#shared/…` | tidak berubah arah; tidak mengimpor fitur notifikasi (pemanggilan lewat `setSessionStartedHandler`) |
| entities/notification | shared/api | `#shared/api` | entities → shared |
| shared/lib | plugin Capacitor, shared/config | paket / relatif | shared tidak mengimpor lapisan atas |

Pemeriksaan otomatis ada di `quickstart.md` "Gerbang kualitas" dan diulang saat converge.

## Temuan plan untuk CDR (diterapkan ke design DRAF)

| Kode | Butir | Status |
|---|---|---|
| P-1 | Plugin `@capacitor/push-notifications` `^8`; `google-services.json` dari tim web (P-08) tidak dikomit sebelum ada kesepakatan | Usulan; plugin diizinkan constitution |
| P-2 | Tampilan layar depan lewat `presentationOptions`; hapus `display()`, `onReceived()`, `handleReceived()` dari design (R-02). **Verifikasi di perangkat**; bila gagal, cadangan `local-notifications` memerlukan amandemen constitution | Diterapkan ke sequence/class/class-model; perlu diterima CDR |
| P-3 | `AuthService.sessionRestored()` + penantian di `handleTap()` (R-06) | Diterapkan; perlu diterima CDR (perluasan kelas UC-02 FIX) |
| P-4 | Antarmuka `SessionAccess` dan `ReportDetailOpener` menggantikan tipe `AuthService`/`ReportHistoryService` di konstruktor dan `NotificationPages`; `NotificationPermissionService` tidak lagi diterima `PushNotificationService` | Diterapkan; perlu diterima CDR |
| P-5 | Rute `/notifikasi` tunggal; `IncidentNavigation` sementara → `/tugas` (DT-1); tujuan Warga memakai `/riwayat/detail` UC-05 lewat `openDetail(no)` (R-08) | Usulan |
| P-6 | Muatan push tidak valid → aplikasi dibuka tanpa berpindah layar (contracts/push-payload.md) | Usulan; penanganan data, bukan perilaku spec baru |
| P-7 | **PERLU TINJAU ULANG UC-05 US1-13** ("tepat dua tab"): setelah UC-07 navigasi Warga tiga tab, sesuai UC-05 FR-001 yang menunda tab Notifikasi ke UC-07 | Untuk peneliti |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan. P-1 – P-7 adalah keputusan rancangan yang dicatat untuk CDR.
