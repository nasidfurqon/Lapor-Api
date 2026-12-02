# Research · UC-10 Menyatakan pemadaman selesai

> Fase 0 `/speckit-plan` (2026-12-02). Tidak ada `NEEDS CLARIFICATION` dari spec (9 jawaban clarify 2026-12-02, termasuk DT-1; ditambah keputusan peneliti 2026-12-02 atas empat butir plan: Batal tetap aktif, data API longgar (FR-014), teks dialog final, tabel pemetaan nomor BBT). Butir di bawah adalah keputusan teknis dari `design-notes.md` §5 (P-1 – P-7) dan pembacaan kode UC-05/UC-09 yang sudah ada.

## R-01 · Letak kode dalam FSD (design D-1, P-5)

- **Decision:**
  - Orkestrasi tetap di `ReportHistoryService` (`features/filter-reports/model/report-history-service.ts`), sesuai class-UC-10 (D-1).
  - Slice baru **`features/close-report`** berisi bagian tindakan yang dirangkai halaman: objek boundary `closeConfirmationDialog` (model `open/close/showSubmitting` + keadaan `$state`), komponen `CloseConfirmationDialog.svelte`, dan teks UC-10 (`config/messages.ts`).
  - `ReportHistoryService` **tidak mengimpor** `features/close-report` (impor ke samping dilarang). Dialog disuntikkan lapisan app sebagai antarmuka struktural `CloseConfirmationDialog` yang dideklarasikan di `features/filter-reports/model/report-history-pages.ts`, pola yang sama dengan `ReportHistoryPages` (UC-05 R-01) dan `ReportDetailOpener` (UC-07).
  - Keadaan tampilan baru di `pages/laporan-detail/model/report-detail-page.svelte.ts`; tampilan di `ui/ReportDetailPage.svelte`.
  - `CloseConfirmation` di `entities/incident/model/close-confirmation.ts`; `Incident.confirmationDeadline()`/`isAutoClosed()` di `entities/incident/model/incident.ts`.
  - `ApiClient.postIncidentClose()` di `shared/api/client.ts`; mock di `shared/api/mock/report-history.ts`.
- **Rationale:** semua impor tetap ke bawah: `app/providers/history.ts` → `features/close-report` + `features/filter-reports`; `pages/laporan-detail` → `features/close-report`. Nama antarmuka sama dengan nama kelas di class diagram, sehingga keterlacakan tetap.
- **Alternatives considered:** (a) dialog di `pages/laporan-detail` — layanan di `features` tidak boleh mengimpor `pages`, jadi tetap perlu antarmuka; memisahkan dialog ke slice fitur mengikuti pola UC-09 (`features/update-incident-status`). (b) memindahkan logika penutupan ke layanan baru di `features/close-report` — menambah kelas yang tidak ada di class-UC-10 dan memecah `currentReport` yang dipegang `ReportHistoryService` (ditolak di design D-1).

## R-02 · Jalur tombol → layanan (pesan `RD -> RHS : requestClose()`, `CD -> RHS : confirmClose()`)

- **Decision:** `ReportDetailPage.svelte` menerima prop baru `onRequestClose` dan `onConfirmClose`. Rute `/riwayat/detail` mengisinya dengan `reportHistoryService.requestClose()` / `confirmClose()` (pola `onRetry`). Halaman merender `CloseConfirmationDialog.svelte` dan meneruskan `onConfirmClose` ke prop `onConfirm` dialog. Batal memanggil `closeConfirmationDialog.close()` di dalam komponen dialog sendiri.
- **Rationale:** rute hanya merangkai; dialog tidak mengimpor layanan atau halaman.

## R-03 · Batas konfirmasi (design D-3, P-3; clarify T-01)

