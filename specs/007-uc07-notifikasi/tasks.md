---
description: "Daftar tugas implementasi UC-07 Menerima notifikasi"
---

# Tasks: UC-07 · Menerima notifikasi

**Input**: `specs/007-uc07-notifikasi/`:
- plan.md (FIX, CDR-UC-07), spec.md (Clarifications sesi 1–4);
- research.md (R-01 – R-11), data-model.md, quickstart.md;
- contracts/ (get-notifications.md, post-devices.md, push-payload.md);
- sequence-UC-07.puml, class-UC-07.puml, design-notes.md (FIX, termasuk revisi plan P-2 – P-4).

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution). Gerbangnya adalah `npm run check`, `npm run build`, pemeriksaan `grep` di quickstart.md, dan Black Box Testing oleh peneliti di perangkat Android.

**Organization**: per *user story* spec.md, menurut prioritas: US1 (P1) → US3 (P1) → US4 (P1) → US2 (P2) → US5 (P2) → US6 (P2) → US7 (P2) → US8 (P3) → US9 (P3). Pendaftaran perangkat inti ada di Phase 2 karena semua story push membutuhkannya; US7 menambah aturan perangkat bersama dan gagal diam.

**Catatan proses**:
- `docs/02-review/CDR-UC-07.md` berkeputusan **Lolos**. Keputusan yang mengikat: D-1 – D-14 (design-notes §2) dan P-1 – P-7 (plan.md), terutama:
  - **P-2:** tampilan di perangkat (layar belakang dan depan) lewat `presentationOptions`; **tidak ada** `display()`, `onReceived()`, `handleReceived()`, dan tidak ada pendengar `pushNotificationReceived`.
  - **P-3:** `AuthService.sessionRestored()`; `handleTap()` menunggunya.
  - **P-4:** `features/push-notifications` hanya bergantung pada antarmuka `SessionAccess`, `ReportDetailOpener`, `IncidentNavigation`, `NotificationPages`; tidak mengimpor `features/login`, `features/filter-reports`, `pages`, atau `widgets`.
  - **DT-1:** sampai UC-08 selesai, `IncidentNavigation` diisi `taskListPage.open()` (Daftar Tugas).
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-07.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-07.puml` (plan.md "Urutan panggilan"). Setiap metode diberi komentar JSDoc pesan asalnya, mis. `/** NLS -> NL : showEmpty() */`.
- Teks antarmuka diambil **apa adanya** dari spec.md. Jangan menulis log nomor HP, token sesi, token perangkat, atau isi respons (FR-012). Jangan menulis warna/ukuran langsung; pakai token `src/app/styles/tokens.css`.
- **Tidak ada komit oleh agen.** Komit dan tag dilakukan peneliti.
- `android/app/google-services.json` (proyek `lapor-api`, paket `com.lapor_api.app`) sudah ada dan dibaca Gradle; jangan diubah.

## Format: `[ID] [P?] [Story] [Penanda?] Deskripsi`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tidak bergantung pada tugas yang belum selesai)
- **[Story]**: US1–US9 sesuai spec.md
- **[PLUGIN]**: memasang atau mengonfigurasi plugin Capacitor / proyek Android
- **[SHARED]**: membuat atau mengubah komponen/infrastruktur bersama yang dipakai UC lain (`shared/*`, `entities/*`, `app/providers`, `app/routes/+layout.svelte`, `package.json`, `capacitor.config.ts`)
- **[UC02/05]**: menyentuh berkas UC-02/UC-05 yang sudah selesai (regresi diuji di BBT)

---

## Phase 1: Setup

**Tujuan**: plugin push terpasang dan terkonfigurasi.

- [X] T001 [PLUGIN] [SHARED] Pasang `@capacitor/push-notifications` versi mayor yang sama dengan `@capacitor/core` (`npm install @capacitor/push-notifications@^8`) sehingga tercatat di `package.json` (research R-01). Jangan memasang `@capacitor/local-notifications` (R-02).
- [X] T002 [PLUGIN] [SHARED] Di `capacitor.config.ts`, tambahkan `plugins: { PushNotifications: { presentationOptions: ['alert', 'sound'] } }` dengan komentar "UC-07 R-02 / P-2: notifikasi tampil juga saat aplikasi di layar depan (T-07)". `appId`, `appName`, `webDir` tidak berubah.
- [X] T003 [PLUGIN] Jalankan `npm run build` lalu `npx cap sync android` (atau `./node_modules/.bin/cap.exe sync android` bila `npx cap` gagal). Pastikan `@capacitor/push-notifications` tercantum di keluaran sinkronisasi. Bila sinkronisasi hanya mengubah akhir baris (LF/CRLF) pada `android/app/capacitor.build.gradle` dan `android/capacitor.settings.gradle`, kembalikan keduanya dengan `git checkout --`.
- [X] T004 [PLUGIN] Periksa bahwa manifest hasil gabungan memuat izin `android.permission.POST_NOTIFICATIONS` (dari plugin) dengan `cd android && ./gradlew :app:processDebugMainManifest` lalu cari di `android/app/build/intermediates/merged_manifest/debug/**/AndroidManifest.xml`. Bila tidak ada, tambahkan `<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />` di `android/app/src/main/AndroidManifest.xml` (Android 13+, R-03).

**Checkpoint**: `npm run check` dan `npm run build` lolos; Gradle membaca `google-services.json` dan plugin push.

---

## Phase 2: Foundational (prasyarat semua *story*)

**Tujuan**: data, adaptor perangkat, entity, antarmuka fitur, perluasan `AuthService`, pendaftaran perangkat inti, layar dan navigasi kerangka.

**⚠️ PENTING**: tidak ada pekerjaan *story* sebelum fase ini selesai.

### shared/api

- [X] T005 [SHARED] Di `src/shared/api/types.ts`, tambahkan:
  - `export enum NotificationEventType { statusChanged = 'statusChanged', policeOfficerAssigned = 'policeOfficerAssigned', disposition = 'disposition', polsekPersonnelAssigned = 'polsekPersonnelAssigned', assignmentWithdrawn = 'assignmentWithdrawn' }`;
  - `export const NOTIFICATION_EVENT_VALUES: Record<string, NotificationEventType>` dengan pemetaan persis research R-07: `status_berubah` → `statusChanged`, `penugasan_polres` → `policeOfficerAssigned`, `disposisi` → `disposition`, `penugasan_polsek` → `polsekPersonnelAssigned`, `penarikan` → `assignmentWithdrawn`;
  - `export interface NotificationData { readonly id: string; readonly title: string; readonly body: string; readonly sentAt: Date; readonly eventType: NotificationEventType; readonly incidentId: string; readonly reportNumber: string | null; readonly recipientId: string }` (data-model.md).
  Ekspor ketiganya dari `src/shared/api/index.ts` (tanpa `export *`).
- [X] T006 [SHARED] Di `src/shared/api/client.ts`, tambahkan konstanta `NOTIFICATIONS_PATH = '/notifications'`, `DEVICES_PATH = '/devices'` dan metode (komentar pesan asal):
  - `registerDevice(deviceToken: string): Promise<void>` (`/** PNS -> API : registerDevice(deviceToken) */`): `POST /devices` body `{ token: deviceToken, platform: 'android' }` lewat `this.request`; 2xx → selesai; non-2xx → `ApiError`; 401 tetap memanggil handler *\*a* seperti metode lain (contracts/post-devices.md). Token tidak pernah masuk pesan galat atau log.
  - `getNotifications(): Promise<NotificationData[]>` (`/** NLS -> API : getNotifications() */`): `GET /notifications`; `data` bukan larik → `ApiError(status)`; setiap item dipetakan sesuai tabel contracts/get-notifications.md (`judul` → `title`, `isi` → `body`, `waktu` → `sentAt` lewat `toDate`, `jenis` → `eventType` lewat `NOTIFICATION_EVENT_VALUES`, `incident_id`, `report_no` (`null`/kosong → `null`), `recipient_id`). Item dengan field wajib kosong atau `jenis` tidak dikenal **dilewati**.
  Perbarui komentar kepala berkas dengan baris "UC-07: POST /devices dan GET /notifications".
- [X] T007 [SHARED] Agar API tiruan tahu peran akun: di `src/shared/api/mock/index.ts`, tambahkan parameter opsional kelima `token: string | null` pada `handleMockRequest` dan teruskan dari `client.ts` (nilai `this.tokenProvider?.() ?? null`). Pemanggilan dan perilaku rute lama tidak berubah.
- [X] T008 [SHARED] Buat `src/shared/api/mock/notifications.ts` sesuai "Aturan mock" contracts/get-notifications.md dan contracts/post-devices.md:
  - `mockRegisterDevice(signal)`: `204` setelah jeda singkat; `localStorage["mock-perangkat"] === "galat"` → `500`. Simpan hitungan pendaftaran di memori dan tuliskan ke `console.info('[mock] POST /devices')` **tanpa** token (untuk US7-1 – US7-3 "log API tiruan").
  - `mockNotifications(token, signal)`: peran dari nomor HP dalam token tiruan (`mock-token-<hp>`, tabel `mock/login.ts`): Warga → 3 notifikasi `status_berubah` dengan `report_no` dari laporan contoh mock riwayat (mis. `LA-0102`, `LA-0110`) dan satu permintaan konfirmasi Pemadaman Selesai; Petugas Polres → 1 `penugasan_polres`; Petugas Instansi → `disposisi`, `penugasan_polsek`, `penarikan`. `recipient_id` = `mock-user-<hp>`; `waktu` berbeda-beda (ISO 8601 +07:00). Skenario `localStorage["mock-notifikasi"]`: `normal` (bawaan), `kosong`, `galat` (`500`), `lambat` (tidak menjawab sampai batas waktu, pola `never(signal)`), `401`.
  Arahkan `POST /devices` dan `GET /notifications` ke kedua fungsi di `mock/index.ts`.

### shared/lib

- [X] T009 [P] [PLUGIN] [SHARED] Buat `src/shared/lib/device-notifications.ts`: kelas `DeviceNotifications` «boundary» (class-UC-07; robustness `Notifikasi Perangkat`) + instans `deviceNotifications`, memakai `PushNotifications` dari `@capacitor/push-notifications`:
  - `checkPermission(): Promise<PermissionState>` (`/** NPS -> DN : checkPermission() */`) → `PushNotifications.checkPermissions()`; pemetaan R-03: `granted` → `granted`, `prompt`/`prompt-with-rationale` → `prompt`, `denied` → `denied`; galat (peramban) → `PermissionState.granted` (pola `DevicePermissions`). `PermissionState` diimpor dari `./device-permissions`.
  - `requestPermission(): Promise<PermissionState>` (`/** NPS -> DN : requestPermission() */`) → `PushNotifications.requestPermissions()`, pemetaan sama; galat → `denied`.
  - `getDeviceToken(): Promise<string>` (`/** PNS -> DN : getDeviceToken() */`): pasang pendengar `registration` dan `registrationError`, panggil `PushNotifications.register()`, selesaikan dengan `token.value`, tolak pada `registrationError` atau setelah `REQUEST_TIMEOUT_MS`; lepaskan kedua pendengar setelahnya. Token **tidak** di-log (R-05).
  - `onTapped(handler: (data: NotificationData) => void): void` (`/** PNS -> DN : onTapped(…) */`): `PushNotifications.addListener('pushNotificationActionPerformed', …)`; ubah `action.notification.title/body` dan `action.notification.data` (string) menjadi `NotificationData` (`waktu` → `Date`, `report_no` `""` → `null`, `jenis` lewat `NOTIFICATION_EVENT_VALUES`). Bila data tidak valid → **jangan** memanggil `handler` (plan P-6: aplikasi terbuka tanpa berpindah layar). Galat pemasangan di peramban ditangkap diam.
  Ekspor dari `src/shared/lib/index.ts`.
- [X] T010 [P] [SHARED] Buat `src/shared/lib/permission-prompt-store.ts`: kelas `PermissionPromptStore` «utility» + instans `permissionPromptStore`, memakai `@capacitor/preferences` dengan kunci `notification_permission_asked` (R-04):
  - `wasAsked(): Promise<boolean>` (`/** NPS -> PPS : wasAsked() */`) → `value === '1'`; galat → `false`;
  - `markAsked(): Promise<void>` (`/** NPS -> PPS : markAsked() */`) → set `'1'`.
  Penanda per perangkat; **tidak** dihapus saat keluar akun (T-05). Ekspor dari `src/shared/lib/index.ts`.

### entities/notification

- [X] T011 [P] [SHARED] Buat `src/entities/notification/model/notification.ts`: `export class Notification` «entity» (domain *Notifikasi*) dengan atribut `readonly` persis data-model.md: `id: string`, `title: string`, `body: string`, `sentAt: Date`, `eventType: NotificationEventType`, `incidentId: string`, `reportNumber: string | null`, `recipientId: string`; konstruktor delapan parameter berurutan seperti class-UC-07; `static fromData(data: NotificationData): Notification` (`/** PNS/NLS -> N : Notification.fromData(data) */`). Tidak ada status baca (T-04). Buat `src/entities/notification/index.ts` (tanpa `export *`) yang mengekspor `Notification` serta mengekspor ulang `NotificationEventType` dan tipe `NotificationData` dari `#shared/api`.

