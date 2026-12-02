# Implementation Plan: UC-04 · Menyimpan dan mengirim ulang draf laporan

**Branch**: `nasidfurqon/resend-draft` (folder fitur `specs/004-uc04-draf-laporan`) | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: `specs/004-uc04-draf-laporan/spec.md` (Clarifications 2026-11-30, 10 jawaban), dengan batasan teknis `sequence-UC-04.puml` dan `class-UC-04.puml` (DRAF, sudah diselaraskan P-1 dan D-1 atas keputusan peneliti; `design-notes.md` §7) serta batasan peneliti di pesan `/speckit-plan`.

**Status**: Lolos CDR (CDR-UC-04, 2026-11-30). Temuan P-1 sampai P-10 diputuskan peneliti sesuai usulan (lihat Temuan plan).

## Summary

Saat kiriman UC-03 gagal karena jaringan tidak tersedia (7a), `ReportService` memanggil titik sambung `offlineHandler`. Titik sambung itu diisi lapisan app dengan `DraftSaveService.saveDraft(report)`. Draf berisi nomor unik perangkat yang sama, pemilik (`Session.userId`, D-1), foto asli, lokasi, dan keterangan:
- metadata draf disimpan di `@capacitor/preferences`, foto di `@capacitor/filesystem` (`Directory.Data`), sehingga bertahan setelah aplikasi ditutup dan HP dinyalakan ulang (NFR-03);
- layar Disimpan sebagai Draf (S6) lalu tampil;
- bila penyimpanan gagal, pesan 2a tampil di Isi Laporan dengan isian utuh.

Daftar Draf (S7) dibuka dari S6, Beranda Warga, atau Riwayat (UC-05):
- `DraftResendService` membaca draf milik Warga yang masuk lewat `DraftRepository.listDrafts(ownerId)` (juga fungsi baca untuk UC-05);
- Kirim ulang menandai "Mengirim…", memulihkan `Report` dengan `Report.restore()` (nomor unik sama), lalu memakai **`ReportSubmissionService.submit()` UC-03 tanpa perubahan**;
- hasil dipetakan: berhasil atau laporan lama dikembalikan (7) → draf dihapus + S5; 6a → draf dihapus + S5b/S5c; 5a/6b → pesan di S7, draf tetap; \*a → draf tetap.

Beranda Warga juga mendapat tombol **Keluar** (FR-004b, CDR revisi 2026-12-01): dialog S3c "Keluar dari akun?"; Ya → `AuthService.logout()` menghapus sesi dan membuka layar Masuk tanpa menghapus draf; Tidak → dialog tertutup.

`NetworkStatus.isOnline()` beralih ke `@capacitor/network` (R-05).

Susunan FSD (lokasi dari peneliti):
- `pages/draf` (`DraftSavedPage`, `DraftListPage`);
- `features/save-draft` (`DraftSaveService`);
- `features/resend-draft` (`DraftResendService`);
- `entities/draft` (`ReportDraft`, `DraftRepository`);
- `shared/lib` (`DraftStore`, `NetworkStatus`);
- perluasan `entities/report`, `entities/user`, `features/login`, `features/submit-report`, `pages/lapor`, `pages/beranda-warga`, `shared/api`;
- `app/providers/draft.ts` merangkai semuanya.

## Technical Context

**Language/Version**: TypeScript 6 (strict), Svelte 5 (runes), SvelteKit 3

**Primary Dependencies**:
- Sudah ada: `@sveltejs/kit`, `@sveltejs/adapter-static` (SPA, `ssr = false`), `@capacitor/core`/`android` 8.6, `@capacitor/preferences` 8.0 (R-01), plugin UC-01 – UC-03.
- **Ditambah:** `@capacitor/filesystem@^8` (R-02) dan `@capacitor/network@^8` (R-05). Keduanya plugin resmi Capacitor, bukan framework UI.

**Storage**:
- Preferences kunci `drafts` (metadata JSON);
- Filesystem `Directory.Data/drafts/<id>.jpg` (foto);
- kontrak: `contracts/draft-storage.md`.

**Testing**: tanpa uji otomatis (constitution). Gerbang: `npm run check`, `npm run build`, dan `grep` di `quickstart.md`. BBT oleh peneliti di perangkat Android fisik.

**Target Platform**: Android (Capacitor 8, WebView); pengembangan di peramban (Preferences = localStorage, Filesystem = IndexedDB).

**Project Type**: aplikasi mobile (SPA SvelteKit di Capacitor) yang memakai REST API tim web.

**Performance Goals**: tidak ada target di spec. Batas waktu kirim ulang = batas unggah UC-03 (60 dtk).

**Constraints**:
- FSD: impor ke bawah, antar-slice lewat `index.ts`, tanpa `export *`, antar-entity lewat `@x`.
- Token CSS dan area sentuh ≥ 44.
- Teks UI dalam bahasa Indonesia, kode dalam bahasa Inggris.
- Tanpa kirim otomatis (FR-005a).
- Tanpa log koordinat, token, atau ID.
- Draf per akun (FR-004a).

