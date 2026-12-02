# Pengecekan Diagram dan CDR · UC-09 Memperbarui status penanganan

> Disiapkan agen pada 2026-12-02. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama ("oke loloskan cdr"; semua butir diterima), termasuk keputusan desain D-1 – D-11, temuan design P-1 – P-4, dan temuan plan P-1 – P-3 (tabel di bawah).
>
> **Status setelah CDR:** `sequence-UC-09.puml`, `class-UC-09.puml`, `design-notes.md`, `plan.md`, dan bagian UC-09 `docs/model/class-model.puml` menjadi `FIX (CDR-UC-09, 2026-12-02)`. Tidak ada komit oleh agen (komit artefak dan tag `CDR-UC-09` dilakukan peneliti).
>
> **Berkas:**
> - `specs/009-uc09-ubah-status/`: spec.md, robustness.puml (FIX, PDR-UC-09), sequence-UC-09.puml, class-UC-09.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/patch-incident-status.md, quickstart.md, tasks.md;
> - `docs/model/class-model.puml`.

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Prasyarat (detail dibuka dari UC-08 lewat `ref`), langkah 1–3 dan 4–7 dengan dialog konfirmasi (Batal/Ya, clarify T-03), keadaan mengirim (T-07), dan blok `alt` untuk 2a/5a (409 → muat ulang, gagal → 4d UC-08), 2b/5b (403), 2c/5c (jaringan, batas waktu, 5xx), serta \*a (401, UC-02). Teks *use case* ditempel sebagai `note left of A`. |
| Objek sequence sesuai robustness yang FIX | Lolos dengan catatan | Empat boundary layar (P2, P3, P4, P3e) → satu `IncidentDetailPage` (D-2); `Dialog Konfirmasi Perubahan Status` → `StatusChangeDialog` (D-4); `API Lapor Api` → `ApiClient`. Seluruh control robustness menjadi pesan pada `IncidentDetailService` (D-1, tanpa control baru) dan `Incident.nextOfficerStatus()` (D-6). |
| Setiap metode class berasal dari pesan sequence | Lolos | Dicek dengan skrip: 0 pesan tanpa metode. Anggota tanpa pesan di diagram ini hanya konstruktor, atribut `submitting` (D-8), `openDetail()` UC-08 (muncul di `ref`), dan `SessionAccess.currentRole()` (antarmuka, diwujudkan `AuthService`). Tabel di `design-notes.md` §4. |
| Tidak ada perilaku di luar spec.md | Lolos | Semua pesan berasal dari spec (5 clarify, T-01 – T-07) dan rujukan UC-02/UC-08. Tidak ada temuan untuk `/speckit-clarify`. |

**Render:** `sequence-UC-09.puml` (1650 × 4139 px, perlu `-DPLANTUML_LIMIT_SIZE=16384`), `class-UC-09.puml` (1443 × 1024 px), dan `docs/model/class-model.puml` (8177 × 5349 px) dirender ulang agen pada 2026-12-02 dengan PlantUML (`plantuml.jar` ekstensi VS Code jebbs 2.18.1, `-charset UTF-8`) dan terbaca.

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas dan anggota `class-UC-09.puml` → slice/segmen/berkas FSD beserta pesan asalnya. "Urutan panggilan" mengikuti sequence: `presentDetail` (prasyarat) → `requestStatusChange` → `StatusChangeDialog.open/close` → `confirmStatusChange` → `showSubmitting` → `patchIncidentStatus` → 200 / 409 (`reloadDetail`) / 403 / galat lain / 401. |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Hanya perilaku spec. Mock `PATCH` dan skenario `mock-ubah-status` (R-08) bukan perilaku aplikasi. Penghapusan slot `statusActions` UC-08 (P-2) mengganti titik sambung, bukan menambah fungsi. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos | SvelteKit + TypeScript, adapter-static, Capacitor; tanpa plugin baru. FSD: slice baru `features/update-incident-status` dirangkai `pages/kejadian-detail`; impor hanya ke bawah, ekspor bernama tanpa `export *`; pernyataan lapisan di plan.md. Token CSS dan komponen `shared/ui` (`Button`, `InfoBox`) dipakai ulang. Constitution 1.3.0 tanpa amandemen. |

**Keputusan:** **Lolos** · disetujui peneliti 2026-12-02

## Butir yang diterima peneliti (2026-12-02)

| Butir | Isi | Dampak |
|---|---|---|
| D-1 – D-11 | Keputusan desain di `design-notes.md` §2 (tanpa control baru; P2/P3/P4/P3e satu halaman; `presentDetail()`; dialog sebagai boundary terpisah; balikan PATCH = `IncidentDetailData`; `nextOfficerStatus()` di entity; "ditugaskan" = peran + kejadian dari API; atribut `submitting`; pemetaan galat termasuk 422 → 2c/5c; `reloadDetail()` tanpa `showLoading()`; 403 tanpa penanda tersimpan) | Menjadi FIX bersama diagram |
| Perluasan kelas UC-08 | `IncidentDetailPage` (6 metode `show*`), `IncidentDetailService` (`requestStatusChange`, `confirmStatusChange`, `presentDetail`, `reloadDetail`, `submitting`, parameter konstruktor `dialog`), `Incident` (`nextOfficerStatus`), `ApiClient` (`patchIncidentStatus`) | **Perluasan kelas UC FIX**, dicatat di `class-model.puml` (`' --- UC-09 ---`); diagram UC-08 tidak disentuh. `openDetail()` UC-08 kini memanggil `presentDetail()`; urutan dan perilaku P2/P2i/P2t tetap (regresi diuji di BBT UC-09, tasks T019, T033) |
| Design P-1 / Plan P-1 | Bentuk balikan `PATCH /incidents/{id}/status` = `IncidentDetail` masih usulan ke tim web | Bila tim web memilih 204/status saja, sequence langkah 3/6 dan `patchIncidentStatus()` direvisi dengan penanda `PERLU TINJAU ULANG` |
| Design P-2 | 422 diperlakukan seperti 2c/5c | Dikonfirmasi ke tim web; tanpa dampak diagram |
| Design P-3 / P-4 | Komponen UI (`Dialog` §7.12, `InfoBox`, tombol Primer memuat) dan API tiruan dengan skenario BBT | Struktur implement (plan, research R-08) |
| Plan P-2 | Slot `statusActions` UC-08 dihapus; tombol dirender halaman dari `incidentDetailView.statusAction` | Perubahan kode UC-08, bukan diagram |
| Plan P-3 | `openDetail()` UC-08 memanggil `presentDetail()` | Dicatat di `design-notes.md` §6 |

**Butir terbuka untuk tim web** (tidak menghalangi implement, mock dipakai): bentuk balikan PATCH, kemungkinan 422, 403 vs 409 seperti `contracts/patch-incident-status.md`, P-09 (jumlah Petugas Polres per kejadian).

## Status setelah keputusan

**Lolos**: status `sequence-UC-09.puml`, `class-UC-09.puml`, `design-notes.md`, `plan.md`, dan bagian UC-09 `class-model.puml` diubah menjadi `FIX (CDR-UC-09, 2026-12-02)`; catatan proses `tasks.md` diperbarui. Berikutnya `/speckit-implement`. Komit artefak dan tag `CDR-UC-09` dilakukan peneliti.
