# Catatan Desain · UC-03 Mengirim laporan karhutla

> **STATUS:** FIX (CDR-UC-03, 2026-11-30) · **Berkas:** `sequence-UC-03.puml`, `class-UC-03.puml`, `docs/model/class-model.puml` (bagian UC-03)
> **Masukan:** `spec.md` (dengan Clarifications 2026-11-30), `robustness.puml` (FIX, PDR-UC-03), `docs/01-requirements/domain-model.puml`, `docs/aturan-diagram.md` §0.4, §3, §4, `docs/design.md` (nama komponen saja), kode UC-01/UC-02 yang sudah ada (untuk nama kelas yang dipakai ulang)

## 1. Daftar kelas

| Kelas | Stereotip | Asal | Konsep / layar | Keterangan |
|---|---|---|---|---|
| `CitizenHomePage` | boundary | robustness `Layar Beranda Warga`; **dipakai ulang dari UC-02** | S3 Beranda Warga | Tanpa metode baru. Tombol LAPOR (§7.9 design.md) memanggil `ReportService.startReport()`. `open()` dipakai untuk 2a Kembali, 2b, 4a, dan Kembali ke Beranda. |
| `PermissionPage` | boundary | robustness `Layar Izin Kamera dan Lokasi` | S3a | Penjelasan + Lanjutkan; pesan penolakan + Buka Pengaturan / Kembali. |
| `DeviceSettings` | boundary | robustness `Pengaturan Perangkat` | — | Membuka pengaturan izin aplikasi di perangkat. |
| `DeviceCamera` | boundary | robustness `Kamera Perangkat` | — | Kamera saja, tanpa galeri (FR-05). Balikan `null` = dibatalkan (2b). |
| `PhotoPreviewPage` | boundary | robustness `Layar Pratinjau Foto` | usulan S3b | Ulangi / Lanjutkan. |
| `ReportFormPage` | boundary | robustness `Layar Isi Laporan` | S4, S4b | Foto, lokasi (mencari / didapat / 3a + Coba Lagi), keterangan "n/300", Kirim Laporan, pesan 6a dan 8c. |
| `CancelReportDialog` | boundary | robustness `Dialog Batalkan Laporan` | usulan S4c | "Batalkan laporan?" Ya / Tidak (§7.12 Dialog). |
| `ReportSentPage` | boundary | robustness `Layar Laporan Terkirim` | S5 | Layar hasil (§7.10). |
| `OutOfAreaPage` | boundary | robustness `Layar Di Luar Wilayah` | S5b | Telepon 110 (UC-06) + Kembali ke Beranda. |
| `DuplicateReportPage` | boundary | robustness `Layar Laporan Ganda` | S5c | Nomor laporan Warga, nomor laporan utama, status yang diikuti. |
| `ApiClient` | boundary | robustness `API Lapor Api`; **dipakai ulang dari UC-01/UC-02** | — | UC-03 menambah `postReport()`. |
| `ReportService` | control | robustness C1, CI, C2, CP, CF, C3, CH, CX, CB, C2a1–C2a3, C3a, C4a, C9, C8a, C8b, C8c, C7a (calon kelas pengelola formulir laporan) | — | Lihat §2. |
| `ReportSubmissionService` | control | robustness C6, C6a, C7, C7k, C7a, \*a (calon kelas pengelola pengiriman) | — | Dipakai ulang UC-04 untuk kirim ulang draf. |
| `AuthService` | control | **dipakai ulang dari UC-02** | — | Hanya `handleSessionExpired()` (\*a), dipicu `ApiClient` lewat handler UC-02. |
| `Report` | entity | robustness `Laporan` | Laporan (§0.4 `Report`) | `deviceReportId`, foto, lokasi, keterangan, waktu lapor, nomor laporan, kejadian. |
| `Photo` | entity | robustness `Foto` | Foto (§0.4 `Photo`) | Satu per laporan (clarify). |
| `GeoLocation` | entity | robustness `Lokasi` | Lokasi (§0.4 `GeoLocation`) | `latitude`, `longitude`, `accuracyM`. |
| `Incident` | entity | robustness `Kejadian`, `Status Penanganan` | Kejadian (§0.4 `Incident`) | Status dan nomor laporan utama dari balikan API. |
| `IncidentStatus` | enum | robustness `Status Penanganan`; **sudah ada di model bersama** | Status Penanganan | Tanpa perubahan. |
| `ReportPages` | utility (interface) | pola P-1 UC-02 | — | Navigasi halaman disuntikkan dari lapisan app (lihat D-10). |
| `DevicePermissions`, `PermissionState` | utility, enum | objek infrastruktur (§3.2 butir 9) untuk CI dan 2a | — | `granted`, `prompt`, `denied`, `permanentlyDenied`. |
| `LocationProvider`, `LocationUnavailableError` | utility | objek infrastruktur untuk C3 dan 3a | — | Batas 30 detik lewat parameter. |
| `PhotoCompressor` | utility | objek infrastruktur untuk C7 | — | Memperkecil foto tanpa menghapus EXIF lokasi (NFR-05). |
| `CapturedImage` | utility (interface) | balikan `DeviceCamera.takePhoto()` | — | `blob` dan `takenAt`. |
| `ReportSubmissionData` | utility (interface) | bentuk data untuk `ApiClient` | — | Pola sama dengan `CitizenRegistrationData`/`LoginRequestData`. |
| `ReportResult` | utility | balikan `postReport()` | — | Nomor laporan, status, penanda ganda, nomor laporan utama. |
| `ReportFieldError`, `ReportField` | utility, enum | balikan `Report.validate()` | — | `photo`, `location`, `description` (lihat D-1). |
| `SubmitOutcome`, `SubmitOutcomeKind` | utility, enum | balikan `ReportSubmissionService.submit()` | — | `sent`, `duplicate`, `invalid`, `offline`, `outOfArea`, `sessionExpired`, `failed`. |
| `OutOfAreaError` | utility | galat 8a dari `ApiClient` | — | Dipisah dari `ApiError` (lihat D-2). |
| `NetworkStatus`, `ApiError`, `NetworkError`, `PageNavigation`, `Citizen` | utility / entity | **dipakai ulang tanpa perubahan** | — | — |

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