### features/push-notifications (kerangka)

- [X] T012 Buat `src/features/push-notifications/model/notification-pages.ts` berisi antarmuka struktural (pola `report-history-pages.ts`, revisi P-4), tanpa mengimpor slice fitur/halaman lain:
  - `PageNavigation { open(): void }`;
  - `ReportDetailOpener { openDetail(reportNumber: string): Promise<void> }`;
  - `IncidentNavigation { openIncidentDetail(incidentId: string): void; openAssignmentWithdrawn(incidentId: string): void }`;
  - `SessionAccess { setSessionStartedHandler(handler: () => void): void; sessionRestored(): Promise<void>; currentUserId(): string | null; currentRole(): UserRole | null; openCurrentHome(): void }`;
  - `NotificationPages { readonly loginPage: PageNavigation; readonly reportDetail: ReportDetailOpener; readonly incidentNavigation: IncidentNavigation }`;
  - antarmuka tampilan `NotificationListPageView` (7 metode `NotificationListPage`) dan `NotificationPermissionDialogView` (`open()`, `close()`).
- [X] T013 Buat kerangka tiga control di `src/features/push-notifications/model/` dengan konstruktor sesuai class-UC-07 (metode diisi per *story*), lalu `src/features/push-notifications/index.ts` (tanpa `export *`):
  - `notification-permission-service.ts`: `NotificationPermissionService(dialog: NotificationPermissionDialogView, device: DeviceNotifications, store: PermissionPromptStore)`;
  - `push-notification-service.ts`: `PushNotificationService(pages: NotificationPages, api: ApiClient, device: DeviceNotifications, session: SessionAccess)`; konstruktor memanggil **berurutan** `session.setSessionStartedHandler(() => void this.registerDevice())` lalu `device.onTapped((data) => this.handleTap(data))` (sequence "Persiapan");
  - `notification-list-service.ts`: `NotificationListService(page: NotificationListPageView, api: ApiClient, permissions: NotificationPermissionService)`.

