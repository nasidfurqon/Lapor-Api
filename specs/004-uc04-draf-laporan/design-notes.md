# Catatan Desain · UC-04 Menyimpan dan mengirim ulang draf laporan

> **STATUS:** FIX (CDR-UC-04, 2026-11-30) · **Berkas:** `sequence-UC-04.puml`, `class-UC-04.puml`, `docs/model/class-model.puml` (bagian UC-04 dan perluasan kelas UC-02/UC-03)
> **Masukan:** `spec.md` (Clarifications 2026-11-30, 10 jawaban), `robustness.puml` (FIX, PDR-UC-04), `docs/01-requirements/domain-model.puml`, `docs/aturan-diagram.md` §0.4, §3, §4, `docs/design.md` (nama komponen saja), rancangan dan kode UC-02/UC-03 (untuk kelas yang dipakai ulang)

## 1. Daftar kelas

| Kelas | Stereotip | Asal | Konsep / layar | Keterangan |
|---|---|---|---|---|
| `ReportFormPage` | boundary | robustness `Layar Isi Laporan`; **dipakai ulang dari UC-03** | S4 | UC-04 menambah `showDraftSaveFailed()` (2a). |
| `DraftSavedPage` | boundary | robustness `Layar Disimpan sebagai Draf` | S6 | Pola Layar hasil §7.10: Lihat Daftar Draf / Kembali ke Beranda. |
| `CitizenHomePage` | boundary | robustness `Layar Beranda Warga`; **dipakai ulang dari UC-02** | S3 | Tanpa metode baru. Tombol/kartu Draf memanggil `DraftService.openDraftList()`; `open()` dipakai tombol Kembali ke Beranda di S6. |
| `DraftListPage` | boundary | robustness `Layar Daftar Draf` | S7 | Pola Daftar §8: kartu draf, "Mengirim…", keadaan kosong, pesan 5a dan 6b. |
| `ReportHistoryPage` | boundary | robustness `Layar Riwayat Laporan` | S8 (layar UC-05) | UC-04 hanya menetapkan `showDraftCards()` (FR-012). Metode lain ditambah UC-05 (D-3). |
| `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage` | boundary | robustness `Layar Laporan Terkirim`, `Layar Di Luar Wilayah`, `Layar Laporan Ganda`; **dipakai ulang dari UC-03** | S5, S5b, S5c | `open()` tanpa perubahan. |
| `ApiClient` | boundary | robustness `API Lapor Api`; **dipakai ulang** | — | `postReport()` tanpa perubahan, dipanggil lewat `ReportSubmissionService`. |
| `ReportService` | control | robustness `Kirim laporan (UC-03)`; **dipakai ulang dari UC-03** | — | UC-04 menambah `setOfflineHandler()` untuk mengisi titik sambung `offlineHandler` (P-1c UC-03). |
| `DraftService` | control (baru) | robustness `Simpan draf`, `Tampilkan disimpan sebagai draf`, `Tampilkan daftar draf`, `Tampilkan draf di riwayat`, `Kirim ulang draf`, `Hapus draf`, `Tampilkan laporan terkirim`, 2a, 5a, 6a (dua), 6b, \*a | — | Calon kelas pengelola draf per akun (robustness-notes §1). Lihat §2. |
| `ReportSubmissionService` | control | robustness `Deteksi jaringan tidak tersedia` (UC-03 7a) dan `Kirim ulang draf`; **dipakai ulang dari UC-03 tanpa perubahan** | — | Memeriksa, cek jaringan, memperkecil foto, `postReport`, memetakan hasil ke `SubmitOutcome`. |
| `AuthService` | control | entity robustness `Warga` (pemilik) dan \*a; **dipakai ulang dari UC-02** | — | UC-04 menambah `currentUserId()` (D-1). `handleSessionExpired()` tanpa perubahan. |
| `ReportDraft` | entity (baru) | robustness `Draf Laporan` | Draf Laporan (§0.4 `ReportDraft`) | Nomor unik perangkat, pemilik, foto, lokasi, keterangan; waktu lapor = `photo.takenAt`. |
| `Report` | entity | robustness `Laporan`; **dipakai ulang dari UC-03** | Laporan | UC-04 menambah `Report.restore()` (D-2). |
| `Photo`, `GeoLocation` | entity | robustness `Foto`, `Lokasi`; **dipakai ulang** | Foto, Lokasi | Konstruktor dipanggil saat draf dibaca dari penyimpanan. |
| `Incident`, `IncidentStatus` | entity, enum | robustness `Kejadian`, `Status Penanganan`; **dipakai ulang** | — | Diisi `ReportSubmissionService` seperti UC-03; ditampilkan `ReportSentPage`/`DuplicateReportPage`. |
| `Session` | entity | **dipakai ulang dari UC-02** | Sesi | Usulan atribut `userId` (D-1, PERLU TINJAU ULANG UC-02). |
| `Citizen` | entity | robustness `Warga`; **dipakai ulang dari UC-01** | Warga | Hubungan `Citizen 1 — 0..* ReportDraft` konseptual, di kode lewat `ownerId` (D-1). |
| `DraftPages` | utility (interface) | pola P-1 UC-02 / D-10 UC-03 | — | Halaman disuntikkan dari lapisan app. |
| `DraftStore` | utility (baru) | objek infrastruktur (§3.2 butir 9) untuk C2, C4, CR, C7 | — | Penyimpanan perangkat yang bertahan setelah aplikasi ditutup dan HP dinyalakan ulang (NFR-03). |
| `ReportDraftData` | utility (interface) | bentuk data `DraftStore` | — | Pola sama dengan `SessionData`; `shared` tidak mengimpor `entities`. |
| `DraftStorageError` | utility (baru) | galat 2a dari `DraftStore.save()` | — | — |
| `SubmitOutcome`, `SubmitOutcomeKind` | utility, enum | **dipakai ulang dari UC-03 tanpa perubahan** | — | `sent`, `duplicate`, `outOfArea`, `offline`, `failed`, `sessionExpired` (+ `invalid`, D-5). |

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