- **Dua kelas control nyata, bukan satu "controller besar".** `robustness-notes.md` §1 mencatat dua calon kelas pengelola: formulir laporan dan pengiriman laporan.
  - `ReportService` memegang laporan yang sedang dibuat (`currentReport`, `currentPhoto`) dan navigasi antar-layar UC-03: izin, kamera, pratinjau, lokasi, keterangan, batal, dan layar hasil.
  - `ReportSubmissionService` hanya mengirim satu `Report`: periksa (6), cek jaringan, perkecil foto, kirim (7), lalu memetakan balikan ke `SubmitOutcome` (8, 8a–8c, 7a, \*a). Kelas ini tidak menyentuh layar, sehingga UC-04 dapat memakainya ulang untuk kirim ulang draf.
- **T-08 diputuskan di sini: nomor unik perangkat dibuat sekali di konstruktor `Report(photo)`** (UUID acak). Nilainya dipakai ulang di setiap percobaan kirim laporan yang sama (termasuk setelah 8c) dan ikut tersimpan bila laporan menjadi draf (UC-04), sesuai FR-13. Perilaku yang teramati tidak berubah.
- **Waktu lapor = `photo.takenAt`**, diisi di konstruktor `Report` (clarify T-05). `takenAt` berasal dari `DeviceCamera` saat foto diambil (jam perangkat).
- **Pengambilan lokasi** dimulai di `acceptPhoto()` setelah `ReportFormPage.open(report)` (clarify: saat layar Isi Laporan terbuka). `LocationProvider.getCurrentLocation(30000)` melempar `LocationUnavailableError` bila 30 detik habis atau layanan lokasi mati. Coba Lagi memanggil `locate()` lagi. Akurasi tidak dibandingkan dengan ambang apa pun.
- **Pemeriksaan 6** ada di `Report.validate()`:
  - `photo` hilang atau kosong (pengaman);
  - `location === null` → `ReportField.location`; layar menampilkan pesan 3a lewat `showLocationError()`;
  - `descriptionLength() > 300` → "Keterangan paling banyak 300 karakter.".
  `descriptionLength()` juga dipakai penghitung "n/300" (D-4).
- **Pemeriksaan jaringan** memakai ulang `NetworkStatus.isOnline()`. `NetworkError` dari `ApiClient` (gagal terhubung, batas waktu habis) juga menjadi `offline` → UC-04 (clarify T-09). Di sequence, UC-04 digambar sebagai `ref over RS`.
- **401 (\*a).** Mekanisme UC-02 dipakai tanpa perubahan. `ApiClient` memanggil handler yang didaftarkan `AuthService` (`handleSessionExpired()`), lalu melempar `ApiError(401)`. `ReportSubmissionService` memetakannya ke `sessionExpired`, dan `ReportService` tidak melakukan apa pun lagi karena layar Masuk sudah dibuka. `ApiClient` tetap tidak bergantung langsung pada `AuthService` (D-4 UC-02).
- **8a membuang isian** lewat `discardReport()` sebelum `OutOfAreaPage.open()`. 4a memanggil `discardReport()` dari `CancelReportDialog`. Setelah berhasil (9, 8b) laporan tidak dibuang secara eksplisit. LAPOR berikutnya selalu membuat `Report` baru, jadi tidak ada perilaku tambahan.
- **`Incident`** dibuat dari `ReportResult`. Untuk laporan baru, `mainReportNumber` = nomor laporan itu sendiri; untuk laporan ganda, nomor laporan utama dari API. `Report.markSent(reportNumber, incident)` menyimpan keduanya agar `ReportSentPage` dan `DuplicateReportPage` cukup menerima `report`.
- **Label status** "Diterima" dan label status lain pada S5c diambil dari peta `docs/design.md` §2.3 (komponen `Lencana/Status` §7.4), bukan ditulis langsung.
- **Teks pesan** diambil apa adanya dari spec.md (penjelasan dan penolakan izin, "Mencari lokasi…", pesan 3a, 6a, 8a, 8b, 8c, "Laporan terkirim", "Batalkan laporan?").
- **Komponen UI** (`docs/design.md`, hanya nama): Tombol LAPOR §7.9, Foto laporan §7.5, Kolom Isian §7.3 (keterangan, keadaan Galat untuk 6a), Kotak info §7.7 (pesan 3a, 8c), Layar hasil §7.10 (S5, S5b, S5c), Dialog §7.12 (4a), Lencana status §7.4. Pilihan akhir diserahkan ke plan.
- **Privasi.** Koordinat dan token tidak ditulis ke log. Lokasi hanya diambil lewat `locate()` saat laporan dibuat, tanpa pelacakan latar belakang (NFR-04).

## 3. Operasi baru

