# Catatan Desain · UC-09 Memperbarui status penanganan

> **STATUS:** FIX (CDR-UC-09, 2026-12-02); keputusan D-1 – D-11 dan P-1 – P-4 di `docs/02-review/CDR-UC-09.md` · **Berkas:** `sequence-UC-09.puml`, `class-UC-09.puml`, `docs/model/class-model.puml` (bagian UC-09 dan perluasan `IncidentDetailPage`, `IncidentDetailService`, `ApiClient`, `Incident`)
> **Masukan:**
> - `spec.md` (Clarifications 2026-12-02, 5 jawaban);
> - `robustness.puml` (FIX, PDR-UC-09);
> - `docs/01-requirements/domain-model.puml` (tanpa perubahan);
> - `docs/aturan-diagram.md` §0.4, §3, §4;
> - `docs/design.md` (nama komponen saja: §7.12 Dialog, Kotak Info, tombol);
> - rancangan dan kode UC-08 (`IncidentDetailPage`, `IncidentDetailService`), UC-02/UC-07 (`AuthService`, `SessionAccess`), UC-03/UC-04 (pola kelas dialog).
>
> **Render:** `sequence-UC-09.puml` (1650 × 4139 px, dengan `-DPLANTUML_LIMIT_SIZE=16384`), `class-UC-09.puml`, dan `docs/model/class-model.puml` (`-checkonly`) lolos PlantUML (`plantuml.jar` dari ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`).

## 1. Daftar kelas

| Kelas | Stereotip | Asal robustness | Layar / konsep | Keterangan |
|---|---|---|---|---|
| `IncidentDetailPage` | boundary | `Layar Detail Kejadian Petugas Polres`, `Layar Pemadaman Berlangsung`, `Layar Pemadaman Selesai`, `Layar Status Sudah Berubah` | P2, P3, P4, P3e | **Diperluas** (UC-08): `showStatusAction()`, `showSubmitting()`, `showStatusUpdated()`, `showStatusChanged()`, `showNotAuthorized()`, `showSendFailed()`. Empat boundary → satu kelas (D-2). |
| `StatusChangeDialog` | boundary (baru) | `Dialog Konfirmasi Perubahan Status` | dialog langkah 1 dan 4 | `open(nextStatus)`, `close()`; pola `LogoutDialog`/`CancelReportDialog` (D-4). |
| `ApiClient` | boundary | `API Lapor Api` | — | **Diperluas**: `patchIncidentStatus()` (D-5). `getIncidentDetail()` UC-08 dipakai ulang untuk 2a/5a. |
| `IncidentDetailService` | control | `Periksa tombol sesuai penugasan dan status`, `Tampilkan dialog konfirmasi`, `Nonaktifkan tombol selama mengirim`, `Kirim status in_progress`, `Kirim status resolved`, `Tampilkan Pemadaman Berlangsung dan berhasil`, `Tampilkan Pemadaman Selesai menunggu konfirmasi`, `2a/5a …` (tiga), `2b/5b …`, `2c/5c …` | — | **Diperluas** (UC-08): `requestStatusChange()`, `confirmStatusChange()`, `presentDetail()` (privat), `reloadDetail()` (privat), atribut `submitting`; konstruktor menerima `StatusChangeDialog` (D-1). |
| `AuthService` | control | `~*a Lanjut ke sesi berakhir UC-02`; peran untuk `Periksa tombol …` | Sesi | **Dipakai ulang**: `currentRole()` (lewat `SessionAccess`), `handleSessionExpired()`. |
| `Incident` | entity | `Kejadian`, `Status Penanganan`, `Riwayat Status` | Kejadian | **Diperluas**: `nextOfficerStatus()` (D-6). `fromDetail()` UC-08 dipakai ulang. |
| `StatusHistory`, `IncidentStatus`, `UserRole` | entity, enum | `Riwayat Status`, `Status Penanganan`, `Sesi` | — | **Dipakai ulang** tanpa perubahan. |
| `SessionAccess`, `IncidentDetailData`, `ApiError`, `NetworkError` | utility | — | — | **Dipakai ulang** tanpa perubahan (D-5: balikan PATCH memakai bentuk `IncidentDetailData`). |

**Tidak dibuat:** `Assignment` (Penugasan) — "Petugas Polres yang ditugaskan" ditentukan oleh peran + data detail yang hanya dikirim API kepada Petugas yang ditugaskan, dan kewenangan akhirnya diputuskan API (403) (D-7). Kelas antrean/penyimpanan perubahan status tidak dibuat (T-06: tanpa antrean).

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

| Kode | Keputusan | Alasan | Status |
|---|---|---|---|
| D-1 | **Tidak ada control baru**; perilaku UC-09 ditambahkan ke `IncidentDetailService` UC-08. | Calon kelas pengelola di `robustness-notes.md` §1 berpusat pada kejadian yang sedang terbuka di detail; layanan UC-08 sudah memegang `incident` dan halaman yang sama. UC-08 D-10 memang menyisakan cabang 4a untuk UC-09. | Usulan |
| D-2 | **P2, P3, P4, P3e = satu `IncidentDetailPage`.** Keadaan dibedakan oleh status kejadian dan pesan: `showStatusAction()` (tombol), `showStatusUpdated()` (Kotak Info Sukses), `showStatusChanged()` (Kotak Info Peringatan P3e). Kotak Info "Menunggu konfirmasi pelapor." tampil saat `showStatusAction()` dipanggil dan `incident.status = resolved`. | Clarify T-02 dan T-04 menetapkan P3/P4/P3e sebagai layar detail P2 pada status/keadaan itu. Robustness tetap empat boundary (satu per layar storyboard); pemetaan empat → satu dicatat di sini (pola UC-08 D-2). | Usulan |
| D-3 | **`presentDetail(incident)` (privat)** menggantikan panggilan langsung `showDetail(incident)` di `openDetail()` UC-08: `showDetail` → `currentRole()` → bila `policeOfficer`, `nextOfficerStatus()` → `showStatusAction(next)`. Dipakai juga setelah PATCH berhasil dan setelah 409. | Satu tempat untuk control `Periksa tombol sesuai penugasan dan status` (FR-001, FR-002), dipakai ulang tiga kali sesuai robustness (`C0` dari prasyarat, `C3`, `C2a2`). Petugas Instansi tidak pernah menerima `showStatusAction()` (FR-24). | Usulan; mengubah isi `openDetail()` UC-08 (lihat §6) |
| D-4 | **`StatusChangeDialog` boundary terpisah** dengan `open(nextStatus)` dan `close()`. Batal ditangani di dialog sendiri (`SCD -> SCD : close()`), tanpa pesan ke layanan; Ya memanggil `confirmStatusChange()`. | Robustness punya boundary dialog sendiri; pola kelas dialog UC-03/UC-04. Teks dialog dipilih dari `nextStatus` (`in_progress` → langkah 1, `resolved` → langkah 4). `docs/design.md` §7.12: Batal gaya Teks, Ya gaya Primer. | Usulan |
| D-5 | **`patchIncidentStatus(incidentId, status)` mengembalikan `IncidentDetailData`** (bentuk sama dengan `GET /incidents/{id}`), lalu `Incident.fromDetail(data)` dan `presentDetail()`. | FR-005 meminta lencana dan linimasa diperbarui setelah berhasil. Memakai balikan PATCH menghindari permintaan kedua yang bisa gagal sesudah status tersimpan — keadaan yang tidak diatur spec. Bentuk balikan **menunggu kontrak tim web** (lihat §5, P-2). | Menunggu kontrak tim web |
| D-6 | **`Incident.nextOfficerStatus(): IncidentStatus \| null`**: `assigned → in_progress`, `in_progress → resolved`, lainnya `null`. | Urutan status (BR-05) dan tahap yang diubah Petugas Polres (BR-06) adalah pengetahuan ranah atas Kejadian/Status Penanganan (*behavior allocation* ke entity). Dipakai untuk tombol (D-3) dan untuk nilai yang dikirim (`confirmStatusChange()`), sehingga tidak ada lompatan tahap. | Usulan |
| D-7 | **"Ditugaskan" = peran `policeOfficer` + kejadian dapat dibuka.** Aplikasi tidak memeriksa penugasan sendiri. | API hanya mengirim kejadian yang ditugaskan kepada Petugas Polres (UC-08, NFR-02); 403 menangani penugasan yang dicabut (2b/5b). P-09 masih terbuka (asumsi satu Petugas Polres). | Usulan |
| D-8 | **`submitting: boolean` (privat)** di layanan selain `showSubmitting()` di halaman: `confirmStatusChange()` diabaikan bila `submitting = true`. Setiap hasil (`showStatusUpdated`, `showStatusChanged`, `showNotAuthorized`, `showSendFailed`, `showLoadFailed`) mengakhiri keadaan mengirim. | FR-008a dan US6-6 (tepat satu permintaan); tombol nonaktif di tampilan saja belum menjamin satu permintaan. Atribut, bukan metode, jadi tidak perlu pesan asal. | Usulan |
| D-9 | **Pemetaan galat:** `ApiError(409)` → 2a/5a; `ApiError(403)` → 2b/5b; `ApiError(401)` → \*a (pola UC-02: `ApiClient` memanggil `handleSessionExpired()`, layanan tidak menampilkan pesan); `NetworkError` dan `ApiError` lain (5xx, 422, respons tak terduga) → 2c/5c. | Clarify T-06 menyamakan batas waktu, 5xx, dan respons tak terduga dengan jaringan tidak tersedia. 422 tidak disebut teks UC; dimasukkan ke 2c karena status tetap tidak berubah dan Petugas dapat mencoba lagi (lihat §5, catatan untuk plan). | Usulan |
| D-10 | **2a/5a memakai `reloadDetail()` (privat)** → `getIncidentDetail()` → `fromDetail()` → `presentDetail()` → `showStatusChanged()`. Gagal → `showLoadFailed()` (4d UC-08); Coba Lagi memakai `openDetail()` UC-08. `reloadDetail()` tidak memanggil `showLoading()` agar detail lama tetap tampil sampai yang baru diterima. | Clarify T-04. Pesan peringatan ditampilkan sesudah detail baru agar tidak terhapus oleh pembaruan tampilan. | Usulan |
| D-11 | **403 tanpa muat ulang dan tanpa penanda tersimpan:** `showNotAuthorized()` menyembunyikan tombol dalam keadaan tampilan halaman; `showLoading()` UC-08 saat detail dibuka ulang mengembalikan keadaan, lalu tombol mengikuti data API. | Clarify T-05. | Usulan |

## 3. Operasi baru

| Kelas | Operasi | Pesan asal di sequence |
|---|---|---|
| `IncidentDetailPage` | `showStatusAction(nextStatus)` | `IDS -> ID : showStatusAction(nextStatus)` (prasyarat; lewat `presentDetail` di langkah 3, 7, 2a/5a) |
| | `showSubmitting()` | `IDS -> ID : showSubmitting()` (langkah 2, 5) |
| | `showStatusUpdated()` | `IDS -> ID : showStatusUpdated()` (langkah 3, 7) |
| | `showStatusChanged()` | `IDS -> ID : showStatusChanged()` (2a/5a) |
| | `showNotAuthorized()` | `IDS -> ID : showNotAuthorized()` (2b/5b) |
| | `showSendFailed()` | `IDS -> ID : showSendFailed()` (2c/5c) |
| `StatusChangeDialog` | `open(nextStatus)` | `IDS -> SCD : open(in_progress / resolved)` (langkah 1, 4) |
| | `close()` | `SCD -> SCD : close()` (Batal dan Ya) |
| `IncidentDetailService` | `requestStatusChange()` | `ID -> IDS : requestStatusChange()` (langkah 1, 4) |
| | `confirmStatusChange()` | `SCD -> IDS : confirmStatusChange()` (langkah 1, 4 → 2, 5) |
| | `presentDetail(incident)` (privat) | `IDS -> IDS : presentDetail(incident)` (prasyarat, 3, 7, 2a/5a) |
| | `reloadDetail()` (privat) | `IDS -> IDS : reloadDetail()` (2a/5a) |
| `ApiClient` | `patchIncidentStatus(incidentId, status)` | `IDS -> API : patchIncidentStatus(incident.id, in_progress / resolved)` (langkah 2, 5) |
| `Incident` | `nextOfficerStatus()` | `IDS -> I : nextOfficerStatus()` (prasyarat, langkah 1, 4) |

Pesan yang dipakai ulang tanpa operasi baru: `IDS -> ID : showDetail(incident)`, `IDS -> ID : showLoadFailed()`, `IDS -> API : getIncidentDetail(incident.id)`, `IDS -> I : Incident.fromDetail(data)` (UC-08); `IDS -> AS : currentRole()` (UC-07/UC-08, lewat `SessionAccess`); `API -> AS : handleSessionExpired()` (UC-02); `openDetail()` (UC-08, dalam `ref`).

Kecocokan pesan ↔ metode dicek dengan skrip: **0 pesan tanpa metode**. Metode di `class-UC-09.puml` tanpa pesan UC-09 hanya `openDetail()` (UC-08, muncul di `ref` dan `note`), konstruktor, dan `SessionAccess.currentRole()` (antarmuka; pesannya diterima `AuthService`).

## 4. Tabel cek: spec → sequence → robustness → class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| Prasyarat (Petugas Polres ditugaskan, status Petugas Ditugaskan; tombol sesuai penugasan dan urutan — FR-001, FR-002, FR-005a) | `ref openDetail()` UC-08; `IDS -> IDS : presentDetail()`; `IDS -> ID : showDetail()`; `IDS -> AS : currentRole()`; `alt 4a` `IDS -> I : nextOfficerStatus()`, `IDS -> ID : showStatusAction(nextStatus)`; `else 4b/4c` tanpa pesan | `Layar Detail Kejadian Petugas Polres`, `Periksa tombol sesuai penugasan dan status`, `Sesi`, `Penugasan`, `Status Penanganan` | `IncidentDetailService.presentDetail()`; `AuthService.currentRole()`; `Incident.nextOfficerStatus()`; `IncidentDetailPage.showStatusAction()` |
| 1. Menekan Tiba di lokasi · mulai pemadaman; dialog (FR-002a; T-03) | `A -> ID : tekan …`; `ID -> IDS : requestStatusChange()`; `IDS -> I : nextOfficerStatus()`; `IDS -> SCD : open(in_progress)`; Batal `SCD -> SCD : close()`; Ya `SCD -> SCD : close()`, `SCD -> IDS : confirmStatusChange()` | `Tampilkan dialog konfirmasi`, `Dialog Konfirmasi Perubahan Status`, `Tutup dialog tanpa mengirim` | `IncidentDetailService.requestStatusChange()`, `confirmStatusChange()`; `StatusChangeDialog.open()`, `close()` |
| 2. Mengirim in_progress (FR-003, FR-008a; T-07) | `IDS -> ID : showSubmitting()`; `IDS -> API : patchIncidentStatus(incident.id, in_progress)` | `Kirim status in_progress`, `Nonaktifkan tombol selama mengirim`, `Sesi`, `Kejadian`, `API Lapor Api` | `IncidentDetailPage.showSubmitting()`; `ApiClient.patchIncidentStatus()` |
| 3. API menyimpan Pemadaman Berlangsung; tetap di detail, Kotak Info Sukses, tombol berganti (FR-005; T-01, T-02) | `API --> IDS : IncidentDetailData`; `IDS -> I : Incident.fromDetail()`; `IDS -> IDS : presentDetail()`; `IDS -> ID : showStatusUpdated()` | `Tampilkan Pemadaman Berlangsung dan berhasil`, `Status Penanganan`, `Riwayat Status`, `Periksa tombol …`, `Layar Pemadaman Berlangsung` | `Incident.fromDetail()`; `IncidentDetailService.presentDetail()`; `IncidentDetailPage.showStatusUpdated()` |
| 4. Menekan Pemadaman selesai; dialog (FR-002a; T-03) | `A -> ID : tekan "Pemadaman selesai"`; `ID -> IDS : requestStatusChange()`; `IDS -> I : nextOfficerStatus()`; `IDS -> SCD : open(resolved)`; Batal/Ya seperti langkah 1 | `Layar Pemadaman Berlangsung`, `Tampilkan dialog konfirmasi`, `Dialog Konfirmasi Perubahan Status`, `Tutup dialog tanpa mengirim` | sama dengan langkah 1 |
| 5. Mengirim resolved (FR-004) | `IDS -> ID : showSubmitting()`; `IDS -> API : patchIncidentStatus(incident.id, resolved)` | `Kirim status resolved`, `Nonaktifkan tombol selama mengirim`, `API Lapor Api` | `IncidentDetailPage.showSubmitting()`; `ApiClient.patchIncidentStatus()` |
| 6. API menyimpan Pemadaman Selesai dan meminta konfirmasi pelapor | `API --> IDS : IncidentDetailData`; `IDS -> I : Incident.fromDetail()` | `Tampilkan Pemadaman Selesai menunggu konfirmasi`, `Status Penanganan`, `Riwayat Status` | `Incident.fromDetail()` |
| 7. Status terbaru tanpa tombol lanjutan; "Menunggu konfirmasi pelapor." (FR-005, FR-005a) | `IDS -> IDS : presentDetail()` (`showStatusAction(null)`); `IDS -> ID : showStatusUpdated()` | `Tampilkan Pemadaman Selesai menunggu konfirmasi`, `Layar Pemadaman Selesai` | `IncidentDetailService.presentDetail()`; `IncidentDetailPage.showStatusAction()`, `showStatusUpdated()` |
| 2a/5a. 409: P3e, muat ulang detail; gagal = 4d UC-08 (FR-006; T-04) | `API --> IDS : ApiError(409)`; `IDS -> IDS : reloadDetail()`; `IDS -> API : getIncidentDetail()`; `IDS -> I : Incident.fromDetail()`; `IDS -> IDS : presentDetail()`; `IDS -> ID : showStatusChanged()`; gagal `IDS -> ID : showLoadFailed()` | `2a/5a Tampilkan status sudah berubah`, `Layar Status Sudah Berubah`, `2a/5a Muat ulang detail kejadian`, `2a/5a Tampilkan gagal memuat detail`, `Periksa tombol …` | `IncidentDetailService.reloadDetail()`; `ApiClient.getIncidentDetail()`; `IncidentDetailPage.showStatusChanged()`, `showLoadFailed()` |
| 2b/5b. 403: Kotak Info Galat, sembunyikan tombol (FR-007; T-05) | `API --> IDS : ApiError(403)`; `IDS -> ID : showNotAuthorized()` | `2b/5b Tampilkan tidak berwenang dan sembunyikan tombol` | `IncidentDetailPage.showNotAuthorized()` |
| 2c/5c. Gagal terkirim; status tetap; kirim ulang manual (FR-008, FR-009; T-06) | `API --> IDS : NetworkError \| ApiError`; `IDS -> ID : showSendFailed()` | `2c/5c Tampilkan status belum terkirim` | `IncidentDetailPage.showSendFailed()` |
| \*a. 401 (FR-011) | `API -> AS : handleSessionExpired()`; `API --> IDS : ApiError(401)` | `~*a Lanjut ke sesi berakhir UC-02` | `AuthService.handleSessionExpired()` (UC-02) |
| Pascakondisi (maju satu tahap) | `nextOfficerStatus()` menentukan nilai yang dikirim; `showStatusUpdated()` | `Tampilkan …` → `Status Penanganan` | `Incident.nextOfficerStatus()` |

Semua 14 control robustness terwujud sebagai pesan; `Tutup dialog tanpa mengirim` sebagai `SCD -> SCD : close()`.

## 5. Temuan

**Untuk `/speckit-clarify`:** tidak ada. Semua langkah dan alternatif spec dapat digambarkan tanpa menebak perilaku.

**Untuk `/speckit-plan` (keputusan teknis, bukan perilaku):**
- **P-1 · Kontrak `PATCH /incidents/{id}/status` (D-5).** Rancangan memakai balikan berbentuk `IncidentDetailData`. Bila tim web hanya mengembalikan status (atau 204), plan harus memilih: (a) meminta balikan detail ke tim web, atau (b) menyusun `Incident` dari detail lama + status baru + entri riwayat dari balikan. Opsi (b) mengubah pesan sequence dan perlu dicatat sebagai revisi sebelum CDR.
- **P-2 · Pemetaan 422 (D-9).** Teks UC dan kontrak menyebut 422, tetapi UC-09 tidak. Rancangan memperlakukannya seperti 2c/5c; pastikan dengan tim web apakah PATCH dapat menjawab 422.
- **P-3 · Komponen UI.** `StatusChangeDialog` memakai `DS Mobile/Dialog` (§7.12; Batal = Teks, Ya = Primer); Kotak Info Sukses/Peringatan/Galat memakai `InfoBox`; tombol perubahan status memakai tombol Primer dengan indikator memuat. Lokasi berkas (mis. `features/update-incident-status` untuk dialog dan aksi) diputuskan di plan sesuai FSD.
- **P-4 · API tiruan.** `PATCH /incidents/{id}/status` di `shared/api/mock` dengan skenario BBT: 200, 409 (termasuk ke status akhir), 403, 401, 5xx, batas waktu, penundaan 5 detik (US6-6).

**Butir untuk tim web:** bentuk balikan PATCH (P-1), 422 (P-2), 403 untuk Petugas yang bukan/tidak lagi ditugaskan, 409 bila status saat ini bukan tahap sebelumnya. P-09 masih terbuka.

## 6. Dampak ke UC lain

| UC | Artefak | Dampak | Kapan |
|---|---|---|---|
| UC-08 | class `IncidentDetailPage`, `IncidentDetailService`, `Incident` (CDR FIX) | Ditambah enam metode halaman, dua metode publik + dua privat + atribut `submitting` di layanan, satu metode entity; konstruktor layanan menerima `StatusChangeDialog`. Diagram UC-08 tidak disentuh; perluasan dicatat di `class-model.puml` (`' --- UC-09 ---`). | Diputuskan di CDR-UC-09 |
| UC-08 | sequence cabang `alt 4a` dan kode `openDetail()` | `note` "UC-09 menambah pesan … di sini" (UC-08 D-10) kini terisi oleh `presentDetail()` → `showStatusAction()` di sequence UC-09. Kode `openDetail()` UC-08 memanggil `presentDetail()` sebagai ganti `showDetail()` langsung; perilaku P2i/P2t tidak berubah. Skenario UC-08 US4-4 dan US5-1/2 diuji di BBT UC-09 (US3-4, US3-5). | Implement UC-09 |
| UC-02 | `ApiClient` (pola 401) | Dipakai ulang tanpa perubahan. | — |
| UC-07 / UC-10 | notifikasi dan konfirmasi pelapor | Dikerjakan API; tidak ada kelas aplikasi yang berubah. | — |

## 7. Daftar cek

**Sequence (§3.4)**
- [x] Semua langkah spec.md ada sebagai pembatas `== … ==` (prasyarat, 1–7).
- [x] Semua alur alternatif ada di blok `alt`: Batal (langkah 1, 4), 2a/5a (termasuk gagal memuat ulang), 2b/5b, 2c/5c, \*a; cabang peran 4a vs 4b/4c UC-08.
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness.
- [x] Teks *use case* ditempel sebagai `note left of A`.

**Class (§4.4)**
- [x] Setiap metode punya pesan asal di sequence (dicek dengan skrip; pengecualian di §3).
- [x] Atribut bertipe TypeScript; enum `IncidentStatus` sesuai §0.4.
- [x] Stereotip lengkap; tidak ada kelas ganda di model bersama (`IncidentDetailPage`, `IncidentDetailService`, `ApiClient`, `Incident` hanya diperluas; `StatusChangeDialog` baru).
- [x] Hubungan entity sesuai *domain model*: Kejadian 1 \*— 1..\* Riwayat Status, Riwayat Status — Status Penanganan.
- [ ] Nama kelas dan metode dapat ditemukan di kode: dicek saat CDR dan converge.

## 8. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-09.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 9. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- `ApiError.code: string` ditambahkan.

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Pascakondisi "maju satu tahap" bertentangan dengan alur utama yang memajukan status dua tahap; prasyarat belum mencakup petugas yang membuka aplikasi lagi saat status sudah Pemadaman Berlangsung.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").

## PERLU TINJAU ULANG · perapian teks use case UC-09 (clarify 2026-12-14) · DIPUTUSKAN 2026-12-14

Hasil review peneliti terhadap teks UC-09:

- Prasyarat hanya memuat kondisi awal langkah 1. Kasus detail dibuka saat status sudah Pemadaman Berlangsung menjadi alternatif **1b**.
- Batal pada dialog konfirmasi menjadi alternatif **1a/4a**.
- Sesi berakhir (401) dinomori **2d/5d**, semula `*a`, karena 401 hanya terjadi saat mengirim di langkah 2 dan 5.
- Pascakondisi: status menjadi Pemadaman Berlangsung (bila baru tiba di lokasi) atau Pemadaman Selesai tanpa tombol lanjutan; bila dibatalkan atau gagal, status tidak berubah. Aturan maju satu tahap tetap di BR-05.

Di diagram, yang berubah hanya catatan teks use case, label panah, label `alt`/`else`, dan awalan nama control `Tutup dialog tanpa mengirim` (1a/4a) dan `Lanjut ke sesi berakhir UC-02` (2d/5d). Objek, pesan, dan hubungan tetap.

Usulan memecah UC-09 menjadi dua *use case* tidak diambil (satu tujuan pengguna).

**Keputusan peneliti (2026-12-14):** disetujui ("okee terapkan").

## PERLU TINJAU ULANG · 409 dan 403 bukan alur alternatif (clarify 2026-12-14, lanjutan) · DIPUTUSKAN 2026-12-14

Peneliti memutuskan bahwa 2a/5a "status sudah diubah pengguna lain" dan 2b/5b "akun tidak berwenang" tidak terjadi lewat alur normal: satu kejadian hanya punya satu Petugas Polres dan penugasannya tidak dipindah (P-09, asumsi).

- 409 hanya muncul saat kiriman ulang setelah jawaban sebelumnya hilang, jadi dicatat sebagai rincian 2a/5a (jaringan tidak tersedia, semula 2c/5c).
- 403 dicatat sebagai pengaman, bukan alur alternatif. Kodenya tetap ada karena API dapat mengirim 403.
- Penomoran: 2c/5c → 2a/5a, 2d/5d → 2b/5b.

Di diagram, yang berubah hanya catatan teks, label panah, label `else`, dan awalan nama control (`2c/5c …` → `2a/5a …`, `2b/5b …` → `Pengaman 403 …`, `2d/5d …` → `2b/5b …`). Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-14):** "Nomori ulang" dan "US4 ke 2c, US5 pengaman", dipilih lewat dialog.