**Scale/Scope**:
- **Layar:** 2 layar baru (S6, S7) dan 1 dialog baru (S3c Keluar dari Akun); 2 layar diperluas (S3, S4); hasil memakai ulang S5/S5b/S5c.
- **Kelas:** 0 *endpoint* baru; 1 field balikan login baru (`user_id`); 2 plugin baru.
- **Ditunda ke UC-05:** S8 (P-3).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Prinsip / batasan | Status | Bukti di plan |
|---|---|---|
| I. Satu UC satu spesifikasi | ✓ | Satu folder `specs/004-uc04-draf-laporan`. |
| II. Spec dulu, kode kemudian | ✓ dengan catatan | Setiap perilaku ditelusuri ke FR-001 – FR-015 dan Clarifications. Kata kunci uji mock (`#penuh`, `#hilang`, `#gagal-sekali`) hanya aktif di mode mock (P-4, P-10). Hal yang tidak diatur spec (galat hapus draf, tombol kembali dari layar hasil) diusulkan tanpa perilaku baru (D-6, P-5). |
| III. Rancangan ICONIX | ✓ dengan catatan | Robustness FIX (PDR-UC-04). Sequence dan class DRAF, diselaraskan P-1 dan D-1 sebelum plan (design-notes §7); keputusan akhir di CDR. Nama kelas/metode di kode = class diagram (tabel pemetaan). UC-02 FIX disentuh lewat D-1 dengan penanda **PERLU TINJAU ULANG** (`specs/002-uc02-masuk/design-notes.md` §8). |
| IV. Peran dan kewenangan | ✓ | Hanya Warga (rute grup `(warga)`); draf per akun. Tidak ada tindakan status. |
| V. Andal di jaringan lemah | ✓ | Draf lokal bertahan setelah restart (R-01, R-02); nomor unik sama saat kirim ulang (`Report.restore`, FR-13); lokasi tidak diambil ulang. |
| VI. Privasi dan keamanan | ✓ | Draf di penyimpanan privat aplikasi, tanpa token atau nomor HP; ID pengguna dari server, bukan nomor HP (R-06); tanpa log (R-15); token tetap di penyimpanan aman UC-02. |
| VII. Antarmuka konsisten | ✓ | `Button`, `AppBar`, `Icon` dipakai ulang; pola Layar hasil §7.10, Daftar/Kosong §8; token CSS; tanpa komponen `shared/ui` baru (R-16). |
| Stack: tanpa framework UI tambahan | ✓ | Hanya dua plugin Capacitor resmi. |
| Backend: logika API tidak diduplikasi | ✓ | Pengenalan "sudah pernah tersimpan", wilayah, dan 50 m tetap di API. Aplikasi hanya mengirim `device_report_id` yang sama dan memetakan balikan. |
| Kode HTTP 200/201, 401, 403, 409, 422 | ✓ | Ditangani `ReportSubmissionService` UC-03 tanpa perubahan: 200/201 → 7/6a-8b; 422 `out_of_area` → 6a; 422 lain → 6b; 401 → \*a; 403 → 6b (seperti UC-03 K1). 409 tidak berlaku. |
| Plugin Capacitor hanya bila dibutuhkan | ✓ | Filesystem (foto draf, langkah 2), Network (status jaringan, langkah 1/5a), Preferences (metadata, sudah ada). Semuanya disebut constitution ("jaringan, filesystem atau preferences"). |
| FSD dan rute tipis | ✓ | Lihat Pernyataan aturan lapisan. Rute hanya merangkai halaman dan meneruskan callback. |
| Mock API | ✓ | `shared/api/mock/login.ts` (+`user_id`), `mock/report.ts` (+`#hilang`, `#gagal-sekali`), sesuai `contracts/`. |

**Hasil gerbang:** lolos. Tidak ada pelanggaran yang perlu dibenarkan di Complexity Tracking.

**Cek ulang setelah Fase 1:** `data-model.md`, `contracts/*.md`, dan `quickstart.md` tidak menambah perilaku di luar spec. Tetap lolos.

## Project Structure

### Documentation (this feature)

```text
specs/004-uc04-draf-laporan/
├── spec.md · checklists/requirements.md
├── robustness.puml · robustness-notes.md          (FIX, PDR-UC-04)
├── sequence-UC-04.puml · class-UC-04.puml · design-notes.md   (DRAF, menunggu CDR)
├── plan.md                 (berkas ini)
├── research.md             (R-01 – R-16)
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── draft-storage.md
│   ├── post-auth-login-user-id.md
│   └── post-reports-resend.md
└── tasks.md                (/speckit-tasks)
```

### Source Code (repository root)