| Kelas | Operasi | Pesan asal di sequence |
|---|---|---|
| `PermissionPage` | `showExplanation(): void` | `RS -> PP : showExplanation()` (2a) |
| `PermissionPage` | `showDenied(): void` | `RS -> PP : showDenied()` (2a ditolak, dua tempat) |
| `DeviceSettings` | `openAppPermissionSettings(): void` | `PP -> DS : openAppPermissionSettings()` (2a) |
| `DeviceCamera` | `takePhoto(): Promise<CapturedImage \| null>` | `RS -> CAM : takePhoto()` (2) |
| `PhotoPreviewPage` | `show(photo: Photo): void` | `RS -> PV : show(photo)` (2) |
| `ReportFormPage` | `open(report: Report): void` | `RS -> RF : open(report)` (2) |
| `ReportFormPage` | `showLocating(): void` | `RS -> RF : showLocating()` (3) |
| `ReportFormPage` | `showLocation(location: GeoLocation): void` | `RS -> RF : showLocation(location)` (3) |
| `ReportFormPage` | `showLocationError(): void` | `RS -> RF : showLocationError()` (3a, 6a) |
| `ReportFormPage` | `showCharCount(length: number): void` | `RF -> RF : showCharCount(length)` (4) |
| `ReportFormPage` | `showFieldErrors(fieldErrors: ReportFieldError[]): void` | `RS -> RF : showFieldErrors(fieldErrors)` (6a) |
| `ReportFormPage` | `showSendFailed(): void` | `RS -> RF : showSendFailed()` (8c) |
| `ReportFormPage` | `resumeEditing(): void` | `CD -> RF : resumeEditing()` (4a tidak) |
| `CancelReportDialog` | `open(): void` | `RF -> CD : open()` (4a) |
| `ReportSentPage` | `open(report: Report): void` | `RS -> SP : open(report)` (9) |
| `OutOfAreaPage` | `open(): void` | `RS -> OA : open()` (8a) |
| `DuplicateReportPage` | `open(report: Report): void` | `RS -> DP : open(report)` (8b) |
| `ApiClient` | `postReport(data: ReportSubmissionData): Promise<ReportResult>` | `SS -> API : postReport(data)` (7) |
| `ReportService` | `ReportService(pages, submission, permissions, camera, locationProvider)` | `note over RS, SS` (instans dibuat di lapisan app, pola P-1) |
| `ReportService` | `startReport(): Promise<void>` | `CH -> RS : startReport()` (1) |
| `ReportService` | `requestPermissions(): Promise<void>` | `PP -> RS : requestPermissions()` (2a) |
| `ReportService` | `openCamera(): Promise<void>` | `RS -> RS : openCamera()` (1, 2a, Ulangi) |
| `ReportService` | `retakePhoto(): Promise<void>` | `PV -> RS : retakePhoto()` (2 Ulangi) |
| `ReportService` | `acceptPhoto(): Promise<void>` | `PV -> RS : acceptPhoto()` (2 Lanjutkan) |
| `ReportService` | `locate(): Promise<void>` | `RS -> RS : locate()`, `RF -> RS : locate()` (3, 3a Coba Lagi) |
| `ReportService` | `updateDescription(text: string): number` | `RF -> RS : updateDescription(text)` (4) |
| `ReportService` | `discardReport(): void` | `CD -> RS : discardReport()` (4a), `RS -> RS : discardReport()` (8a) |
| `ReportService` | `submit(): Promise<void>` | `RF -> RS : submit()` (5) |
| `ReportSubmissionService` | `ReportSubmissionService(api, network, compressor)` | `note over RS, SS` |
| `ReportSubmissionService` | `submit(report: Report): Promise<SubmitOutcome>` | `RS -> SS : submit(report)` (5) |
| `Report` | `Report(photo: Photo)` | `RS -> R : new Report(photo)` (2) |
| `Report` | `setLocation(location: GeoLocation): void` | `RS -> R : setLocation(location)` (3) |
| `Report` | `setDescription(text: string): void` | `RS -> R : setDescription(text)` (4) |
| `Report` | `descriptionLength(): number` | `RS -> R : descriptionLength()` (4) |
| `Report` | `validate(): ReportFieldError[]` | `SS -> R : validate()` (6) |
| `Report` | `toSubmissionData(compressedPhoto: Blob): ReportSubmissionData` | `SS -> R : toSubmissionData(compressedPhoto)` (7) |
| `Report` | `markSent(reportNumber: string, incident: Incident): void` | `SS -> R : markSent(reportNumber, incident)` (8, 8b) |
| `Photo` | `Photo(blob: Blob, takenAt: Date)` | `RS -> P : new Photo(blob, takenAt)` (2) |
| `GeoLocation` | `GeoLocation(latitude, longitude, accuracyM)` | `LOC -> G : new GeoLocation(…)` (3) |
| `Incident` | `Incident(status: IncidentStatus, mainReportNumber: string)` | `SS -> I : new Incident(status, mainReportNumber)` (8) |
| `DevicePermissions` | `checkCameraAndLocation(): Promise<PermissionState>` | `RS -> PM : checkCameraAndLocation()` (1) |
| `DevicePermissions` | `requestCameraAndLocation(): Promise<PermissionState>` | `RS -> PM : requestCameraAndLocation()` (2a) |
| `LocationProvider` | `getCurrentLocation(timeoutMs: number): Promise<GeoLocation>` | `RS -> LOC : getCurrentLocation(30000)` (3) |
| `PhotoCompressor` | `compress(photo: Photo): Promise<Blob>` | `SS -> PC : compress(photo)` (7) |

Total: **44 operasi baru** (termasuk 6 konstruktor) pada 19 kelas, ditambah atribut `ReportService.currentReport` dan `currentPhoto`. Dipakai ulang tanpa perubahan: `CitizenHomePage.open()`, `AuthService.handleSessionExpired()`, `NetworkStatus.isOnline()`. Dicek dengan skrip: setiap metode baru di `class-UC-03.puml` punya pesan asal di `sequence-UC-03.puml`; empat metode `ApiClient` lain berasal dari sequence UC-01/UC-02.