- **Decision:** `Incident.confirmationDeadline()` = `changedAt` entri `statusHistory` **terakhir** berstatus `resolved` + `72 × 3.600.000` ms; tanpa entri `resolved` → `null`. Ditampilkan dengan `formatReportDateTime()` (`shared/lib`, zona `Asia/Jakarta`, "20 Nov 2026 · 10.02 WIB"). Bila `null` (data tidak lengkap), `presentClosure()` **tidak** mengirim `showConfirmationRequest()`: detail UC-05 tampil tanpa bagian UC-10 (FR-014, keputusan peneliti 2026-12-02 "longgar").
- **Rationale:** spec tidak punya teks permintaan tanpa tanggal; menyembunyikan bagian UC-10 lebih aman daripada menampilkan tanggal kosong, dan detail tetap dapat dibaca.
- **Alternatives considered:** (a) membaca `resolved_at` terpisah (kebutuhan API no. 5) — duplikasi data `riwayat`; **diteruskan ke tim web** bahwa `resolved_at` = waktu entri riwayat `resolved`. (b) menganggap detail rusak (4a) — ditolak peneliti (detail tidak dapat dibuka sampai API siap).
- **Catatan constitution:** perhitungan ini hanya **tampilan** batas (clarify T-01: "dihitung aplikasi"); penutupan otomatis tetap di API dan aplikasi tidak pernah mengubah status sendiri (FR-009).

## R-04 · Data detail tambahan (design D-6, D-7, P-1; FR-014)

- **Decision:** `GET /reports/{no}` diperluas (`contracts/get-report-detail-uc10.md`), **longgar** (keputusan peneliti 2026-12-02):
  - `incident_id` (string) → `ReportDetailData.incidentId`; tidak ada → `''`. Pada `resolved`, `incidentId = ''` → tanpa bagian UC-10 (FR-014).
  - `konfirmasi_selesai` (boolean) → `ReportDetailData.hasCloseConfirmation = (konfirmasi_selesai !== false)`. Hanya `false` eksplisit yang berarti ditutup otomatis; tidak ada / bukan boolean → dianggap ada Konfirmasi Selesai, sehingga Kotak Info ditutup otomatis tidak tampil (FR-007, FR-014).
  - Tidak ada aturan wajib baru di `getReportDetail()`; data contoh UC-05 dan API lama tetap terbuka normal.
- **Rationale:** keterangan "ditutup otomatis" tidak pernah ditampilkan tanpa pernyataan API; tombol tidak ditampilkan bila penutupan tidak dapat dikirim.
- **Alternatives considered:** field wajib → 4a (ditolak peneliti); tidak ada → `false` (menampilkan keterangan otomatis secara salah).
- **Catatan desain:** `presentClosure()` memeriksa `incident.id !== ''` bersama `confirmationDeadline() !== null` sebelum `showConfirmationRequest()`; tidak ada pesan atau metode baru (catatan di sequence, design D-16).

## R-05 · `postIncidentClose()` dan pemetaan galat (design D-5, D-11, P-2)

- **Decision:** `POST /incidents/{id}/close` tanpa badan, lewat `request()` yang ada; 2xx → `void` (isi balikan diabaikan). Galat:
  - `ApiError(409)` → 6a (`reloadDetail()` → `showAlreadyClosed()`);
  - `ApiError(403)` → 6c (`showNotAuthorized()`);
  - `ApiError(401)` → keluar tanpa pesan (handler UC-02 sudah membuka layar Masuk);
  - `NetworkError` dan `ApiError` lain (404, 422, 5xx) → 6b (`showCloseFailed()`).
  Setiap cabang menutup dialog (`closeConfirmationDialog.close()`), sesuai sequence.
- **Rationale:** constitution: 403 sembunyikan tindakan, 409 muat status terbaru, 422 tampilkan galat — `showCloseFailed()` adalah Kotak Info Galat dan status tetap. 422 untuk endpoint ini belum disebut tim web (P-2).

## R-06 · `reloadDetail()` mengembalikan `boolean` (revisi class diagram DRAF)