```text
package.json                                   UBAH  + @capacitor/filesystem, @capacitor/network; imports "#entities/report/@x/*"
src/
├── app/
│   ├── providers/draft.ts                     BARU  draftStore → draftRepository, draftSaveService, draftResendService; reportService.setOfflineHandler(...)
│   └── routes/
│       ├── +layout.svelte                     UBAH  impor efek samping '../providers/draft' (titik sambung terpasang sejak aplikasi dibuka)
│       └── (warga)/
│           ├── beranda/+page.svelte           UBAH  onDrafts → draftResendService.openDraftList(); onLogout → authService.logout()
│           ├── lapor/draf-tersimpan/+page.svelte   BARU  S6: DraftSavedPage (onOpenDrafts, onHome)
│           └── draf/+page.svelte              BARU  S7: DraftListPage (onResend)
├── pages/
│   ├── draf/                                  BARU
│   │   ├── index.ts
│   │   ├── config/messages.ts
│   │   ├── model/draft-saved-page.ts          DraftSavedPage.open()
│   │   ├── model/draft-list-page.svelte.ts    DraftListPage.show/showSending/showOffline/showSendFailed + $state
│   │   ├── ui/DraftSavedPage.svelte
│   │   ├── ui/DraftListPage.svelte
│   │   (ui/DraftCard.svelte dipindah ke entities/draft/ui — revisi FR-005b, D-14)
│   ├── lapor/                                 UBAH
│   │   ├── config/messages.ts                 + pesan 2a
│   │   ├── model/report-form-page.svelte.ts   + showDraftSaveFailed(), field draftSaveFailed
│   │   └── ui/ReportFormPage.svelte           + Kotak info 2a
│   └── beranda-warga/                         UBAH
│       ├── config/messages.ts                 + label "Draf"; teks Keluar dan dialog
│       ├── model/logout-dialog.svelte.ts      BARU  LogoutDialog.open()/close() + $state
│       ├── ui/LogoutDialog.svelte             BARU  dialog S3c (pola Dialog §7.12)
│       ├── model/home-drafts.svelte.ts        BARU (revisi FR-005b) $state bagian Draf Laporan
│       └── ui/CitizenHomePage.svelte          + bagian Draf Laporan (prop onOpenDrafts, onResendDraft; revisi FR-005b); tombol Keluar + dialog (prop onLogout)
├── features/
│   ├── save-draft/                            BARU
│   │   ├── index.ts
│   │   ├── model/draft-save-service.ts        DraftSaveService
│   │   └── model/draft-save-pages.ts          DraftSavePages (+ view interfaces)
│   ├── resend-draft/                          BARU
│   │   ├── index.ts
│   │   ├── model/draft-resend-service.ts      DraftResendService
│   │   └── model/draft-resend-pages.ts        DraftResendPages, ReportSubmitter (+ view interfaces)
│   ├── submit-report/                         UBAH
│   │   ├── index.ts                           − ekspor SubmitOutcome/SubmitOutcomeKind (pindah ke entities/report)
│   │   ├── model/report-service.ts            + setOfflineHandler(); impor SubmitOutcomeKind dari #entities/report
│   │   ├── model/report-submission-service.ts impor SubmitOutcome dari #entities/report (isi tidak berubah)
│   │   └── model/submit-outcome.ts            HAPUS (dipindah)
│   └── login/model/auth-service.ts            UBAH  + currentUserId(); + logout(); new Session(token, role, userId) di login() dan restoreSession()
├── entities/
│   ├── draft/                                 BARU
│   │   ├── index.ts
│   │   ├── model/report-draft.ts              ReportDraft
│   │   └── model/draft-repository.ts          DraftRepository
│   ├── report/                                UBAH
│   │   ├── @x/draft.ts                        BARU  ekspor Photo, GeoLocation, Report untuk entities/draft
│   │   ├── index.ts                           + SubmitOutcome, SubmitOutcomeKind
│   │   ├── model/report.ts                    + static restore()
│   │   └── model/submit-outcome.ts            BARU (pindahan, isi sama)
│   └── user/model/session.ts                  UBAH  + userId
└── shared/
    ├── lib/
    │   ├── draft-store.ts                     BARU  DraftStore, ReportDraftData, DraftStorageError, draftStore
    │   ├── network-status.ts                  UBAH  @capacitor/network (R-05)
    │   ├── secure-storage.ts                  UBAH  SessionData.userId; sesi tanpa userId → null
    │   └── index.ts                           + ekspor draft-store
    └── api/
        ├── types.ts                           UBAH  LoginResult(token, role, userId)
        ├── client.ts                          UBAH  postLogin membaca user_id
        ├── mock/login.ts                      UBAH  + user_id
        └── mock/report.ts                     UBAH  + #hilang, #gagal-sekali
```

**Structure Decision**: mengikuti susunan FSD yang sudah ada (UC-01 – UC-03) dan lokasi slice dari peneliti. Tidak ada `widgets` baru; kartu draf adalah komponen internal `pages/draf` karena S8 (UC-05) belum dibuat (P-3).

### Berkas per slice dan isinya