## 4. Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| 1. Warga menekan LAPOR | `A -> CH : tekan "LAPOR"`; `CH -> RS : startReport()`; `RS -> PM : checkCameraAndLocation()` | Warga → Layar Beranda Warga → *Mulai laporan* (C1) → *Periksa izin kamera dan lokasi* (CI) | `ReportService.startReport()`, `DevicePermissions.checkCameraAndLocation()` |
| 2. Kamera; memotret; pratinjau Ulangi / Lanjutkan | `RS -> RS : openCamera()`; `RS -> CAM : takePhoto()`; `RS -> P : new Photo(…)`; `RS -> PV : show(photo)`; Ulangi: `PV -> RS : retakePhoto()`; Lanjutkan: `PV -> RS : acceptPhoto()`, `RS -> R : new Report(photo)`, `RS -> RF : open(report)` | CI → *Buka kamera* (C2) → Kamera Perangkat → *Tampilkan pratinjau foto* (CP) → Layar Pratinjau Foto; Ulangi → C2; Lanjutkan → *Simpan foto dan waktu lapor* (CF) → Foto, Laporan; CF → Layar Isi Laporan | `ReportService.openCamera()`, `DeviceCamera.takePhoto()`, `Photo(…)`, `PhotoPreviewPage.show()`, `ReportService.retakePhoto()`, `ReportService.acceptPhoto()`, `Report(photo)`, `ReportFormPage.open()` |
| 3. GPS, akurasi, waktu otomatis | `RS -> RS : locate()`; `RS -> RF : showLocating()`; `RS -> LOC : getCurrentLocation(30000)`; `LOC -> G : new GeoLocation(…)`; `RS -> R : setLocation(location)`; `RS -> RF : showLocation(location)` | CF → *Ambil lokasi GPS* (C3) → Lokasi; C3 → Layar Isi Laporan; waktu lapor di CF → Laporan | `ReportService.locate()`, `ReportFormPage.showLocating()`, `LocationProvider.getCurrentLocation()`, `GeoLocation(…)`, `Report.setLocation()`, `ReportFormPage.showLocation()` (waktu: `Report(photo)` → `photo.takenAt`) |
| 4. Menulis keterangan ≤ 300, tanpa kategori | `A -> RF : ketik keterangan`; `RF -> RS : updateDescription(text)`; `RS -> R : setDescription(text)`; `RS -> R : descriptionLength()`; `RF -> RF : showCharCount(length)` | Warga → Layar Isi Laporan → *Hitung karakter keterangan* (CH) → Layar Isi Laporan | `ReportService.updateDescription()`, `Report.setDescription()`, `Report.descriptionLength()`, `ReportFormPage.showCharCount()` |
| 5. Menekan Kirim Laporan | `A -> RF : tekan "Kirim Laporan"`; `RF -> RS : submit()`; `RS -> SS : submit(report)` | Warga → Layar Isi Laporan → *Periksa isian laporan* (C6) | `ReportService.submit()`, `ReportSubmissionService.submit()` |
| 6. Memeriksa foto, lokasi, keterangan | `SS -> R : validate()` | C6 → Laporan, Foto, Lokasi | `Report.validate()` |
| 7. Memperkecil foto, mengirim beserta nomor unik | `SS -> N : isOnline()`; `SS -> PC : compress(photo)`; `SS -> R : toSubmissionData(…)`; `SS -> API : postReport(data)` | C6 → *Perkecil foto* (C7) → Foto; C7 → *Kirim laporan* (C7k) → Laporan; C7k → API Lapor Api | `NetworkStatus.isOnline()`, `PhotoCompressor.compress()`, `Report.toSubmissionData()`, `ApiClient.postReport()` |
| 8. API menyimpan, mengembalikan nomor laporan | `API --> SS : ReportResult(…)`; `SS -> I : new Incident(status, mainReportNumber)`; `SS -> R : markSent(reportNumber, incident)` | C7k → API Lapor Api; C7k → *Tampilkan laporan terkirim* (C9) | `Incident(…)`, `Report.markSent()` |
| 9. Layar Laporan Terkirim + Kembali ke Beranda | `SS --> RS : SubmitOutcome(sent, report)`; `RS -> SP : open(report)`; `SP -> CH : open()` | C9 → Laporan, Kejadian, Status Penanganan; C9 → Layar Laporan Terkirim → Warga; → *Kembali ke beranda* (CB) → Layar Beranda Warga | `ReportSentPage.open()`, `CitizenHomePage.open()` |
| 2a. Izin belum ada / ditolak / ditolak permanen | `RS -> PP : showExplanation()`; `PP -> RS : requestPermissions()`; `RS -> PM : requestCameraAndLocation()`; `RS -> PP : showDenied()`; `PP -> DS : openAppPermissionSettings()`; `PP -> CH : open()` | CI → *2a Tampilkan penjelasan izin* → Layar Izin; → *2a Minta izin*; → *2a Tampilkan cara mengaktifkan izin*; → *2a Buka pengaturan izin* → Pengaturan Perangkat; → CB | `PermissionPage.showExplanation()`, `ReportService.requestPermissions()`, `DevicePermissions.requestCameraAndLocation()`, `PermissionPage.showDenied()`, `DeviceSettings.openAppPermissionSettings()`, `CitizenHomePage.open()` |
| 2b. Kamera dibatalkan | `CAM --> RS : null`; `RS -> CH : open()` | Kamera Perangkat → CB → Layar Beranda Warga | `CitizenHomePage.open()` |
| 3a. GPS gagal; Coba Lagi | `LOC --> RS : LocationUnavailableError`; `RS -> RF : showLocationError()`; `RF -> RS : locate()` | C3 → *3a Tampilkan aktifkan GPS* → Layar Isi Laporan; Layar Isi Laporan → C3 | `ReportFormPage.showLocationError()`, `ReportService.locate()` |
| 4a. Keluar sebelum Kirim | `RF -> CD : open()`; ya: `CD -> RS : discardReport()`, `RS -> CH : open()`; tidak: `CD -> RF : resumeEditing()` | Layar Isi Laporan → *4a Tampilkan konfirmasi batal* → Dialog Batalkan Laporan; ya → *Buang isian laporan* (CX) → Laporan, CB; tidak → *4a Lanjutkan mengisi* → Layar Isi Laporan | `CancelReportDialog.open()`, `ReportService.discardReport()`, `CitizenHomePage.open()`, `ReportFormPage.resumeEditing()` |
| 6a. Isian salah; lokasi belum ada | `SS --> RS : SubmitOutcome(invalid, fieldErrors)`; `RS -> RF : showFieldErrors(fieldErrors)`; opt `RS -> RF : showLocationError()` | C6 → *6a Tandai bagian yang salah* → Layar Isi Laporan; C6 → *3a Tampilkan aktifkan GPS* | `ReportFormPage.showFieldErrors()`, `ReportFormPage.showLocationError()` |
| 7a. Tidak terhubung / gagal terhubung / batas waktu habis | `N --> SS : false` atau `API --> SS : NetworkError`; `SS --> RS : SubmitOutcome(offline)`; `ref over RS : UC-04` | C7k → *7a Lanjut ke UC-04* | (rincian di UC-04) |
| 8a. Di luar Sekadau | `API --> SS : OutOfAreaError`; `SS --> RS : SubmitOutcome(outOfArea)`; `RS -> RS : discardReport()`; `RS -> OA : open()`; `OA -> CH : open()` | C7k → *8a Tampilkan di luar wilayah* → Layar Di Luar Wilayah; C8a → CX → Laporan; → CB | `ReportService.discardReport()`, `OutOfAreaPage.open()`, `CitizenHomePage.open()` |
| 8b. Laporan ganda | `ReportResult(…, isDuplicate)`; `SS -> I : new Incident(…)`; `SS -> R : markSent(…)`; `SS --> RS : SubmitOutcome(duplicate, report)`; `RS -> DP : open(report)`; `DP -> CH : open()` | C7k → *8b Tampilkan laporan ganda* → Laporan, Kejadian, Status Penanganan; → Layar Laporan Ganda; → CB | `Incident(…)`, `Report.markSent()`, `DuplicateReportPage.open()`, `CitizenHomePage.open()` |
| 8c. Galat validasi API / server / tak terduga | `API --> SS : ApiError(status)`; `SS --> RS : SubmitOutcome(failed)`; `RS -> RF : showSendFailed()` | C7k → *8c Tampilkan gagal mengirim* → Layar Isi Laporan | `ReportFormPage.showSendFailed()` |
| \*a. 401 saat mengirim | `API -> AS : handleSessionExpired()`; `API --> SS : ApiError(401)`; `SS --> RS : SubmitOutcome(sessionExpired)` | C7k → *\*a Lanjut ke sesi berakhir UC-02* | `AuthService.handleSessionExpired()` (UC-02) |
| Pascakondisi | Jalur `SubmitOutcome(sent)` / `SubmitOutcome(duplicate)`; pengiriman ke Admin Polres/Polsek di API, tidak digambar | — | — |