- **Decision:** `reloadDetail(): Promise<boolean>` — `true` bila detail baru berhasil dimuat dan ditampilkan (`presentDetail()`), `false` bila gagal (sudah memanggil `showLoadFailed()`) atau 401 (tanpa pesan). Pemanggil langkah 7 hanya memanggil `showClosed()` bila `true` (DT-1); pemanggil 6a hanya memanggil `showAlreadyClosed()` bila `true`.
- **Rationale:** sequence menggambar `alt berhasil / gagal memuat` di dalam `reloadDetail()`; layanan perlu tahu cabangnya agar Kotak Info Sukses/Peringatan tidak tampil di atas pesan 4a (FR-006, FR-008). `class-UC-10.puml` dan `class-model.puml` masih DRAF, jadi tipe balikan direvisi di plan ini (bukan perubahan pesan).
- **Alternatives considered:** layanan memeriksa keadaan halaman — layanan tidak membaca keadaan boundary.

## R-07 · `reloadDetail()` tanpa `showLoading()` (design D-12; pola UC-09 R-07)

- **Decision:** `getReportDetail(currentReport.reportNumber)` tanpa kerangka memuat; detail lama tetap tampil sampai diganti `presentDetail()`. Coba Lagi pada pesan 4a memakai `openDetail()` UC-05 (dengan kerangka), sehingga Kotak Info Sukses tidak muncul setelah Coba Lagi (DT-1).

## R-08 · Ketukan ganda dan keadaan mengirim (FR-005a; design D-4, D-10)

- **Decision:** dua lapis — atribut privat `closing` di `ReportHistoryService` (`confirmClose()` keluar bila `true`; direset di `finally`) dan `closeConfirmationDialogState.submitting` yang diisi `showSubmitting()` → tombol Ya `Button loading` (pemutar, sentuhan nonaktif). **Batal tetap aktif** (keputusan peneliti 2026-12-02, sesuai FR-005a yang hanya menyebut Ya): Batal saat mengirim hanya menutup dialog; permintaan yang sudah terkirim tetap selesai dan layanan tetap menampilkan hasilnya (`close()` pada hasil menjadi tanpa efek). `close()` mengosongkan `submitting`. Dialog tetap terbuka sampai Warga menekan Batal atau layanan memanggil `close()`.
- **Rationale:** FR-005a meminta dialog tetap terbuka dengan Ya nonaktif; menonaktifkan Batal akan menambah perilaku di luar spec. `requestClose()` diabaikan bila `closing = true`, sehingga dialog tidak dibuka lagi selama permintaan berjalan.

## R-09 · Kotak Info Sukses 4 detik (design D-14; clarify jawaban ke-8)

- **Decision:** `showClosed()` mengisi `detailView.notice = 'closed'` dan memasang `setTimeout(hideClosedNotice, 4000)`; `hideClosedNotice()` mengosongkan `notice` hanya bila masih `'closed'` dan membatalkan pengatur waktu. `ReportDetailPage.svelte` memanggil `reportDetailPage.hideClosedNotice()` di `onDestroy` (layar ditinggalkan). `showLoading()` (detail dibuka ulang) juga mengosongkan `notice`. Konstanta `CLOSED_NOTICE_MS = 4000` di `pages/laporan-detail/config`.
- **Rationale:** pengatur waktu tampilan milik boundary (D-14), bukan control. Durasi = Toast `docs/design.md` §7.14, tetapi tampilannya tetap Kotak Info Sukses (`InfoBox kind="sukses"`) sesuai spec.

## R-10 · Keadaan tampilan per hasil (design D-2, D-9, D-13)

- **Decision:** `showDetail()` mengosongkan bagian UC-10 (`closure`, `autoClosed`, `notice`) sebelum `presentClosure()` mengisinya lagi, sehingga setiap `presentDetail()` (buka, langkah 7, 6a) menggambar ulang dari data API. `showNotAuthorized()` mengosongkan `closure` (tombol + Kotak Info permintaan) dan mengisi `notice = 'notAuthorized'`; tidak ada yang disimpan di perangkat. `showCloseFailed()` hanya mengisi `notice = 'closeFailed'` (permintaan dan tombol tetap).
- **Rationale:** FR-005b, FR-013; membuka ulang detail memanggil `showLoading()` + `showDetail()` sehingga penyembunyian 403 hilang (US9-2).