- **Satu kelas control baru, `DraftService`.** Robustness-notes §1 mencatat *Simpan draf*, *Tampilkan daftar draf*, *Tampilkan draf di riwayat*, *Kirim ulang draf*, dan *Hapus draf* sebagai calon satu kelas pengelola draf. Kelas ini memegang `DraftStore` dan status `sending`, serta memanggil halaman lewat `DraftPages`.
- **Kirim ulang memakai ulang `ReportSubmissionService.submit(report)` dari UC-03 tanpa perubahan.** Cabang 7, 5a, 6a, 6b, dan \*a UC-04 dipetakan dari `SubmitOutcome` yang sama dengan UC-03 (`sent`/`duplicate`/`outOfArea`/`offline`/`failed`/`sessionExpired`). Akibatnya:
  - definisi "jaringan belum tersedia" pada 5a sama persis dengan 7a UC-03 (clarify T-04), karena kodenya sama;
  - foto diperkecil saat kirim ulang dengan cara yang sama dengan UC-03 (NFR-05).
- **Nomor unik perangkat tidak dibuat ulang.** `ReportDraft` menyimpan `report.deviceReportId` (dibuat sekali di `Report(photo)`, D-9 UC-03). Saat kirim ulang, `ReportDraft.toReport()` memanggil `Report.restore(deviceReportId, …)`, sehingga `postReport` mengirim `device_report_id` yang sama (FR-13). Langkah 6 ("mengembalikan laporan yang sudah pernah tersimpan") dibaca dari balikan yang sama dengan sukses, jadi masuk cabang `sent` atau `duplicate`.
- **Titik sambung UC-03.** Lapisan app memanggil `reportService.setOfflineHandler((report) => draftService.saveDraft(report))`. `features/submit-report` tidak mengimpor `features/save-draft`, sesuai FSD (P-1c UC-03). Konstruktor `DraftService` dan `setOfflineHandler()` berasal dari `note over RS, DS`, dengan pola yang sama dengan konstruktor control di UC-02/UC-03.
- **2a.** `DraftStore.save()` melempar `DraftStorageError`, lalu `DraftService` memanggil `ReportFormPage.showDraftSaveFailed()`. `ReportService.currentReport` tidak dibuang, jadi isian tetap utuh dan Kirim Laporan dapat ditekan lagi (US1-10, US1-11). Karena itu `DraftPages` memuat `reportFormPage`.
- **Draf per akun (FR-004a).**
  - Pemilik draf adalah `ownerProvider()`, disuntikkan sebagai `() => authService.currentUserId()`.
  - `DraftStore.listByOwner(ownerId)` hanya mengembalikan draf pemilik itu.
  - Keluar akun dan \*a tidak menyentuh `DraftStore`.
  - Sumber `userId`: lihat D-1.
- **Satu kiriman per waktu (FR-006a).** `resend()` mengabaikan panggilan ketika `sending = true` (pengaman, karena tombol sudah nonaktif). `showSending()` menandai "Mengirim…" dan menonaktifkan semua tombol. `showOffline()` dan `showSendFailed()` mengaktifkan kembali tombol. Pada hasil lain, layar sudah berganti.
- **Hapus sebelum tampil** (langkah 7, 6a): `DraftStore.remove(deviceReportId)` lalu `open()` layar hasil. Hanya draf itu yang dihapus (FR-008).
- **Urutan dan isi kartu S7.** Urutan "terbaru di atas" dihasilkan `listByOwner()` berdasarkan `takenAt` (catatan di sequence). Foto mini, waktu lapor, dan potongan keterangan dibaca `DraftListPage` dari `ReportDraft` (`photo`, `photo.takenAt`, `description`), tanpa metode entity baru. Panjang potongan adalah keputusan tampilan di plan.
- **Riwayat Laporan (FR-012).** `ReportHistoryPage` memanggil `DraftService.listDrafts()` lalu `showDraftCards()`. Kartu draf berlencana "Draf" (varian "Draf (lokal)" `docs/design.md`) tanpa nomor laporan dan status. Mengetuk kartu memanggil `openDraftList()`.
- **Komponen UI** (`docs/design.md`, hanya nama):
  - Layar hasil §7.10 untuk S6;
  - pola Daftar §8 dan pola Kosong §8 untuk S7;
  - Kotak info §7.7 untuk pesan 5a, 6b, dan 2a;
  - lencana "Draf (lokal)" untuk S7/S8.
  Pilihan akhir diserahkan ke plan.
- **Teks pesan** diambil apa adanya dari spec.md: S6, "Tidak ada draf laporan.", "Mengirim…", 2a, 5a, 6b.
- **Privasi.**
  - Draf (foto dan koordinat) hanya disimpan di perangkat, dan tidak ada token atau nomor HP di dalamnya.
  - Koordinat dan `ownerId` tidak ditulis ke log (CLAUDE.md §6.9, FR-014).

## 3. Operasi baru

| Kelas | Operasi | Pesan asal di sequence |
|---|---|---|
| `ReportFormPage` | `showDraftSaveFailed(): void` | `DS -> RF : showDraftSaveFailed()` (2a) |
| `DraftSavedPage` | `open(): void` | `DS -> DSP : open()` (3) |
| `DraftListPage` | `show(drafts: ReportDraft[]): void` | `DS -> DL : show(drafts)` (4) |
| `DraftListPage` | `showSending(deviceReportId: string): void` | `DS -> DL : showSending(deviceReportId)` (5) |
| `DraftListPage` | `showOffline(): void` | `DS -> DL : showOffline()` (5a) |
| `DraftListPage` | `showSendFailed(): void` | `DS -> DL : showSendFailed()` (6b) |
| `ReportHistoryPage` | `showDraftCards(drafts: ReportDraft[]): void` | `RH -> RH : showDraftCards(drafts)` (FR-012) |
| `ReportService` | `setOfflineHandler(handler: (report: Report) => void): void` | `note over RS, DS` (perangkaian lapisan app) |
| `DraftService` | `DraftService(pages, store, submission, ownerProvider)` | `note over RS, DS` |
| `DraftService` | `saveDraft(report: Report): Promise<void>` | `RS -> DS : saveDraft(report)` (1) |
| `DraftService` | `openDraftList(): Promise<void>` | `DSP -> DS`, `CH -> DS`, `RH -> DS : openDraftList()` (4) |
| `DraftService` | `listDrafts(): Promise<ReportDraft[]>` | `DS -> DS : listDrafts()` (4), `RH -> DS : listDrafts()` (FR-012) |
| `DraftService` | `resend(deviceReportId: string): Promise<void>` | `DL -> DS : resend(deviceReportId)` (4) |
| `AuthService` | `currentUserId(): string \| null` | `DS -> AS : currentUserId()` (2, 4) |
| `ReportDraft` | `ReportDraft(deviceReportId, ownerId, photo, location, description)` | `DS -> D : new ReportDraft(…)` (2, 4) |
| `ReportDraft` | `toData(): ReportDraftData` | `DS -> D : toData()` (2) |
| `ReportDraft` | `toReport(): Report` | `DS -> D : toReport()` (5) |
| `Report` | `{static} restore(deviceReportId, photo, location, description): Report` | `D -> R : Report.restore(…)` (5) |
| `DraftStore` | `save(data: ReportDraftData): Promise<void>` | `DS -> ST : save(data)` (2) |
| `DraftStore` | `listByOwner(ownerId: string): Promise<ReportDraftData[]>` | `DS -> ST : listByOwner(userId)` (4) |
| `DraftStore` | `remove(deviceReportId: string): Promise<void>` | `DS -> ST : remove(deviceReportId)` (7, 6a) |

