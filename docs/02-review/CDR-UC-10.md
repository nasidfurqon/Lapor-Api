# Pengecekan Diagram dan CDR · UC-10 Menyatakan pemadaman selesai

> Disiapkan agen pada 2026-12-02. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("loloskan cdr"), termasuk keputusan desain D-1 – D-16, temuan design P-1 – P-7 (diputuskan di `research.md` R-01 – R-12), temuan plan P-1 – P-6, dan empat keputusan peneliti atas butir plan (tabel di bawah).
>
> **Status setelah CDR:** `sequence-UC-10.puml`, `class-UC-10.puml`, `design-notes.md`, `plan.md`, dan bagian UC-10 `docs/model/class-model.puml` menjadi `FIX (CDR-UC-10, 2026-12-02)`. Tidak ada komit oleh agen (komit artefak dan tag `CDR-UC-10` dilakukan peneliti).
>
> **Berkas:**
> - `specs/010-uc10-nyatakan-selesai/`: spec.md, robustness.puml (FIX, PDR-UC-10; revisi label DT-1), sequence-UC-10.puml, class-UC-10.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/post-incident-close.md, contracts/get-report-detail-uc10.md, quickstart.md;
> - `docs/model/class-model.puml`.

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Prasyarat dan langkah 1 (detail UC-05 lewat `ref openDetail`), langkah 2 (`presentClosure`: permintaan + batas, laporan ganda tanpa tombol), 3–4 (dialog), 5a (Batal), 5–6 (keadaan mengirim, `postIncidentClose`), 7 (`alt` muat ulang berhasil / gagal = DT-1), \*a (Ditutup otomatis), 6a (409, muat ulang berhasil/gagal), 6b, 6c (403), 401 (UC-02), \*b (LAPOR → UC-03). Teks *use case* ditempel sebagai `note left of A`. Catatan FR-014 (data tidak lengkap) di `presentClosure`. |
| Objek sequence sesuai robustness yang FIX | Lolos dengan catatan | Tiga boundary layar (S15, S15c, S15t) → satu `ReportDetailPage` (D-2); `Dialog Konfirmasi Selesai` → `CloseConfirmationDialog` (D-4); `Layar Beranda Warga` → `CitizenHomePage`; `API Lapor Api` → `ApiClient`. Ke-16 control menjadi pesan pada `ReportHistoryService` (D-1, tanpa control baru), `Incident` (D-3, D-7), dan `ReportService`/`AuthService` (dipakai ulang). Entity `Konfirmasi Selesai` → `CloseConfirmation`. |
| Setiap metode class berasal dari pesan sequence | Lolos | Dicek ulang dengan skrip 2026-12-02 (setelah plan): 0 pesan antarobjek tanpa metode (empat pesan aktor "tekan …" bukan operasi). Anggota tanpa pesan hanya konstruktor `ReportHistoryService` dan `openDetail()` UC-05 (muncul di `ref`). Atribut `currentReport`, `closing` (D-10). Tabel di `design-notes.md` §4. |
| Tidak ada perilaku di luar spec.md | Lolos | Semua pesan berasal dari spec (10 jawaban clarify 2026-12-02: T-01 – T-08, jawaban ke-6 – ke-8, DT-1, FR-014) dan rujukan UC-02/UC-03/UC-05. DT-1 dijawab sebelum CDR; robustness hanya direvisi label (`6a/7`, dicatat di PDR-UC-10). |