### features/login (perluasan UC-02)

- [X] T014 [SHARED] [UC02/05] Di `src/features/login/model/auth-service.ts`, tambahkan (komentar pesan asal; perilaku UC-02 tidak berubah):
  - field privat `sessionStartedHandler: (() => void) | null = null` dan promise `restored` yang diselesaikan di **akhir** `restoreSession()` pada setiap cabang (tanpa token, dengan token);
  - `setSessionStartedHandler(handler: () => void): void` (`/** PNS -> AS : setSessionStartedHandler(…) */`);
  - `sessionRestored(): Promise<void>` (`/** PNS -> AS : sessionRestored() */`, plan P-3) → mengembalikan `restored`;
  - `currentRole(): UserRole | null` (`/** PNS -> AS : currentRole() */`) → `this.currentSession?.role ?? null`;
  - `openCurrentHome(): void` (`/** PNS -> AS : openCurrentHome() */`) → `openHome(currentSession)` bila ada sesi;
  - panggil `this.sessionStartedHandler?.()` setelah sesi aktif di `restoreSession()` (cabang token tersimpan, setelah `openHome`) dan di `login()` berhasil (setelah `openHome`) — `AS -> PNS : registerDevice()` (FR-001a).
  `AuthService` tidak mengimpor apa pun dari fitur notifikasi.

