# Pengecekan Diagram dan CDR · UC-03 Mengirim laporan karhutla

> Disiapkan agen pada 2026-11-30. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama, termasuk keputusan temuan plan P-1 sampai P-10 sesuai usulan. Status `sequence-UC-03.puml`, `class-UC-03.puml`, dan `design-notes.md` menjadi `FIX (CDR-UC-03, 2026-11-30)`.
> **Berkas:** specs/003-uc03-kirim-laporan/spec.md, robustness.puml (FIX, PDR-UC-03), sequence-UC-03.puml, class-UC-03.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/post-reports.md, quickstart.md, docs/model/class-model.puml

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Pembatas `== … ==` untuk langkah 1–9, 2a, 4a, dan Kembali ke Beranda. Blok `alt`/`opt` untuk 2a (prompt, diizinkan, ditolak, permanen, Buka Pengaturan, Kembali), 2b, 3a + Coba Lagi, 4a ya/tidak, 6a (+ lokasi), 7a (sebelum dan saat mengirim), 8a, 8b, 8c, dan \*a (design-notes §4, §6). |
| Objek sequence sesuai robustness yang FIX | Lolos | 26/26 control robustness punya pesan. 11 boundary → `CitizenHomePage`, `PermissionPage`, `DeviceSettings`, `DeviceCamera`, `PhotoPreviewPage`, `ReportFormPage`, `CancelReportDialog`, `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage`, `ApiClient`. Entity → `Report`, `Photo`, `GeoLocation`, `Incident` (+ `IncidentStatus`). Objek tambahan hanya infrastruktur/tipe data (`DevicePermissions`, `LocationProvider`, `PhotoCompressor`, `NetworkStatus`), dijelaskan di design-notes §2. |
| Setiap metode class berasal dari pesan sequence | Lolos | 48/48 metode (44 baru + 4 dipakai ulang: `CitizenHomePage.open`, `PageNavigation.open`, `AuthService.handleSessionExpired`, `NetworkStatus.isOnline`) punya pesan asal, dicek dengan skrip setelah penyelarasan P-1; 4 metode `ApiClient` lain dari sequence UC-01/UC-02. Konstruktor control tercatat di `note over RS, SS`. |
| Tidak ada perilaku di luar spec.md | Lolos | Teks pesan sama persis dengan Clarifications spec. UC-04 (7a) hanya `ref`, dan UC-06 (Telepon 110) hanya tombol. Kode 422 `out_of_area` adalah pemetaan teknis (D-2), bukan perilaku baru. |

**Render:** robustness sudah dirender peneliti (`out/specs/003-uc03-kirim-laporan/robustness/robustness-UC-03.png`). Sequence, class, dan model bersama belum dirender di lingkungan agen (lihat butir tertunda 1). Label `*a` sudah ditulis `~*a`.

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas/metode `class-UC-03.puml` → lapisan/slice/segmen/berkas FSD beserta pesan asalnya. Bagian "Urutan panggilan" mengikuti sequence untuk 1/2a, 2/2b, 3/3a, 4, 4a, dan 5–9 beserta cabang 6a, 7a, 8a–8c, \*a. Empat ketidakcocokan lapisan (P-1a–d) diselaraskan ke diagram (design-notes §7). |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Hal di luar spec tidak dibuat dan dicatat sebagai temuan: galat kamera selain batal (P-5), kembali dari layar hasil (P-6), 7a sementara tanpa pesan (P-7), teks "Foto belum ada." yang tidak dapat dicapai (P-9). Kata kunci uji (`#401`, `#500`, dll.) dan pemeriksaan wilayah/50 m hanya ada di mock, sementara logika sebenarnya tetap di API (FR-016). |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos | SvelteKit + TypeScript, adapter-static, Capacitor 8. Plugin `@capacitor/camera` (API `takePhoto`, kamera saja) dan `@capacitor/geolocation` (sekali, tanpa `watchPosition`, tanpa izin latar belakang) sudah ada. Tambahan: pustaka `piexifjs` untuk NFR-05 dan plugin native lokal `AppSettings` (P-8). Tanpa framework UI baru. FSD: tidak ada impor ke atas/samping (pernyataan lapisan di plan.md). |

**Keputusan:** **Lolos**

## Keputusan temuan plan saat CDR