Total: **21 operasi baru** (termasuk 2 konstruktor) pada 10 kelas, ditambah atribut `DraftService.sending` dan usulan atribut `Session.userId` (D-1). Dipakai ulang tanpa perubahan: `CitizenHomePage.open()`, `ReportSentPage.open()`, `OutOfAreaPage.open()`, `DuplicateReportPage.open()`, `ReportSubmissionService.submit()`, `ApiClient.postReport()`, `AuthService.handleSessionExpired()`, `Photo(…)`, `GeoLocation(…)`. Dicek dengan skrip: 30/30 metode di `class-UC-04.puml` punya pesan asal di `sequence-UC-04.puml`.

## 4. Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| Titik perluasan (UC-03 5–7) | `ref over … : sequence-UC-03 langkah 5–7` | Warga → Layar Isi Laporan → *Kirim laporan (UC-03)* (C0) → API Lapor Api | `ReportService.submit()`, `ReportSubmissionService.submit()`, `ApiClient.postReport()` (UC-03) |
| 1. Pengiriman gagal karena jaringan tidak tersedia | `SS --> RS : SubmitOutcome(offline)`; `RS -> DS : saveDraft(report)` (lewat `offlineHandler`) | C0 → *Deteksi jaringan tidak tersedia* (C1) | `ReportSubmissionService.submit()` (UC-03), `ReportService.setOfflineHandler()`, `DraftService.saveDraft()` |
| 2. Draf disimpan beserta foto, lokasi, waktu, keterangan, nomor unik | `DS -> AS : currentUserId()`; `DS -> D : new ReportDraft(…)`; `DS -> D : toData()`; `DS -> ST : save(data)` | C1 → *Simpan draf* (C2) → Laporan, Foto, Lokasi, Warga, Draf Laporan | `AuthService.currentUserId()`, `ReportDraft(…)`, `ReportDraft.toData()`, `DraftStore.save()` |
| 3. Layar Disimpan sebagai Draf; Lihat Daftar Draf / Kembali ke Beranda | `DS -> DSP : open()`; opt `A -> DSP : "Kembali ke Beranda"`, `DSP -> CH : open()` | C2 → *Tampilkan disimpan sebagai draf* (C3) → Layar Disimpan sebagai Draf → Warga; BS → *Kembali ke beranda* (CB) → Layar Beranda Warga | `DraftSavedPage.open()`, `CitizenHomePage.open()` |
| 4. Daftar Draf dibuka (S6 / Beranda / Riwayat); Kirim ulang | alt `DSP -> DS` / `CH -> DS` / `RH -> DS : openDraftList()`; `DS -> DS : listDrafts()`; `DS -> AS : currentUserId()`; `DS -> ST : listByOwner(userId)`; loop `new Photo`, `new GeoLocation`, `new ReportDraft`; `DS -> DL : show(drafts)`; `A -> DL : "Kirim ulang"`; `DL -> DS : resend(deviceReportId)` | BS / BB / BR → *Tampilkan daftar draf* (C4) → Warga, Draf Laporan; C4 → Layar Daftar Draf; Warga → Layar Daftar Draf → *Kirim ulang draf* (C5) | `DraftService.openDraftList()`, `DraftService.listDrafts()`, `AuthService.currentUserId()`, `DraftStore.listByOwner()`, `Photo(…)`, `GeoLocation(…)`, `ReportDraft(…)`, `DraftListPage.show()`, `DraftService.resend()` |
| 5. Draf dikirim dengan nomor unik yang sama; "Mengirim…" | `DS -> DL : showSending(deviceReportId)`; `DS -> D : toReport()`; `D -> R : Report.restore(…)`; `DS -> SS : submit(report)`; `ref over SS, API` | C5 → Draf Laporan; C5 → Layar Daftar Draf ("Mengirim…"); C5 → API Lapor Api | `DraftListPage.showSending()`, `ReportDraft.toReport()`, `Report.restore()`, `ReportSubmissionService.submit()`, `ApiClient.postReport()` |
| 6. API menyimpan atau mengembalikan laporan lama | `SS --> DS : SubmitOutcome(sent, report)` | C5 → API Lapor Api; C5 → *Hapus draf* (C7) | `ReportSubmissionService.submit()` (UC-03) |
| 7. Draf dihapus; hasil seperti UC-03 langkah 9 | `DS -> ST : remove(deviceReportId)`; `DS -> SP : open(report)`; Kembali ke Beranda: `ref` sequence-UC-03 | C7 → Draf Laporan; C7 → *Tampilkan laporan terkirim* (C9) → Laporan, Kejadian, Status Penanganan; C9 → Layar Laporan Terkirim → Warga; → CB | `DraftStore.remove()`, `ReportSentPage.open()`, `CitizenHomePage.open()` |
| 2a. Draf gagal disimpan | `ST --> DS : DraftStorageError`; `DS -> RF : showDraftSaveFailed()` | C2 → *2a Tampilkan draf gagal disimpan* → Layar Isi Laporan | `ReportFormPage.showDraftSaveFailed()` |
| 5a. Jaringan masih belum tersedia | `SS --> DS : SubmitOutcome(offline)`; `DS -> DL : showOffline()` | C5 → *5a Tampilkan jaringan belum tersedia* → Layar Daftar Draf | `DraftListPage.showOffline()` |
| 6a. Di luar wilayah (8a) | `SS --> DS : SubmitOutcome(outOfArea)`; `DS -> ST : remove(…)`; `DS -> OA : open()` | C5 → C7 → Draf Laporan; C7 → *6a Tampilkan di luar wilayah* → Layar Di Luar Wilayah → Warga; → CB | `DraftStore.remove()`, `OutOfAreaPage.open()` |
| 6a. Laporan ganda (8b) | `SS --> DS : SubmitOutcome(duplicate, report)`; `DS -> ST : remove(…)`; `DS -> DP : open(report)` | C5 → C7 → *6a Tampilkan laporan ganda* → Laporan, Kejadian, Status Penanganan; → Layar Laporan Ganda → Warga; → CB | `DraftStore.remove()`, `DuplicateReportPage.open()` |
| 6b. Galat validasi API / server / tak terduga | `SS --> DS : SubmitOutcome(failed)`; `DS -> DL : showSendFailed()` | C5 → *6b Tampilkan gagal mengirim* → Layar Daftar Draf | `DraftListPage.showSendFailed()` |
| \*a. 401 saat kirim ulang | `API -> AS : handleSessionExpired()`; `SS --> DS : SubmitOutcome(sessionExpired)` | C5 → *\*a Lanjut ke sesi berakhir UC-02* | `AuthService.handleSessionExpired()` (UC-02) |
| Kriteria penerimaan FR-012 (Riwayat Laporan) | `ref over A, RH : UC-05`; `RH -> DS : listDrafts()`; `RH -> RH : showDraftCards(drafts)`; ketuk kartu → `RH -> DS : openDraftList()` | Warga → Layar Riwayat Laporan; *Tampilkan draf di riwayat* (CR) → Warga, Draf Laporan; CR → Layar Riwayat Laporan → C4 | `DraftService.listDrafts()`, `ReportHistoryPage.showDraftCards()`, `DraftService.openDraftList()` |
| Pascakondisi | jalur `SubmitOutcome(sent/duplicate)` dengan `device_report_id` yang sama; pencegahan simpan ganda di API | — | — |