### Pendaftaran perangkat inti (dibutuhkan semua story push)

- [X] T015 Isi `PushNotificationService.registerDevice(): Promise<void>` (`/** AS -> PNS : registerDevice() */`) sesuai sequence "Prasyarat (sesi) + 1": `device.getDeviceToken()` → `api.registerDevice(token)`. Tangkap semua galat (termasuk `ApiError(401)`, karena handler *\*a* sudah dipanggil `ApiClient`, dan `registrationError`/batas waktu tanpa `google-services.json`) **tanpa** pesan dan tanpa log token (FR-001a, D-12).

### shared/ui, widgets, pages, app (kerangka)

- [X] T016 [P] [SHARED] [UC02/05] Perluas `src/shared/ui/BottomNav/BottomNav.svelte` (R-09; design.md §7.8): props `role: 'citizen' | 'officer'` (bawaan `'citizen'`), `active: 'home' | 'reports' | 'notifications' | 'tasks'`, callback opsional `onHome`, `onReports`, `onNotifications`, `onTasks`. Warga: tepat tiga tab **Beranda**, **Laporan**, **Notifikasi** (ikon `notifikasi`); Petugas: tepat dua tab **Tugas**, **Notifikasi**. Gaya tab aktif dan area sentuh ≥ 44 dp tetap. Perbarui komentar kepala (UC-05 FR-001 → UC-07 T-12).
- [X] T017 [P] Buat kerangka `src/widgets/notification-permission/`: `index.ts`; `config/messages.ts` berisi persis `"Izinkan notifikasi agar Anda segera tahu perkembangan laporan dan penugasan."` dan `"Lanjutkan"`; `model/notification-permission-dialog.svelte.ts` berisi `$state` `{ visible: boolean }` dan objek `notificationPermissionDialog` dengan `open()` (`/** NPS -> PD : open() */`) dan `close()` (`/** NPS -> PD : close() */`); `ui/NotificationPermissionDialog.svelte` (dialog modal, teks + tombol Primer "Lanjutkan", prop `onContinue`).
- [X] T018 [P] Buat kerangka `src/pages/notifikasi/`: `index.ts`; `config/messages.ts` (judul "Notifikasi" dan semua teks UC-07 persis spec: "Belum ada notifikasi.", "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi.", "Coba Lagi", "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar.", "Buka Pengaturan"); `model/notification-list-page.svelte.ts` berisi `notificationListView` `$state` (`loading`, `failed`, `empty`, `permissionOff`, `notifications: Notification[]`) dan objek `notificationListPage` dengan `open()` (`/** NLS -> NL : open() */` → `goto(resolve('/notifikasi'))` bila belum di sana); `ui/NotificationListPage.svelte` berisi AppBar "Notifikasi" + `BottomNav` sesuai prop `role`.
- [X] T019 [SHARED] Buat `src/app/providers/notification.ts` sesuai plan "Berkas per slice": instans `notificationPermissionService`, `pushNotificationService` (pages = `{ loginPage: { open } dari #pages/masuk, reportDetail: reportHistoryService, incidentNavigation: { openIncidentDetail: () => openTaskList(), openAssignmentWithdrawn: () => openTaskList() } }` — sementara DT-1, komentar "diganti UC-08"; `apiClient`; `deviceNotifications`; `authService`), dan `notificationListService`.
- [X] T020 [SHARED] Di `src/app/routes/+layout.svelte`, impor `'../providers/notification'` **sebelum** `onMount(() => authService.restoreSession())` agar handler terpasang lebih dulu (R-06).
- [X] T021 Buat `src/app/routes/notifikasi/+page.svelte` yang hanya merangkai `NotificationListPage` dengan prop `role` dari `authService.currentRole()` (`citizen` atau `officer`) dan callback ke service/halaman (diisi per *story*).
- [X] T022 [UC02/05] Pasang tab Notifikasi: di `src/pages/beranda-warga/ui/CitizenHomePage.svelte` dan `src/pages/riwayat/ui/ReportHistoryPage.svelte` ganti `BottomNav` dengan versi tiga tab (`onNotifications` dari prop baru); di `src/pages/tugas/ui/TaskListPage.svelte` tambahkan `BottomNav role="officer" active="tasks"`. Rute `src/app/routes/(warga)/beranda/+page.svelte`, `(warga)/riwayat/+page.svelte`, dan `tugas/+page.svelte` meneruskan `onNotifications={() => notificationListService.openList()}` (`/** NL -> NLS : openList() */`). Perilaku UC-02/UC-05 lain tidak berubah.

