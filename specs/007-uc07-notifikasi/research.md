# Research · UC-07 Menerima notifikasi

> Fase 0 `/speckit-plan` (2026-12-01). Setiap butir: **Keputusan**, **Alasan**, **Alternatif**. Sumber plugin: dokumentasi resmi `@capacitor/push-notifications` (capacitorjs.com/docs/apis/push-notifications dan README di repositori `ionic-team/capacitor-plugins`), dibaca 2026-12-01. Butir yang tidak dijelaskan dokumentasi ditandai **verifikasi di perangkat**.

## R-01 · Plugin push

- **Keputusan:** `@capacitor/push-notifications` versi mayor yang sama dengan `@capacitor/core` (`^8`, pola yang sama dengan `@capacitor/app-launcher` dan `@capacitor/network`). Dipasang di implement, lalu `npx cap sync`.
- **Alasan:** batasan khusus UC-07 dan constitution ("Plugin Capacitor: … push notifications"). Dokumentasi: di Android cukup menaruh `google-services.json` di `android/app/`, tanpa menambah Firebase SDK atau mengubah manifest.
- **Alternatif:** layanan push lain (P-08 belum diputuskan tim web). Ditolak untuk sekarang karena instruksi UC-07 menyebut plugin ini; bila P-08 memutuskan lain, plan diulang.

## R-02 · Tampilan saat aplikasi di layar depan (T-07) — revisi design P-2

- **Keputusan:** atur `plugins.PushNotifications.presentationOptions: ['alert', 'sound']` di `capacitor.config.ts`. Notifikasi ditampilkan plugin/sistem operasi baik di layar belakang maupun di layar depan. Aplikasi **tidak** memasang pendengar `pushNotificationReceived`, sehingga daftar yang terbuka tidak dimuat ulang (T-07).
- **Alasan:** dokumentasi: `alert` — "the push notification is displayed in a native dialog. Only available on Android"; `banner`/`list` di Android sama dengan `alert`. Tidak ada API untuk menampilkan satu notifikasi dari kode tanpa `@capacitor/local-notifications`, dan plugin itu **tidak** ada di daftar plugin yang diizinkan constitution. Karena itu metode `display()`, `onReceived()`, dan `handleReceived()` di design dihapus (design-notes §4a).
- **Risiko, verifikasi di perangkat:** dokumentasi tidak menyebut apakah tampilan layar depan masuk ke panel notifikasi. US1-13 diuji di perangkat. Bila tidak tampil sesuai spec, opsi cadangan adalah `@capacitor/local-notifications`, yang memerlukan amandemen constitution dan keputusan peneliti.
- **Alternatif:** `local-notifications` (ditolak; constitution); tampilan dalam aplikasi (ditolak; spec T-07 meminta tampil di perangkat).

## R-03 · Izin notifikasi (T-05, Android 13+)

- **Keputusan:** `DeviceNotifications.checkPermission()` → `PushNotifications.checkPermissions()`; `requestPermission()` → `requestPermissions()`. Pemetaan ke `PermissionState` UC-03: `granted` → `granted`; `prompt` dan `prompt-with-rationale` → `prompt`; `denied` → `denied`. Di peramban (pengembangan) panggilan gagal → `granted` (pola `DevicePermissions`).
- **Alasan:** dokumentasi: Android 12 ke bawah selalu `granted` dan `requestPermissions()` tidak menampilkan dialog; Android 13 wajib memeriksa lalu meminta. Dialog penjelasan + Lanjutkan (FR-009a) tetap tampil sekali per perangkat di semua versi; di Android ≤ 12 dialog sistem memang tidak muncul.
- **Alternatif:** memakai `DevicePermissions` UC-03 (ditolak; kelas itu khusus kamera dan lokasi).

## R-04 · Penanda "izin sudah diminta" (D-7, FR-009a)