**Cakupan robustness:**
- **Control:** ke-16 control (C0, C1, C2, C3, C4, CR, C5, C7, C9, CB, C2a, C5a, C6a1, C6a2, C6b, CXa) punya pesan di sequence.
- **Boundary:** ke-9 boundary robustness menjadi kelas boundary; `API Lapor Api` = `ApiClient`.
- **Entity:** `Draf Laporan` = `ReportDraft`, `Laporan` = `Report`, `Foto` = `Photo`, `Lokasi` = `GeoLocation`, `Kejadian` = `Incident`, `Status Penanganan` = `IncidentStatus`, dan `Warga` = `Citizen` (pemilik, lewat `ownerId`, D-1).

## 5. Temuan

Tidak ada langkah spec yang tidak dapat digambarkan, jadi **tidak ada temuan untuk /speckit-clarify**. Butir di bawah ini adalah keputusan desain yang perlu disetujui peneliti saat pengecekan diagram/CDR, atau butir untuk tim web.

| Kode | Temuan | Usulan / tindak lanjut |
|---|---|---|
| **D-1** (diputuskan, §7) | **Draf per akun (FR-004a) butuh identitas Warga yang stabil, tetapi `Session` (UC-02, FIX CDR-UC-02) hanya berisi `token` dan `role`.** Token tidak stabil antar-masuk, dan balikan `POST /auth/login` (draf kontrak) tidak memuat ID pengguna. | **PERLU TINJAU ULANG UC-02.** Usulan: balikan login memuat `user_id`; `LoginResult`, `SessionData`, dan `Session` mendapat atribut `userId`; `AuthService` menambah `currentUserId()`. Perubahan ini menyentuh `class-UC-02.puml`, `sequence-UC-02.puml` (login dan `restoreSession`), serta kode `features/login` dan `entities/user`. Sesi lama tanpa `userId` diperlakukan seperti tidak ada sesi (masuk ulang); rinciannya di plan. **Alternatif tanpa ubah API:** kunci pemilik = *hash* nomor HP yang disimpan bersama sesi (tetap mengubah `SessionData`). **Butir untuk tim web.** Di `class-model.puml` ditandai `' --- UC-04 (D-1, PERLU TINJAU ULANG UC-02) ---`. |
| D-2 | `Report` (UC-03, FIX) hanya punya konstruktor `Report(photo)` yang membuat nomor unik baru. | Tambah metode statis `Report.restore(…)`. Ini perluasan, bukan perubahan, karena anggota lain tetap. Getter baca `location`/`description` dipakai `ReportDraft`, sama dengan catatan getter di plan UC-03 P-1. |
| D-3 | `ReportHistoryPage` (S8) milik UC-05 dan belum ada. | UC-04 menetapkan `showDraftCards()` dan panggilan `listDrafts()`/`openDraftList()`. Plan memutuskan apakah S8 dibuat minimal sekarang atau ditunda ke UC-05. US7 diuji di BBT UC-05 (SC-001). Spec UC-05 wajib merujuk FR-012. |
| D-4 | Penyimpanan draf: media (berkas, *preferences*, atau basis data lokal) dan ukuran foto. | Plan memutuskan medianya; plugin Capacitor hanya bila perlu (CLAUDE.md §4). Draf menyimpan foto asli dari kamera (EXIF utuh), dan foto diperkecil saat kirim ulang oleh `ReportSubmissionService` seperti UC-03. Tidak ada batas jumlah (clarify T-10). |
| D-5 | `SubmitOutcome(invalid)` tidak diatur pada kirim ulang. | Draf hanya terbentuk dari laporan yang lolos pemeriksaan 6 UC-03, jadi `invalid` tidak terjadi. Sebagai pengaman, ditangani seperti 6b ("Gagal mengirim laporan, coba lagi", draf tetap). Tidak ada perilaku teramati yang baru. |
| D-6 | `DraftStore.remove()` gagal setelah hasil diterima (langkah 7, 6a). | Tidak diatur spec. Usulan: galat penghapusan diabaikan dan layar hasil tetap tampil. Jika draf tertinggal lalu dikirim ulang, API mengembalikan laporan yang sama (FR-13), jadi aman. Diputuskan di plan. |
| D-7 | Tombol/kartu Draf di Beranda Warga (S3) dan pesan baru belum ada di storyboard. | Butir storyboard dari robustness-notes §2: S3, S4 (2a), S6, S7, S8. |
| D-8 | Asosiasi *domain model* yang di kode tidak berbentuk sama. | `Citizen "1" -- "0..*" ReportDraft` diberi `note on link` (konseptual lewat `ownerId`), dengan pola D-8 UC-02/UC-03. `Draf ..> Laporan : dikirim menjadi` diwujudkan `ReportDraft ..> Report` (`toReport()`). |

