# Pengecekan Diagram dan CDR · UC-08 Melihat kejadian yang ditugaskan

> Disiapkan agen pada 2026-12-02. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama (dialog keputusan: "Lolos"; semua butir diterima), termasuk keputusan desain D-1 – D-13 dan temuan plan P-1 – P-6 (tabel di bawah).
>
> **Status setelah CDR:** `sequence-UC-08.puml`, `class-UC-08.puml`, `design-notes.md`, `plan.md`, dan bagian UC-08 `docs/model/class-model.puml` menjadi `FIX (CDR-UC-08, 2026-12-02)`. Tidak ada komit oleh agen (komit constitution 1.3.0 tersendiri, lalu komit artefak dan tag `CDR-UC-08` dilakukan peneliti).
>
> **Berkas:**
> - `specs/008-uc08-tugas-petugas/`: spec.md, robustness.puml (FIX, PDR-UC-08), sequence-UC-08.puml, class-UC-08.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/{get-assignments, get-incident-detail}.md, quickstart.md;
> - `docs/model/class-model.puml`;
> - `.specify/memory/constitution.md` (1.3.0, P-2).

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Pembatas `== … ==` untuk langkah 1, 2, 3, 4, kembali dari detail, dan 5. Blok `alt`/`opt`: 2a, 2b, 4a, 4b, 4c, 4d, 5a, \*a, tarik-untuk-segarkan, Coba Lagi, dan tiga jalan masuk langkah 3 (daftar, notifikasi penugasan/disposisi, notifikasi penarikan). Teks *use case* ditempel sebagai `note left of A`. |
| Objek sequence sesuai robustness yang FIX | Lolos dengan catatan | `Layar Daftar Tugas` → `TaskListPage`; tiga layar detail (P2, P2i, P2t) → satu `IncidentDetailPage` (D-2); `Aplikasi Peta` → `MapApp`; `Peramban` → `WebBrowser`; `API Lapor Api` → `ApiClient`. Control robustness menjadi pesan pada `TaskListService` dan `IncidentDetailService` (D-1). Objek pembantu: `TaskItem` (D-7). **Catatan:** `4a Tampilkan tombol ubah status` dan `4b Tampilkan detail tanpa tombol` sengaja menjadi cabang `alt` tanpa pesan (D-10, D-13), karena tombol 4a baru ditambah di UC-09 (T-12). |
| Setiap metode class berasal dari pesan sequence | Lolos | Dicek dengan skrip setelah revisi plan P-1: 0 pesan tanpa metode; anggota tanpa pesan hanya konstruktor, `Incident.timeline()` (UC-05), dan metode antarmuka yang pesannya diterima kelas pewujudnya. Tabel di `design-notes.md` §3. |
| Tidak ada perilaku di luar spec.md | Lolos | Semua pesan berasal dari spec (9 clarify) dan rujukan UC-02/UC-07. |

**Render:** `sequence-UC-08.puml` (2588 × 4139 px, perlu `-DPLANTUML_LIMIT_SIZE=16384`), `class-UC-08.puml` (3145 × 1582 px), dan `docs/model/class-model.puml` (8345 × 5252 px) dirender agen dengan PlantUML (`plantuml.jar` ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`) dan terbaca.

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas dan anggota `class-UC-08.puml` → slice/segmen/berkas FSD beserta pesan asalnya. "Urutan panggilan" mengikuti sequence: buka tab → daftar (2a/2b/\*a) → pilih kejadian (daftar/notifikasi) → detail (4a–4d) → kembali tanpa memuat ulang → Buka peta (5a). |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Hanya perilaku spec. Slot `statusActions` dibiarkan kosong sampai UC-09 (R-09). Mock dan pemetaan data bukan perilaku baru. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos dengan catatan | SvelteKit + TypeScript, adapter-static, Capacitor; tanpa plugin baru. `@capacitor/app-launcher` (UC-06) dipakai juga untuk `geo:` dan `https` peta setelah **amandemen constitution 1.3.0** (P-2, disetujui peneliti). FSD: pernyataan lapisan di plan.md; halaman tidak saling impor, antar-entity lewat `@x`. **Catatan:** deteksi "tidak ada aplikasi peta" (5a) perlu diverifikasi di perangkat saat implement (research R-01). |

**Keputusan:** **Lolos** · disetujui peneliti 2026-12-02

## Butir yang diterima peneliti (2026-12-02)

| Butir | Isi | Dampak |
|---|---|---|
| D-1 – D-13 | Keputusan desain di `design-notes.md` §2 (dua control, satu halaman untuk P2/P2i/P2t, `IncidentDetailService` mewujudkan `IncidentNavigation`, P2t dari data detail, laporan utama sebagai `Incident.mainReport`, `MapApp`/`WebBrowser`, `TaskItem` tanpa `Assignment`/`Disposition`, bentuk data, kembali tanpa memuat ulang, 4a tanpa pesan, pola 401, kerangka memuat, lencana prioritas kosong) | Menjadi FIX bersama diagram |
| P-1 | `IncidentDetailPage.open(incidentId)` | Sequence/class/class-model sudah direvisi |
| Perluasan kelas | `TaskListPage` (UC-02: `showLoading`, `showTasks`, `showEmpty`, `showLoadFailed`), `Incident` (UC-03/UC-05: `id`, `priority`, `mainReport`, `fromTask`, `fromDetail`, tiga parameter konstruktor opsional), `Report` (UC-03/UC-05: `fromIncidentDetail`), `ApiClient` (`getAssignments`, `getIncidentDetail`) | **Perluasan kelas UC FIX**, kompatibel ke belakang; perilaku UC-02/03/05 tidak berubah |
| P-2 | Constitution 1.3.0: `@capacitor/app-launcher` untuk `geo:`/`https` peta | Komit tersendiri oleh peneliti (hapus laporan Sync Impact sebelum komit) |
| P-3 | Control di segmen `model` halaman; `MapApp`/`WebBrowser` di `features/open-map` | Struktur implement |
| P-4 | Rute grup `(petugas)`: `/tugas`, `/tugas/kejadian`; muat ulang lewat `afterNavigate` kecuali `popstate` | Struktur implement |
| P-5 | Pindah `ReportMap`/`ReportMapView`/`MapLoadError` ke `widgets/report-map` dan `PhotoCarousel` ke `widgets/photo-carousel` | Menyentuh kode UC-05 tanpa mengubah perilaku; foto dan peta UC-05 (US2) dicek ulang singkat |
| P-6 | `IncidentNavigation` UC-07 diisi `IncidentDetailService` (P2/P2i/P2t), mengganti tujuan sementara Daftar Tugas (DT-1) | UC-07 US3-2/US4 diuji di BBT UC-08 |

## Status setelah keputusan

**Lolos**: status `sequence-UC-08.puml`, `class-UC-08.puml`, `design-notes.md`, `plan.md`, dan bagian UC-08 `class-model.puml` diubah menjadi `FIX (CDR-UC-08, 2026-12-02)`. Berikutnya `/speckit-tasks`. Komit (constitution 1.3.0 tersendiri, lalu artefak UC-08) dan tag `CDR-UC-08` dilakukan peneliti.