**Checkpoint**: `npm run check` lolos; tab Notifikasi membuka `/notifikasi` (kosong); `POST /devices` tercatat di mock setelah masuk.

---

## Phase 3: User Story 1 - Warga menerima notifikasi perubahan status (Priority: P1) 🎯 MVP

**Goal**: notifikasi Warga tampil di perangkat, dan ketukan (perangkat atau entri daftar) membuka Detail Laporan yang tepat.

**Independent Test**: masuk sebagai Warga (`081200000101`), kirim pesan uji Firebase (contracts/push-payload.md, `jenis = status_berubah`, `report_no = LA-0102`, `recipient_id = mock-user-081200000101`) saat aplikasi di layar belakang, lalu di layar depan; ketuk → Detail Laporan `LA-0102`.

- [X] T023 [US1] Isi `PushNotificationService.handleTap(data: NotificationData): void` (`/** DN -> PNS : handleTap(data) */`) sesuai data-model.md "Aturan tujuan ketukan": jalankan asinkron `await session.sessionRestored()` (`/** PNS -> AS : sessionRestored() */`) → `session.currentUserId()` → bila sama dengan `data.recipientId`: `openTarget(Notification.fromData(data))`. (Cabang 3a diisi US9.)
- [X] T024 [US1] Isi `PushNotificationService.openTarget(notification: Notification): void` (`/** PNS -> PNS : openTarget() / NL -> PNS : openTarget(notification) */`): `session.currentRole()` → `citizen` dan `reportNumber !== null` → `pages.reportDetail.openDetail(notification.reportNumber)` (`/** PNS -> RHS : openDetail(reportNumber) */`; FR-005a: nomor dari notifikasi, aplikasi tidak memilih laporan lain). (Cabang Petugas diisi US3/US4.)
- [X] T025 [US1] Verifikasi di perangkat: US1-1 – US1-14 (termasuk US1-13 notifikasi tampil saat aplikasi di layar depan — R-02, dan US1-3 dengan aplikasi ditutup paksa — R-06). Catat hasil verifikasi R-02/R-06 di `research.md` (baris "Verifikasi perangkat"). Bila US1-13 gagal, **berhenti** dan catat sebagai temuan (cadangan `local-notifications` butuh amandemen constitution).

**Checkpoint**: Warga menerima notifikasi dan ketukan membuka detail yang tepat.

---

## Phase 4: User Story 3 - Petugas Polres menerima notifikasi penugasan (Priority: P1)

**Goal**: notifikasi penugasan Petugas Polres; ketukan membuka Daftar Tugas sampai UC-08 (DT-1).

**Independent Test**: masuk sebagai Petugas Polres (`081200000102`), kirim pesan uji `jenis = penugasan_polres`, ketuk → Daftar Tugas.

- [X] T026 [US3] Di `openTarget()`, tambahkan cabang `policeOfficer` → `pages.incidentNavigation.openIncidentDetail(notification.incidentId)` (`/** PNS -> IN : openIncidentDetail(incidentId) */`). Dengan isi sementara T019, ini membuka Daftar Tugas (US3-5).
- [X] T027 [US3] Pastikan `src/pages/tugas/ui/TaskListPage.svelte` menampilkan navigasi bawah Petugas [Tugas aktif, Notifikasi] (US5-10) tanpa tab Akun.

**Checkpoint**: US3-1, US3-4, US3-5 lulus; US3-2/US3-3 menunggu BBT UC-08.

---

## Phase 5: User Story 4 - Petugas Instansi menerima notifikasi disposisi, penugasan personel Polsek, dan penarikan (Priority: P1)

**Goal**: tiga jenis notifikasi 1c, tanpa tombol aksi; penarikan diarahkan ke P2t (sementara Daftar Tugas).

**Independent Test**: masuk sebagai Petugas Instansi (`081200000103`), kirim tiga pesan uji (`disposisi`, `penugasan_polsek`, `penarikan`), ketuk masing-masing → Daftar Tugas.