- **Keputusan:** `PermissionPromptStore` di `shared/lib` memakai `@capacitor/preferences` (sudah terpasang, diizinkan constitution) dengan kunci `notification_permission_asked`. Tidak dihapus saat keluar akun.
- **Alasan:** "sekali per perangkat" (US6-6). Bukan data rahasia, jadi tidak perlu penyimpanan aman.
- **Alternatif:** `localStorage` WebView (ditolak; dapat terhapus terpisah dari data aplikasi); per akun (ditolak; T-05).

## R-05 · Token perangkat dan pendaftaran (T-06, FR-001a)

- **Keputusan:** `DeviceNotifications.getDeviceToken()` memanggil `PushNotifications.register()` dan menunggu peristiwa `registration` (token) atau `registrationError` (→ lempar galat), dengan batas waktu `REQUEST_TIMEOUT_MS`. `PushNotificationService.registerDevice()` lalu memanggil `ApiClient.registerDevice(token)`. Semua galat selain 401 ditangkap diam-diam.
- **Alasan:** dokumentasi: `register()` "will trigger the 'registration' event with the push token or 'registrationError'". `register()` tidak meminta izin, sehingga pendaftaran berjalan apa pun status izin (T-06).
- **Risiko, verifikasi di perangkat:** dokumentasi tidak menyebut perilaku tanpa `google-services.json`. Diperlakukan sebagai `registrationError` atau batas waktu → diam (FR-001a). Aplikasi tidak boleh macet; diuji di perangkat tanpa berkas Firebase.
- **Token tidak ditulis ke log** (FR-012).

## R-06 · Ketukan saat aplikasi dibuka dari notifikasi (P-3)

- **Keputusan:** `DeviceNotifications.onTapped()` memasang pendengar `pushNotificationActionPerformed` di konstruktor `PushNotificationService`, yang dibuat di `app/providers/notification.ts` dan diimpor di `+layout.svelte` sebelum `restoreSession()`. `handleTap()` lebih dulu menunggu `session.sessionRestored()` (revisi design P-3). `AuthService` menyimpan promise yang selesai di akhir `restoreSession()` (cabang mana pun).
- **Alasan:** tanpa penantian, `currentUserId()` masih `null` saat aplikasi baru dibuka, dan 3a salah membuka layar Masuk.
- **Risiko, verifikasi di perangkat:** dokumentasi tidak menyebut apakah `pushNotificationActionPerformed` terpicu saat aplikasi dibuka dari keadaan mati (*cold start*). Diuji di perangkat (US1-3 dengan aplikasi ditutup paksa). Pemasangan pendengar sedini mungkin adalah praktik yang paling aman.

## R-07 · Bentuk muatan push dan data daftar (D-8, D-9)

- **Keputusan:** satu bentuk data untuk `GET /notifications` dan muatan push (`contracts/push-payload.md`): judul/isi di bagian `notification` FCM, dan `data` berisi `id`, `jenis`, `incident_id`, `report_no` (kosong untuk Petugas), `recipient_id`, `waktu` (ISO 8601). `DeviceNotifications` mengubah `data` FCM (selalu string) menjadi `NotificationData`. Pemetaan `jenis` → `NotificationEventType`: `status_berubah` → `statusChanged`, `penugasan_polres` → `policeOfficerAssigned`, `disposisi` → `disposition`, `penugasan_polsek` → `polsekPersonnelAssigned`, `penarikan` → `assignmentWithdrawn`. Nilai tak dikenal → muatan diabaikan untuk navigasi; aplikasi dibuka seperti biasa.
- **Alasan:** pola kode API Indonesia → enum Inggris seperti `INCIDENT_STATUS_VALUES` (NFR-08). `recipient_id` dibutuhkan untuk 3a (T-11).
- **Alternatif:** muatan hanya berisi `id`, lalu aplikasi mengambil detail notifikasi (ditolak; menambah satu permintaan API saat diketuk).

## R-08 · Rute dan tujuan ketukan