| Slice | Berkas | Isi / alasan |
|---|---|---|
| `shared/lib` | `draft-store.ts` | `DraftStore` (Preferences + Filesystem, R-01 – R-04, R-14), `ReportDraftData`, `DraftStorageError`, instans `draftStore` |
| `shared/lib` | `network-status.ts` | `NetworkStatus.isOnline()` → `Network.getStatus()` (native) / `navigator.onLine` (web) |
| `shared/lib` | `secure-storage.ts` | `SessionData.userId`; validasi `toSessionData` mensyaratkan `userId` |
| `shared/api` | `types.ts`, `client.ts`, `mock/login.ts` | `LoginResult.userId` dari `user_id` (R-06) |
| `shared/api` | `mock/report.ts` | `#hilang`, `#gagal-sekali` (R-13) |
| `entities/report` | `model/report.ts` | `Report.restore()` |
| `entities/report` | `model/submit-outcome.ts`, `index.ts` | pindahan `SubmitOutcome`/`SubmitOutcomeKind` (R-07, P-6) |
| `entities/report` | `@x/draft.ts` | `export { Photo } …; export { GeoLocation } …; export { Report } …` untuk `entities/draft` |
| `entities/user` | `model/session.ts` | `Session.userId` |
| `entities/draft` | `model/report-draft.ts` | `ReportDraft` |
| `entities/draft` | `model/draft-repository.ts` | `DraftRepository` (fungsi baca daftar draf untuk UC-05) |
| `entities/draft` | `index.ts` | `export { ReportDraft }`, `export { DraftRepository }` |
| `features/login` | `model/auth-service.ts` | `currentUserId()`, `logout()` (FR-004b) |
| `features/submit-report` | `model/report-service.ts` | `setOfflineHandler()` |
| `features/save-draft` | `model/draft-save-service.ts`, `model/draft-save-pages.ts`, `index.ts` | `DraftSaveService`, `DraftSavePages` |
| `features/resend-draft` | `model/draft-resend-service.ts`, `model/draft-resend-pages.ts`, `index.ts` | `DraftResendService`, `DraftResendPages`, `ReportSubmitter` |
| `pages/draf` | `model/*`, `ui/*`, `config/messages.ts`, `index.ts` | S6, S7 |
| `pages/lapor` | `model/report-form-page.svelte.ts`, `ui/ReportFormPage.svelte`, `config/messages.ts` | pesan 2a |
| `pages/beranda-warga` | `ui/CitizenHomePage.svelte`, `ui/LogoutDialog.svelte`, `model/logout-dialog.svelte.ts`, `config/messages.ts` | tombol/kartu Draf; tombol Keluar + `LogoutDialog` (S3c) |
| `app` | `providers/draft.ts`, `routes/+layout.svelte`, rute S6/S7, rute beranda | perangkaian |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

Kolom "Status": **baru**, **perluasan** (anggota baru pada kelas yang ada), **ulang** (dipakai tanpa perubahan), **tunda** (UC-05).