- [X] T028 [US4] Di `openTarget()`, tambahkan cabang `agencyOfficer`: `eventType === assignmentWithdrawn` → `pages.incidentNavigation.openAssignmentWithdrawn(notification.incidentId)` (`/** PNS -> IN : openAssignmentWithdrawn(incidentId) */`); selain itu → `openIncidentDetail(incidentId)`.
- [X] T029 [US4] Pastikan tidak ada aksi notifikasi yang didaftarkan aplikasi (tidak ada `registerActionTypes`/kategori aksi di `src/`) dan muatan uji tanpa aksi menghasilkan notifikasi tanpa tombol (US4-5; FR-008, D-14).

**Checkpoint**: US4-1 – US4-3, US4-5, US4-9 – US4-11 lulus; US4-4/US4-6 – US4-8 menunggu BBT UC-08.

---

## Phase 6: User Story 2 - Warga menerima permintaan konfirmasi Pemadaman Selesai (Priority: P2)

**Goal**: notifikasi Pemadaman Selesai membuka Detail Laporan yang sama (UC-05 5c).

**Independent Test**: pesan uji `status_berubah` untuk laporan berstatus Pemadaman Selesai (mock riwayat), ketuk → Detail Laporan berstatus Pemadaman Selesai.

- [X] T030 [US2] Tidak ada kode baru (jalur `openTarget` Warga T024). Verifikasi US2-1 dan US2-2 di perangkat; bagian konfirmasi diuji di UC-10.

---

## Phase 7: User Story 5 - Membuka daftar Notifikasi (Priority: P2)

**Goal**: daftar dari API, terbaru di atas, judul + isi + waktu, tanpa tanda dibaca; entri dapat diketuk.

**Independent Test**: mock `normal`, buka tab Notifikasi sebagai Warga lalu Petugas.

- [X] T031 [US5] Isi `NotificationListService` (sequence langkah 2 "daftar"):
  - `openList(): Promise<void>` (`/** NL -> NLS : openList() */`) → `page.open()` → `page.showLoading()` → `load()`;
  - `refresh(): Promise<void>` (`/** NL -> NLS : refresh() */`) → `load()`;
  - `- load(): Promise<void>` (`/** NLS -> NLS : load() */`) → `api.getNotifications()` → `Notification.fromData` per item → `page.showNotifications(sortNewestFirst(…))` (cabang 1d/2a/2b/401 diisi US6/US8/US9);
  - `- sortNewestFirst(notifications: Notification[]): Notification[]` (`/** NLS -> NLS : sortNewestFirst() */`) → urut `sentAt` turun (FR-003a).
  Tidak menyimpan salinan di perangkat (T-02).
- [X] T032 [US5] Di `src/pages/notifikasi/model/notification-list-page.svelte.ts`, isi `showLoading()` (`/** NLS -> NL : showLoading() */`) dan `showNotifications(notifications)` (`/** NLS -> NL : showNotifications(notifications) */`); di `ui/NotificationListPage.svelte` tampilkan `SkeletonCard` saat memuat dan setiap entri berisi `title`, `body`, dan `formatReportDateTime(sentAt)` (`17 Nov 2026 · 10.02 WIB`), seluruh entri satu tombol (prop `onOpen(notification)`), **tanpa** tanda dibaca dan tanpa lencana (FR-003b, T-04), plus tarik-untuk-segarkan (`onRefresh`).
- [X] T033 [US5] Di `src/app/routes/notifikasi/+page.svelte`, hubungkan `onOpen={(n) => pushNotificationService.openTarget(n)}`, `onRefresh={() => notificationListService.refresh()}`, dan navigasi bawah (`onHome` → `openCitizenHome`, `onReports` → `reportHistoryService.openHistory()`, `onTasks` → `openTaskList` (`/** NL -> TL : open() */`)).

**Checkpoint**: US5-1 – US5-13 lulus.

---

## Phase 8: User Story 6 - Izin notifikasi ditolak (Priority: P2)

**Goal**: permintaan izin sekali per perangkat; Kotak Info 1d + Buka Pengaturan; daftar tetap tampil.

**Independent Test**: pasang baru, masuk, tolak izin; buka layar Notifikasi.

- [X] T034 [US6] Isi `NotificationPermissionService`:
  - `promptIfFirstTime(): Promise<void>` (`/** CH/TL -> NPS : promptIfFirstTime() */`) → `store.wasAsked()` → bila `false`: `dialog.open()`;
  - `continueRequest(): Promise<void>` (`/** PD -> NPS : continueRequest() */`) → `store.markAsked()` → `device.requestPermission()` → `dialog.close()`;
  - `isGranted(): Promise<boolean>` (`/** NLS -> NPS : isGranted() */`) → `device.checkPermission() === granted` (dipanggil setiap kali, D-11).
