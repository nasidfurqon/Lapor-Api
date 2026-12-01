# Pengecekan Diagram dan CDR · UC-05 Memantau status dan riwayat laporan

> Disiapkan agen pada 2026-12-01. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama (dialog pertanyaan), termasuk keputusan D-1, D-4, D-5, dan temuan plan P-1 sampai P-5.
>
> **Status setelah CDR:**
> - `sequence-UC-05.puml`, `class-UC-05.puml`, `design-notes.md`, dan `plan.md` menjadi `FIX (CDR-UC-05, 2026-12-01)`.
> - `class-UC-03.puml` diperluas (D-1, D-5) dan tetap FIX dengan catatan revisi.
>
> **Berkas:**
> - `specs/005-uc05-riwayat-status/`: spec.md, robustness.puml (FIX, PDR-UC-05), sequence-UC-05.puml, class-UC-05.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/ (get-reports-mine.md, get-report-detail.md), quickstart.md;
> - `docs/model/class-model.puml`;
> - `specs/003-uc03-kirim-laporan/class-UC-03.puml` dan `design-notes.md`.

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Pembatas `== … ==` untuk langkah 1, 2, 3, 2 (lanjutan: tarik-untuk-segarkan, kartu Draf, Buat Laporan, tab Beranda), 4, 5, kembali dari detail, dan Laporan Terakhir. Blok `alt`/`opt` untuk 2a, 2b, 4a, 5a, 5b, 5c, \*a, peta gagal, chip Semua/Draf/status, dan Laporan Terakhir gagal/kosong. P-5 (clarify sesi 4) tercatat di `note` Beranda. |
| Objek sequence sesuai robustness yang FIX | Lolos | 18/18 control robustness punya pesan (design-notes §4). 5 boundary → `CitizenHomePage`, `ReportHistoryPage`, `ReportDetailPage` (+ komponen `ReportMap`), `ApiClient`; `Layar Daftar Draf` lewat `DraftResendService.openDraftList()` (UC-04). Entity → `Report` (D-1), `Incident`, `StatusHistory`, `PoliceOfficer`, `RejectionReason`, `ReportDraft`, `GeoLocation`. `Penugasan` tidak menjadi kelas, karena API mengirim nama petugas langsung (D-6). |
| Setiap metode class berasal dari pesan sequence | Lolos | 46/46 metode di `class-UC-05.puml` punya pesan asal, dicek dengan skrip setelah D-1 diterapkan. Konstruktor `ReportHistoryService` berasal dari `note over RHS` (pola UC-04). |
| Tidak ada perilaku di luar spec.md | Lolos | Teks pesan sama dengan Clarifications spec (sesi 1–4). Keadaan memuat (`showLoading()`, kerangka kartu) diterima sebagai **keputusan tampilan** (D-4), bukan perilaku. UC-02, UC-03, UC-04, dan UC-10 hanya `ref`. |

**Render:** robustness, sequence, class UC-05, `class-UC-03.puml`, dan `class-model.puml` lolos cek sintaks PlantUML 1.2024.3. Robustness, sequence, dan class UC-05 dirender agen ke PNG; sequence perlu `-DPLANTUML_LIMIT_SIZE=16384` (2907×5088 px).

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas dan metode `class-UC-05.puml` → slice/segmen/berkas FSD beserta pesan asalnya (dicek dengan skrip). Bagian "Urutan panggilan" mengikuti sequence untuk `openHistory`/`loadHistory`/`render`, `applyFilter`, `refresh`, `openDetail`, dan `loadRecentReports`. |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Komponen baru (`BottomNav`, `FilterChip`, `SkeletonCard`, `EmptyState`, `DraftHistoryCard`, `PhotoCarousel`) hanya mewujudkan tampilan yang diatur spec dan design.md. Skenario mock (`localStorage["mock-riwayat"]`) hanya aktif di mode mock. Saringan di aplikasi (P-4) tidak mengubah hasil yang terlihat Warga. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos | SvelteKit + TypeScript, adapter-static, Capacitor. **Tanpa dependensi dan tanpa plugin baru.** Peta memakai `shared/ui/LocationMap` UC-03 (ubin OpenStreetMap). FSD: tidak ada impor ke atas atau samping; antar-entity lewat `@x` (`#entities/incident/@x/report`, `#entities/user/@x/incident`); halaman disuntikkan ke `ReportHistoryService` lewat `ReportHistoryPages` (pernyataan lapisan di plan.md). |