| Kelas (class-UC-04) | Anggota | Slice | Segmen | Berkas | Status | Pesan sequence |
|---|---|---|---|---|---|---|
| `ReportFormPage` «boundary» | `showDraftSaveFailed()` | pages/lapor | model, ui | `model/report-form-page.svelte.ts`, `ui/ReportFormPage.svelte` | perluasan | `DSS -> RF : showDraftSaveFailed()` |
| `DraftSavedPage` «boundary» | `open()` | pages/draf | model, ui | `model/draft-saved-page.ts`, `ui/DraftSavedPage.svelte` | baru | `DSS -> DSP : open()` |
| `CitizenHomePage` «boundary» | `open()` | pages/beranda-warga | model | `model/navigation.ts` | ulang | `DSP -> CH : open()` |
| `CitizenHomePage` «boundary» | (Lihat Semua / ketuk kartu → `onOpenDrafts`) | pages/beranda-warga | ui | `ui/CitizenHomePage.svelte` | perluasan UI (revisi FR-005b) | `CH -> DRS : openDraftList()` |
| `CitizenHomePage` «boundary» | `showDrafts(drafts)` | pages/beranda-warga | model, ui | `model/recent-reports.svelte.ts` (objek `citizenHomePage`), `model/home-drafts.svelte.ts`, `ui/CitizenHomePage.svelte` | perluasan (revisi FR-005b) | `DRS -> CH : showDrafts(drafts)` |
| `CitizenHomePage` | `showSending(deviceReportId)`, `showOffline()`, `showSendFailed()` | pages/beranda-warga | model | 〃 | perluasan (revisi FR-005b) | `DRS -> CH : showSending()/showOffline()/showSendFailed()` |
| `CitizenHomePage` | (Kirim ulang → `onResendDraft`) | pages/beranda-warga | ui | `ui/CitizenHomePage.svelte` | perluasan UI (revisi FR-005b) | `CH -> DRS : resendFromHome(deviceReportId)` |
| `DraftResendService` «control» | `loadHomeDrafts()`, `resendFromHome(deviceReportId)` | features/resend-draft | model | `model/draft-resend-service.ts` | perluasan (revisi FR-005b) | `CH -> DRS : loadHomeDrafts()`, `CH -> DRS : resendFromHome()` |
| `DraftResendPages` «utility» | `citizenHomePage` | features/resend-draft | model | `model/draft-resend-pages.ts` (`CitizenHomePageView`) | perluasan (revisi FR-005b) | — |
| (komponen UI, bukan kelas) | `DraftCard` | entities/draft | ui | `ui/DraftCard.svelte` (dipindah dari pages/draf, D-14; prop `onOpen` baru) | dipindah (revisi FR-005b) | — |
| `DraftListPage` «boundary» | `show(drafts)` | pages/draf | model, ui | `model/draft-list-page.svelte.ts`, `ui/DraftListPage.svelte` (kartu dari `#entities/draft`) | baru | `DRS -> DL : show(drafts)` |
| `DraftListPage` | `showSending(deviceReportId)` | pages/draf | model | `model/draft-list-page.svelte.ts` | baru | `DRS -> DL : showSending(deviceReportId)` |
| `DraftListPage` | `showOffline()` | pages/draf | model | 〃 | baru | `DRS -> DL : showOffline()` |
| `DraftListPage` | `showSendFailed()` | pages/draf | model | 〃 | baru | `DRS -> DL : showSendFailed()` |
| `ReportHistoryPage` «boundary» | `showDraftCards(drafts)` | (pages/riwayat, UC-05) | — | — | **tunda (P-3)** | `RH -> RH : showDraftCards(drafts)` |
| `ReportSentPage`, `DuplicateReportPage` «boundary» | `open(report)` | pages/lapor-hasil | model | `model/report-sent-page.svelte.ts`, `model/duplicate-report-page.svelte.ts` | ulang | `DRS -> SP/DP : open(report)` |
| `OutOfAreaPage` «boundary» | `open()` | pages/lapor-hasil | model | `model/out-of-area-page.ts` | ulang | `DRS -> OA : open()` |
| `ApiClient` «boundary» | `postReport(data)` | shared/api | — | `client.ts` | ulang | (di `ref` UC-03) |
| `ReportService` «control» | `offlineHandler` (field), `setOfflineHandler(handler)` | features/submit-report | model | `model/report-service.ts` | perluasan | `note over RS, DRS`; `RS -> DSS : saveDraft(report)` lewat handler |
| `DraftSaveService` «control» | konstruktor `(pages, repository, ownerProvider)` | features/save-draft | model | `model/draft-save-service.ts` | baru | `note over RS, DRS` |
| `DraftSaveService` | `saveDraft(report)` | features/save-draft | model | 〃 | baru | `RS -> DSS : saveDraft(report)` |
| `DraftResendService` «control» | `sending` (field), konstruktor `(pages, repository, submission, ownerProvider)` | features/resend-draft | model | `model/draft-resend-service.ts` | baru | `note over RS, DRS` |
| `DraftResendService` | `openDraftList()` | features/resend-draft | model | 〃 | baru | `DSP/CH/RH -> DRS : openDraftList()` |
| `DraftResendService` | `resend(deviceReportId)` | features/resend-draft | model | 〃 | baru | `DL -> DRS : resend(deviceReportId)` |
| `ReportSubmissionService` «control» | `submit(report)` | features/submit-report | model | `model/report-submission-service.ts` | ulang | `DRS -> SS : submit(report)` |
| `AuthService` «control» | `currentUserId()` | features/login | model | `model/auth-service.ts` | perluasan (D-1) | `DSS/DRS -> AS : currentUserId()` |
| `AuthService` | `handleSessionExpired()` | features/login | model | 〃 | ulang | `API -> AS : handleSessionExpired()` |
| `AuthService` | `logout()` | features/login | model | 〃 | perluasan (FR-004b) | `LD -> AS : logout()` |
| `LogoutDialog` «boundary» | `open()` | pages/beranda-warga | model, ui | `model/logout-dialog.svelte.ts`, `ui/LogoutDialog.svelte` | baru | `CH -> LD : open()` |
| `LogoutDialog` | `close()` | pages/beranda-warga | model | `model/logout-dialog.svelte.ts` | baru | `LD -> LD : close()` |
| `LoginPage` «boundary» | `open()` | pages/masuk | model | `model/navigation.ts` | ulang (UC-02) | `AS -> LP : open()` |
| `SecureStorage` «utility» | `clearSession()` | shared/lib | — | `secure-storage.ts` | ulang (UC-02) | `AS -> SST : clearSession()` |
| `ReportDraft` «entity» | atribut, konstruktor | entities/draft | model | `model/report-draft.ts` | baru | `DSS -> D`, `DR -> D : new ReportDraft(…)` |
| `ReportDraft` | `toData()` | entities/draft | model | 〃 | baru | `DR -> D : toData()` |
| `ReportDraft` | `toReport()` | entities/draft | model | 〃 | baru | `DRS -> D : toReport()` |
| `Report` «entity» | `static restore(…)` | entities/report | model | `model/report.ts` | perluasan | `D -> R : Report.restore(…)` |
| `Photo`, `GeoLocation` «entity» | konstruktor | entities/report | model | `model/photo.ts`, `model/geo-location.ts` | ulang | `DR -> P/G : new …` |
| `Session` «entity» | `userId` | entities/user | model | `model/session.ts` | perluasan (D-1) | — (diisi `AuthService.login`/`restoreSession`, UC-02 PERLU TINJAU ULANG) |
| `Citizen` «entity» | — | entities/user | model | `model/citizen.ts` | ulang (konseptual, D-8) | — |
| `DraftSavePages` «utility» | `reportFormPage`, `draftSavedPage` | features/save-draft | model | `model/draft-save-pages.ts` | baru | — |
| `DraftResendPages` «utility» | `draftListPage`, `reportSentPage`, `outOfAreaPage`, `duplicateReportPage` | features/resend-draft | model | `model/draft-resend-pages.ts` | baru | — |
| (tipe struktural untuk `submission`) | `ReportSubmitter.submit(report)` | features/resend-draft | model | `model/draft-resend-pages.ts` | baru (pola D-10) | — |
| `DraftRepository` «utility» | konstruktor `(store)` | entities/draft | model | `model/draft-repository.ts` | baru | `note over RS, DRS` |
| `DraftRepository` | `save(draft)` | entities/draft | model | 〃 | baru | `DSS -> DR : save(draft)` |
| `DraftRepository` | `listDrafts(ownerId)` | entities/draft | model | 〃 | baru | `DRS -> DR : listDrafts(userId)`; `RH -> DR` (UC-05) |
| `DraftRepository` | `remove(deviceReportId)` | entities/draft | model | 〃 | baru | `DRS -> DR : remove(deviceReportId)` |
| `DraftStore` «utility» | `save(data)` | shared/lib | — | `draft-store.ts` | baru | `DR -> ST : save(data)` |
| `DraftStore` | `listByOwner(ownerId)` | shared/lib | — | 〃 | baru | `DR -> ST : listByOwner(userId)` |
| `DraftStore` | `remove(deviceReportId)` | shared/lib | — | 〃 | baru | `DR -> ST : remove(deviceReportId)` |
| `ReportDraftData` «utility» | 8 field | shared/lib | — | 〃 | baru | `D --> DR : ReportDraftData` |
| `DraftStorageError` «utility» | — | shared/lib | — | 〃 | baru | `ST --> DR : DraftStorageError` |
| `SubmitOutcome`, `SubmitOutcomeKind` | — | entities/report | model | `model/submit-outcome.ts` | ulang (dipindah, P-6) | `SS --> DRS : SubmitOutcome(…)` |
| `NetworkStatus` «utility» (UC-01) | `isOnline()` | shared/lib | — | `network-status.ts` | ulang (implementasi diganti, P-7) | (di `ref` UC-03) |
| `LoginResult`, `SessionData` (UC-02) | `userId` | shared/api, shared/lib | — | `types.ts`, `secure-storage.ts` | perluasan (D-1) | — |