- [X] T035 [US6] Pasang dialog: `src/pages/beranda-warga/ui/CitizenHomePage.svelte` dan `src/pages/tugas/ui/TaskListPage.svelte` merender `NotificationPermissionDialog` dari `#widgets/notification-permission` (prop `onContinue`); rute `(warga)/beranda/+page.svelte` dan `tugas/+page.svelte` memanggil `onMount(() => notificationPermissionService.promptIfFirstTime())` dan meneruskan `onContinue={() => notificationPermissionService.continueRequest()}`.
- [X] T036 [US6] Di `NotificationListService.load()`, sebelum `getNotifications()`: `permissions.isGranted()` → `page.showPermissionOff()` (`/** NLS -> NL : showPermissionOff() */`) atau `page.hidePermissionOff()` (`/** NLS -> NL : hidePermissionOff() */`). Isi kedua metode di halaman; `ui/NotificationListPage.svelte` menampilkan `InfoBox` jenis **Peringatan** "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." dengan tombol **Buka Pengaturan** (`onOpenSettings`) di atas daftar (FR-009b).
- [X] T037 [US6] Di `src/app/routes/notifikasi/+page.svelte`, hubungkan `onOpenSettings={() => deviceSettings.openAppPermissionSettings()}` (`/** NL -> DS : openAppPermissionSettings() */`).

**Checkpoint**: US6-1 – US6-9 lulus (US6-5 di Android 13+; di Android ≤ 12 dialog sistem tidak muncul, R-03).

---

## Phase 9: User Story 7 - Pendaftaran perangkat dan perangkat bersama (Priority: P2)

**Goal**: pendaftaran setiap masuk/aplikasi dibuka, apa pun izin; akun terakhir; gagal diam.

**Independent Test**: log mock `[mock] POST /devices`; dua akun di satu perangkat dengan Firebase uji.

- [X] T038 [US7] Verifikasi bahwa T014 + T015 memenuhi US7-1 – US7-5 (termasuk mode pesawat dan mock `mock-perangkat = galat`), dan bahwa aplikasi tetap dapat dipakai tanpa `google-services.json` (hapus sementara berkas di salinan uji, **jangan** di repo) — research R-05. Catat hasil verifikasi R-05 di `research.md`.

---

## Phase 10: User Story 8 - Daftar Notifikasi kosong atau gagal dimuat (Priority: P3)

**Goal**: 2a dan 2b.

**Independent Test**: mock `kosong`, `galat`, `lambat`, mode pesawat.

- [X] T039 [US8] Di `NotificationListService.load()`: daftar kosong → `page.showEmpty()` (`/** NLS -> NL : showEmpty() */`); `NetworkError` atau `ApiError` selain 401 → `page.showLoadFailed()` (`/** NLS -> NL : showLoadFailed() */`) dan buang entri lama (FR-003d).
- [X] T040 [US8] Isi `showEmpty()` dan `showLoadFailed()` di halaman; `ui/NotificationListPage.svelte` menampilkan `EmptyState` "Belum ada notifikasi." dan `InfoBox` Galat "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + tombol **Coba Lagi** (`onRetry` → `notificationListService.refresh()`). Kotak Info 1d tetap tampil bersamaan bila berlaku (US8-6).

---

## Phase 11: User Story 9 - Sesi berakhir dan ketukan tanpa sesi yang cocok (Priority: P3)

**Goal**: \*a dan 3a.

**Independent Test**: mock `401`; keluar lalu ketuk notifikasi lama; masuk akun lain lalu ketuk notifikasi akun sebelumnya.

- [X] T041 [US9] Di `NotificationListService.load()`, `ApiError(401)` → tidak menampilkan apa pun (handler UC-02 sudah membuka layar Masuk).
- [X] T042 [US9] Di `handleTap()`, tambahkan cabang 3a sesuai sequence: `currentUserId() === null` → `pages.loginPage.open()` (`/** PNS -> LP : open() */`); berbeda dari `data.recipientId` → `session.openCurrentHome()` (`/** PNS -> AS : openCurrentHome() */`). Tidak membuka detail; setelah masuk, alur UC-02 membuka beranda (FR-004a).

---

## Phase 12: Polish & pemeriksaan lintas-*story*

- [X] T043 Jalankan gerbang `quickstart.md`: `npm run check`, `npm run build`, `npx cap sync android`, dan ketiga `grep` (FSD `features/push-notifications`, `entities/notification`, log token). Perbaiki pelanggaran.
- [X] T044 [P] Pastikan setiap kelas dan metode `class-UC-07.puml` ditemukan dengan nama yang sama di kode (tabel pemetaan plan.md) dan setiap metode punya komentar pesan asal.
- [X] T045 [P] Regresi UC-02/UC-05: masuk/keluar, restoreSession, Riwayat Laporan, Beranda (Laporan Terakhir, tombol 110) tetap sama selain tab Notifikasi. Catat bahwa skenario UC-05 US1-13 ("tepat dua tab") kini PERLU TINJAU ULANG (P-7).
- [X] T046 Jalankan seluruh `quickstart.md` di perangkat Android fisik.

---

## Dependencies & Execution Order

### Ketergantungan fase

- **Phase 1** (T001–T004): tanpa prasyarat. T001 → T002 → T003 → T004.
- **Phase 2** (T005–T022): setelah Phase 1. **Memblokir semua story.** Urutan inti:
  - T005 → T006 → T007 → T008;
  - T005 → T009/T011; T010 paralel;
  - T009/T010/T011 → T012 → T013 → T015;
  - T014 sebelum T019;
  - T016/T017/T018 → T019 → T020 → T021 → T022.