**Cakupan control robustness:** ke-26 control (C1, CI, C2, CP, CF, C3, CH, C6, C7, C7k, C9, CB, CX, C2a1–C2a4, C3a, C4a, C4b, C6a, C7a, C8a, C8b, C8c, CXa) punya pesan di sequence. Ke-11 boundary robustness menjadi kelas boundary (`API Lapor Api` = `ApiClient`). Entity menjadi `Report`, `Photo`, `GeoLocation`, `Incident`, dan `IncidentStatus`.

## 5. Temuan

Tidak ada langkah spec yang tidak dapat digambarkan, jadi **tidak ada temuan untuk /speckit-clarify**. Butir di bawah ini adalah keputusan desain yang perlu disetujui peneliti, atau butir untuk tim web.

| Kode | Temuan | Usulan / tindak lanjut |
|---|---|---|
| D-1 | `FieldError` (UC-01, FIX) terikat ke `RegistrationField`, sehingga tidak dapat memuat `photo`, `location`, atau `description`. | **Diputuskan (CDR): kelas baru `ReportFieldError` + `ReportField`**; kelas FIX UC-01 tidak diubah. |
| D-2 | 422 dipakai untuk 8a (`out_of_area`) dan untuk validasi API (8c). | `ApiClient.postReport()` membaca kode galat di isi respons: `out_of_area` → `OutOfAreaError`; 422 lainnya → `ApiError` → 8c. **Butir untuk tim web:** pastikan kode `out_of_area` ada di kontrak. |
| D-3 | Balikan `POST /reports` belum final. | Usulan isi: `report_no`, `status` (nilai mentah → `IncidentStatus` di `ApiClient`), `is_duplicate`, `main_report_no`. Pada laporan ganda, nomor laporan Warga sendiri tetap dikembalikan (clarify Q5). Untuk laporan baru, `main_report_no` boleh kosong dan diisi = `report_no`. **Butir untuk tim web.** |
| D-4 | "Dihitung apa adanya" belum menyebut cara menghitung emoji dan karakter gabungan. | Usulan: hitung per *code point* (`Array.from(text).length`), dipakai di `descriptionLength()` untuk penghitung dan 6a. **Butir untuk tim web:** API harus menghitung dengan cara yang sama agar 300 karakter tidak ditolak API (8c). Kasus uji BBT (huruf dan spasi) tidak terpengaruh. |
| D-5 | `PhotoPreviewPage` (S3b) dan `CancelReportDialog` (S4c) belum ada di storyboard. | Sudah disetujui sebagai boundary di PDR-UC-03. Storyboard perlu ditambah sebelum implement. |
| D-6 | Tombol Telepon 110 di `OutOfAreaPage` adalah UC-06 (belum dirancang; urutan pengembangan terakhir). | **Diputuskan (CDR): diimplementasikan sekarang** sebagai tautan `tel:110` (plan R-19). Perilaku lengkap UC-06 tidak dirancang di UC-03. |
| D-7 | 7a meneruskan ke UC-04, yang belum dirancang. | **Diputuskan (CDR):** titik sambung `offlineHandler` (P-1c, §7); sampai UC-04 ada, Warga tetap di Isi Laporan tanpa pesan. BBT US7 ditunda ke BBT UC-04 (plan P-7). |
| D-8 | Asosiasi *domain model* yang di kode tidak berbentuk sama. | Ditandai konseptual dengan `note on link` (pola D-8 UC-02): `Citizen "1" -- "0..*" Report` (pelapor dikenali API dari token); `Report "1" *-- "1" Photo` (domain 1..*, UC-03 satu foto); `Report --> Incident` (domain `Kejadian o-- Laporan`, di kode dilihat dari Laporan). |
| D-9 | T-08: saat nomor unik perangkat dibuat. | **Diputuskan di desain** (§2): dibuat sekali di `Report(photo)` dan dipakai ulang. Tidak mengubah perilaku teramati. |
| D-10 | `ReportPages` memuat tipe kelas halaman, padahal features tidak boleh mengimpor pages (FSD). | Di kode, setiap field bertipe interface struktural dengan metode yang sama (pola P-1 UC-02). Ditulis di `note` class diagram; rinciannya di plan. |
| D-11 | T-10: ukuran target foto. | Ditetapkan di plan bersama tim web (parameter `PhotoCompressor`). |

**Butir untuk tim web (dikumpulkan):** kode `out_of_area` (D-2), bentuk balikan `POST /reports` termasuk nomor laporan Warga pada laporan ganda (D-3), cara menghitung 300 karakter (D-4), kiriman ulang dengan `device_report_id` sama (FR-13), dan P-15.

## 6. Daftar cek

### §3.4 Sequence

- [x] Semua langkah spec.md ada sebagai pembatas `== … ==`: langkah 1–9, 2a, 4a, dan Kembali ke Beranda. 3a, 6a, 7a, 8a–8c, dan \*a ada di blok `alt`/`opt` dalam pembatas langkahnya.
- [x] Semua alur alternatif ada di blok `alt`/`opt`: 2a (prompt, diizinkan, ditolak, ditolak permanen, Buka Pengaturan, Kembali), 2b, 3a (+ Coba Lagi), 4a (ya/tidak), 6a (+ lokasi), 7a (sebelum dan saat mengirim), 8a, 8b, 8c, \*a.
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4; 26/26 control).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness. Objek tambahan hanya infrastruktur dan tipe data (§1, §2).
- [x] Teks *use case* ditempel sebagai `note left of A` (§3.2 butir 2); `~*a` dipakai agar tidak dirender sebagai butir daftar.
- [x] Pesan ke API ditulis sebagai metode `ApiClient`, dengan *endpoint* di `note right` (§3.2 butir 6).
- [x] Tidak ada logika API yang digambar (wilayah, 50 m, pengelompokan); hanya balikan dan kode HTTP (§3.2 butir 7).
- [x] `activate`/`deactivate` tidak dipakai, jadi konsisten (§3.2 butir 8).