Jumlah: **39 metode** di `class-UC-04.puml` terpetakan (CDR revisi 2026-12-01). 38 punya berkas di UC-04, dan 1 (`ReportHistoryPage.showDraftCards`) ditunda ke UC-05 (P-3).

### Urutan panggilan (sama dengan `sequence-UC-04.puml`)

1. **`DraftSaveService.saveDraft(report)`**:
   1. `ownerProvider()`;
   2. `new ReportDraft(report.deviceReportId, userId, report.photo, report.location!, report.description)`;
   3. `repository.save(draft)`, yang menjalankan `draft.toData()` lalu `store.save(data)`;
   4. hasil:
      - `DraftStorageError` → `pages.reportFormPage.showDraftSaveFailed()`;
      - berhasil → `pages.draftSavedPage.open()`.

   Bila `ownerProvider()` = `null` (sesi tidak ada; tidak terjadi di rute Warga) → diperlakukan seperti 2a (pengaman, P-8).
2. **`DraftResendService.openDraftList()`**: `ownerProvider()` → `repository.listDrafts(userId)` → `pages.draftListPage.show(drafts)`.
3. **`DraftResendService.resend(id)`**:
   1. keluar bila `sending`;
   2. `sending = true`;
   3. `pages.draftListPage.showSending(id)`;
   4. cari draf (dari `listDrafts` terakhir);
   5. `draft.toReport()`;
   6. `submission.submit(report)`;
   7. pemetaan `SubmitOutcome` (data-model.md): untuk `sent`/`duplicate`/`outOfArea`, `repository.remove(id)` **sebelum** `open()`;
   8. `finally sending = false`.
4. **`DraftRepository.listDrafts(ownerId)`**: `store.listByOwner(ownerId)` → per data: `new Photo`, `new GeoLocation`, `new ReportDraft`.
5. **Keluar (FR-004b)**: `CitizenHomePage` tombol Keluar → `logoutDialog.open()`; Ya → `onLogout` → `AuthService.logout()`: `secureStorage.clearSession()` lalu `currentSession = null` dan `pages.loginPage.open()` (di `finally`); Tidak → `logoutDialog.close()`.

## Komponen dipakai ulang