## R-11 · Teks dialog S15d (P-4)

- **Decision:** judul **"Nyatakan pemadaman selesai?"**, isi **"Laporan akan ditutup dan tidak dapat dibuka kembali."**, tombol **Batal** (Teks) dan **Ya, api sudah padam** (Primer), rata kanan (design.md §7.12). Isi dialog adalah kalimat langkah 4 teks UC; judul mengikuti label tombol langkah 3 (pola judul dialog UC-09).
- **Rationale:** spec menetapkan isi dan label tombol (FR-003) tetapi tidak menulis judul; judul tidak menambah perilaku. **Ditetapkan final oleh peneliti (2026-12-02)**; Figma S15d disesuaikan belakangan oleh peneliti.

## R-12 · Mock API (design P-7)

- **Decision:** di `shared/api/mock/report-history.ts`:
  - Setiap data contoh diberi `incident_id` = `K-` + nomor laporan utama (laporan ganda berbagi kejadian, BR-09) dan `konfirmasi_selesai` (Ditutup biasa `true`).
  - Data contoh UC-10 baru (nomor tetap untuk BBT; tabel di `quickstart.md`): `LA-0115` Pemadaman Selesai 2 jam lalu (laporan utama), `LA-0116` laporan ganda dari `LA-0115`, `LA-0117` Ditutup dengan Konfirmasi Selesai, `LA-0118` Ditutup otomatis, `LA-0119` Pemadaman Selesai pada 30 Nov 2026 · 23.30 WIB (batas melewati bulan), `LA-0120` Pemadaman Selesai 73 jam lalu (batas lewat), `LA-0121` Pemadaman Selesai 71 jam lalu (sesaat sebelum batas), `LA-0122` Pemadaman Selesai tanpa `incident_id` dan `LA-0123` Ditutup tanpa `konfirmasi_selesai` (data tidak lengkap, FR-014).
  - Peta memori `closedIncidents: Map<incidentId, { closedAt; confirmed }>` diterapkan ke daftar dan detail (status `closed`, entri riwayat Ditutup, `konfirmasi_selesai`), sehingga laporan ganda ikut Ditutup.
  - `mockIncidentClose(id, signal)` dirutekan di `mock/index.ts` (`POST` berakhiran `/close`, sebelum rute lain `/incidents/`). Normal: kejadian `resolved` → `200` dan tercatat ditutup (`confirmed: true`); selain itu `409`; id tidak dikenal `404`.
  - Skenario `localStorage["mock-selesai"]`: `normal` | `409` (kejadian ditutup otomatis dulu, lalu 409) | `409-gagal` (seperti `409`, lalu GET detail berikutnya `500` sekali) | `muat-ulang-gagal` (200, lalu GET detail berikutnya `500` sekali — DT-1) | `403` | `gagal` (500) | `batas-waktu` (tidak menjawab) | `lambat` (5 s lalu normal) | `401`.
  - Penghitung permintaan penutupan ditulis mock ke `localStorage["mock-selesai-hitung"]` (angka saja, tanpa token atau nomor HP) agar SC-004/US3-1/US8-5 dapat dibaca di DevTools › Application; dikosongkan manual oleh penguji. Mode mock tidak memakai jaringan, jadi tab Network tidak dapat dipakai.
- **Rationale:** semua skenario BBT US1–US9 dapat dipicu di peramban dan perangkat dengan pola `localStorage` UC-05/UC-08/UC-09. Data contoh UC-05 lama tidak diubah statusnya, sehingga BBT UC-05 tetap berlaku.
- **Alternatives considered:** memakai nomor spec (`LA-0102` dst.) — bentrok dengan data contoh UC-05 yang sudah diuji. **Diputuskan peneliti (2026-12-02):** pakai tabel pemetaan nomor spec → nomor mock di `quickstart.md`; lembar BBT menyebut keduanya.

## Verifikasi perangkat

Tidak ada plugin baru; tidak perlu verifikasi perangkat sebelum implementasi.