**Butir untuk tim web (dikumpulkan):**
- `user_id` di balikan login (D-1);
- kiriman ulang dengan `device_report_id` yang sama mengembalikan laporan lama (nomor dan status, atau hasil 8b), bukan galat (FR-13);
- API tiruan dapat menahan atau menunda jawaban untuk uji US4, US5-2, dan US3-13.

**Usulan *updated domain model*** (dari robustness-notes §2, masih menunggu): hubungan `Draf Laporan *-- Foto/Lokasi`. Hubungan ini sudah diwujudkan di class diagram sebagai `ReportDraft *-- Photo/GeoLocation`.

## 6. Daftar cek

### §3.4 Sequence

- [x] Semua langkah spec.md ada sebagai pembatas `== … ==`: titik perluasan, 1–7, kriteria FR-012, dan Kembali ke Beranda. 2a ada di blok `alt` dalam langkah 2; 5a, 6a (8a, 8b), 6b, dan \*a ada di blok `alt` langkah 6.
- [x] Semua alur alternatif ada di blok `alt`/`opt`: 2a, Kembali ke Beranda dari S6 (`opt`), tiga titik masuk Daftar Draf (`alt`), 5a, 6a-8a, 6a-8b, 6b, \*a, dan berhasil.
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4; 16/16 control).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness. Objek tambahan hanya infrastruktur dan tipe data (`DraftStore`, `ReportDraftData`, `DraftStorageError`, `DraftPages`).
- [x] Teks *use case* ditempel sebagai `note left of A` (§3.2 butir 2); `~*a` dipakai.
- [x] Pesan ke API lewat `ApiClient.postReport()` (di `ref` UC-03), dengan *endpoint* di `note right` (§3.2 butir 6).
- [x] Tidak ada logika API yang digambar (wilayah, 50 m, pengenalan nomor unik); hanya balikan (§3.2 butir 7).
- [x] `activate`/`deactivate` tidak dipakai, jadi konsisten (§3.2 butir 8).

### §4.4 Class

- [x] Setiap metode punya pesan asal di sequence: 30/30, dicek dengan skrip. `setOfflineHandler()` dan konstruktor `DraftService` berasal dari `note over RS, DS` (pola P-1).
- [x] Atribut bertipe TypeScript; tidak ada enum baru; `IncidentStatus` dan `SubmitOutcomeKind` dipakai ulang.
- [x] Stereotip lengkap. Tidak ada kelas ganda di `class-model.puml` (69 kelas/interface/enum, dicek dengan skrip). Kelas UC-02/UC-03 diperluas, bukan digandakan.
- [x] Hubungan entity sesuai *domain model* lewat peta §0.4: Warga–Draf Laporan (konseptual, D-8), Draf Laporan ..> Laporan, Draf–Foto/Lokasi (usulan robustness-notes §2).
- [ ] Nama kelas dan metode ada di kode dengan nama yang sama. **Belum dapat dicek** karena kode UC-04 belum ditulis. Dicek saat CDR dan converge.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan agen. Render dan cek keterbacaannya sebelum pengecekan diagram dan CDR.

## 7. Penyelarasan P-1 dan keputusan D-1 (2026-11-30, saat `/speckit-plan`) · DITERIMA SAAT CDR

> Diterapkan atas keputusan peneliti saat `/speckit-plan` (pertanyaan pemecahan `DraftService` dan sumber ID pemilik). Diagram masih **DRAF**; keputusan akhir di CDR-UC-04. Tabel §1–§4 di atas menulis `DraftService`. Pemetaan ke kelas baru ada di tabel di bawah, dan nama yang berlaku adalah nama di `sequence-UC-04.puml` dan `class-UC-04.puml`.

**Alasan P-1:** batasan lokasi FSD dari peneliti memisahkan `features/save-draft` dan `features/resend-draft`, sedangkan satu kelas tidak dapat berada di dua slice. Selain itu, Riwayat Laporan (UC-05, `pages`) perlu membaca daftar draf tanpa bergantung pada fitur kirim ulang.

| Sebelum | Sesudah | Pesan sequence |
|---|---|---|
| `DraftService.saveDraft(report)` | `DraftSaveService.saveDraft(report)` (features/save-draft) | `RS -> DSS : saveDraft(report)` |
| `DraftService.openDraftList()` | `DraftResendService.openDraftList()` (features/resend-draft) | `DSP/CH/RH -> DRS : openDraftList()` |
| `DraftService.resend(deviceReportId)` | `DraftResendService.resend(deviceReportId)` | `DL -> DRS : resend(deviceReportId)` |
| `DraftService.sending` | `DraftResendService.sending` | — |
| `DraftService.listDrafts()` | `DraftRepository.listDrafts(ownerId)` (entities/draft, «utility») | `DRS -> DR : listDrafts(userId)`, `RH -> DR : listDrafts(ownerId)` |
| `DraftService` memanggil `DraftStore` dan membuat `Photo`/`GeoLocation`/`ReportDraft` dari data | `DraftRepository.save(draft)`/`listDrafts()`/`remove()` memanggil `DraftStore` dan `ReportDraft.toData()`; konstruktor dipanggil `DraftRepository` | `DR -> ST : save/listByOwner/remove`, `DR -> P/G/D : new …` |
| `DraftPages` | `DraftSavePages` (`reportFormPage`, `draftSavedPage`) dan `DraftResendPages` (`draftListPage`, `reportSentPage`, `outOfAreaPage`, `duplicateReportPage`) | — |
| — | `DraftRepository(store)` (konstruktor) | `note over RS, DRS` |

**Keputusan D-1:** `userId` berasal dari `user_id` di balikan `POST /auth/login`. Atribut `userId` ditambahkan ke `LoginResult`, `SessionData`, dan `Session`, dan `AuthService.currentUserId()` membaca `Session.userId`. Penanda **PERLU TINJAU ULANG** ditulis di `specs/002-uc02-masuk/design-notes.md` §8 dan `class-model.puml`.

**Tidak berubah:** robustness (FIX, PDR-UC-04), perilaku spec.md, dan nama metode lain.