- **Phase 3 (US1)**: setelah Phase 2. MVP.
- **Phase 4 (US3), Phase 5 (US4)**: setelah US1 (`openTarget` di berkas yang sama; **tidak** paralel).
- **Phase 6 (US2)**: setelah US1.
- **Phase 7 (US5)**: setelah Phase 2; entri daftar memakai `openTarget` (US1).
- **Phase 8 (US6)**: setelah US5 (Kotak Info di `load()`).
- **Phase 9 (US7)**: setelah Phase 2.
- **Phase 10 (US8), Phase 11 (US9)**: setelah US5 (US8, US9 T041) dan US1 (US9 T042).
- **Phase 12**: setelah semua story.

### Ketergantungan antar-*story*

- `PushNotificationService` (US1, US3, US4, US9) dan `NotificationListService` (US5, US6, US8, US9) masing-masing satu berkas; tugas di berkas yang sama **tidak** paralel.

### Penanda khusus

| Penanda | Tugas |
|---|---|
| **[PLUGIN]** pemasangan/konfigurasi plugin & Android | T001, T002, T003, T004, T009 |
| **[SHARED]** komponen/infrastruktur bersama | T001, T002, T005–T011, T014, T016, T019, T020 |
| **[UC02/05]** berkas UC-02/UC-05 yang sudah selesai | T014, T016, T022 |

## Parallel Example: Phase 2

```text
T009 DeviceNotifications (shared/lib/device-notifications.ts)
T010 PermissionPromptStore (shared/lib/permission-prompt-store.ts)
T011 Notification (entities/notification)
T016 BottomNav (shared/ui)
T017 kerangka widgets/notification-permission
T018 kerangka pages/notifikasi
```

## Implementation Strategy

1. **MVP:** Phase 1 → Phase 2 → US1. Validasi di perangkat, terutama verifikasi R-02 (layar depan) dan R-06 (ketukan saat aplikasi mati).
2. **Petugas:** US3 → US4 (tujuan sementara Daftar Tugas).
3. **Daftar dan izin:** US5 → US6 → US8.
4. **Ketahanan:** US7 → US9 → US2 (verifikasi).
5. **Polish** → converge → BBT oleh peneliti. Komit oleh peneliti.

## Notes

- Push sungguhan diuji dengan pesan uji Firebase (proyek `lapor-api`) memakai muatan `contracts/push-payload.md`; isi `recipient_id` dengan `mock-user-<hp>` akun yang sedang masuk.
- Penerima 1a–1c (T-09, T-10) ditentukan API; tidak diuji dengan mock.

## Catatan implementasi (2026-12-01)

- **Selesai di kode:** T001–T024, T026–T029, T031–T037, T039–T044. `npm run check` 0 galat (642 berkas), `npm run build` dan `cap sync android` lolos, APK debug terakit (`android/app/build/outputs/apk/debug/app-debug.apk`), grep FSD dan log token bersih, 102/102 nama kelas/anggota `class-UC-07.puml` ditemukan di kode.
- **Diverifikasi di perangkat oleh peneliti (lulus, 2026-12-01):** T025 (US1, termasuk R-02 tampil di layar depan dan R-06 ketukan saat aplikasi mati), T030 (US2), T038 (US7, termasuk R-05 tanpa `google-services.json`), T045 (regresi UC-02/UC-05 di perangkat), T046 (seluruh quickstart). Hasil R-02/R-05/R-06 dicatat di `research.md`.
- **T004:** izin `POST_NOTIFICATIONS` sudah dibawa plugin di manifest gabungan; `AndroidManifest.xml` tidak diubah.
- **T003:** `cap sync` menambah modul `capacitor-push-notifications` di `android/capacitor.settings.gradle` dan `android/app/capacitor.build.gradle` (perubahan nyata, dipertahankan).
- **T019:** `reportDetail.openDetail()` di provider juga memanggil `rememberReportNumber()` (pola rute UC-05) agar tombol Coba Lagi 4a di Detail Laporan bekerja saat dibuka dari notifikasi.
- **Dipasang lebih awal dari urutan story:** isi metode `PushNotificationService`, `NotificationListService`, `NotificationPermissionService`, dan tampilan layar Notifikasi ditulis lengkap saat kerangka dibuat; hasil akhirnya sama dengan tugas per story.
- Tidak ada komit oleh agen.

## Phase 13: Convergence

- [X] T047 Pastikan daftar Notifikasi diminta ulang dari API setiap layar Notifikasi dibuka lagi lewat navigasi kembali (mis. Kembali dari Detail Laporan setelah mengetuk entri), tanpa permintaan `GET /notifications` ganda saat layar dibuka dari tab (`openList()`), di `src/app/routes/notifikasi/+page.svelte` dan/atau `src/features/push-notifications/model/notification-list-service.ts` per FR-003a, US5/AC8 (partial)