**Keputusan:** **Lolos**

## Keputusan desain dan temuan plan

| Butir | Keputusan peneliti (2026-12-01) |
|---|---|
| D-1 | **Perluas `Report` UC-03** (bukan kelas `SubmittedReport`). `photo: Photo \| null`, `Report "1" *-- "0..1" Photo`, `photoUrls`, `fromSummary()`, `fromDetail()`, `status()`, `isRejected()`, `isDuplicate()`. **PERLU TINJAU ULANG UC-03 diterima:** `class-UC-03.puml` diperbarui dengan catatan revisi; pemakai `report.photo` di UC-03/UC-04 diberi penjaga `null` (research R-13). |
| D-4 | **Keputusan tampilan.** Kerangka kartu saat memuat (design.md §7.13); tanpa clarify. |
| D-5 | **Diterima.** Konstruktor `Incident` diberi 4 parameter opsional dan metode `timeline()`; pemanggilan UC-03 tetap sah. |
| P-1 | **Setuju.** `Incident` dipindah ke `entities/incident` (impor di `report.ts`, `report-submission-service.ts`). |
| P-2 | **Setuju.** `StatusBadge` dipindah ke `entities/incident/ui` (impor di `DraftCard`, `ReportSentPage`, `DuplicateReportPage`). |
| P-3 | **Ya.** Helper `shared/lib/format-date-time.ts`, termasuk `DraftCard` UC-04. |
| P-4 | **Saringan di aplikasi.** `?status=` tetap opsional di kontrak. |
| P-5 / DT-1 | **Laporan Terakhir dimuat ulang** saat kembali dari detail ke Beranda: spec.md Clarifications sesi 4, FR-012c, US8-9. |
| Nama slice | **Tetap** `features/filter-reports`. |

## Butir tertunda (tidak menghalangi Lolos)

1. Render ulang `class-UC-03.puml` dan `class-model.puml` oleh peneliti setelah revisi.
2. **Figma:**
   - judul dihapus dan foto mini ditambahkan di kartu;
   - chip Draf;
   - bagian Data Laporan;
   - Laporan Terakhir maksimal 3;
   - navigasi bawah hanya Beranda dan Laporan;
   - keadaan 2a, 2b, dan 4a.
3. **Tim web:** kontrak `GET /reports/mine` dan `GET /reports/{no}` (`contracts/`), kode alasan tolak (D-7), catatan wajib untuk "Lainnya".
4. Uji regresi singkat UC-03 (kirim laporan, layar hasil) dan UC-04 (simpan dan kirim ulang draf) masuk BBT UC-05, karena `Report`, `Incident`, dan `StatusBadge` berubah letak atau tipe (P-1, P-2, D-1).
5. Langkah berikutnya: `/speckit-tasks`, lalu `/speckit-implement`.

## Catatan revisi setelah CDR

| Tanggal | Butir | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-01 | `/speckit-analyze` U2 → clarify sesi 5 | Selama 2b, memilih chip tetap menampilkan pesan 2b. `sequence-UC-05.puml` langkah 3 diberi cabang `alt 2b` (pesan yang sudah ada; tanpa metode baru); `ReportHistoryService` memakai penanda privat `loadFailed`. Ditandai PERLU TINJAU ULANG (design-notes §8). | **Diterima CDR revisi 2026-12-01** |
| 2026-12-01 | `/speckit-analyze` U1, C1, I1, A1, A2, C2, U3 | Suntingan tasks.md, spec.md (Key Entities), kontrak mock (skenario `tujuh-status`, `dua-tolak`, `tiga`, `empat`, `satu`), quickstart. Tanpa perubahan diagram | Diterapkan |