| Komponen | Asal | Dipakai di |
|---|---|---|
| `Button` (Primer, Garis) | `shared/ui` | S6 (Lihat Daftar Draf, Kembali ke Beranda), S7 (Kirim ulang), Beranda (Draf) |
| `AppBar` | `shared/ui` | S7 (judul "Daftar Draf", kembali ke Beranda) |
| `Icon` | `shared/ui` | ikon S6 (pola §7.10) dan kartu Draf di Beranda |
| `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage` + rute | `pages/lapor-hasil`, UC-03 | hasil kirim ulang (7, 6a) |
| `ReportSubmissionService`, `ApiClient.postReport`, `PhotoCompressor` | UC-03 | kirim ulang (5–6) |
| `CitizenHomePage.open()` | UC-02 | tombol Kembali ke Beranda di S6 |
| `AuthService.handleSessionExpired()` + handler 401 | UC-02 | \*a |
| `Photo`, `GeoLocation`, `Report` | `entities/report` (lewat `@x/draft`) | `ReportDraft` |
| `@capacitor/preferences` | sudah terpasang | metadata draf |
| Token CSS `src/app/styles/tokens.css` | — | semua layar baru |

`ResultLayout` (`pages/lapor-hasil`) **tidak** dipakai di S6 karena impor antar-page dilarang. S6 menyusun pola §7.10 dari `Button`/`Icon` dan token yang sama (R-16).

## Pernyataan aturan lapisan FSD

**Tidak ada impor yang melanggar aturan lapisan.** Setiap impor baru atau berubah:

| Dari | Ke | Lewat | Arah |
|---|---|---|---|
| `app/providers/draft.ts` | `#features/save-draft`, `#features/resend-draft`, `#entities/draft`, `#pages/draf`, `#pages/lapor`, `#pages/lapor-hasil`, `#shared/lib`, `./auth`, `./report` | `index.ts` / sesama app | ke bawah (app → semua) |
| `app/routes/(warga)/draf`, `lapor/draf-tersimpan`, `beranda` | `#pages/draf`, `#pages/beranda-warga`, `../../providers/*` | `index.ts` | ke bawah |
| `pages/draf` | `#entities/draft` (tipe `ReportDraft`), `#shared/ui` | `index.ts` | ke bawah |
| `pages/lapor`, `pages/beranda-warga` | (tidak ada impor baru antar-slice) | — | — |
| `features/save-draft` | `#entities/draft`, `#entities/report` (tipe `Report`), `#shared/lib` (`DraftStorageError`) | `index.ts` | ke bawah |
| `features/resend-draft` | `#entities/draft`, `#entities/report` (`Report`, `SubmitOutcome`, `SubmitOutcomeKind`) | `index.ts` | ke bawah |
| `features/submit-report` | `#entities/report` (`SubmitOutcome`, `SubmitOutcomeKind`) | `index.ts` | ke bawah |
| `features/login` | `#entities/user`, `#shared/*` (tidak berubah) | `index.ts` | ke bawah |
| `entities/draft` | `#entities/report/@x/draft` (`Photo`, `GeoLocation`, `Report`), `#shared/lib` (`DraftStore`, `ReportDraftData`) | **`@x`** / `index.ts` | antar-entity lewat `@x`; ke bawah |
| `entities/report` | `#shared/api` (tidak berubah) | `index.ts` | ke bawah |
| `entities/user` | `#shared/api`, `#shared/lib` (tidak berubah) | `index.ts` | ke bawah |
| `shared/lib/draft-store.ts` | `@capacitor/preferences`, `@capacitor/filesystem`, `../config` (mode mock) | paket / sesama shared | — |
| `shared/lib/network-status.ts` | `@capacitor/network`, `@capacitor/core` | paket | — |

Selain itu:
- **Tidak ada impor antar-feature.** `features/resend-draft` tidak mengimpor `features/submit-report` maupun `features/login`: `ReportSubmissionService` dan `ownerProvider` disuntikkan `app/providers/draft.ts` sebagai interface struktural dan fungsi (R-07). `features/submit-report` tidak mengimpor `features/save-draft`, karena titik sambungnya `setOfflineHandler`.
- **Tidak ada impor antar-page.** `pages/draf` tidak mengimpor `pages/lapor` atau `pages/lapor-hasil`; pemeriksaan "di dalam alur /lapor" ditulis ulang di `pages/draf/model/draft-saved-page.ts` (R-09).
- **Tidak ada `export *`.** Semua `index.ts` dan `@x/draft.ts` memakai ekspor bernama.
- **Rute** hanya merangkai halaman dan meneruskan callback ke instans di `app/providers`.
- Dicek ulang di gerbang `quickstart.md` (daftar `grep`).

## Temuan plan (bahan CDR)

