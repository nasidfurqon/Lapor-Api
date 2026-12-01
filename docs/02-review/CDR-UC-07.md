# Pengecekan Diagram dan CDR · UC-07 Menerima notifikasi

> Disiapkan agen pada 2026-12-01. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("ple setuju"), termasuk keputusan desain D-1 – D-14 dan temuan plan P-1 – P-7 (tabel di bawah).
>
> **Status setelah CDR:** `sequence-UC-07.puml`, `class-UC-07.puml`, `design-notes.md`, `plan.md`, dan bagian UC-07 `docs/model/class-model.puml` menjadi `FIX (CDR-UC-07, 2026-12-01)`. Tidak ada komit oleh agen (komit dan tag `CDR-UC-07` dilakukan peneliti).
>
> **Berkas:**
> - `specs/007-uc07-notifikasi/`: spec.md, robustness.puml (FIX, PDR-UC-07), sequence-UC-07.puml, class-UC-07.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/{get-notifications, post-devices, push-payload}.md, quickstart.md;
> - `docs/model/class-model.puml`;
> - `android/app/google-services.json` (proyek Firebase `lapor-api`, paket `com.lapor_api.app`; dibaca Gradle, belum dipakai kode).

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Pembatas `== … ==` untuk prasyarat izin, prasyarat sesi + 1, langkah 1, 2, 3, 4. Blok `alt`/`opt`: 1d, 2a, 2b, 3a, \*a, cabang peran di langkah 4 (termasuk penarikan dan DT-1). 1a–1c digambarkan sebagai catatan langkah 1 (ditentukan API, NFR-02) dan cabang langkah 4. Teks *use case* ditempel sebagai `note left of A`. |
| Objek sequence sesuai robustness yang FIX | Lolos dengan catatan | `Layar Notifikasi Warga`/`Petugas` → `NotificationListPage` (satu kelas, D-2); `Notifikasi Perangkat` → `DeviceNotifications`; `Dialog Izin Notifikasi` → `NotificationPermissionDialog`; `Pengaturan Perangkat` → `DeviceSettings`; layar UC-08 (P2/P2i/P2t) → `IncidentNavigation` (D-6). Control robustness menjadi pesan pada tiga control (D-1). Objek pembantu: `PermissionPromptStore`, `NotificationPages`, `SessionAccess`, `ReportDetailOpener` (§3.2 butir 9). **Catatan:** control `Tampilkan notifikasi di perangkat` dan `Periksa izin notifikasi` (jalur tampil) tidak menjadi pesan aplikasi setelah revisi P-2, karena tampilan dilakukan sistem operasi/plugin; `Periksa izin notifikasi` tetap ada untuk Kotak Info 1d (`isGranted()`). |
| Setiap metode class berasal dari pesan sequence | Lolos | Dicek dengan skrip setelah revisi plan: semua anggota `class-UC-07.puml` punya pesan asal (antarmuka `SessionAccess`, `ReportDetailOpener`, `PageNavigation` lewat kelas yang merealisasikannya). Tabel di `design-notes.md` §3. |
| Tidak ada perilaku di luar spec.md | Lolos dengan catatan | Semua pesan berasal dari spec (13 clarify) dan DT-1. Penanganan muatan push tidak valid (plan P-6) adalah penanganan data; diputuskan di CDR. |

**Render:** `sequence-UC-07.puml` (2922 × 4676 px, perlu `-DPLANTUML_LIMIT_SIZE=16384`), `class-UC-07.puml` (2556 × 1659 px), dan `docs/model/class-model.puml` (7427 × 5136 px) dirender agen dengan PlantUML (`plantuml.jar` ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`) dan terbaca.

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas dan anggota `class-UC-07.puml` → slice/segmen/berkas FSD beserta pesan asalnya. "Urutan panggilan" mengikuti sequence: persiapan handler → izin → pendaftaran perangkat → daftar (1d/2a/2b/\*a) → ketukan (3a) → tujuan per peran (DT-1). |
| plan.md tidak menambah fungsi di luar spec.md | Lolos dengan catatan | Hanya perilaku spec. P-6 (muatan tidak valid → aplikasi dibuka tanpa berpindah layar) perlu diterima peneliti. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos dengan catatan | SvelteKit + TypeScript, adapter-static, Capacitor. Satu plugin baru `@capacitor/push-notifications ^8`, termasuk daftar plugin constitution ("push notifications"). `@capacitor/local-notifications` sengaja tidak dipakai (research R-02). FSD: pernyataan lapisan di plan.md; fitur notifikasi tidak mengimpor fitur lain (P-4). **Catatan:** tiga perilaku plugin perlu diverifikasi di perangkat saat implement (R-02 tampil di layar depan, R-05 tanpa Firebase, R-06 ketukan saat aplikasi mati). |

**Keputusan:** **Lolos** · disetujui peneliti 2026-12-01

## Butir yang diterima peneliti (2026-12-01)

| Butir | Isi | Dampak bila diterima |
|---|---|---|
| D-1 – D-14 | Keputusan desain di `design-notes.md` §2 (tiga control, satu layar untuk S11/P0, `DeviceNotifications`, penanda izin per perangkat, rujukan id di `Notification`, lima `NotificationEventType`, navigasi bawah sebagai komponen UI, tanpa aksi notifikasi) | Menjadi FIX bersama diagram |
| P-1 | Plugin `@capacitor/push-notifications ^8`; Firebase proyek `lapor-api` (sementara dari peneliti; final menunggu P-08 tim web) | Dipasang di implement |
| P-2 | Tampilan layar depan lewat `presentationOptions`; `display()`, `onReceived()`, `handleReceived()` dihapus | Sequence/class sudah direvisi. Bila verifikasi perangkat gagal, cadangan `local-notifications` butuh amandemen constitution → kembali ke design |
| P-3 | `AuthService.sessionRestored()` | **Perluasan kelas UC-02 (CDR FIX)**, kompatibel ke belakang; perilaku UC-02 tidak berubah |
| P-4 | Antarmuka `SessionAccess`, `ReportDetailOpener` | Menjaga aturan FSD |
| D-5 | `AuthService.setSessionStartedHandler()`, `currentRole()`, `openCurrentHome()` | **Perluasan kelas UC-02 (CDR FIX)**, kompatibel ke belakang |
| P-5 | Rute `/notifikasi` tunggal; `IncidentNavigation` sementara → `/tugas` (DT-1) | UC-08 mengganti isinya |
| P-6 | Muatan push tidak valid → aplikasi dibuka tanpa berpindah layar | Penanganan data, bukan perilaku spec |
| P-7 | **PERLU TINJAU ULANG UC-05 US1-13** ("tepat dua tab" → tiga tab setelah UC-07) | Skenario/BBT UC-05 perlu disesuaikan lewat clarify UC-05 atau dicatat sebagai uji regresi |

## Status setelah keputusan

**Lolos**: status `sequence-UC-07.puml`, `class-UC-07.puml`, `design-notes.md`, `plan.md`, dan bagian UC-07 `class-model.puml` diubah menjadi `FIX (CDR-UC-07, 2026-12-01)`, lalu `/speckit-tasks`. Komit dan tag `CDR-UC-07` dilakukan peneliti.