**Render:** `sequence-UC-10.puml` (2216 × 4353 px, perlu `-DPLANTUML_LIMIT_SIZE=16384`), `class-UC-10.puml` (3063 × 1194 px), `robustness.puml` (4077 × 1509 px), dan `docs/model/class-model.puml` (8725 × 5494 px) dirender ulang agen pada 2026-12-02 dengan PlantUML (`plantuml.jar` ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`) dan terbaca.

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas dan anggota `class-UC-10.puml` → slice/segmen/berkas FSD. "Urutan panggilan" mengikuti sequence: `openDetail` → `presentDetail` → `presentClosure` → `requestClose` → `closeDialog.open` → `confirmClose` → `showSubmitting` → `postIncidentClose` → 2xx (`reloadDetail` → `showClosed` / 4a) / 409 (`reloadDetail` → `showAlreadyClosed` / 4a) / 403 / galat lain / 401. |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Hanya perilaku spec. FR-014 dan Batal tetap aktif ditetapkan peneliti dan dicatat di spec **sebelum** plan diubah. Mock `POST /incidents/{id}/close`, skenario `mock-selesai`, penghitung `mock-selesai-hitung`, dan data contoh LA-0115 – LA-0123 (R-12) bukan perilaku aplikasi. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos | SvelteKit + TypeScript, adapter-static, Capacitor; tanpa plugin atau pustaka baru. FSD: slice baru `features/close-report` dirangkai `pages/laporan-detail` (UI) dan `app/providers/history.ts` (layanan); `features/filter-reports` menerima dialog lewat antarmuka struktural, jadi tidak ada impor ke samping; `CloseConfirmation` lewat `@x/report`. Token CSS dan `Button`/`InfoBox` dipakai ulang. Constitution 1.3.0 tanpa amandemen; batas 72 jam hanya tampilan (R-03). |

**Keputusan:** **Lolos** · disetujui peneliti 2026-12-02

## Butir yang diterima peneliti (2026-12-02)

| Butir | Isi | Dampak |
|---|---|---|
| D-1 – D-16 | Keputusan desain di `design-notes.md` §2 (tanpa control baru; S15/S15c/S15t satu halaman; `confirmationDeadline()` = resolved + 72 jam; dialog tetap terbuka saat mengirim; balikan POST diabaikan + muat ulang; `incidentId`, `hasCloseConfirmation`; `canClose = !isDuplicate()`; `presentDetail()`/`presentClosure()`; `currentReport`, `closing`; pemetaan galat termasuk 422 → 6b; 6a muat ulang; 403 tanpa penanda; `hideClosedNotice()` di halaman; DT-1; data tidak lengkap) | Menjadi FIX bersama diagram |
| Plan P-1 | `reloadDetail(): Promise<boolean>` (R-06) | Sudah direvisi di `class-UC-10.puml` dan `class-model.puml` sebelum CDR; tanpa pesan baru |
| Plan P-2 | Judul dialog "Nyatakan pemadaman selesai?" dan isi "Laporan akan ditutup dan tidak dapat dibuka kembali." final | Figma S15/S15d/S15c/S15t disesuaikan peneliti (PDR E-3a) |
| Plan P-3 | Kontrak `incident_id`, `konfirmasi_selesai`, `resolved_at`, dan `POST /incidents/{id}/close` (403/409/422) masih usulan | Bila berubah sebelum implement, hanya `shared/api` yang direvisi |
| Plan P-4 | `openDetail()` UC-05 memanggil `presentDetail()`; placeholder 5c dihapus | **Perluasan kelas UC FIX** (`ReportDetailPage`, `ReportHistoryService`, `ReportDetailData`, `Incident`, `ApiClient`), dicatat di `class-model.puml` (`' --- UC-10 ---`); diagram UC-05 tidak disentuh. BBT UC-05 US6 diuji ulang bersama BBT UC-10 |
| Plan P-5 | Antarmuka struktural `CloseConfirmationDialog` (`features/filter-reports`) + objek `closeConfirmationDialog` (`features/close-report`) = satu kelas diagram | Struktur implement |
| Plan P-6 | Keputusan peneliti: FR-014 longgar; Batal tetap aktif selama mengirim; BBT memakai tabel pemetaan nomor (`quickstart.md`) | Catatan `presentClosure` di sequence; spec US2-6, US2-7 |

**Butir terbuka untuk tim web** (tidak menghalangi implement, mock dipakai): `incident_id` dan `konfirmasi_selesai` pada `GET /reports/{no}`; `resolved_at` = waktu entri riwayat `resolved`; `POST /incidents/{id}/close` hanya untuk pelapor **laporan utama** (403 lainnya), 409 bila sudah Ditutup, kemungkinan 422; P-15 (laporan ganda ke kejadian Pemadaman Selesai).

**Butir terbuka untuk peneliti:** penyesuaian Figma (PDR E-3a, plan P-2).

## Status setelah keputusan

**Lolos**: status `sequence-UC-10.puml`, `class-UC-10.puml`, `design-notes.md`, `plan.md`, dan bagian UC-10 `class-model.puml` diubah menjadi `FIX (CDR-UC-10, 2026-12-02)`. Berikutnya `/speckit-tasks`. Komit artefak dan tag `CDR-UC-10` dilakukan peneliti.