### §4.4 Class

- [x] Setiap metode punya pesan asal di sequence: 44/44 metode baru (tabel §3), dicek dengan skrip. Konstruktor control berasal dari `note over RS, SS`, mengikuti pola P-1 UC-02.
- [x] Atribut bertipe TypeScript; enum `IncidentStatus` dipakai ulang sesuai §0.4; enum baru `PermissionState`, `ReportField`, `SubmitOutcomeKind`.
- [x] Stereotip lengkap. Tidak ada kelas ganda di `class-model.puml` (59 kelas/interface/enum, dicek dengan skrip); `ApiClient` diperluas, bukan digandakan.
- [x] Hubungan entity sesuai *domain model* lewat peta §0.4 (Laporan–Foto, Laporan–Lokasi, Kejadian–Laporan, Warga–Laporan), dengan catatan konseptual (D-8).
- [ ] Nama kelas dan metode ada di kode dengan nama yang sama. **Belum dapat dicek** karena kode UC-03 belum ditulis. Dicek saat CDR dan converge.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan agen. Render dan cek keterbacaannya sebelum pengecekan diagram dan CDR.

## 7. Penyelarasan P-1 (2026-11-30) · DITERIMA SAAT CDR

> Diterapkan atas persetujuan peneliti saat CDR-UC-03, untuk menyelaraskan diagram dengan plan.md (temuan **P-1**, research R-06, R-07, R-17) sebelum `/speckit-tasks`.

**Alasan:** di FSD, `shared` tidak boleh mengimpor `entities`; `discardReport()` dipakai di dua jalur dengan tujuan berbeda; dan UC-04 butuh titik sambung.

| No | Sebelum | Sesudah | Pesan sequence terdampak |
|---|---|---|---|
| a | `LocationProvider.getCurrentLocation(): Promise<GeoLocation>`; `LOC -> G : new GeoLocation(…)` | `Promise<LocationReading>`; `interface LocationReading <<utility>>` (`latitude`, `longitude`, `accuracyM`); `ReportService ..> GeoLocation : membuat`; `LocationProvider ..> LocationReading : menghasilkan` | `LOC --> RS : LocationReading`; `RS -> G : new GeoLocation(…)` |
| b | `PhotoCompressor.compress(photo: Photo)` | `compress(photo: CapturedImage)`; `Photo ..\|> CapturedImage`; `PhotoCompressor ..> CapturedImage` | `SS -> PC : compress(photo)` tetap (catatan tipe) |
| c | — | `ReportService` + `- offlineHandler: ((report: Report) => void) \| null` | catatan di cabang 7a: `offlineHandler?.(report)` |
| d | 4a: `RS -> CH : open()` setelah `discardReport()` | `CD -> CH : open()`; `CancelReportDialog ..> CitizenHomePage : membuka` | 4a ya |

**Tidak berubah:** nama metode lain, robustness (FIX, PDR-UC-03), perilaku spec.md. Setiap metode tetap punya pesan asal di sequence (dicek ulang dengan skrip: 48/48 metode di class-UC-03 (44 baru + 4 dipakai ulang); 4 metode `ApiClient` lain dari UC-01/UC-02).

**Berkas yang ikut diselaraskan:** `sequence-UC-03.puml`, `class-UC-03.puml`, `docs/model/class-model.puml` (bagian UC-03, 60 kelas tanpa duplikat), plan.md (P-1).

**Daftar cek §4.4 setelah perubahan:**
- [x] Setiap metode punya pesan asal di sequence.
- [x] Atribut bertipe; enum sesuai.
- [x] Stereotip lengkap, termasuk `LocationReading` «utility». Tidak ada kelas ganda di model bersama.
- [x] Hubungan entity sesuai *domain model* (catatan konseptual D-8).
- [ ] Nama di kode sama dengan diagram. Dicek saat implement dan converge.

## PERLU TINJAU ULANG · perluasan `Report` oleh UC-05 (D-1, keputusan peneliti 2026-12-01) · DITERIMA CDR-UC-05 2026-12-01

UC-05 memakai `Report` untuk laporan yang dibaca dari API (`GET /reports/mine`, `GET /reports/{no}`). Usulan perubahan pada kelas FIX ini:
- `photo: Photo` menjadi `Photo | null`;
- `Report "1" *-- "0..1" Photo`;
- anggota baru `photoUrls`, `fromSummary()`, `fromDetail()`, `status()`, `isRejected()`, `isDuplicate()`;
- `deviceReportId = ''` untuk laporan dari API.

Perilaku UC-03 tidak berubah. Pemakai `report.photo` hanya diberi penjaga `null`. `Incident` juga dipindah ke `entities/incident` dan konstruktornya diperluas dengan parameter opsional (UC-05 D-5, P-1).

Rincian: `specs/005-uc05-riwayat-status/design-notes.md` §7. **Diterima CDR-UC-05 (2026-12-01):** `class-UC-03.puml` diperbarui (`photo: Photo | null`, `Report "1" *-- "0..1" Photo`, anggota UC-05 dengan komentar revisi, catatan `Incident`) dan tetap FIX dengan catatan revisi di kepala berkas. `sequence-UC-03.puml` tidak berubah, karena alur UC-03 tetap.

## 8. PERLU TINJAU ULANG · lokasi dan wilayah di Beranda Warga (clarify 2026-12-02, setelah CDR) · DITERIMA CDR REVISI 2026-12-02

> Sumber: `spec.md` FR-004, FR-016, FR-019, FR-020, FR-021 dan US9; `robustness.puml` revisi disetujui (`robustness-notes.md` §5, `docs/02-review/PDR-UC-03.md`). `sequence-UC-03.puml`, `class-UC-03.puml`, dan `docs/model/class-model.puml` diperbarui.

### 8.1 Kelas