| Butir | Keputusan |
|---|---|
| P-1 | **Diterima dan diselaraskan** (design-notes §7): (a) `LocationReading` dan `RS -> G : new GeoLocation(…)`; (b) `compress(photo: CapturedImage)`, `Photo ..\|> CapturedImage`; (c) `- offlineHandler` pada `ReportService`; (d) 4a `CD -> CH : open()`. Diterapkan di `sequence-UC-03.puml`, `class-UC-03.puml`, dan `class-model.puml`. |
| P-2 | **Sesuai usulan.** `pages/beranda` → `pages/beranda-warga`, rute → `(warga)/beranda`; URL tetap. Catatan lokasi ditambahkan ke `specs/002-uc02-masuk/plan.md`. |
| P-3 | **Dipakai sementara.** Foto ≤ 1600 px sisi terpanjang, JPEG 0,8; disepakati dengan tim web. |
| P-5 | **Sesuai usulan.** Galat kamera apa pun diperlakukan seperti 2b. |
| P-6 | **Disetujui.** Layar hasil dibuka dengan `replaceState`. |
| P-7 | **Sesuai usulan.** 7a = titik sambung tanpa pesan; BBT US7 ditunda ke BBT UC-04. |
| P-8 | **Disetujui.** Plugin native lokal `AppSettings` untuk Buka Pengaturan. |
| P-9 | **Sesuai usulan.** Teks sementara "Foto belum ada."; tidak diuji BBT. |
| P-4, P-10 | Tetap catatan: P-4 dikirim ke tim web (`contracts/post-reports.md`) sebelum BBT mode `live`; P-10 hanya berlaku untuk pengembangan di peramban. |
| D-1, D-6, D-7 (design) | D-1: `ReportFieldError` baru. D-6: tombol Telepon 110 sebagai `tel:110` sekarang. D-7: titik sambung UC-04 (P-1c, P-7). |

## Butir tertunda (tidak menghalangi Lolos)

1. **Render** `sequence-UC-03.puml`, `class-UC-03.puml`, dan `class-model.puml` di VS Code (`-charset UTF-8`) untuk mengecek keterbacaannya.
2. **Storyboard:** tambah S3b Pratinjau Foto dan S4c Konfirmasi Batal; perbarui S3a dan S4 (PDR-UC-03 C-2).
3. **Kontrak tim web:** `POST /reports` (P-4), termasuk ukuran foto (P-3) dan batas unggah 60 detik.
4. **Atribut *updated domain model*** (PDR-UC-03 C-4) masih menunggu keputusan peneliti.
5. **Pemeriksaan nama di kode:** daftar cek §4.4 butir terakhir dicek saat implement dan converge.
6. **\*a UC-02 (P-2 UC-02):** diuji BBT pertama kali di UC-03 lewat kata kunci mock `#401` (quickstart skenario 16).

## Catatan revisi setelah CDR

| Tanggal | Butir | Perubahan | Keputusan |
|---|---|---|---|
| 2026-11-30 | P-8 / analyze C1 | Plugin lokal `AppSettings` semula di luar daftar plugin constitution 1.0.0. Constitution diamandemen ke **1.1.0** (tambah "pengaturan aplikasi", boleh plugin native lokal tanpa dependensi pihak ketiga). Diagram tidak berubah. | Disetujui peneliti |
| 2026-11-30 | analyze K1, I1, I2, U2 | Catatan 403 → 8c (plan, kontrak, T009); SC-001 tanpa US7 sampai BBT UC-04 (plan P-7, T065); getter `Report` = akses atribut (plan, data-model, T025); `grep` FR-016 (T061). Tanpa perilaku baru. | Disetujui peneliti |
| 2026-12-02 | clarify UC-03 (FR-019–FR-021, lokasi dan wilayah di Beranda) | `sequence-UC-03.puml`: bagian "Lokasi dan wilayah di Beranda Warga" (`promptIfFirstTime()`, `continueRequest()`, `loadLocation()`, `checkArea()`, tampilan lokasi/lencana) dan langkah 1 dengan `RS -> HLS : checkBeforeReport()` (GPS gagal `showLocationRequired()`, luar wilayah `OAD.open()`). Kelas baru `HomeLocationService`, `OutOfAreaDialog`, `ReportReadiness`, `HomeLocationPages`, `AreaCheckData`; perluasan `CitizenHomePage` (8 metode), `DevicePermissions.checkLocation()/requestLocation()`, `PermissionPromptStore(key)`, `ApiClient.checkArea()`. Keputusan D-11 s.d. D-16 (design-notes §8). | **Lolos** (CDR revisi), disetujui peneliti |
