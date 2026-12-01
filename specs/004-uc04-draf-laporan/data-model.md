# Data Model · UC-04 Menyimpan dan mengirim ulang draf laporan

> Fase 1 `/speckit-plan`. Nama kelas, atribut, dan metode = `class-UC-04.puml` (DRAF, setelah penyelarasan P-1 dan D-1). Kelas UC-02/UC-03 yang diperluas ditandai **(perluasan)**.

## Entity

### `ReportDraft` «entity» — `entities/draft/model/report-draft.ts` (domain: Draf Laporan)

| Anggota | Tipe | Aturan |
|---|---|---|
| `deviceReportId` (`readonly`) | `string` | sama dengan `Report.deviceReportId` laporan yang gagal dikirim; tidak pernah dibuat ulang (FR-002, FR-006) |
| `ownerId` (`readonly`) | `string` | `Session.userId` Warga yang sedang masuk saat draf disimpan (FR-004a, R-06) |
| `photo` (`readonly`) | `Photo` | foto asli dari kamera, EXIF utuh (R-02) |
| `location` (`readonly`) | `GeoLocation` | tidak pernah `null`, karena draf hanya dari laporan yang lolos pemeriksaan 6 UC-03 |
| `description` (`readonly`) | `string` | apa adanya, 0–300 karakter, tanpa `trim()` (US1-5, US1-6) |
| `ReportDraft(deviceReportId, ownerId, photo, location, description)` | konstruktor | — |
| `toData()` | `ReportDraftData` | `photo` → `photo.blob`, `takenAt` → `photo.takenAt`, `latitude/longitude/accuracyM` → `location.*` |
| `toReport()` | `Report` | `Report.restore(deviceReportId, photo, location, description)` |

Waktu lapor = `photo.takenAt`, sama dengan `Report.reportedAt` (UC-03). Tidak ada atribut terpisah.

### `Report` «entity» — `entities/report/model/report.ts` **(perluasan)**

| Anggota baru | Tipe | Aturan |
|---|---|---|
| `static restore(deviceReportId, photo, location, description)` | `Report` | membuat `Report` dengan `deviceReportId` yang diberikan (bukan `crypto.randomUUID()`), `reportedAt = photo.takenAt`, lalu `setLocation(location)` dan `setDescription(description)`. Anggota lain tidak berubah. |

Implementasi: konstruktor tetap `Report(photo)`. `restore()` memakai konstruktor privat-statis (field `#restoredId`) atau `Object.defineProperty` pada `deviceReportId` yang `readonly`. Detailnya di tasks; tanda tangan publik tetap sama dengan class diagram.

### `Session` «entity» — `entities/user/model/session.ts` **(perluasan, D-1, PERLU TINJAU ULANG UC-02)**

`readonly userId: string`; konstruktor `Session(token, role, userId)`. `implements SessionData`.

### Dipakai ulang tanpa perubahan

`Photo(blob, takenAt)`, `GeoLocation(latitude, longitude, accuracyM)`, `Incident`, `IncidentStatus` (`entities/report`), `Citizen` (konseptual sebagai pemilik, D-8).

## Utility dan data

### `ReportDraftData` «utility» — `shared/lib/draft-store.ts`

| Field | Tipe |
|---|---|
| `deviceReportId` | `string` |
| `ownerId` | `string` |
| `photo` | `Blob` |
| `takenAt` | `Date` |
| `latitude`, `longitude`, `accuracyM` | `number` |
| `description` | `string` |

### Bentuk tersimpan (R-01, R-02, R-14)

- **Preferences**, kunci `drafts`: larik JSON berisi butir `{ deviceReportId, ownerId, takenAt (ISO 8601), latitude, longitude, accuracyM, description, photoPath }`, dengan `photoPath = "drafts/<deviceReportId>.jpg"`.
- **Filesystem** `Directory.Data`: berkas foto base64 di `photoPath`.
- Nilai Preferences yang rusak (bukan JSON atau bukan larik) dianggap larik kosong. Butir yang tidak lengkap dilewati.

### `DraftStore` «utility» — `shared/lib/draft-store.ts`

| Metode | Aturan |
|---|---|
| `save(data)` | Tulis foto, lalu butir metadata. Gagal → `DraftStorageError`; foto yang baru ditulis dihapus bila metadata gagal (R-03). Mode mock: `description` diawali `#penuh` → `DraftStorageError` (R-04). Butir dengan `deviceReportId` sama diganti, tidak digandakan. |
| `listByOwner(ownerId)` | Butir milik `ownerId` saja; foto dibaca dan butir tanpa foto dilewati; urut `takenAt` menurun (R-11). Galat baca Preferences → larik kosong. |
| `remove(deviceReportId)` | Hapus butir metadata, lalu berkas foto; galat penghapusan berkas diabaikan (R-03, D-6). |

### `DraftStorageError` «utility» — `shared/lib/draft-store.ts`

