# Catatan Desain · UC-07 Menerima notifikasi

> **STATUS:** FIX (CDR-UC-07, 2026-12-01); keputusan D-1 – D-14 dan P-1 – P-7 di `docs/02-review/CDR-UC-07.md` · **Berkas:** `sequence-UC-07.puml`, `class-UC-07.puml`, `docs/model/class-model.puml` (bagian UC-07 dan perluasan `ApiClient`, `AuthService`)
> **Masukan:**
> - `spec.md` (Clarifications 2026-12-01 sesi 1–4, 13 jawaban; sesi 4 menjawab DT-1);
> - `robustness.puml` (FIX, PDR-UC-07);
> - `docs/01-requirements/domain-model.puml` (Notifikasi dengan judul, isi, waktu, jenis peristiwa; Notifikasi–Laporan);
> - `docs/aturan-diagram.md` §0.4, §3, §4;
> - `docs/design.md` (nama komponen saja);
> - rancangan dan kode UC-02, UC-03, UC-05 (kelas yang dipakai ulang).
>
> **Render:** `sequence-UC-07.puml` (2922 × 4891 px, perlu `-DPLANTUML_LIMIT_SIZE=16384`), `class-UC-07.puml` (2039 × 1673 px), dan `docs/model/class-model.puml` lolos PlantUML (`plantuml.jar` dari ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`).

## 1. Daftar kelas

| Kelas | Stereotip | Asal | Konsep / layar | Keterangan |
|---|---|---|---|---|
| `NotificationListPage` | boundary (baru) | robustness `Layar Notifikasi Warga` dan `Layar Notifikasi Petugas` | S11, P0 | Satu kelas untuk dua layar (D-2). Kotak Info 1d, keadaan 2a/2b. |
| `NotificationPermissionDialog` | boundary (baru) | robustness `Dialog Izin Notifikasi` | penjelasan izin (belum ada di storyboard) | Teks penjelasan + Lanjutkan (FR-009a). |
| `DeviceNotifications` | boundary (baru) | robustness `Notifikasi Perangkat` | notifikasi sistem operasi | Izin, token perangkat, tampilan, dan pendengar terima/ketuk (D-3). |
| `CitizenHomePage` | boundary | robustness `Layar Beranda Warga`; **dipakai ulang tanpa metode baru** | S3 | Memanggil `promptIfFirstTime()` saat dibuka; navigasi bawah [Beranda, Laporan, Notifikasi] (D-13). |
| `TaskListPage` | boundary | robustness `Layar Daftar Tugas`; **dipakai ulang tanpa metode baru** | P1 | Memanggil `promptIfFirstTime()`; navigasi bawah Petugas [Tugas, Notifikasi] (D-13). |
| `LoginPage` | boundary | robustness `Layar Masuk`; **dipakai ulang** (`open()`) | S2 | Tujuan 3a tanpa sesi. |
| `DeviceSettings` | boundary | robustness `Pengaturan Perangkat`; **dipakai ulang dari UC-03** | — | `openAppPermissionSettings()` untuk Buka Pengaturan (1d). |
| `ApiClient` | boundary | robustness `API Lapor Api`; **diperluas** | — | `registerDevice()` (`POST /devices`), `getNotifications()` (`GET /notifications`). |
| `NotificationPermissionService` | control (baru) | `Periksa izin pernah diminta`, `Tampilkan penjelasan izin`, `Minta izin notifikasi`, `Periksa izin notifikasi` | — | Pengelola izin (D-1). |
| `PushNotificationService` | control (baru) | `Daftarkan perangkat`, `Terima notifikasi`, `Tampilkan notifikasi di perangkat`, `Buka tujuan notifikasi`, `3a Buka aplikasi tanpa detail`, `Buka detail laporan UC-05`, `Buka detail kejadian UC-08` | — | Pengelola push (D-1). |
| `NotificationListService` | control (baru) | `Ambil daftar notifikasi`, `Tampilkan daftar notifikasi`, `2a …`, `2b …`, `1d Tampilkan notifikasi dimatikan` | — | Pengelola daftar (D-1). |
| `AuthService` | control | entity `Sesi`/`Pengguna`, `~*a Lanjut ke sesi berakhir UC-02`; **diperluas** | — | `setSessionStartedHandler()`, `currentRole()`, `openCurrentHome()` (D-5). |
| `ReportHistoryService` | control | `Buka detail laporan UC-05`; **dipakai ulang dari UC-05 tanpa perubahan** | — | `openDetail(reportNumber)` (D-10). |
| `Notification` | entity (baru) | robustness `Notifikasi` | Notifikasi (§0.4 `Notification`) | `title`, `body`, `sentAt`, `eventType` dari atribut domain; `incidentId`, `reportNumber`, `recipientId` mewujudkan hubungan domain (D-8). |
| `NotificationEventType` | enum (baru) | atribut domain *jenis peristiwa* | — | Lima nilai (D-9). |
| `NotificationData` | utility (interface) | bentuk data API dan muatan push | — | Sama bentuknya untuk `GET /notifications` dan muatan push. |
| `NotificationPages` | utility (interface) | pola `AuthPages` / `ReportHistoryPages` | — | Tujuan navigasi disuntikkan dari lapisan app (FSD). |
| `IncidentNavigation` | utility (interface) | robustness `Layar Detail Kejadian Petugas Polres/Instansi`, `Layar Penugasan Ditarik` | P2, P2i, P2t (UC-08) | Diisi oleh UC-08 (D-6, DT-1). |
| `PermissionPromptStore` | utility (baru) | penanda "pernah diminta" per perangkat | — | D-7. |
| `PermissionState` | enum | **dipakai ulang dari UC-03** | — | Hasil cek/minta izin. |
| `Session`, `UserRole` | entity, enum | **dipakai ulang dari UC-02** | Sesi | Akun dan peran untuk 3a dan langkah 4. |
| `ApiError`, `NetworkError` | utility | **dipakai ulang dari UC-01** | — | Dasar 2b, \*a, dan pendaftaran gagal diam. |

Entity robustness `Kejadian`, `Status Penanganan`, `Penugasan`, `Disposisi`, `Laporan` tidak menjadi kelas di UC-07: aplikasi hanya membawa rujukannya di `Notification` (`incidentId`, `reportNumber`, `eventType`), karena isi kejadian/laporan dimuat oleh UC-05 dan UC-08.

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

| Kode | Keputusan | Alasan | Status |
|---|---|---|---|
| D-1 | Tiga control baru sesuai tiga calon kelas pengelola di `robustness-notes.md` §1: izin (`NotificationPermissionService`), push (`PushNotificationService`), daftar (`NotificationListService`). | Setiap kelompok berbagi data dan pemicu berbeda (beranda, push/sesi, tab). Tidak ada "controller besar". | Usulan |
| D-2 | **Satu `NotificationListPage` untuk S11 dan P0.** Isi, keadaan, dan perilakunya sama; yang berbeda hanya navigasi bawah menurut peran. | Instruksi `docs/05-instruksi-speckit/UC-07.md` ("pages/notifikasi, dipakai Warga dan Petugas, isi menurut peran"). Robustness tetap menggambar dua boundary karena storyboard memberi dua nama layar. | Usulan |
| D-3 | `DeviceNotifications` membungkus kemampuan notifikasi perangkat: cek/minta izin, token perangkat, tampilan, dan pendengar terima/ketuk. | Satu antarmuka perangkat, seperti `DeviceCamera` dan `PhoneDialer`. Plugin dan layanan push (P-08) diputuskan di plan (P-1). | Usulan |
| D-4 | Notifikasi ditampilkan **sistem operasi lewat plugin**, baik aplikasi di layar belakang maupun di layar depan (T-07), dengan konfigurasi `presentationOptions` plugin. Aplikasi tidak menerima pesan saat notifikasi tiba, sehingga layar Notifikasi yang terbuka tidak dimuat ulang. | FR-002 dan FR-003a. *Direvisi saat plan (P-2):* rancangan awal `handleReceived()` + `display()` dihapus karena Android mengatur tampilan layar depan lewat konfigurasi plugin, bukan pemanggilan per notifikasi. | Revisi plan, untuk CDR |
| D-5 | `AuthService` diperluas: `setSessionStartedHandler(handler)` dipanggil di `restoreSession()` (sesi tersimpan) dan `login()` berhasil, untuk `registerDevice()`; `currentRole()` untuk langkah 4; `openCurrentHome()` untuk 3a (memanggil `openHome()` UC-02 dengan sesi saat ini). | Pola handler seperti `ReportService.setOfflineHandler()` (UC-04) agar `features/login` tidak mengimpor fitur notifikasi. Perluasan kompatibel ke belakang. | Perluasan kelas UC-02 FIX; dicatat di sini dan di CDR (§6) |
| D-6 | Tujuan Petugas lewat antarmuka `IncidentNavigation` (`openIncidentDetail(incidentId)`, `openAssignmentWithdrawn(incidentId)`). Pemilihan P2 vs P2i menurut peran dilakukan UC-08. | UC-08 belum dirancang; antarmuka menjaga UC-07 tidak bergantung pada kelas UC-08. Mengikuti T-08 (tanpa layar sementara). | Usulan. **DT-1 terjawab (clarify sesi 4):** sampai UC-08 selesai, lapisan app mengisi kedua metode dengan `TaskListPage.open()` (Daftar Tugas); UC-08 menggantinya dengan P2/P2i/P2t. Tidak ada kelas atau metode baru. |
| D-7 | `PermissionPromptStore` menyimpan penanda "izin sudah diminta" **per perangkat** (bukan per akun), di penyimpanan biasa perangkat. | FR-009a "sekali per perangkat" (US6-6: tidak muncul lagi setelah keluar/masuk atau ganti akun). Bukan data rahasia. | Usulan |
| D-8 | Hubungan domain diwujudkan sebagai rujukan: Notifikasi–Kejadian = `incidentId`; Notifikasi–Laporan (0..1) = `reportNumber` (null untuk Petugas); Notifikasi–Pengguna = `recipientId`. `recipientId` dipakai untuk 3a (milik akun lain). | `Incident` belum punya identitas di kode, dan isi kejadian/laporan dimuat UC-05/UC-08 lewat nomornya. | Usulan; bentuk data menunggu kontrak tim web |
| D-9 | `NotificationEventType`: `statusChanged` (termasuk permintaan konfirmasi Pemadaman Selesai, T-10), `policeOfficerAssigned` (1b), `disposition`, `polsekPersonnelAssigned`, `assignmentWithdrawn` (1c). | Sesuai catatan jenis peristiwa di *domain model*. Hanya `assignmentWithdrawn` yang mengubah tujuan (P2t); yang lain ke detail sesuai peran. | Kode final menunggu kontrak tim web |
| D-10 | Ketukan Warga memakai ulang `ReportHistoryService.openDetail(reportNumber)` UC-05 (termasuk 4a, 5a, 5b, 5c dan \*a), lewat antarmuka `ReportDetailOpener` di `NotificationPages.reportDetail`. | FR-004 dan FR-005a; tidak menggandakan logika detail. *Revisi plan (P-4):* antarmuka menggantikan tipe `ReportHistoryService` agar `features/push-notifications` tidak mengimpor `features/filter-reports`. | Revisi plan, untuk CDR |
| D-11 | `isGranted()` memanggil `checkPermission()` **setiap** layar Notifikasi dibuka/dimuat ulang dan setiap notifikasi tiba di layar depan. | US6-9: Kotak Info harus muncul setelah izin dimatikan di pengaturan. | Usulan |
| D-12 | Pendaftaran perangkat gagal (jaringan/galat) ditangkap diam-diam di `registerDevice()`; 401 tetap lewat handler UC-02. | FR-001a; tidak ada pesan. | Usulan |
| D-13 | Navigasi bawah adalah komponen UI (`BottomNav`, `docs/design.md` §7.8), bukan kelas: Warga [Beranda, Laporan, Notifikasi]; Petugas [Tugas, Notifikasi]. | Sama dengan UC-05 (design-notes §1: navigasi bawah adalah komponen UI, bukan kelas). Menu Petugas baru di UC-07 (T-12). | Usulan |
| D-14 | Notifikasi ditampilkan tanpa tombol aksi: aplikasi tidak mendaftarkan aksi notifikasi, dan muatan dari API tidak boleh membawa aksi. | FR-008, BR-18, FR-24. | Usulan; butir tim web |

## 3. Operasi baru

| Kelas | Anggota | Pesan asal di sequence |
|---|---|---|
| `NotificationListPage` | `open()`, `showLoading()`, `showPermissionOff()`, `hidePermissionOff()`, `showLoadFailed()`, `showEmpty()`, `showNotifications(notifications)` | `NLS -> NL : …` (langkah 2, 1d, 2a, 2b) |
| `NotificationPermissionDialog` | `open()`, `close()` | `NPS -> PD : open()` / `close()` (prasyarat izin) |
| `DeviceNotifications` | `requestPermission()`, `checkPermission()`, `getDeviceToken()`, `onTapped(handler)` | `NPS -> DN : requestPermission()`, `NPS -> DN : checkPermission()`, `PNS -> DN : getDeviceToken()`, `PNS -> DN : onTapped(…)` |
| `ApiClient` | `registerDevice(deviceToken)`, `getNotifications()` | `PNS -> API : registerDevice(deviceToken)`, `NLS -> API : getNotifications()` |
| `NotificationPermissionService` | konstruktor, `promptIfFirstTime()`, `continueRequest()`, `isGranted()` | `CH/TL -> NPS : promptIfFirstTime()`, `PD -> NPS : continueRequest()`, `PNS/NLS -> NPS : isGranted()` |
| `PushNotificationService` | konstruktor, `registerDevice()`, `handleTap(data)`, `openTarget(notification)` | `AS -> PNS : registerDevice()`, `DN -> PNS : handleTap(data)`, `PNS -> PNS : openTarget()`, `NL -> PNS : openTarget(notification)` |
| `NotificationListService` | konstruktor, `openList()`, `refresh()`, `- load()`, `- sortNewestFirst()` | `NL -> NLS : openList()`, `NL -> NLS : refresh()`, `NLS -> NLS : load()`, `NLS -> NLS : sortNewestFirst()` |
| `AuthService` (lewat `SessionAccess`) | `setSessionStartedHandler(handler)`, `sessionRestored()`, `currentRole()`, `openCurrentHome()` | `PNS -> AS : setSessionStartedHandler(…)`, `PNS -> AS : sessionRestored()`, `PNS -> AS : currentRole()`, `PNS -> AS : openCurrentHome()` |
| `Notification` | konstruktor, `{static} fromData(data)` | `PNS/NLS -> N : Notification.fromData(data)` |
| `PermissionPromptStore` | `wasAsked()`, `markAsked()` | `NPS -> PPS : wasAsked()` / `markAsked()` |
| `IncidentNavigation` | `openIncidentDetail(incidentId)`, `openAssignmentWithdrawn(incidentId)` | `PNS -> IN : …` (langkah 4) |

Pesan yang dipakai ulang tanpa operasi baru: `AS -> CH/TL : open()`, `PNS -> LP : open()` (lewat `NotificationPages.loginPage: PageNavigation`), `NL -> TL : open()`, `NL -> DS : openAppPermissionSettings()`, `PNS -> AS : currentUserId()`, `API -> AS : handleSessionExpired()`, `PNS -> RHS : openDetail(reportNumber)`. Pesan dari aktor (`A -> …`) dan dari sistem operasi ke aktor (`DN -> A`) bukan metode.

## 4. Tabel cek: spec → sequence → robustness → class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| Persiapan (lapisan app) | `PNS -> AS : setSessionStartedHandler(…)`, `PNS -> DN : onTapped(…)` | (penghubung `ESe → CD`, `BN → C3`) | `AuthService.setSessionStartedHandler()` (lewat `SessionAccess`), `DeviceNotifications.onTapped()` |
| Prasyarat izin (FR-009a; T-05) | `AS -> CH/TL : open()`, `CH/TL -> NPS : promptIfFirstTime()`, `NPS -> PPS : wasAsked()`, `opt` belum: `NPS -> PD : open()`, `PD -> NPS : continueRequest()`, `NPS -> PPS : markAsked()`, `NPS -> DN : requestPermission()`, `NPS -> PD : close()` | `Layar Beranda Warga`, `Layar Daftar Tugas`, `Periksa izin pernah diminta`, `Tampilkan penjelasan izin`, `Dialog Izin Notifikasi`, `Minta izin notifikasi` | `NotificationPermissionService.promptIfFirstTime()`, `continueRequest()`; `PermissionPromptStore.wasAsked()`, `markAsked()`; `NotificationPermissionDialog.open()`, `close()`; `DeviceNotifications.requestPermission()` |
| Prasyarat sesi (FR-001a; T-06) | `AS -> PNS : registerDevice()`, `PNS -> DN : getDeviceToken()`, `PNS -> API : registerDevice(deviceToken)`, `alt` 401 / gagal diam / berhasil | `Sesi`, `Daftarkan perangkat`, `API Lapor Api`, `~*a …` | `PushNotificationService.registerDevice()`; `DeviceNotifications.getDeviceToken()`; `ApiClient.registerDevice()` |
| 1. API mengirim notifikasi push (FR-001, FR-010) | `note over API, DN` (peristiwa 1a–1c ditentukan API) | `API Lapor Api`, `Terima notifikasi`, `Kejadian`, `Status Penanganan`, `Penugasan`, `Disposisi` | — (di luar aplikasi; diterima lewat `DeviceNotifications`) |
| 2. Tampil di perangkat (FR-002; T-07) | `DN -> A : notifikasi tampil` (layar belakang dan depan; plugin, P-2) | `Terima notifikasi`, `Periksa izin notifikasi`, `Tampilkan notifikasi di perangkat`, `Notifikasi Perangkat` | — (sistem operasi + konfigurasi plugin; tidak ada metode aplikasi) |
| 2. Daftar Notifikasi (FR-003, FR-003a, FR-003b; T-01, T-02, T-04, T-12) | `A -> NL : tab Notifikasi`, `NL -> NLS : openList()`, `NLS -> NL : open()/showLoading()`, `NLS -> NLS : load()`, `NLS -> API : getNotifications()`, `loop N.fromData`, `NLS -> NLS : sortNewestFirst()`, `NLS -> NL : showNotifications()`; `opt` tarik: `NL -> NLS : refresh()`; `opt` tab Tugas: `NL -> TL : open()` | `Layar Notifikasi Warga/Petugas`, `Ambil daftar notifikasi`, `Tampilkan daftar notifikasi`, `Notifikasi`, `Sesi`, `Buka daftar tugas`, `Layar Daftar Tugas` | `NotificationListService.openList()`, `refresh()`, `load()`, `sortNewestFirst()`; `NotificationListPage.open()`, `showLoading()`, `showNotifications()`; `ApiClient.getNotifications()`; `TaskListPage.open()` |
| 1a / 1b / 1c (FR-005, FR-005a, FR-006, FR-007, FR-008; T-09, T-10) | `note over API, DN`; tampilan lewat langkah 2; tujuan lewat langkah 4 | `Status Penanganan`, `Penugasan`, `Disposisi`, `Notifikasi Perangkat → aktor` | `NotificationEventType`; tanpa aksi notifikasi (D-14) |
| 1d. Izin ditolak (FR-009, FR-009b) | `alt 1d`: `NLS -> NL : showPermissionOff()` / `hidePermissionOff()`; `opt` `NL -> DS : openAppPermissionSettings()`; di langkah 2 `opt izin diberikan` tidak dijalankan | `Periksa izin notifikasi`, `1d Tampilkan notifikasi dimatikan`, `1d Buka pengaturan aplikasi`, `Pengaturan Perangkat` | `NotificationListPage.showPermissionOff()`, `hidePermissionOff()`; `DeviceSettings.openAppPermissionSettings()` |
| 2a. Belum ada notifikasi (FR-003c) | `alt 2a`: `NLS -> NL : showEmpty()` | `2a Tampilkan belum ada notifikasi` | `NotificationListPage.showEmpty()` |
| 2b. Daftar gagal dimuat (FR-003d) | `alt 2b`: `NLS -> NL : showLoadFailed()`; Coba Lagi: `NL -> NLS : refresh()` | `2b Tampilkan gagal memuat notifikasi` | `NotificationListPage.showLoadFailed()`; `NotificationListService.refresh()` |
| 3. Mengetuk notifikasi (FR-004) | `alt` perangkat: `DN -> PNS : handleTap(data)`, `PNS -> AS : currentUserId()`; daftar: `NL -> PNS : openTarget(notification)` | `Notifikasi Perangkat`, `Layar Notifikasi Warga/Petugas`, `Buka tujuan notifikasi`, `Notifikasi`, `Sesi` | `PushNotificationService.handleTap()`, `openTarget()`; `AuthService.currentUserId()` |
| 3a. Tanpa sesi / akun lain (FR-004a; T-11) | `alt 3a`: `PNS -> LP : open()` / `PNS -> AS : openCurrentHome()` | `3a Buka aplikasi tanpa detail`, `Layar Masuk`, `Layar Beranda Warga`, `Layar Daftar Tugas` | `LoginPage.open()` (lewat `PageNavigation`); `AuthService.openCurrentHome()` |
| 4. Membuka detail (FR-004, FR-005a; T-08; DT-1: sebelum UC-08 → Daftar Tugas) | `PNS -> AS : currentRole()`; `alt` Warga: `PNS -> RHS : openDetail(reportNumber)`; penarikan: `PNS -> IN : openAssignmentWithdrawn(incidentId)`; lainnya: `PNS -> IN : openIncidentDetail(incidentId)` | `Pengguna`, `Buka detail laporan UC-05`, `Laporan`, `Layar Detail Laporan`; `Buka detail kejadian UC-08`, `Kejadian`, `Layar Detail Kejadian Petugas Polres/Instansi`, `Layar Penugasan Ditarik` | `AuthService.currentRole()`; `ReportHistoryService.openDetail()`; `IncidentNavigation.openIncidentDetail()`, `openAssignmentWithdrawn()` |
| \*a. 401 (FR-011) | `API -> AS : handleSessionExpired()`, `API --> … : ApiError(401)` (pendaftaran perangkat dan daftar) | `~*a Lanjut ke sesi berakhir UC-02` | `AuthService.handleSessionExpired()` (UC-02) |
| Pascakondisi | `DN -> A` (notifikasi tampil) dan langkah 4 | `Notifikasi Perangkat → aktor`, layar tujuan → aktor | — |

## 4a. Revisi dari `/speckit-plan` (2026-12-01, untuk CDR)

| Kode plan | Perubahan pada sequence/class | Alasan |
|---|---|---|
| P-2 | Hapus `DeviceNotifications.display()`, `DeviceNotifications.onReceived()`, `PushNotificationService.handleReceived()`, dan cabang "layar depan" langkah 2. Tampilan di layar depan diatur konfigurasi `presentationOptions` plugin. | Dokumentasi `@capacitor/push-notifications`: opsi `alert` menampilkan notifikasi di Android saat aplikasi di layar depan; tidak ada API tampil per notifikasi tanpa plugin tambahan (`local-notifications`, tidak diizinkan constitution). Perilaku spec (FR-002, T-07) tetap. |
| P-3 | Tambah `AuthService.sessionRestored(): Promise<void>` dan pesan `PNS -> AS : sessionRestored()` di awal `handleTap()`. | Saat aplikasi dibuka dari ketukan, ketukan bisa tiba sebelum `restoreSession()` selesai sehingga 3a salah membuka layar Masuk. |
| P-4 | `PushNotificationService` menerima `session: SessionAccess` (antarmuka, direalisasi `AuthService`) dan tidak lagi menerima `NotificationPermissionService`; `NotificationPages.reportHistory: ReportHistoryService` menjadi `reportDetail: ReportDetailOpener` (direalisasi `ReportHistoryService`). | Aturan FSD: `features/push-notifications` tidak boleh mengimpor `features/login` atau `features/filter-reports`. Pola sama dengan `ownerProvider` UC-04. |

## 5. Temuan

**Untuk `/speckit-clarify`:** tidak ada.
- ~~**DT-1 · Ketukan notifikasi Petugas sebelum UC-08 dibuat.**~~ **Terjawab** lewat clarify 2026-12-01 sesi 4: sampai UC-08 selesai, ketukan notifikasi Petugas membuka Daftar Tugas (FR-004, US3-5, US4-11). Diwujudkan tanpa kelas baru (D-6). Robustness FIX tidak diubah: atas keputusan peneliti 2026-12-01, panah tetap langsung ke objek detail kejadian (P2/P2i/P2t); perilaku sementara hanya di spec dan design.

**Untuk `/speckit-plan` (keputusan teknis, bukan perilaku):**
- **P-1 · Plugin dan layanan push (D-3).** Instruksi UC-07 menyebut `@capacitor/push-notifications` (perlu proyek Firebase dan `google-services.json` dari tim web; P-08 masih terbuka). Constitution mengizinkan plugin push notifications bila tercatat di plan.
- **P-2 · Tampilan saat layar depan (D-4).** *Diputuskan di plan: konfigurasi `presentationOptions`, lihat §4a.* Catatan awal: `@capacitor/push-notifications` di Android tidak menampilkan notifikasi saat aplikasi di layar depan; `display()` kemungkinan membutuhkan `@capacitor/local-notifications` (plugin tambahan, perlu dicatat di plan dan diizinkan constitution) atau saluran notifikasi native. Diputuskan di plan.
- **P-3 · Urutan saat aplikasi dibuka dari ketukan notifikasi.** `handleTap()` dapat terpicu sebelum `restoreSession()` selesai, sehingga `currentUserId()` masih `null` dan 3a salah membuka layar Masuk. Plan harus menahan penanganan ketukan sampai sesi dipulihkan.
- **P-4 · Penyimpanan `PermissionPromptStore` (D-7):** `@capacitor/preferences` (sudah terpasang).
- **P-5 · Rute:** layar Notifikasi untuk Warga dan Petugas (mis. `/notifikasi`); `IncidentNavigation` sementara dipetakan ke rute Daftar Tugas (`/tugas`) sampai UC-08 (DT-1).

**Butir untuk tim web:** bentuk `NotificationData` (D-8, D-9: `id`, `title`, `body`, `sentAt`, `eventType`, `incidentId`, `reportNumber`, `recipientId`) yang sama untuk `GET /notifications` dan muatan push; muatan push tanpa aksi (D-14); `POST /devices` mengaitkan token ke akun yang masuk terakhir (T-06).

## 6. Dampak ke UC lain

| UC | Artefak | Dampak | Tindakan |
|---|---|---|---|
| UC-02 | class `AuthService` (CDR FIX) | Ditambah `setSessionStartedHandler()`, `currentRole()`, `openCurrentHome()`; perilaku UC-02 tidak berubah (D-5). Diagram UC-02 tidak disentuh; perluasan dicatat di `class-model.puml` bagian `AuthService` (`' --- UC-07 ---`). | Diputuskan di CDR-UC-07 |
| UC-02 | kode `TaskListPage` | Navigasi bawah Petugas [Tugas, Notifikasi] dan panggilan `promptIfFirstTime()` | Implement UC-07 |
| UC-05 | kode `CitizenHomePage`, `ReportHistoryPage`, `BottomNav` | Tab Notifikasi ditambah (sesuai UC-05 FR-001 "ditambah di UC-07"); `CitizenHomePage` memanggil `promptIfFirstTime()` | Implement UC-07; spec dan BBT UC-05 US1-13 ("tepat dua tab") perlu disesuaikan — **PERLU TINJAU ULANG** UC-05 US1-13 (tabnya kini tiga sesuai keputusan yang memang menunda tab Notifikasi ke UC-07) |
| UC-05 | class `ApiClient` | Ditambah `registerDevice()`, `getNotifications()` | Dicatat di `class-model.puml` |
| UC-08 | rancangan | Harus menyediakan `IncidentNavigation` (P2/P2i/P2t) | Saat `/speckit-design` UC-08 |

## 7. Daftar cek

**Sequence (§3.4)**
- [x] Semua langkah spec.md ada sebagai pembatas `== … ==` (prasyarat izin, prasyarat sesi + 1, 1, 2, 3, 4).
- [x] Semua alur alternatif ada di blok `alt`/`opt`: 1a–1c (catatan langkah 1 dan cabang langkah 4), 1d, 2a, 2b, 3a, \*a.
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness, kecuali objek pembantu `PermissionPromptStore`, `IncidentNavigation`, `NotificationPages` (§3.2 butir 9; D-6, D-7).
- [x] Teks *use case* ditempel sebagai `note left of A`.

**Class (§4.4)**
- [x] Setiap metode punya pesan asal di sequence (dicek dengan skrip; metode yang dipakai ulang tanpa pesan UC-07 tidak dicantumkan di `class-UC-07.puml`).
- [x] Atribut bertipe TypeScript; enum `NotificationEventType` dan `PermissionState`; `IncidentStatus` tidak terlibat.
- [x] Stereotip lengkap; tidak ada kelas ganda di model bersama (`ApiClient`, `AuthService` hanya diperluas).
- [x] Hubungan entity sesuai *domain model* (atribut Notifikasi; hubungan ke Kejadian, Laporan, Pengguna sebagai rujukan, D-8).
- [ ] Nama kelas dan metode dapat ditemukan di kode: dicek saat CDR dan converge.

## 8. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-07.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 9. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- `NotificationListService(page: NotificationListPageView, ...)` dan `NotificationPermissionService(dialog: NotificationPermissionDialogView, ...)` mengikuti kode.
- `ApiError.code: string` ditambahkan.

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Prasyarat "mengizinkan notifikasi" bertentangan dengan alternatif 1d (izin ditolak); pascakondisi "mengetahui" tidak dapat diamati.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").
