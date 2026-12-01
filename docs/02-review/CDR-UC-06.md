# Pengecekan Diagram dan CDR · UC-06 Menghubungi Call Center 110

> Disiapkan agen pada 2026-12-01. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("okee saya setuju. langsung acc untuk cdr"), termasuk keputusan desain D-1 – D-7 dan temuan plan P-1 sampai P-4.
>
> **Status setelah CDR:** `sequence-UC-06.puml`, `class-UC-06.puml`, `design-notes.md`, `plan.md`, dan bagian UC-06 `docs/model/class-model.puml` menjadi `FIX (CDR-UC-06, 2026-12-01)`.
>
> **Berkas:**
> - `specs/006-uc06-hubungi-110/`: spec.md, robustness.puml (FIX, PDR-UC-06), sequence-UC-06.puml, class-UC-06.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/call-110.md, quickstart.md;
> - `docs/model/class-model.puml`;
> - `.specify/memory/constitution.md` (v1.2.0, plugin peluncur aplikasi).

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Pembatas `== … ==` untuk prasyarat, langkah 1, dan langkah 2. Blok `alt` untuk dua layar asal (S3/S5b) dan untuk hasil `open()` (`opened = true` / `2a`). Teks *use case* ditempel sebagai `note left of A`. |
| Objek sequence sesuai robustness yang FIX | Lolos | `Layar Beranda Warga` → `CitizenHomePage`; `Layar Di Luar Wilayah` → `OutOfAreaPage`; `Aplikasi Telepon` → `PhoneDialer`. Control `Buka aplikasi telepon 110` → `open(PHONE_NUMBER)`; `2a Tampilkan nomor 110` → `showFallback()`. Objek pembantu `Call110Button` dijelaskan di design-notes D-1 (§3.2 butir 9). |
| Setiap metode class berasal dari pesan sequence | Lolos | 3/3 anggota baru punya pesan asal: `Call110Button(label)`, `showFallback()`, `PhoneDialer.open()` (design-notes §3). |
| Tidak ada perilaku di luar spec.md | Lolos | Teks 2a sama dengan Clarifications T-02. Tidak ada pemeriksaan SIM/sinyal (T-03 diperbarui). Prop `variant` hanya tampilan (P-2). |

**Render:** robustness, sequence, class UC-06, dan `class-model.puml` dirender agen ke PNG dengan PlantUML (`plantuml.jar` ekstensi VS Code jebbs 2.18.1) dan terbaca; sequence dicek ulang sintaksnya setelah catatan plugin ditambahkan. Butir PDR-UC-06 A-4 tertutup.

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas dan anggota `class-UC-06.puml` → slice/segmen/berkas FSD beserta pesan asalnya. Bagian "Urutan panggilan" mengikuti sequence: pasang komponen → ketuk → `phoneDialer.open(PHONE_NUMBER)` → `showFallback()` bila `false`. |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Hanya tombol, pembukaan aplikasi telepon, dan teks 2a. `variant` (P-2) adalah gaya tombol. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos | SvelteKit + TypeScript, adapter-static, Capacitor. Satu plugin baru `@capacitor/app-launcher@^8`, diizinkan constitution v1.2.0 hanya untuk `openUrl('tel:')` (research R-01, R-02). FSD: `pages → features/call-110 → shared/lib, shared/ui`; tanpa impor ke atas atau samping; ekspor bernama tanpa `export *` (pernyataan lapisan di plan.md). |

**Keputusan:** **Lolos**

## Keputusan desain dan temuan plan

| Butir | Keputusan peneliti (2026-12-01) |
|---|---|
| D-1 | Komponen bersama `Call110Button` di `features/call-110`, dipakai S3 dan S5b. |
| D-2 / P-1 | `PhoneDialer.open()` memakai plugin resmi `@capacitor/app-launcher` (`openUrl` → `completed`). Menggantikan "Tidak ada plugin" di instruksi UC-06; constitution v1.2.0. |
| D-3 – D-5, D-7 | Tanpa kelas control; nomor tetap `PHONE_NUMBER`; `fallbackVisible` di komponen; tanpa pesan saat kembali dari aplikasi telepon. |
| D-6 / P-3 | `OutOfAreaPage.svelte` (UC-03) diubah isinya saja: tautan `tel:110` → `Call110Button("Telepon 110")`. Spec, diagram, dan BBT UC-03 tidak berubah; **TC-03-25 BBT-UC-03 diulang sebagai uji regresi** setelah implement UC-06. |
| P-2 | Tombol `garis` di Beranda (bersama Draf dan Keluar), `primer` di S5b; prop `variant` hanya tampilan. |
| P-4 | Bila di Android 11+ `openUrl` butuh `<queries>` untuk skema `tel`, deklarasi ditambahkan saat implement. |

## Ringkasan

- **Sesuai:** semua langkah tergambar; metode berasal dari pesan; plan memetakan semua anggota class ke berkas FSD; plugin sesuai constitution v1.2.0.
- **Ditindaklanjuti:** `/speckit-tasks` untuk UC-06; setelah implement, BBT-UC-06 dan regresi TC-03-25.
