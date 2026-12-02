# Pengecekan Diagram dan CDR · UC-04 Menyimpan dan mengirim ulang draf laporan

> Disiapkan agen pada 2026-11-30. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama, termasuk keputusan temuan plan P-1 sampai P-10 sesuai usulan. Status `sequence-UC-04.puml`, `class-UC-04.puml`, dan `design-notes.md` menjadi `FIX (CDR-UC-04, 2026-11-30)`. `sequence-UC-02.puml` dan `class-UC-02.puml` diselaraskan dengan `userId` (P-2) dan tetap FIX dengan catatan revisi.
> **Berkas:** specs/004-uc04-draf-laporan/spec.md, robustness.puml (FIX, PDR-UC-04), sequence-UC-04.puml, class-UC-04.puml, design-notes.md, plan.md, research.md, data-model.md, contracts/ (draft-storage.md, post-auth-login-user-id.md, post-reports-resend.md), quickstart.md, docs/model/class-model.puml, specs/002-uc02-masuk/ (sequence-UC-02.puml, class-UC-02.puml, design-notes.md §8)

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Lolos | Pembatas `== … ==` untuk titik perluasan UC-03, langkah 1–7, kriteria penerimaan FR-012, dan Kembali ke Beranda. Blok `alt`/`opt` untuk 2a, Kembali ke Beranda dari S6, tiga titik masuk Daftar Draf (S6/Beranda/Riwayat), 5a, 6a-8a, 6a-8b, 6b, \*a, dan berhasil (design-notes §4, §6). |
| Objek sequence sesuai robustness yang FIX | Lolos | 16/16 control robustness punya pesan (design-notes §4). 9 boundary → `ReportFormPage`, `DraftSavedPage`, `CitizenHomePage`, `DraftListPage`, `ReportHistoryPage`, `ReportSentPage`, `OutOfAreaPage`, `DuplicateReportPage`, `ApiClient`. Entity → `ReportDraft` (Draf Laporan), `Report`, `Photo`, `GeoLocation` (+ `Incident`/`IncidentStatus` lewat UC-03), `Citizen` (pemilik, konseptual lewat `ownerId`). Objek tambahan hanya infrastruktur/tipe data (`DraftRepository`, `DraftStore`, `ReportDraftData`, `DraftStorageError`, `DraftSavePages`, `DraftResendPages`), dijelaskan di design-notes §2 dan §7. |
| Setiap metode class berasal dari pesan sequence | Lolos | 34/34 metode di `class-UC-04.puml` punya pesan asal, dicek dengan skrip setelah penyelarasan P-1. Konstruktor `DraftSaveService`, `DraftResendService`, `DraftRepository`, dan `ReportService.setOfflineHandler()` tercatat di `note over RS, DRS` (pola P-1 UC-02/UC-03). |
| Tidak ada perilaku di luar spec.md | Lolos | Teks pesan sama persis dengan Clarifications spec (S6, S7, "Mengirim…", 2a, 5a, 6b). UC-03 dan UC-05 hanya `ref`. `SubmitOutcome(invalid)` → 6b adalah pengaman yang tidak teramati (D-5). |

**Render:** robustness, sequence, dan class UC-04 sudah dirender peneliti (`out/specs/004-uc04-draf-laporan/…`). Sejak render itu, `sequence-UC-04.puml` dan `class-UC-04.puml` hanya berubah di kepala status dan teks catatan. `sequence-UC-02.puml`, `class-UC-02.puml`, dan `class-model.puml` berubah karena P-2 dan belum dirender ulang (butir tertunda 1).

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Lolos | Tabel pemetaan memuat setiap kelas/metode `class-UC-04.puml` → slice/segmen/berkas FSD beserta pesan asalnya: 33 metode berberkas, 1 (`ReportHistoryPage.showDraftCards`) ditunda ke UC-05 (P-3). Bagian "Urutan panggilan" mengikuti sequence untuk `saveDraft` (2/2a/3), `openDraftList` (4), `resend` (5–7, 5a, 6a, 6b, \*a), dan `listDrafts`. |
| plan.md tidak menambah fungsi di luar spec.md | Lolos | Hal yang tidak diatur spec tidak dibuat sebagai perilaku dan dicatat sebagai temuan: tombol kembali dari layar hasil (P-5), `ownerProvider` kosong (P-8), kartu Draf tanpa angka jumlah (P-9). Kata kunci uji (`#penuh`, `#hilang`, `#gagal-sekali`) hanya aktif di mode mock (P-4, P-10). Pengenalan `device_report_id` yang sama tetap di API. |
| Teknologi dan plugin sesuai CLAUDE.md | Lolos | SvelteKit + TypeScript, adapter-static, Capacitor 8. Plugin: `@capacitor/preferences` (sudah ada; dipilih di atas SQLite, R-01), `@capacitor/filesystem` (foto draf, R-02), dan `@capacitor/network` (status jaringan, R-05), semuanya resmi dan disebut constitution. Tanpa framework UI baru. FSD: tidak ada impor ke atas/samping; antar-entity lewat `@x` (`entities/report/@x/draft.ts`); antar-feature lewat injeksi di `app/providers/draft.ts` (pernyataan lapisan di plan.md). |

