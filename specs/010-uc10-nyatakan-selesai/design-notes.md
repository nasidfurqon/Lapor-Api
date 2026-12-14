# Catatan Desain · UC-10 Menyatakan pemadaman selesai

> **STATUS:** FIX (CDR-UC-10, 2026-12-02); keputusan D-1 – D-16 dan P-1 – P-6 di `docs/02-review/CDR-UC-10.md` · **Berkas:** `sequence-UC-10.puml`, `class-UC-10.puml`, `docs/model/class-model.puml` (bagian UC-10 dan perluasan `ReportDetailPage`, `ReportHistoryService`, `ApiClient`, `Incident`, `ReportDetailData`)
> **Masukan:**
> - `spec.md` (Clarifications 2026-12-02, 9 jawaban; jawaban ke-9 = DT-1);
> - `robustness.puml` (FIX, PDR-UC-10, `docs/02-review/PDR-UC-10.md`);
> - `docs/01-requirements/domain-model.puml` (tanpa perubahan);
> - `docs/aturan-diagram.md` §0.4, §3, §4;
> - `docs/design.md` (nama komponen saja: §7.12 Dialog, Kotak Info, tombol);
> - rancangan dan kode UC-05 (`ReportDetailPage`, `ReportHistoryService`, `Report.fromDetail`), UC-02 (`AuthService`), UC-03 (`ReportService.startReport`), UC-09 (pola dialog dan `presentDetail`/`reloadDetail`).
>
> **Render:** `sequence-UC-10.puml` (2096 × 4326 px, dengan `-DPLANTUML_LIMIT_SIZE=16384`), `class-UC-10.puml` (3063 × 1194 px), dan `docs/model/class-model.puml` (`-checkonly`) lolos PlantUML (`plantuml.jar` dari ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`).

## 1. Daftar kelas

| Kelas | Stereotip | Asal robustness | Layar / konsep | Keterangan |
|---|---|---|---|---|
| `ReportDetailPage` | boundary | `Layar Detail Pemadaman Selesai`, `Layar Laporan Ditutup`, `Layar Ditutup Otomatis` | S9 = S15, S15c, S15t | **Diperluas** (UC-05): `showConfirmationRequest()`, `showAutoClosed()`, `showClosed()`, `hideClosedNotice()`, `showAlreadyClosed()`, `showNotAuthorized()`, `showCloseFailed()`. Tiga boundary → satu kelas (D-2). `showDetail()`, `showLoadFailed()` UC-05 dipakai ulang. |
| `CloseConfirmationDialog` | boundary (baru) | `Dialog Konfirmasi Selesai` | S15d | `open()`, `close()`, `showSubmitting()`; dialog tetap terbuka selama mengirim (D-4). |
| `CitizenHomePage` | boundary | `Layar Beranda Warga` | S3 | **Dipakai ulang** tanpa perubahan (tombol LAPOR, \*b). |
| `ApiClient` | boundary | `API Lapor Api` | — | **Diperluas**: `postIncidentClose()` (D-5). `getReportDetail()` UC-05 dipakai ulang untuk langkah 1, 7, 6a. |
| `ReportHistoryService` | control | `Ambil detail laporan`, `Periksa tombol sesuai status dan laporan utama`, `Tampilkan permintaan konfirmasi dan batas waktu`, `Tampilkan dialog konfirmasi`, `Kirim penutupan laporan`, `Nonaktifkan tombol selama mengirim`, `Tampilkan Ditutup berhasil`, `Tampilkan status Ditutup`, `~*a Tampilkan Ditutup otomatis`, `6a …` (dua), `6b …`, `6c …` | — | **Diperluas** (UC-05): `requestClose()`, `confirmClose()`, privat `presentDetail()`, `presentClosure()`, `reloadDetail()`, atribut `currentReport`, `closing`; konstruktor menerima `CloseConfirmationDialog` (D-1). |
| `ReportService` | control | `~*b Lanjut ke kirim laporan UC-03` | — | **Dipakai ulang**: `startReport()` (UC-03). |
| `AuthService` | control | `Lanjut ke sesi berakhir UC-02`; `Sesi` | Sesi | **Dipakai ulang**: `handleSessionExpired()` (UC-02). |
| `Report` | entity | `Laporan` | Laporan | **Dipakai ulang**: `fromDetail()`, `status()`, `isDuplicate()` (UC-05). `fromDetail()` kini juga mengisi `Incident.id` dan `closeConfirmation` (D-6, D-7). |
| `Incident` | entity | `Kejadian`, `Status Penanganan`, `Riwayat Status` | Kejadian | **Diperluas**: atribut `closeConfirmation`, parameter konstruktor opsional di akhir, `confirmationDeadline()` (D-3), `isAutoClosed()` (D-7). |
| `CloseConfirmation` | entity (baru) | `Konfirmasi Selesai` | Konfirmasi Selesai | Tanpa atribut (clarify jawaban ke-6: tidak ada atribut tambahan; keberadaannya saja yang dipakai). Nama sesuai peta §0.4. |
| `StatusHistory`, `IncidentStatus` | entity, enum | `Riwayat Status`, `Status Penanganan` | — | **Dipakai ulang** tanpa perubahan. |
| `ReportDetailData` | utility | — | — | **Diperluas**: `incidentId`, `hasCloseConfirmation` (D-6, D-7). |
| `ReportHistoryPages`, `ApiError`, `NetworkError` | utility | — | — | **Dipakai ulang** tanpa perubahan. |

**Tidak dibuat:** control baru untuk penutupan (D-1); kelas antrean/penyimpanan penutupan (6b: tanpa antrean, kirim ulang manual); atribut `Kejadian.cara penutupan` (ditolak di `robustness-notes.md`); hubungan `Warga — Konfirmasi Selesai` dari *domain model* tidak dibutuhkan di aplikasi karena yang menyatakan selalu pengguna yang sedang masuk dan dicatat API.

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

| Kode | Keputusan | Alasan | Status |
|---|---|---|---|
| D-1 | **Tidak ada control baru**; perilaku UC-10 ditambahkan ke `ReportHistoryService` UC-05. | UC-10 berlangsung di layar Detail Laporan UC-05 (T-04, T-05); layanan UC-05 sudah memuat dan menampilkan detail itu, dan kode `openDetail()` sudah menyisakan titik 5c untuk UC-10. Pola sama dengan UC-09 D-1. | Usulan |
| D-2 | **S15, S15c, S15t = satu `ReportDetailPage`** (S9 UC-05). Keadaan dibedakan oleh status dan pesan: `showConfirmationRequest()` (S15), `showClosed()` (S15c, Kotak Info Sukses), `showAutoClosed()` (S15t). | Clarify T-04/T-05 menetapkan ketiganya sebagai keadaan layar detail. Robustness tetap tiga boundary (satu per layar storyboard); pemetaan tiga → satu dicatat di sini (pola UC-09 D-2). | Usulan |
| D-3 | **`Incident.confirmationDeadline(): Date \| null`** = `changedAt` entri `statusHistory` berstatus `resolved` + 72 jam; tanpa entri resolved → `null` (tidak terjadi pada data sah; penanganan teknisnya di plan, P-3). | Clarify T-01: batas = waktu Pemadaman Selesai + 72 jam, dihitung dari data yang sudah ada di riwayat status. Pengetahuan ranah atas Kejadian (*behavior allocation* ke entity). Batas yang sudah lewat tidak mengubah tampilan (FR-002). | Usulan |
| D-4 | **`CloseConfirmationDialog` tetap terbuka selama mengirim**: `showSubmitting()` menonaktifkan Ya dan menampilkan indikator; dialog ditutup (`close()`) setelah setiap hasil. Batal ditangani di dialog sendiri (`CD -> CD : close()`). | Clarify T-03 (FR-005a). Berbeda dari `StatusChangeDialog` UC-09 yang ditutup sebelum mengirim. `docs/design.md` §7.12: Batal gaya Teks, Ya gaya Primer. | Usulan |
| D-5 | **`postIncidentClose(incidentId): Promise<void>`** → `POST /incidents/{id}/close`; setelah 200, seluruh detail dimuat ulang lewat `reloadDetail()` (`GET /reports/{no}`). | Clarify jawaban ke-8: tetap di detail dan memuat ulang seluruh detail. Balikan POST tidak dipakai, sehingga tidak bergantung pada bentuknya. | Menunggu kontrak tim web |
| D-6 | **`ReportDetailData.incidentId`** dipakai `Report.fromDetail()` untuk mengisi `Incident.id`; `postIncidentClose(incident.id)`. | Endpoint penutupan berbasis id kejadian, sedangkan detail UC-05 dibuka dengan nomor laporan. | Menunggu kontrak tim web |
| D-7 | **`ReportDetailData.hasCloseConfirmation`** → `Report.fromDetail()` membuat `CloseConfirmation` bila `true`; `Incident.isAutoClosed()` = `status = closed` dan `closeConfirmation = null`. | Clarify jawaban ke-6: Ditutup otomatis = Ditutup tanpa Konfirmasi Selesai; tanpa atribut tambahan. | Menunggu kontrak tim web |
| D-8 | **`canClose = !report.isDuplicate()`**: hanya pelapor laporan utama mendapat tombol; laporan ganda mendapat teks "Menunggu konfirmasi pelapor utama sampai {batas}…" tanpa tombol. | Clarify T-07. `Report.isDuplicate()` UC-05 dipakai ulang. Kewenangan akhir tetap di API (6c/403). | Usulan |
| D-9 | **`presentDetail(report)` (privat)** menggantikan panggilan langsung `showDetail()` + 5a/5b UC-05 + titik 5c di `openDetail()`: `showDetail` → 5a/5b UC-05 → `presentClosure(report)`. `presentClosure` memilih: `resolved` → `confirmationDeadline()`, `isDuplicate()`, `showConfirmationRequest()`; `closed` → `isAutoClosed()` → opt `showAutoClosed()`; lainnya tanpa bagian UC-10. Dipakai di langkah 1, 7, 6a. | Satu tempat untuk control `Periksa tombol sesuai status dan laporan utama` dan `Tampilkan permintaan konfirmasi dan batas waktu` (FR-001, FR-002, FR-007), dipakai ulang sesuai robustness. Pola UC-09 D-3. | Usulan; mengubah isi `openDetail()` UC-05 (lihat §6) |
| D-10 | **`currentReport: Report \| null` dan `closing: boolean` (privat)**: `currentReport` diisi oleh `presentDetail()` agar `requestClose()`/`confirmClose()`/`reloadDetail()` tahu laporan yang terbuka; `confirmClose()` diabaikan bila `closing = true`. | FR-005a (tepat satu permintaan); tombol nonaktif di tampilan saja belum menjamin satu permintaan. Atribut, bukan metode, jadi tidak perlu pesan asal. | Usulan |
| D-11 | **Pemetaan galat `postIncidentClose`:** `ApiError(409)` → 6a; `ApiError(403)` → 6c; `ApiError(401)` → sesi berakhir (pola UC-02: `ApiClient` memanggil `handleSessionExpired()`, layanan hanya menutup dialog); `NetworkError` dan `ApiError` lain (5xx, respons tak terduga) → 6b. | Clarify T-02, T-06, T-07. 422 tidak disebut teks UC (lihat §5, P-2). | Usulan |
| D-12 | **6a memakai `reloadDetail()`** → `getReportDetail()` → `fromDetail()` → `presentDetail()` → `showAlreadyClosed()`; gagal → `showLoadFailed()` (4a UC-05, Coba Lagi = `openDetail()`). Peringatan ditampilkan sesudah detail baru agar tidak terhapus. | Clarify T-06. | Usulan |
| D-13 | **403 tanpa muat ulang dan tanpa penanda tersimpan:** `showNotAuthorized()` menyembunyikan tombol dan Kotak Info permintaan dalam keadaan tampilan halaman; membuka ulang detail mengembalikan keadaan dari data API. | Clarify T-07 (FR-013). Pola UC-09 D-11. | Usulan |
| D-14 | **`hideClosedNotice()` dipanggil halaman sendiri** (4 detik atau saat layar ditinggalkan). | Clarify jawaban ke-8; pengatur waktu tampilan adalah urusan boundary, bukan control. | Usulan |
| D-15 | **Langkah 7 gagal memuat ulang (DT-1):** `reloadDetail()` yang gagal sesudah 200 memanggil `showLoadFailed()` (4a UC-05) tanpa `showClosed()`; Coba Lagi = `openDetail()` UC-05, sehingga Kotak Info Sukses juga tidak tampil setelahnya. Pola sama dengan cabang gagal 6a (D-12). | Clarify 2026-12-02 jawaban ke-9 (FR-006, US1-5b). | Usulan |
| D-16 | **Data detail tidak lengkap (FR-014, keputusan peneliti 2026-12-02):** `presentClosure()` tidak memanggil `showConfirmationRequest()` bila `confirmationDeadline()` = `null` atau `incident.id` kosong; `Report.fromDetail()` membuat `CloseConfirmation` kecuali API menyatakan `konfirmasi_selesai: false`. Batal pada dialog tetap aktif selama mengirim (FR-005a). | Detail tetap terbaca bila API belum lengkap; keterangan ditutup otomatis tidak ditebak. | Usulan |

## 3. Operasi baru

| Kelas | Operasi | Pesan asal di sequence |
|---|---|---|
| `ReportDetailPage` | `showConfirmationRequest(deadline, canClose)` | `RHS -> RD : showConfirmationRequest(deadline, canClose)` (langkah 2) |
| | `showAutoClosed()` | `RHS -> RD : showAutoClosed()` (\*a; juga lewat `presentDetail` di 6a) |
| | `showClosed()` | `RHS -> RD : showClosed()` (langkah 7) |
| | `hideClosedNotice()` | `RD -> RD : hideClosedNotice()` (langkah 7) |
| | `showAlreadyClosed()` | `RHS -> RD : showAlreadyClosed()` (6a) |
| | `showNotAuthorized()` | `RHS -> RD : showNotAuthorized()` (6c) |
| | `showCloseFailed()` | `RHS -> RD : showCloseFailed()` (6b) |
| `CloseConfirmationDialog` | `open()` | `RHS -> CD : open()` (langkah 4) |
| | `close()` | `CD -> CD : close()` (5a); `RHS -> CD : close()` (7, 6a, 6b, 6c, 401) |
| | `showSubmitting()` | `RHS -> CD : showSubmitting()` (langkah 6) |
| `ReportHistoryService` | `requestClose()` | `RD -> RHS : requestClose()` (langkah 3) |
| | `confirmClose()` | `CD -> RHS : confirmClose()` (langkah 5) |
| | `presentDetail(report)` (privat) | `RHS -> RHS : presentDetail(report)` (langkah 1, 7, 6a) |
| | `presentClosure(report)` (privat) | `RHS -> RHS : presentClosure(report)` (langkah 2) |
| | `reloadDetail()` (privat) | `RHS -> RHS : reloadDetail()` (langkah 7, 6a) |
| `ApiClient` | `postIncidentClose(incidentId)` | `RHS -> API : postIncidentClose(incident.id)` (langkah 6) |
| `Incident` | `confirmationDeadline()` | `RHS -> I : confirmationDeadline()` (langkah 2) |
| | `isAutoClosed()` | `RHS -> I : isAutoClosed()` (\*a) |
| `CloseConfirmation` | konstruktor | `SR -> KS : new CloseConfirmation()` (langkah 1, opt) |

Pesan yang dipakai ulang tanpa operasi baru: `RHS -> RD : showDetail(report)`, `RHS -> RD : showLoadFailed()` (6a dan langkah 7 gagal memuat, DT-1), `RHS -> API : getReportDetail(reportNumber)`, `RHS -> SR : Report.fromDetail(data)`, `SR -> SH : new StatusHistory()`, `SR -> I : new Incident(...)`, `RHS -> SR : status()`, `RHS -> SR : isDuplicate()` (UC-05); `API -> AS : handleSessionExpired()` (UC-02); `CH -> RS : startReport()` (UC-03); `openDetail()` (UC-05, dalam `ref`).

Kecocokan pesan ↔ metode dicek dengan skrip: **0 pesan antarobjek tanpa metode** (empat pesan aktor `tekan …` bukan operasi). Metode di `class-UC-10.puml` tanpa pesan UC-10 hanya konstruktor `ReportHistoryService` dan `openDetail()` (UC-05, muncul di `ref`).

## 4. Tabel cek: spec → sequence → robustness → class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| Prasyarat dan 1. Membuka detail laporan berstatus Pemadaman Selesai (UC-05) | `ref openDetail()` UC-05; `API --> RHS : ReportDetailData`; `RHS -> SR : Report.fromDetail()`; `SR -> SH : new StatusHistory()`; opt `SR -> KS : new CloseConfirmation()`; `SR -> I : new Incident(…, id, …, closeConfirmation)`; `RHS -> RHS : presentDetail()`; `RHS -> RD : showDetail()` | `Layar Detail Pemadaman Selesai`, `Ambil detail laporan`, `Sesi`, `Laporan`, `Kejadian`, `Riwayat Status`, `Konfirmasi Selesai`, `API Lapor Api` | `ReportHistoryService.openDetail()` (UC-05), `presentDetail()`; `Report.fromDetail()`; `Incident` (konstruktor); `CloseConfirmation` (konstruktor); `ReportDetailPage.showDetail()` |
| 2. Permintaan konfirmasi dan batas 3 hari; tombol hanya bagi pelapor laporan utama (FR-001, FR-002; T-01, T-07) | `RHS -> RHS : presentClosure()`; `RHS -> SR : status()`; alt resolved: `RHS -> I : confirmationDeadline()`, `RHS -> SR : isDuplicate()`, `RHS -> RD : showConfirmationRequest(deadline, canClose)` | `Periksa tombol sesuai status dan laporan utama`, `Tampilkan permintaan konfirmasi dan batas waktu`, `Status Penanganan`, `Riwayat Status`, `Laporan` | `ReportHistoryService.presentClosure()`; `Report.status()`, `isDuplicate()`; `Incident.confirmationDeadline()`; `ReportDetailPage.showConfirmationRequest()` |
| 3. Menekan Nyatakan pemadaman selesai | `A -> RD : tekan …`; `RD -> RHS : requestClose()` | `Layar Detail Pemadaman Selesai`, `Tampilkan dialog konfirmasi` | `ReportHistoryService.requestClose()` |
| 4. Dialog konfirmasi: ditutup dan tidak dapat dibuka kembali (FR-003) | `RHS -> CD : open()` | `Tampilkan dialog konfirmasi`, `Dialog Konfirmasi Selesai` | `CloseConfirmationDialog.open()` |
| 5a. Batal: dialog ditutup, status tetap (FR-004) | `A -> CD : tekan "Batal"`; `CD -> CD : close()` | `5a Tutup dialog tanpa mengubah status` | `CloseConfirmationDialog.close()` |
| 5. Menekan Ya, api sudah padam | `A -> CD : tekan …`; `CD -> RHS : confirmClose()` | `Dialog Konfirmasi Selesai`, `Kirim penutupan laporan` | `ReportHistoryService.confirmClose()` |
| 6. Mengirim penutupan ke API; dialog terbuka, Ya nonaktif (FR-005, FR-005a; T-03) | `RHS -> CD : showSubmitting()`; `RHS -> API : postIncidentClose(incident.id)` | `Kirim penutupan laporan`, `Nonaktifkan tombol selama mengirim`, `Sesi`, `Kejadian`, `API Lapor Api` | `CloseConfirmationDialog.showSubmitting()`; `ApiClient.postIncidentClose()` |
| 7. Status Ditutup; tetap di detail, muat ulang, Kotak Info Sukses 4 detik (FR-006; jawaban ke-8) | `API --> RHS : void`; `RHS -> CD : close()`; `RHS -> RHS : reloadDetail()`; `RHS -> API : getReportDetail()`; `RHS -> SR : Report.fromDetail()`; `RHS -> RHS : presentDetail()`; `RHS -> RD : showClosed()`; `RD -> RD : hideClosedNotice()`; gagal memuat `RHS -> RD : showLoadFailed()` (DT-1) | `Tampilkan Ditutup berhasil`, `Tampilkan status Ditutup`, `Layar Laporan Ditutup`, `Konfirmasi Selesai`, `Status Penanganan`; gagal: `Ambil detail laporan` → `6a/7 Tampilkan gagal memuat detail` → `Layar Detail Pemadaman Selesai` (revisi DT-1) | `ReportHistoryService.reloadDetail()`, `presentDetail()`; `ApiClient.getReportDetail()`; `ReportDetailPage.showClosed()`, `hideClosedNotice()`, `showLoadFailed()` |
| \*a. Ditutup otomatis oleh API (FR-007; T-05, jawaban ke-6) | alt closed: `RHS -> I : isAutoClosed()`; opt `RHS -> RD : showAutoClosed()` | `~*a Tampilkan Ditutup otomatis`, `Layar Ditutup Otomatis`, `Konfirmasi Selesai` | `Incident.isAutoClosed()`; `ReportDetailPage.showAutoClosed()` |
| 6a. 409 sudah ditutup: status terbaru; gagal = 4a UC-05 (FR-008; T-06) | `API --> RHS : ApiError(409)`; `RHS -> CD : close()`; `RHS -> RHS : reloadDetail()`; `RHS -> API : getReportDetail()`; berhasil `RHS -> SR : Report.fromDetail()`, `RHS -> RHS : presentDetail()`, `RHS -> RD : showAlreadyClosed()`; gagal `RHS -> RD : showLoadFailed()` | `6a Tampilkan laporan sudah ditutup`, `6a/7 Tampilkan gagal memuat detail`, `Ambil detail laporan` | `ReportDetailPage.showAlreadyClosed()`, `showLoadFailed()`; `ReportHistoryService.reloadDetail()` |
| 6b. Gagal terkirim; status dan tombol tetap; kirim ulang manual (FR-005b; T-02) | `API --> RHS : NetworkError \| ApiError`; `RHS -> CD : close()`; `RHS -> RD : showCloseFailed()` | `6b Tampilkan laporan belum ditutup` | `CloseConfirmationDialog.close()`; `ReportDetailPage.showCloseFailed()` |
| 6c. 403: Kotak Info Galat; sembunyikan tombol dan permintaan (FR-013; T-07) | `API --> RHS : ApiError(403)`; `RHS -> CD : close()`; `RHS -> RD : showNotAuthorized()` | `6c Tampilkan tidak berwenang dan sembunyikan tombol` | `ReportDetailPage.showNotAuthorized()` |
| (UC-02) 401 sesi berakhir | `API -> AS : handleSessionExpired()`; `API --> RHS : ApiError(401)`; `RHS -> CD : close()` | `Lanjut ke sesi berakhir UC-02`, `Sesi` | `AuthService.handleSessionExpired()` (UC-02) |
| \*b. Api menyala lagi: laporan baru UC-03; laporan Ditutup tetap (FR-010, BR-17; T-08) | `A -> CH : tekan "LAPOR"`; `CH -> RS : startReport()` | `Layar Beranda Warga`, `~*b Lanjut ke kirim laporan UC-03` | `ReportService.startReport()` (UC-03) |
| Pascakondisi: Kejadian Ditutup (status akhir; tanpa tombol) | `presentClosure()` cabang closed tanpa `showConfirmationRequest()` | `Tampilkan status Ditutup` → `Status Penanganan` | `ReportHistoryService.presentClosure()` |

Semua 16 control robustness terwujud sebagai pesan; `5a Tutup dialog tanpa mengubah status` sebagai `CD -> CD : close()`, `Nonaktifkan tombol selama mengirim` sebagai `showSubmitting()`.

## 5. Temuan

**Untuk `/speckit-clarify`:** satu terbuka (DT-2, dari converge 2026-12-02).
- **DT-2 · Warga meninggalkan detail selama penutupan dikirim** — **terbuka**. Batal tetap aktif selama mengirim (R-08), jadi Warga dapat menekan Batal → Kembali → membuka laporan lain sebelum jawaban API tiba. spec.md tidak menyebut apa yang tampil saat itu. Sementara (converge T041, tanpa perilaku baru): hasil penutupan (Kotak Info Sukses/Peringatan/Galat dan muat ulang) **hanya** ditampilkan bila detail laporan yang ditutup masih tampil; bila laporan lain sudah dibuka, tidak ada Kotak Info hasil, dan status laporan yang ditutup terlihat saat detailnya dibuka ulang (data dari API, FR-009). Sequence dan class tidak berubah (pemeriksaan di dalam `confirmClose()`, tanpa pesan baru). Usulan pertanyaan clarify: apakah perlu pemberitahuan hasil penutupan setelah Warga meninggalkan detail?
- **DT-1 · Pemuatan ulang detail gagal setelah penutupan berhasil (langkah 7)** — **terjawab** lewat clarify 2026-12-02 (jawaban ke-9, opsi A): pesan 4a UC-05 + Coba Lagi, tanpa Kotak Info Sukses, juga setelah Coba Lagi berhasil. Sudah dimasukkan ke spec.md (*Rincian* langkah 7, FR-006, US1-5b, Edge Cases), sequence (`alt berhasil / gagal memuat` di langkah 7), dan D-15. `robustness.puml` direvisi label `6a/7` atas persetujuan peneliti (opsi 1; `robustness-notes.md` §3, `PDR-UC-10.md`).

**Untuk `/speckit-plan` (keputusan teknis, bukan perilaku):**
- **P-1 · Kontrak data detail (D-5, D-6, D-7).** `GET /reports/{no}` perlu `incidentId`, `hasCloseConfirmation` (atau bentuk lain yang menyatakan ada/tidaknya Konfirmasi Selesai), dan `changedAt` entri `resolved` di riwayat status. Sejalan dengan tindak lanjut `PDR-UC-10.md` untuk API no. 5.
- **P-2 · Kontrak `POST /incidents/{id}/close`.** Pastikan: hanya pelapor laporan utama (403 untuk yang lain), 409 bila sudah ditutup, dan apakah 422 mungkin. Rancangan memperlakukan 422 seperti 6b (D-11). Balikan tidak dipakai (D-5).
- **P-3 · `confirmationDeadline()` bernilai `null`** (tanpa entri resolved pada data): tentukan tampilan teknis (mis. Kotak Info tanpa tanggal atau tidak tampil) setelah kontrak P-1 jelas; bukan perilaku baru karena data sah selalu memuat entri resolved.
- **P-4 · Komponen UI.** `CloseConfirmationDialog` memakai `DS Mobile/Dialog` (§7.12; Batal = Teks, Ya = Primer dengan indikator memuat); Kotak Info (Info, Sukses, Peringatan, Galat) memakai `InfoBox` (§7.7); tombol "Nyatakan pemadaman selesai" tombol Primer. Format tanggal batas "20 Nov 2026 · 10.02 WIB".
- **P-5 · Letak FSD.** Mis. `features/close-report` untuk dialog dan aksi penutupan, atau perluasan `features/filter-reports` (tempat `ReportHistoryService` sekarang). Diputuskan di plan beserta tabel pemetaan kelas → berkas.
- **P-6 · Konstruktor `ReportHistoryService`.** Parameter `closeDialog` ditambah di akhir; semua tempat pembuatan layanan (UC-05 dan UC-07 jalur notifikasi) perlu disesuaikan.
- **P-7 · API tiruan.** `POST /incidents/{id}/close` dan data detail di `shared/api/mock` dengan skenario BBT: resolved (pelapor utama dan laporan ganda; batas sudah lewat), 200, 409 (muat ulang berhasil/gagal), 403, 401, 5xx, batas waktu, penundaan untuk US pengiriman tunggal; closed dengan dan tanpa Konfirmasi Selesai.

**Hasil `/speckit-plan` (2026-12-02):** P-1 – P-7 diputuskan di `research.md` (R-01 – R-12) dan `plan.md`. Satu revisi class DRAF: `ReportHistoryService.reloadDetail()` mengembalikan `Promise<boolean>` (plan P-1, research R-06) agar cabang berhasil/gagal muat ulang dapat diikuti; `class-UC-10.puml` dan `class-model.puml` sudah diperbarui, sequence tidak berubah.

**Butir untuk tim web:** P-1, P-2; penutupan otomatis 3 hari tetap di API (CLAUDE.md §1).

## 6. Dampak ke UC lain

| UC | Artefak | Dampak | Kapan |
|---|---|---|---|
| UC-05 | class `ReportDetailPage`, `ReportHistoryService`, `ReportDetailData` (CDR FIX) | Ditambah tujuh metode halaman; dua metode publik + tiga privat + dua atribut di layanan; dua atribut data; konstruktor layanan menerima `CloseConfirmationDialog`. Diagram UC-05 tidak disentuh; perluasan dicatat di `class-model.puml` (`' --- UC-10 ---`). | Diputuskan di CDR-UC-10 |
| UC-05 | sequence/kode `openDetail()` (titik 5c) | Kode `openDetail()` memanggil `presentDetail()` sebagai ganti `showDetail()` + 5a/5b langsung, dan placeholder `if (report.status() === IncidentStatus.resolved) return;` diganti `presentClosure()`. Perilaku S9 untuk status lain tidak berubah; skenario BBT UC-05 status lain diuji ulang di BBT UC-10. | Implement UC-10 |
| UC-03 / UC-05 / UC-08 | `Incident` (konstruktor, CDR FIX) | Parameter opsional `closeConfirmation` ditambah di akhir; pemanggilan lama tetap sah. `Report.fromDetail()` mengisi `id` dan `closeConfirmation` dari data detail. | Implement UC-10 |
| UC-07 | jalur notifikasi → detail | Membuka detail lewat `openDetail()` UC-05, jadi otomatis mendapat bagian UC-10; tidak ada kelas UC-07 yang berubah selain tempat pembuatan `ReportHistoryService` (P-6). | Implement UC-10 |
| UC-09 | Kotak Info "Menunggu konfirmasi pelapor." di sisi Petugas | Tidak berubah; konfirmasi pelapor dikerjakan UC-10 di aplikasi Warga. | — |
| UC-02 / UC-03 | `AuthService.handleSessionExpired()`, `ReportService.startReport()` | Dipakai ulang tanpa perubahan. | — |

## 7. Daftar cek

**Sequence (§3.4)**
- [x] Semua langkah spec.md ada sebagai pembatas `== … ==` (prasyarat+1 sampai 7, \*b).
- [x] Semua alur alternatif ada di blok `alt`/`opt`: 5a, \*a (cabang closed), 6a (termasuk gagal memuat ulang), langkah 7 gagal memuat ulang (DT-1), 6b, 6c, 401 UC-02; laporan ganda lewat `canClose`.
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness; DT-1 digambar setelah dijawab lewat clarify.
- [x] Teks *use case* ditempel sebagai `note left of A`.

**Class (§4.4)**
- [x] Setiap metode punya pesan asal di sequence (dicek dengan skrip; pengecualian di §3).
- [x] Atribut bertipe TypeScript; enum `IncidentStatus` sesuai §0.4.
- [x] Stereotip lengkap; tidak ada kelas ganda di model bersama (`ReportDetailPage`, `ReportHistoryService`, `ApiClient`, `Incident`, `ReportDetailData` hanya diperluas; `CloseConfirmationDialog`, `CloseConfirmation` baru; hubungan `ReportDetailPage ..> ReportHistoryService` UC-05 tidak digandakan).
- [x] Hubungan entity sesuai *domain model*: Konfirmasi Selesai 0..1 — 1 Kejadian (`Incident "1" *-- "0..1" CloseConfirmation`); Kejadian — Riwayat Status — Status Penanganan tetap.
- [ ] Nama kelas dan metode dapat ditemukan di kode: dicek saat CDR dan converge.

## 8. Catatan implementasi (converge 2026-12-02)

Detail kode yang tidak mengubah diagram FIX dan tidak menambah perilaku yang terlihat (converge T041, T042):

| Butir | Letak | Isi | Alasan |
|---|---|---|---|
| I-1 | `pages/laporan-detail/model/report-detail-page.svelte.ts` `showDetail()` | Selain field UC-10 (R-10), juga mengosongkan `rejection` dan `mainReportNumber` sebelum mengisi ulang | Muat ulang UC-10 (`reloadDetail()`) tidak memanggil `showLoading()`; tanpa ini Kotak Info 5a/5b lama bisa tertinggal. Pada pembukaan biasa field itu sudah kosong oleh `showLoading()`, jadi perilaku UC-05 sama |
| I-2 | `features/filter-reports/model/report-history-service.ts` `openDetail()` | `currentReport = null` di awal | Bila detail baru gagal dimuat (4a), `requestClose()`/`confirmClose()` tidak bekerja atas laporan sebelumnya (D-10) |
| I-3 | idem `confirmClose()` | Nomor laporan yang ditutup dicatat; hasil (muat ulang dan Kotak Info) hanya ditampilkan bila detail laporan itu masih tampil | DT-2 (§5); mencegah Kotak Info Sukses tampil di laporan lain (FR-006, FR-008) |

## 9. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-10.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 10. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- `ReportHistoryPages.reportDetailPage: ReportDetailPageView` mengikuti kode.
- `ApiClient.loadPhoto(url: string): Promise<string>` ditambahkan ke class (dependensi dari `ReportDetailPage`) dan sequence (setelah `showDetail(report)`).
- `ApiError.code: string` ditambahkan.

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Prasyarat belum menyebut Warga sudah masuk, berbeda dengan UC Warga lainnya.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").

## PERLU TINJAU ULANG · alternatif *b dikeluarkan (clarify 2026-12-14) · DIPUTUSKAN 2026-12-14

Alternatif \*b ("Api menyala lagi setelah ditutup: warga membuat laporan baru (UC-03)") bukan langkah UC-10. Isinya awal UC-03 dan aturan BR-17. Kode bintang juga bukan pola R&S, dan teks alur tidak boleh merujuk UC lain.

- Teks use case: \*b dihapus. Aturannya tetap di BR-17 dan FR-010, dicatat sebagai catatan di bawah alur alternatif spec.
- `robustness.puml`: boundary `Layar Beranda Warga`, control `~*b Lanjut ke kirim laporan UC-03`, dan dua panahnya dihapus.
- `sequence-UC-10.puml`: bagian \*b (`A -> CH : tekan "LAPOR"`, `CH -> RS : startReport()`) dan peserta `CitizenHomePage` serta `ReportService` dihapus.
- `class-UC-10.puml`: kelas `CitizenHomePage`, `ReportService`, dan hubungan `startReport` dihapus.

Baris tabel lama yang menyebut \*b, `CitizenHomePage`, atau `ReportService` adalah catatan riwayat. Kode tidak berubah; tombol LAPOR milik UC-03.

**Keputusan peneliti (2026-12-14):** "iya keluarkan saja".