**Cek ulang dengan skrip:**
- 34/34 metode di `class-UC-04.puml` punya pesan asal di `sequence-UC-04.puml`;
- `class-model.puml` berisi 72 kelas/interface/enum tanpa duplikat.

**Daftar cek §4.4 setelah perubahan:**
- [x] Setiap metode punya pesan asal di sequence.
- [x] Atribut bertipe.
- [x] Stereotip lengkap (`DraftRepository`, `DraftSavePages`, `DraftResendPages` «utility»).
- [x] Tidak ada kelas ganda.
- [x] Hubungan entity sesuai *domain model*.
- [ ] Nama di kode sama dengan diagram. Dicek saat implement dan converge.

## 8. PERLU TINJAU ULANG · tombol Keluar (clarify 2026-11-30, setelah CDR) · DITERIMA CDR REVISI 2026-12-01

Clarify 2026-11-30 menambah FR-004b (tombol Keluar + dialog "Keluar dari akun?" di Beranda Warga; Ya → sesi dihapus, layar Masuk; draf tetap). `sequence-UC-04.puml` dan `class-UC-04.puml` (FIX) **belum** memuatnya. Usulan robustness ada di `robustness-notes.md` §5. Setelah diputuskan, `/speckit-design` UC-04 perlu menambah pesan `logout()` pada `AuthService` (memakai `SecureStorage.clearSession()` UC-02) dan boundary dialog keluar, lalu pengecekan diagram dan CDR revisi.

### 8.1 Desain tombol Keluar (`/speckit-design`, 2026-12-01) · FIX (CDR revisi 2026-12-01)

> Masukan: spec.md FR-004b dan US2-5 – US2-10, `robustness.puml` (FIX, revisi PDR-UC-04 2026-12-01, `robustness-notes.md` §5). Diterapkan di `sequence-UC-04.puml` (bagian "Keluar akun"), `class-UC-04.puml`, dan `class-model.puml`. Bagian lain diagram tidak berubah.

**Kelas:**

| Kelas | Stereotip | Asal robustness | Keterangan |
|---|---|---|---|
| `LogoutDialog` | boundary (baru) | `Dialog Keluar Akun` | S3c; pola Dialog §7.12 (`docs/design.md`); "Keluar dari akun?" + Ya / Tidak |
| `CitizenHomePage` | boundary (dipakai ulang) | `Layar Beranda Warga` | tombol Keluar membuka dialog; tanpa metode baru |
| `LoginPage` | boundary (dipakai ulang, UC-02) | `Layar Masuk` | `open()` lewat `AuthPages.loginPage` (`LoginPageNavigation` turunan `PageNavigation`) |
| `AuthService` | control (diperluas) | `Keluar akun` | `logout()` baru |
| `SecureStorage` | utility (dipakai ulang, UC-02) | entity `Sesi` (penyimpanan) | `clearSession()` tanpa perubahan |
| `Session` | entity (dipakai ulang) | `Sesi` | dihapus dari memori (`currentSession = null`) |

**Keputusan:**
- `logout()` meniru `handleSessionExpired()` UC-02: `clearSession()` dalam `try`, dan layar Masuk tetap dibuka walaupun penghapusan gagal. Bedanya, layar Masuk dibuka **tanpa pesan** (`open()`, bukan `openAfterSessionExpired()`), karena spec tidak menyebut pesan untuk keluar sukarela.
- `DraftStore`/`DraftRepository` **tidak** dipanggil, jadi draf tetap ada (FR-004a).
- Tombol "Tidak" → `LogoutDialog.close()` (robustness: `BKA → CK1 → BB`). Control `Tampilkan konfirmasi keluar` diwujudkan sebagai pesan `open()` dan `close()` pada dialog.

**Operasi baru:**

| Kelas | Operasi | Pesan asal |
|---|---|---|
| `LogoutDialog` | `open(): void` | `CH -> LD : open()` |
| `LogoutDialog` | `close(): void` | `LD -> LD : close()` (Tidak) |
| `AuthService` | `logout(): Promise<void>` | `LD -> AS : logout()` (Ya) |

Dipakai ulang: `SecureStorage.clearSession()` (`AS -> SST`), `LoginPage.open()` (`AS -> LP`).

**Tabel cek:**

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| Keluar: Warga menekan Keluar di Beranda; dialog tampil (FR-004b, US2-8) | `A -> CH : "Keluar"`; `CH -> LD : open()` | Warga → Layar Beranda Warga → *Tampilkan konfirmasi keluar* (CK1) → Dialog Keluar Akun | `LogoutDialog.open()` |
| Keluar → Ya: sesi dihapus, layar Masuk; draf tetap (US2-5 – US2-7, US2-10) | `A -> LD : "Ya"`; `LD -> AS : logout()`; `AS -> SST : clearSession()`; `AS -> LP : open()` | Dialog → *Keluar akun* (CK2) → Sesi; CK2 → Layar Masuk | `AuthService.logout()`, `SecureStorage.clearSession()`, `LoginPage.open()` |
| Keluar → Tidak: dialog tertutup, tetap di Beranda (US2-9) | `A -> LD : "Tidak"`; `LD -> LD : close()` | Dialog → CK1 → Layar Beranda Warga | `LogoutDialog.close()` |

**Temuan:** tidak ada yang perlu dibawa ke `/speckit-clarify`. Catatan untuk plan:
- dialog diletakkan di `pages/beranda-warga` (komponen dan model dialog);
- rute Beranda meneruskan `onLogout` ke `authService.logout()`;
- `AuthService.logout()` di `features/login`.

**Daftar cek:**
- §3.4:
  - [x] Langkah Keluar ada sebagai pembatas `==` dengan `alt` Ya/Tidak.
  - [x] Pesan terpetakan ke CK1 dan CK2.
  - [x] Tidak ada perilaku di luar spec.
- §4.4:
  - [x] 39/39 metode di `class-UC-04.puml` punya pesan asal (dicek dengan skrip).
  - [x] Stereotip lengkap.
  - [x] `class-model.puml` berisi 73 kelas tanpa duplikat.
  - [ ] Nama di kode, dicek saat implement dan converge.

## 9. PERLU TINJAU ULANG · bagian Draf Laporan di Beranda (clarify 2026-12-02, setelah CDR) · DITERIMA CDR REVISI 2026-12-02