| Kelas | Stereotip | Status | Peran (robustness) |
|---|---|---|---|
| `HomeLocationService` | control | **baru** | *Tampilkan penjelasan izin lokasi*, *Ambil lokasi beranda*, *Periksa wilayah* |
| `OutOfAreaDialog` | boundary | **baru** | Popup Di Luar Wilayah (S3d) |
| `ReportReadiness` | enum | **baru** | hasil `checkBeforeReport()` |
| `HomeLocationPages` | utility | **baru** | halaman yang disuntikkan (pola P-1) |
| `AreaCheckData` | utility | **baru** | balikan `ApiClient.checkArea()` |
| `CitizenHomePage` | boundary | perluasan | 8 metode tampilan lokasi |
| `ReportService` | control | perluasan perilaku | `startReport()` memanggil `checkBeforeReport()` dulu; tanpa metode baru |
| `DevicePermissions` | utility | perluasan | `checkLocation()`, `requestLocation()` |
| `PermissionPromptStore` | utility | perluasan (UC-07) | konstruktor `PermissionPromptStore(key)` |
| `ApiClient` | boundary | perluasan | `checkArea(location)` |

### 8.2 Operasi baru

| Pesan sequence | Operasi | Kelas |
|---|---|---|
| `CH -> HLS : promptIfFirstTime()` | `promptIfFirstTime(): Promise<void>` | `HomeLocationService` |
| `HLS -> CH : showLocationPrompt()` / `hideLocationPrompt()` | `showLocationPrompt()`, `hideLocationPrompt()` | `CitizenHomePage` |
| `CH -> HLS : continueRequest()` | `continueRequest(): Promise<void>` | `HomeLocationService` |
| `HLS -> PM : requestLocation()` / `checkLocation()` | `requestLocation()`, `checkLocation()` | `DevicePermissions` |
| `CH -> HLS : loadLocation()` | `loadLocation(): Promise<void>` | `HomeLocationService` |
| `HLS -> CH : showLocating()` / `showLocation(location)` / `showOutsideArea()` / `showLocationDenied()` / `showLocationUnavailable()` | 5 operasi | `CitizenHomePage` |
| `HLS -> API : checkArea(location)` | `checkArea(location: GeoLocation): Promise<AreaCheckData>` | `ApiClient` |
| `RS -> HLS : checkBeforeReport()` | `checkBeforeReport(): Promise<ReportReadiness>` | `HomeLocationService` |
| `RS -> CH : showLocationRequired()` | `showLocationRequired(): void` | `CitizenHomePage` |
| `RS -> OAD : open()`, `OAD -> OAD : close()` | `open()`, `close()` | `OutOfAreaDialog` |

### 8.3 Keputusan desain

- **D-11 · Control tersendiri.**
  - `HomeLocationService` berada di slice baru `features/home-location`.
  - `ReportService` memanggilnya lewat interface struktural `HomeLocationCheck { checkBeforeReport() }`, disuntikkan lapisan app (pola D-10: features tidak saling mengimpor).
- **D-12 · Urutan izin.**
  - Rute Beranda menjalankan `await homeLocationService.promptIfFirstTime()` lalu `notificationPermissionService.promptIfFirstTime()` (UC-07).
  - `promptIfFirstTime()` baru selesai setelah Warga menekan Lanjutkan dan dialog sistem tertutup, sehingga penjelasan izin notifikasi selalu tampil sesudahnya.
- **D-13 · Penanda sekali per perangkat.**
  - `PermissionPromptStore` diberi kunci: `notification_permission_asked` (UC-07, tetap) dan `location_permission_asked` (baru). Instans default yang sudah ada tidak berubah.
- **D-14 · `checkBeforeReport()`.**
  - Bila pencarian lokasi sedang berjalan, metode menunggu (`pending`). Bila belum ada lokasi, `loadLocation()` dijalankan sekali lagi.
  - Hasil:
    - izin ditolak → `permissionDenied`;
    - tanpa lokasi → `locationUnavailable`;
    - `outsideArea` hanya bila API menjawab `inside: false`;
    - selain itu (termasuk gagal cek wilayah) → `ready`.
  - Pada `permissionDenied` dan `ready`, `ReportService` melanjutkan alur 2a yang sudah ada (`checkCameraAndLocation()` → layar Izin atau kamera). Jadi meminta izin lokasi lagi memakai layar Izin Kamera dan Lokasi (FR-021).
- **D-15 · Lokasi laporan tidak dipakai ulang.**
  - `ReportService.locate()` (3a) tetap mengambil lokasi sendiri di Isi Laporan (US9-10).
  - `HomeLocationService` hanya menyimpan lokasi untuk tampilan dan cek wilayah, di memori, tanpa log (constitution VI).
- **D-16 · API.**
  - `checkArea()` memanggil `GET /api/areas/check?lat=&lng=` (permintaan ke tim web butir 7). Balikan `{ inside, district }` → `AreaCheckData`.
  - Mock: `inside` = kotak Sekadau yang sama dengan mock `POST /reports`. Skenario `localStorage["mock-wilayah"]` = `gagal` atau `lambat`.
  - Di mode live tanpa endpoint (404) → gagal → tanpa lencana.