| Kode | Temuan | Usulan |
|---|---|---|
| P-1 | Batasan lokasi peneliti memisahkan `features/save-draft` dan `features/resend-draft`, sedangkan desain awal punya satu `DraftService`. | **Sudah diterapkan atas keputusan peneliti** (design-notes §7): `DraftSaveService`, `DraftResendService`, `DraftRepository`, `DraftSavePages`, `DraftResendPages`. Sequence dan class DRAF sudah diselaraskan (34/34 metode punya pesan asal). Disahkan saat CDR. **Diputuskan (CDR): diterima.** |
| P-2 | D-1: `userId` dari `user_id` balikan login mengubah kelas UC-02 FIX (`LoginResult`, `SessionData`, `Session`, `AuthService`). | **Diputuskan peneliti.** PERLU TINJAU ULANG UC-02 (`specs/002-uc02-masuk/design-notes.md` §8); selaraskan `sequence-UC-02.puml`/`class-UC-02.puml` saat CDR-UC-04. Efek: Warga masuk ulang sekali setelah pembaruan. Butir tim web: `contracts/post-auth-login-user-id.md`. **Diputuskan (CDR): diterima dan diselaraskan (UC-02 §8).** |
| P-3 | `ReportHistoryPage` (S8) milik UC-05; US7 dan `showDraftCards()` tidak dapat dibuat tanpa layar Riwayat. | **Ditunda ke UC-05.** UC-04 menyediakan `DraftRepository.listDrafts(ownerId)` dan `DraftResendService.openDraftList()`. SC-001: US7 lulus di BBT UC-05. Converge UC-04 tidak menandai `showDraftCards()` sebagai kekurangan. **Diputuskan (CDR): sesuai usulan.** |
| P-4 | Kegagalan simpan draf (2a) sulit dipicu di perangkat fisik. | Kata kunci `#penuh` di `DraftStore.save()` **hanya di mode mock** (R-04). **Diputuskan (CDR): disetujui.** |
| P-5 | Setelah kirim ulang, layar hasil memakai rute `/lapor/*` UC-03. Tombol kembali dari S5/S5b/S5c menuju Beranda (pola UC-03), bukan ke Daftar Draf. Spec tidak mengatur. | Pakai pola UC-03 tanpa perubahan; tidak ada perilaku baru. **Diputuskan (CDR): sesuai usulan.** |
| P-6 | `features/resend-draft` butuh `SubmitOutcome`, padahal impor antar-feature dilarang. | Pindah `SubmitOutcome`/`SubmitOutcomeKind` ke `entities/report` (isi sama, diagram tidak memuat folder). **Diputuskan (CDR): disetujui.** |
| P-7 | `NetworkStatus.isOnline()` (UC-01, R-06) beralih dari `navigator.onLine` ke `@capacitor/network`. | Atas batasan peneliti; nama dan tanda tangan tetap; berlaku juga untuk UC-01 – UC-03. Uji regresi singkat 3a UC-01/UC-02 dan 7a UC-03 di BBT UC-04. **Diputuskan (CDR): disetujui.** |
| P-8 | `ownerProvider()` dapat mengembalikan `null` (tidak ada sesi), padahal rute Warga mensyaratkan sesi. | Pengaman: `saveDraft` → `showDraftSaveFailed()` (2a); `openDraftList` → `show([])`. Tidak terjadi pada alur normal. **Diputuskan (CDR): sesuai usulan.** |
| P-9 | Tombol/kartu Draf di Beranda Warga belum ada di storyboard; spec tidak menyebut jumlah draf. | Kartu "Draf" di bawah tombol LAPOR (pola Beranda §8), **tanpa** angka jumlah draf (tidak ada di spec). Storyboard S3 diperbarui. **Diputuskan (CDR): sesuai usulan.** |
| P-10 | Uji US4 dan US6b-3 butuh keadaan "tersimpan tetapi jawaban hilang" dan "gagal sekali". | Kata kunci mock `#hilang` dan `#gagal-sekali` di `shared/api/mock/report.ts` (R-13). **Diputuskan (CDR): disetujui.** |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.

## Catatan revisi setelah CDR

| Tanggal | Butir | Perubahan | Keputusan |
|---|---|---|---|
| 2026-11-30 | analyze U1 → clarify UC-04 (FR-004b) | Tombol Keluar + dialog "Keluar dari akun?" (S3c) di Beranda Warga. Robustness direvisi (PDR-UC-04), sequence/class diperbarui (`design-notes.md` §8.1). Tabel pemetaan, struktur berkas, dan tasks diperbarui. | **Diterima CDR revisi 2026-12-01** |
| 2026-12-01 | analyze I2 | Rute `src/app/routes/(warga)/draf/+page.svelte` memanggil `draftResendService.openDraftList()` di `onMount`. Ini pemicu tambahan untuk muat ulang/buka langsung; metode dan urutan sama dengan sequence langkah 4. `show()` tidak menavigasi bila sudah di `/draf`. | Diterima CDR revisi 2026-12-01 |
| 2026-12-01 | analyze I3 | `DraftResendService` memakai field privat `lastDrafts: ReportDraft[]` (hasil `openDraftList()` terakhir) untuk mencari draf di `resend()`. Detail implementasi, bukan atribut class (pola getter `Report` UC-03). | Diterima CDR revisi 2026-12-01 |