**Keputusan:** **Lolos**

## Keputusan temuan plan saat CDR

| Butir | Keputusan |
|---|---|
| P-1 | **Diterima.** `DraftService` dipecah menjadi `DraftSaveService` (features/save-draft) dan `DraftResendService` (features/resend-draft); `DraftRepository` (entities/draft) memegang konversi dan fungsi baca daftar draf; `DraftPages` dipecah menjadi `DraftSavePages`/`DraftResendPages`. Diterapkan di `sequence-UC-04.puml`, `class-UC-04.puml`, dan `class-model.puml` (design-notes §7). |
| P-2 | **Diterima dan diselaraskan.** `user_id` dari `POST /auth/login` → `LoginResult.userId`, `SessionData.userId`, `Session(token, role, userId)`; `AuthService.currentUserId()`. `sequence-UC-02.puml` dan `class-UC-02.puml` diselaraskan (design-notes UC-02 §8). Warga masuk ulang sekali setelah pembaruan. Butir tim web: `contracts/post-auth-login-user-id.md`. |
| P-3 | **Sesuai usulan.** `ReportHistoryPage`/`showDraftCards()` ditunda ke UC-05; UC-04 menyediakan `DraftRepository.listDrafts(ownerId)` dan `openDraftList()`. US7 lulus di BBT UC-05. Converge UC-04 tidak menandainya sebagai kekurangan. |
| P-4 | **Disetujui.** Kata kunci `#penuh` di `DraftStore.save()` hanya di mode mock (uji 2a). |
| P-5 | **Sesuai usulan.** Layar hasil kirim ulang memakai rute dan tombol UC-03; kembali menuju Beranda. |
| P-6 | **Disetujui.** `SubmitOutcome`/`SubmitOutcomeKind` dipindah ke `entities/report` (isi sama). |
| P-7 | **Disetujui.** `NetworkStatus.isOnline()` memakai `@capacitor/network`. Uji regresi singkat 3a UC-01/UC-02 dan 7a UC-03 masuk BBT UC-04. |
| P-8 | **Sesuai usulan.** `ownerProvider()` kosong → `saveDraft` seperti 2a; `openDraftList` → daftar kosong. |
| P-9 | **Sesuai usulan.** Kartu "Draf" di Beranda di bawah LAPOR, tanpa angka jumlah draf. |
| P-10 | **Disetujui.** Kata kunci mock `#hilang` dan `#gagal-sekali` (uji US4 dan US6b-3). |
| D-2 – D-8 (design) | D-2: `Report.restore()` sebagai perluasan. D-4: foto asli disimpan, media dipilih di plan (R-01, R-02). D-5: `invalid` → 6b. D-6: galat hapus draf diabaikan. D-7/D-8: storyboard dan catatan konseptual, lihat butir tertunda. |

## Butir tertunda (tidak menghalangi Lolos)

1. **Render ulang** `sequence-UC-02.puml`, `class-UC-02.puml`, dan `class-model.puml` setelah revisi `userId`.
2. **Storyboard:** S3 (kartu Draf), S4 (pesan 2a), S6 (teks dan tombol), S7 (kartu, "Mengirim…", kosong, pesan 5a/6b), S8 kartu Draf (UC-05).
3. **Kontrak tim web:** `user_id` stabil di balikan login (P-2) dan idempotensi `device_report_id` pada `POST /reports` (`contracts/post-reports-resend.md`).
4. **Atribut/hubungan *updated domain model*** (PDR-UC-04 C-4: Draf Laporan *-- Foto/Lokasi) masih menunggu keputusan peneliti; sudah diwujudkan di class diagram.
5. **UC-05:** spec dan robustness UC-05 wajib merujuk FR-012 UC-04 dan memanggil `DraftRepository.listDrafts()`.
6. **Pemeriksaan nama di kode:** daftar cek §4.4 butir terakhir dicek saat implement dan converge.
7. **BBT US7 UC-03** (7a, ditunda dari UC-03 P-7) diuji bersama BBT UC-04 (US1).