### 8.4 Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| FR-019 penjelasan izin lokasi sekali | `CH -> HLS : promptIfFirstTime()`; `HLS -> PPL : wasAsked()`; `HLS -> CH : showLocationPrompt()` | Layar Beranda → *Tampilkan penjelasan izin lokasi* → Layar Beranda | `HomeLocationService.promptIfFirstTime()`, `CitizenHomePage.showLocationPrompt()` |
| FR-019 Lanjutkan → dialog sistem | `CH -> HLS : continueRequest()`; `HLS -> PM : requestLocation()`; `hideLocationPrompt()` | *Tampilkan penjelasan izin lokasi* → *2a Minta izin* | `continueRequest()`, `DevicePermissions.requestLocation()` |
| FR-019 ambil lokasi (dibuka / ditarik) | `CH -> HLS : loadLocation()`; `HLS -> PM : checkLocation()`; `HLS -> LOC : getCurrentLocation(30000)`; `new GeoLocation()` | Layar Beranda → *Ambil lokasi beranda* → Lokasi | `loadLocation()`, `checkLocation()` |
| FR-019 tampilan koordinat / mencari / izin ditolak / GPS gagal | `showLocation()`, `showLocating()`, `showLocationDenied()`, `showLocationUnavailable()` | *Ambil lokasi beranda* → Layar Beranda | 4 metode `CitizenHomePage` |
| FR-020 cek wilayah ke API | `HLS -> API : checkArea(location)` | *Ambil lokasi beranda* → *Periksa wilayah* → API | `ApiClient.checkArea()` |
| FR-020 lencana di luar wilayah | `HLS -> CH : showOutsideArea()` | *Periksa wilayah* → Layar Beranda | `CitizenHomePage.showOutsideArea()` |
| FR-021 LAPOR: siap? | `CH -> RS : startReport()`; `RS -> HLS : checkBeforeReport()` | Layar Beranda → *Mulai laporan* → *Ambil lokasi beranda* | `ReportService.startReport()`, `HomeLocationService.checkBeforeReport()` |
| FR-021 GPS tetap gagal | `RS -> CH : showLocationRequired()` | *Mulai laporan* → Layar Beranda | `CitizenHomePage.showLocationRequired()` |
| FR-021 di luar wilayah → popup | `RS -> OAD : open()`; Tutup `OAD -> OAD : close()` | *Mulai laporan* → *Tampilkan popup di luar wilayah* → Popup Di Luar Wilayah → *Kembali ke beranda* | `OutOfAreaDialog.open()`, `close()` |
| FR-021 izin ditolak → minta lagi | `RS -> PM : checkCameraAndLocation()` → 2a (sudah ada) | *Mulai laporan* → *Periksa izin kamera dan lokasi* | tanpa perubahan |

### 8.5 Daftar cek (§3.4, §4.4)

- [x] Langkah tambahan sebagai pembatas `== … ==`; keadaan alternatif di `alt`/`opt`.
- [x] Setiap pesan baru terpetakan ke control robustness revisi.
- [x] Tidak ada perilaku di luar spec; wilayah hanya dari API (FR-016).
- [x] Setiap metode baru punya pesan asal (8.2).
- [x] Atribut bertipe; enum `ReportReadiness` baru (bukan status kejadian, §0.4 tidak terpengaruh).
- [x] Tidak ada kelas ganda: `PermissionPromptStore`, `DevicePermissions`, `ApiClient`, `CitizenHomePage` diperluas di tempatnya.
- [ ] Nama di kode: dicek saat converge (kode belum dibuat).

### 8.6 Temuan

Tidak ada temuan untuk `/speckit-clarify`. Satu ketergantungan luar: endpoint wilayah API (butir 7 permintaan ke tim web).

### 8.7 Dampak hilir

- `plan.md`, `tasks.md`, `quickstart.md` UC-03 (dan catatan UC-07 untuk urutan izin).
- Kode:
  - slice baru `features/home-location`;
  - `features/submit-report` (`ReportService.startReport()`, interface `HomeLocationCheck`);
  - `shared/lib` (`DevicePermissions`, `PermissionPromptStore(key)`);
  - `shared/api` (`checkArea`, `AreaCheckData`, mock);
  - `pages/beranda-warga` (tampilan lokasi, dialog izin lokasi, `OutOfAreaDialog`);
  - rute Beranda;
  - `app/providers`.
- `docs/design.md` §8 Beranda; storyboard S3d.

**Status:** CDR revisi lolos, disetujui peneliti 2026-12-02. **Berikutnya:** `/speckit-tasks` → `/speckit-implement`.

### 8.8 Penyelarasan setelah CDR revisi (converge T085, 2026-12-02)

- `ReportService` mendapat parameter konstruktor opsional ke-6 `homeLocation?: HomeLocationCheck` (implementasi T076). Alasannya: features tidak boleh saling mengimpor (D-10), jadi `HomeLocationService` disuntikkan lewat tipe struktural `HomeLocationCheck { checkBeforeReport() }`, direalisasikan oleh `HomeLocationService`.
- `ReportPages.citizenHomePage` bertipe `CitizenHomePage` (memakai `showLocationRequired()`), dan `ReportPages` mendapat `outOfAreaDialog: OutOfAreaDialog`.
- Pesan dan metode di sequence tidak berubah; ini hanya penyelarasan tipe dan konstruktor di `class-UC-03.puml` dan `class-model.puml`.

## 9. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-03.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 10. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- Tipe atribut `ReportPages` dan `HomeLocationPages` diganti dengan interface tampilan di kode (`CitizenHomePageView`, `PermissionPageView`, `PhotoPreviewPageView`, `ReportFormPageView`, `ReportResultPageView`, `OutOfAreaPageView`, `OutOfAreaDialogView`, `CitizenHomeLocationView`).
- `HomeLocationService(..., api: Pick<ApiClient, 'checkArea'>, ...)` mengikuti kode.
- `ApiClient.checkArea(location: { latitude: number; longitude: number })` mengikuti kode.
- `HomeLocationCheck.checkBeforeReport(): Promise<ReportReadinessValue>` mengikuti kode.
- `ApiError.code: string` ditambahkan.

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## 11. PERLU TINJAU ULANG · penyuntingan nomor langkah (2026-12-13, setelah CDR) · DITERIMA 2026-12-13

> Ini catatan penyuntingan, bukan sesi clarify, karena alur dan perilaku tidak berubah.

Bagian Beranda di teks UC-03 dijadikan langkah awal alur utama, sehingga nomor langkah lain bergeser.

| Lama | Baru |
|---|---|
| bagian "Lokasi dan wilayah di Beranda Warga" (di luar langkah) | langkah 1–2; alternatif 1a, 2a, 2b, 2c, 2d, 3a, 3b |
| langkah 1–9 | langkah 3–11 |
| 2a, 2b, 3a, 4a | 4a, 4b, 5a, 6a |
| 6a, 7a | 8a, 9a |
| 8a, 8b, 8c | 10a, 10b, 10c |
| `~*a` | `~*a` (tetap) |

Perubahan di `sequence-UC-03.puml` hanya catatan teks use case, judul pemisah (`== N. … ==`), label `alt`/`opt`/`else`, dan catatan yang menyebut nomor langkah.

Pesan, peserta, dan urutannya tidak berubah. `class-UC-03.puml` tidak berubah.

Bagian sebelumnya di berkas ini (termasuk tabel §8.4) memakai nomor lama; bacalah dengan tabel ini.

**Keputusan peneliti (2026-12-13): diterima** (dialog "Catatan penyuntingan", langsung di `main`).