- **Keputusan:**
  - `/notifikasi`: satu rute untuk Warga dan Petugas (di luar grup `(warga)`), merangkai `NotificationListPage`.
  - Warga: `NotificationPages.reportDetail.openDetail(reportNumber)` = `reportHistoryService.openDetail()` UC-05, yang membuka `/riwayat/detail` dan memuat `GET /reports/{no}`. Muatan membawa nomor laporan; rute detail UC-05 yang ada dipakai (instruksi "/riwayat/[no]" dipenuhi lewat `openDetail(no)`, bukan rute baru).
  - Petugas: `IncidentNavigation` sementara diisi `taskListPage.open()` (`/tugas`) untuk kedua metode sampai UC-08 (clarify DT-1). UC-08 menggantinya dengan `/tugas/[id]` dan rute P2t.
- **Alasan:** tidak menambah rute detail baru; mengikuti keputusan DT-1.
- **Alternatif:** rute `/riwayat/[no]` baru (ditolak; menggandakan detail UC-05).

## R-09 · Navigasi bawah per peran (T-12, D-13)

- **Keputusan:** `shared/ui/BottomNav` diperluas dengan prop `role: 'citizen' | 'officer'` dan `active: 'home' | 'reports' | 'notifications' | 'tasks'`, serta callback `onNotifications`, `onTasks`. Warga: Beranda, Laporan, Notifikasi. Petugas: Tugas, Notifikasi. Ikon `notifikasi` sudah ada di `Icon.svelte`; ikon tugas memakai ikon yang ada (`laporan`), keputusan tampilan di implement mengikuti Figma.
- **Alasan:** satu komponen, token sama (design.md §7.8).
- **Alternatif:** dua komponen terpisah (ditolak; duplikasi).

## R-10 · Letak FSD

- **Keputusan:**
  - `entities/notification`: `Notification` (model) + label tidak diperlukan.
  - `features/push-notifications`: `NotificationPermissionService`, `PushNotificationService`, `NotificationListService`, `NotificationPages`, `IncidentNavigation`, `SessionAccess`, `ReportDetailOpener`.
  - `widgets/notification-permission`: `NotificationPermissionDialog` (dipakai dua halaman: Beranda Warga dan Daftar Tugas).
  - `pages/notifikasi`: `NotificationListPage`.
  - `shared/lib`: `DeviceNotifications`, `PermissionPromptStore`.
  - `shared/api`: `registerDevice()`, `getNotifications()`, `NotificationData`, `NotificationEventType`, mock.
- **Alasan:** batasan khusus UC-07; dialog dipakai dua halaman sehingga cocok sebagai widget. Fitur tidak mengimpor fitur lain (revisi P-4: `SessionAccess`, `ReportDetailOpener`).
- **Alternatif:** dialog di `shared/ui` (ditolak; berisi teks dan logika fitur).

## R-11 · API tiruan dan pengujian push

- **Keputusan:** `shared/api/mock/notifications.ts`: `POST /devices` → 204; `GET /notifications` → daftar contoh per peran sesi tiruan, ditambah mode kosong dan galat seperti mock UC-05. Push sungguhan tidak dapat ditiru oleh API tiruan; untuk BBT dipakai proyek Firebase (dari tim web, atau proyek uji peneliti sampai P-08 selesai) dan pesan uji dari Firebase Console / HTTP v1 dengan muatan `contracts/push-payload.md`.
- **Alasan:** pola mock UC-01 – UC-05.
- **Catatan:** `google-services.json` tidak dikomit sebelum ada kesepakatan dengan tim web (butir P-08).

## Verifikasi perangkat (peneliti, 2026-12-01)

| Butir | Yang diuji | Hasil |
|---|---|---|
| R-02 | Notifikasi tampil saat aplikasi di layar depan (`presentationOptions`) — US1-13 | lulus (diuji peneliti di perangkat Android, 2026-12-01) |
| R-05 | Aplikasi tetap dapat dipakai tanpa `google-services.json`; pendaftaran gagal diam — US7-5 | lulus (diuji peneliti di perangkat Android, 2026-12-01) |
| R-06 | Ketukan notifikasi saat aplikasi mati (*cold start*) membuka tujuan yang benar — US1-3 | lulus (diuji peneliti di perangkat Android, 2026-12-01) |