> Sumber: `spec.md` FR-005b, FR-006a, FR-009, FR-010a (clarify 2026-12-02). Diagram robustness sudah disetujui peneliti (`robustness-notes.md` §6, `docs/02-review/PDR-UC-04.md`). `sequence-UC-04.puml`, `class-UC-04.puml`, dan `docs/model/class-model.puml` diperbarui dengan catatan status revisi; **diterima CDR revisi 2026-12-02** (`docs/02-review/CDR-UC-04.md`).

### 9.1 Kelas yang berubah

Tidak ada kelas baru. Yang berubah:

| Kelas | Stereotip | Perubahan |
|---|---|---|
| `CitizenHomePage` | boundary (UC-02, diperluas UC-05) | bagian Draf Laporan: `showDrafts()`, `showSending()`, `showOffline()`, `showSendFailed()` |
| `DraftResendService` | control | `loadHomeDrafts()`, `resendFromHome()` |
| `DraftResendPages` | utility | field `citizenHomePage` |

### 9.2 Operasi baru (dari pesan sequence)

| Pesan sequence | Operasi | Kelas |
|---|---|---|
| `CH -> DRS : loadHomeDrafts()` | `loadHomeDrafts(): Promise<void>` | `DraftResendService` |
| `DRS -> CH : showDrafts(drafts)` | `showDrafts(drafts: ReportDraft[]): void` | `CitizenHomePage` |
| `CH -> DRS : resendFromHome(deviceReportId)` | `resendFromHome(deviceReportId: string): Promise<void>` | `DraftResendService` |
| `DRS -> CH : showSending(deviceReportId)` | `showSending(deviceReportId: string): void` | `CitizenHomePage` |
| `DRS -> CH : showOffline()` | `showOffline(): void` | `CitizenHomePage` |
| `DRS -> CH : showSendFailed()` | `showSendFailed(): void` | `CitizenHomePage` |

Pesan yang dipakai ulang tanpa operasi baru: `CH -> DRS : openDraftList()` (sekarang dari Lihat Semua / ketuk kartu), `DRS -> AS : currentUserId()`, `DRS -> DR : listDrafts(userId)`, serta langkah 5–7, 6a, \*a.

### 9.3 Keputusan desain

- **D-12 · Dua pintu kirim ulang, satu alur.**
  - `resend()` (dari Daftar Draf) dan `resendFromHome()` (dari Beranda) memakai satu alur internal yang sama (langkah 5–7, 5a, 6a, 6b, \*a).
  - Bedanya hanya layar asal yang menerima `showSending()`, `showOffline()`, dan `showSendFailed()`.
  - Penanda `sending` tetap satu untuk seluruh layanan, sehingga hanya satu draf dikirim dalam satu waktu (FR-006a).
  - Dipilih dua operasi bernama daripada satu operasi berparameter layar, agar pesan di sequence jelas asalnya.
- **D-13 · Maks. 3 draf dipotong di control.**
  - `loadHomeDrafts()` membaca semua draf milik Warga lewat `listDrafts()` (sudah terurut terbaru di atas), lalu mengirim 3 teratas ke `showDrafts()`.
  - Daftar yang dikirim ke Beranda disimpan untuk mencari draf pada `resendFromHome()`. Ini pola yang sama dengan `lastDrafts` (CDR revisi I3).
  - `DraftRepository` tidak berubah.
- **D-14 · Kartu draf dipakai bersama.**
  - Kartu draf sekarang dipakai di `pages/draf` (Daftar Draf) dan `pages/beranda-warga` (Beranda). Halaman tidak boleh mengimpor halaman lain (FSD), jadi `DraftCard.svelte` dipindah dari `pages/draf/ui` ke `entities/draft/ui` dan diekspor lewat `#entities/draft`.
  - Polanya sama dengan `ReportCard` di `entities/report/ui`. Ini lokasi berkas, bukan kelas; dicatat di tabel pemetaan `plan.md`.
- **D-15 · Tombol Draf dihapus.**
  - Prop `onDrafts` di `CitizenHomePage` diganti `onOpenDrafts` (Lihat Semua / ketuk kartu → `openDraftList()`) dan `onResendDraft(deviceReportId)` (→ `resendFromHome()`).
  - `loadHomeDrafts()` dipanggil rute Beranda setiap halaman dibuka, berdampingan dengan `loadRecentReports()` UC-05.
- Bagian Draf Laporan tetap tampil walaupun bagian Laporan Terakhir tersembunyi (tidak ada laporan terkirim). Letaknya tetap urutan sesudah Laporan Terakhir.

### 9.4 Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| 4 Beranda dibuka (FR-005b) | `A -> CH`; `CH -> DRS : loadHomeDrafts()` | Warga → Layar Beranda Warga → *Tampilkan draf di beranda* | `DraftResendService.loadHomeDrafts()` |
| 4 akun dan draf (FR-004a, FR-005b) | `DRS -> AS : currentUserId()`; `DRS -> DR : listDrafts(userId)` | *Tampilkan draf di beranda* → Warga, Draf Laporan | `AuthService.currentUserId()`, `DraftRepository.listDrafts()` |
| 4 maks. 3 kartu / "Tidak ada draf laporan." | `DRS -> CH : showDrafts(drafts)` | *Tampilkan draf di beranda* → Layar Beranda Warga | `CitizenHomePage.showDrafts()` |
| 4 Lihat Semua / ketuk kartu | `A -> CH`; `CH -> DRS : openDraftList()` | Layar Beranda Warga → *Tampilkan daftar draf* | `DraftResendService.openDraftList()` |
| 4–5 Kirim ulang dari Beranda | `A -> CH`; `CH -> DRS : resendFromHome(deviceReportId)` | Layar Beranda Warga → *Kirim ulang draf* | `DraftResendService.resendFromHome()` |
| 5 "Mengirim…", tombol nonaktif (FR-006a) | `DRS -> CH : showSending(deviceReportId)` | *Kirim ulang draf* → Layar Beranda Warga | `CitizenHomePage.showSending()` |
| 5a di Beranda (FR-009) | `DRS -> CH : showOffline()` | *5a Tampilkan jaringan belum tersedia* → Layar Beranda Warga | `CitizenHomePage.showOffline()` |
| 6b di Beranda (FR-010a) | `DRS -> CH : showSendFailed()` | *6b Tampilkan gagal mengirim* → Layar Beranda Warga | `CitizenHomePage.showSendFailed()` |
| 6–7, 6a, \*a dari Beranda | sama dengan dari Daftar Draf (`remove`, `open(report)`) | *Hapus draf*, *Tampilkan laporan terkirim*, 6a, \*a | tanpa perubahan |
| 7 kembali ke Beranda → dimuat ulang (US3-19) | `CH -> DRS : loadHomeDrafts()` (setiap Beranda dibuka) | *Kembali ke beranda* → Layar Beranda Warga → *Tampilkan draf di beranda* | `DraftResendService.loadHomeDrafts()` |