`class DraftStorageError extends Error`. Dilempar `DraftStore.save()`.

### `DraftRepository` «utility» — `entities/draft/model/draft-repository.ts`

| Metode | Aturan |
|---|---|
| `DraftRepository(store: DraftStore)` | — |
| `save(draft)` | `store.save(draft.toData())`; `DraftStorageError` diteruskan |
| `listDrafts(ownerId)` | `store.listByOwner(ownerId)` → untuk setiap data: `new Photo(photo, takenAt)`, `new GeoLocation(…)`, `new ReportDraft(…)` |
| `remove(deviceReportId)` | `store.remove(deviceReportId)`; galat diabaikan (D-6) |

### `SubmitOutcome`, `SubmitOutcomeKind` (UC-03, **dipindah** ke `entities/report/model/submit-outcome.ts`, R-07)

Isi tidak berubah: `kind`, `fieldErrors`, `report`; nilai `sent`, `duplicate`, `invalid`, `offline`, `outOfArea`, `sessionExpired`, `failed`.

### `LoginResult`, `SessionData` **(perluasan, D-1)**

`LoginResult(token, role, userId)` di `shared/api/types.ts`; `SessionData.userId` di `shared/lib/secure-storage.ts`. Sesi tersimpan tanpa `userId` yang berupa string tak kosong → `loadSession()` mengembalikan `null` (R-06).

## Pemetaan hasil kirim ulang (`DraftResendService.resend`)

| `SubmitOutcome.kind` | Langkah | Draf | Tampilan |
|---|---|---|---|
| `sent` | 6–7 | `repository.remove(id)` | `reportSentPage.open(report)` |
| `duplicate` | 6a (8b) | `repository.remove(id)` | `duplicateReportPage.open(report)` |
| `outOfArea` | 6a (8a) | `repository.remove(id)` | `outOfAreaPage.open()` |
| `offline` | 5a | tetap | `draftListPage.showOffline()` |
| `failed`, `invalid` | 6b (D-5) | tetap | `draftListPage.showSendFailed()` |
| `sessionExpired` | \*a | tetap | tidak ada (layar Masuk dibuka `AuthService`) |

## Keadaan tampilan

### `DraftListPage` — `pages/draf/model/draft-list-page.svelte.ts` (`$state`)

| Field | Tipe | Diubah oleh |
|---|---|---|
| `drafts` | `ReportDraft[]` | `show(drafts)`; setelah kirim ulang berhasil, halaman berganti |
| `sendingId` | `string \| null` | `showSending(id)` → `id`; `showOffline()`/`showSendFailed()` → `null` |
| `message` | `'offline' \| 'sendFailed' \| null` | `showOffline()` → `'offline'`; `showSendFailed()` → `'sendFailed'`; `show()`/`showSending()` → `null` |

### `ReportFormPage` (perluasan) — `pages/lapor/model/report-form-page.svelte.ts`

Field baru `draftSaveFailed: boolean`. `showDraftSaveFailed()` → `true`; `open()` → `false`; disetel `false` lagi saat Kirim Laporan ditekan.

## Teks antarmuka (`config/messages.ts` per slice)

| Kunci | Teks | Slice |
|---|---|---|
| S6 isi | "Laporan disimpan sebagai draf. Kirim ulang dari Daftar Draf saat jaringan tersedia." | `pages/draf` |
| S6 tombol | "Lihat Daftar Draf", "Kembali ke Beranda" | `pages/draf` |
| S7 judul | "Daftar Draf" | `pages/draf` |
| S7 kosong | "Tidak ada draf laporan." | `pages/draf` |
| S7 tombol | "Kirim ulang"; saat berjalan "Mengirim…" | `pages/draf` |
| 5a | "Jaringan belum tersedia. Draf tetap tersimpan, coba kirim ulang nanti." | `pages/draf` |
| 6b | "Gagal mengirim laporan, coba lagi" | `pages/draf` |
| 2a | "Draf tidak dapat disimpan. Kosongkan ruang penyimpanan perangkat lalu coba lagi." | `pages/lapor` |
| Beranda | label tombol/kartu "Draf" | `pages/beranda-warga` |
| Beranda | tombol "Keluar" | `pages/beranda-warga` |
| S3c dialog | judul "Keluar dari akun?"; tombol "Ya", "Tidak" | `pages/beranda-warga` |

### `LogoutDialog` (FR-004b) — `pages/beranda-warga/model/logout-dialog.svelte.ts` (`$state`)

| Field | Tipe | Diubah oleh |
|---|---|---|
| `open` | `boolean` | `open()` → `true`; `close()` → `false`; tombol Ya memanggil `onLogout` lalu `close()` |

`AuthService.logout()`: `try { await secureStorage.clearSession() } finally { currentSession = null; pages.loginPage.open() }`. Layar Masuk tanpa pesan; `DraftStore` tidak dipanggil (FR-004a).