## Catatan revisi setelah CDR

| Tanggal | Butir | Perubahan | Keputusan |
|---|---|---|---|
| 2026-12-01 | clarify UC-02 (FR-009b, FR-003b; temuan analyze C1) | Perilaku `userId` UC-02 kini tercatat di spec UC-02; label cabang 4d `sequence-UC-02.puml` ditambah "tanpa user_id". Pesan dan metode tidak berubah. | Disetujui peneliti |
| 2026-12-01 | clarify UC-04 (FR-004b; temuan analyze U1) | Tombol Keluar + dialog S3c. Robustness direvisi (PDR-UC-04 catatan revisi). `sequence-UC-04.puml`: bagian "Keluar akun" (`CH -> LD : open()`; Ya: `LD -> AS : logout()`, `AS -> SST : clearSession()`, `AS -> LP : open()`; Tidak: `LD -> LD : close()`). `class-UC-04.puml`/`class-model.puml`: `LogoutDialog` (`open()`, `close()`), `AuthService.logout()`; `LoginPage.open()` dan `SecureStorage.clearSession()` dipakai ulang. Cek: 39/39 metode berpesan asal; model 73 kelas tanpa duplikat. Render ulang diagram sudah dilakukan peneliti. | **Lolos** (CDR revisi), disetujui peneliti |
| 2026-12-01 | analyze I2 | Rute `/draf` memanggil `openDraftList()` saat `onMount` (pemicu tambahan untuk muat ulang/buka langsung; metode dan urutan sama dengan sequence). Dicatat di plan.md. | Disetujui peneliti |
| 2026-12-01 | analyze I3 | Field privat `lastDrafts` di `DraftResendService` = detail implementasi (pola getter `Report` UC-03), tidak masuk class diagram. Dicatat di plan.md. | Disetujui peneliti |
| 2026-12-01 | analyze G1, I1, O1, A1, G2 | Perbaikan tasks/quickstart: akun Warga mock kedua; quickstart skenario 8 memakai tombol Keluar; T001 → T009; cara `Report.restore()` ditetapkan; verifikasi cabang `offline` di T047. Tanpa perilaku baru. | Disetujui peneliti |
| 2026-12-02 | clarify UC-04 (FR-005b, bagian Draf Laporan di Beranda) | Robustness direvisi (PDR-UC-04 catatan revisi 2026-12-02). `sequence-UC-04.puml`: langkah 4 Beranda dibuka (`CH -> DRS : loadHomeDrafts()`, `DRS -> CH : showDrafts(drafts)`); Lihat Semua / ketuk kartu → `openDraftList()`; Kirim ulang dari Beranda (`CH -> DRS : resendFromHome()`); `showSending()`, `showOffline()`, `showSendFailed()` ke layar asal (`alt` Daftar Draf / Beranda). `class-UC-04.puml`/`class-model.puml`: `CitizenHomePage` +4 metode, `DraftResendService.loadHomeDrafts()`/`resendFromHome()`, `DraftResendPages.citizenHomePage`. Keputusan D-12 s.d. D-15 (design-notes §9; `DraftCard` dipindah ke `entities/draft/ui`). Tanpa kelas baru; semua metode baru berpesan asal. | **Lolos** (CDR revisi), disetujui peneliti |
| 2026-12-02 | clarify UC-02 (FR-014, keluar akun dipindah) | `sequence-UC-04.puml`: bagian Keluar akun diganti `ref` ke sequence UC-02; peserta `LogoutDialog` dihapus. `class-UC-04.puml`/`class-model.puml`: `CitizenHomePage ..> LogoutDialog` diganti `AccountPage ..> LogoutDialog`. FR-004a tetap (design-notes §10). | **Lolos** (CDR revisi), disetujui peneliti |