### 9.5 Daftar cek (§3.4, §4.4)

- [x] Semua langkah spec yang berubah (4, 5, 5a, 6b) ada sebagai pembatas `== … ==` atau di dalam blok yang ada.
- [x] Alur Daftar Draf vs Beranda dibedakan dengan blok `alt`.
- [x] Setiap pesan baru dapat dipetakan ke control robustness (*Tampilkan draf di beranda*, *Tampilkan daftar draf*, *Kirim ulang draf*, 5a, 6b).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness.
- [x] Setiap metode baru punya pesan asal di sequence (tabel 9.2).
- [x] Atribut dan parameter bertipe TypeScript; tidak ada kelas ganda di `class-model.puml` (anggota baru digabung ke `CitizenHomePage`, `DraftResendService`, `DraftResendPages` yang sudah ada).
- [x] Hubungan entity tidak berubah.
- [ ] Nama kelas dan metode di kode: dicek saat converge (kode belum diubah).

### 9.6 Temuan

Tidak ada temuan baru untuk `/speckit-clarify`.

### 9.7 Dampak hilir

- `plan.md`: tabel pemetaan (D-14 lokasi `DraftCard`, operasi baru).
- `tasks.md`: tugas baru (lihat di bawah).
- `quickstart.md`: skenario US3-15 sampai US3-20.
- Kode:
  - `features/resend-draft` (`DraftResendService`, `DraftResendPages`);
  - `entities/draft/ui/DraftCard.svelte` (dipindah);
  - `pages/beranda-warga` (bagian Draf Laporan, keadaan tampilan, metode boundary);
  - `pages/draf` (impor kartu);
  - `app/providers/draft.ts` dan rute `(warga)/beranda`.
- `docs/design.md` §8 Beranda dan storyboard S3.

**Status:** CDR revisi lolos, disetujui peneliti 2026-12-02. **Berikutnya:** `/speckit-tasks` → `/speckit-implement`.


## 10. PERLU TINJAU ULANG · keluar akun dipindah ke UC-02 (clarify UC-02 2026-12-02) · DITERIMA CDR REVISI 2026-12-02

- `sequence-UC-04.puml`: bagian "Keluar akun (FR-004b)" (`CH -> LD : open()`, Ya/Tidak) diganti `ref` ke sequence UC-02 "Keluar akun dari halaman Akun". Catatan: `DraftStore` tidak dipanggil, jadi draf tidak dihapus (FR-004a). Peserta `LogoutDialog` dihapus dari sequence UC-04.
- `class-UC-04.puml` dan `class-model.puml`: hubungan `CitizenHomePage ..> LogoutDialog` dihapus, diganti `AccountPage ..> LogoutDialog` (UC-02). `LogoutDialog` dan `AuthService.logout()` tidak berubah.
- Desain lengkap: `specs/002-uc02-masuk/design-notes.md` §9 (D-13: berkas `LogoutDialog` dipindah ke `pages/akun`).

## 11. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-04.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 12. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- Tipe atribut `DraftSavePages` dan `DraftResendPages` diganti dengan interface tampilan di kode (`ReportFormPageView`, `DraftSavedPageView`, `DraftListPageView`, `CitizenHomePageView`, `ReportResultPageView`, `OutOfAreaPageView`).
- `DraftResendService(..., submission: ReportSubmitter, ...)` mengikuti kode.

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## PERLU TINJAU ULANG · rujukan nomor langkah UC-03 (penyuntingan UC-03 2026-12-13) · DIPUTUSKAN 2026-12-13

> Bukan sesi clarify: UC-03 hanya menggeser nomor langkah, alurnya tetap (lihat tabel di `specs/003-uc03-kirim-laporan/spec.md`, "Penyuntingan 2026-12-13").

Rujukan ke UC-03 di `spec.md` dan di `sequence-UC-04.puml` diganti ke nomor baru: langkah 1–9 → 3–11, 2a → 4a, 2b → 4b, 3a → 5a, 4a → 6a, 6a → 8a, 7a → 9a, 8a/8b/8c → 10a/10b/10c.

Objek, pesan, dan hubungan tidak berubah. Bagian Clarifications dan catatan lama di berkas ini tetap memakai nomor lama.

**Keputusan peneliti (2026-12-13):** disetujui bersama penyuntingan UC-03 ("Catatan penyuntingan", langsung di `main`).

## 13. PERLU TINJAU ULANG · sisa keluar akun dan paragraf bukan langkah (2026-12-13, setelah CDR) · DITERIMA 2026-12-13

Sejak 2026-12-12 keluar akun milik UC-11, tetapi diagram UC-04 masih memuat sisanya.

- `sequence-UC-04.puml`: bagian "Keluar akun" (`ref` ke sequence UC-02 dan catatan `DraftStore` tidak dipanggil) dihapus, beserta peserta `LoginPage` dan `SecureStorage` yang hanya dipakai di bagian itu.
- `class-UC-04.puml`: kelas `LogoutDialog`, operasi `AuthService.logout()`, dan hubungan `LogoutDialog ..> AuthService` dihapus. Ketiganya ada di `class-UC-11.puml`. `LoginPage` dan `SecureStorage` tetap karena dipakai `handleSessionExpired()` (\*a).
- Catatan teks use case: paragraf **Keluar akun** dan **Kriteria penerimaan** dihapus. Aturan FR-004a tetap di spec; kriteria Riwayat Laporan tetap sebagai US7.
- `spec.md`: rincian "Keluar akun" diperbarui; tombol tidak lagi disebut ada di Beranda Warga.

Tabel cek §8 yang memuat `LogoutDialog` adalah catatan lama dan tidak lagi berlaku.

Kode tidak berubah. Satu komentar di `src/pages/akun/model/logout-dialog.svelte.ts` diperbarui dari class-UC-04 ke class-UC-11.

**Keputusan peneliti (2026-12-13): diterima** ("sesuaikan supaya lebih rapi").
