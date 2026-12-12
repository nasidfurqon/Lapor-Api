# Implementation Plan: UC-11 · Keluar dari aplikasi

**Status**: FIX (CDR-UC-11, 2026-12-12) | **Branch**: `nasidfurqon/logout` (folder fitur `specs/011-uc11-keluar`) | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**:
- `spec.md` (FR-001 – FR-008, US1–US3);
- `robustness.puml` (FIX, PDR-UC-11);
- `sequence-UC-11.puml` dan `class-UC-11.puml` (batasan teknis), `design-notes.md`;
- constitution v1.3.0;
- batasan peneliti: implementasi sudah ada di `main` dari iterasi UC-02; plan hanya memetakan spec ke kode yang ada dan tidak merencanakan kode baru.

## Summary

Warga dan Petugas menekan tab Akun di navigasi bawah, melihat profil dari API, lalu menekan Keluar dan Ya untuk menghapus sesi dan kembali ke layar Masuk. Draf Warga tidak dihapus.

**Pendekatan teknis:** tidak ada kode baru. Seluruh perilaku sudah dibangun pada iterasi UC-02 (`specs/002-uc02-masuk/tasks.md` Phase 11, T040–T054; design D-9 s.d. D-13):
- slice `features/view-profile` (`ProfileService`, `ProfilePages`, `AccountPageView`, pesan gagal dimuat);
- slice halaman `pages/akun` (`AccountPage`, `LogoutDialog`, `accountPage`, `logoutDialog`);
- rute bersama `app/routes/akun`, penyedia `app/providers/profile.ts`;
- entity `UserProfile` di `entities/user`;
- `ApiClient.getCurrentUser()` (`GET /api/auth/me`) dan mock-nya;
- tab Akun di `shared/ui/BottomNav` serta prop `onTabAccount` di halaman bernavigasi bawah;
- `AuthService.logout()` dan `AuthService.handleSessionExpired()` dari slice `features/login`.

Iterasi UC-11 memastikan kode itu sesuai spec UC-11 melalui `/speckit-converge` dan *Black Box Testing*.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Svelte 5 (runes), SvelteKit 2: sama dengan UC-01 – UC-10.
**Primary Dependencies**: `@sveltejs/adapter-static` (SPA), `@capacitor/core` ^8, `@capacitor/android`; penyimpanan aman sesi yang sama dengan UC-02. Tidak ada dependensi baru.
**Storage**: sesi di penyimpanan aman (dihapus saat keluar); profil tidak disimpan (FR-002).
**Testing**: `npm run check`, `npm run lint`; uji penerimaan BBT di perangkat fisik mengikuti `quickstart.md`.
**Target Platform**: APK Android (Capacitor 8).
**Project Type**: aplikasi mobile (SPA SvelteKit dalam Capacitor), arsitektur FSD.
**Performance Goals**: keluar akun selesai tanpa menunggu jaringan (SC-003).
**Constraints**: tanpa kode baru; profil tidak disimpan di perangkat; nomor HP dan token tidak ditulis ke log; teks Indonesia.
**Scale/Scope**: 1 layar (S12), 1 dialog (S3c), 1 permintaan API (`GET /api/auth/me`).

## Constitution Check

*GATE: dicek sebelum Fase 0 dan diulang setelah Fase 1.*

| Prinsip / batasan | Status | Bukti |
|---|---|---|
| I. Satu UC, satu spesifikasi | Lolos | `specs/011-uc11-keluar/spec.md`; bagian yang sama dikeluarkan dari spec 002 lewat clarify 2026-12-12 |
| II. Spec dulu, kode kemudian | Lolos | Tidak ada kode baru; kode yang ada diperiksa terhadap spec lewat converge |
| III. Rancangan ICONIX | Lolos | robustness FIX (PDR-UC-11), sequence dan class di folder fitur |
| IV. Peran dan kewenangan | Lolos | Halaman Akun untuk Warga, Petugas Polres, Petugas Instansi (FR-001) |
| V. Andal di jaringan lemah | Lolos | Profil gagal dimuat → pesan + Coba Lagi, Keluar tetap jalan (FR-003) |
| VI. Privasi dan keamanan | Lolos | Profil tidak disimpan (FR-002); log tanpa nomor HP/token (FR-007) |
| VII. Antarmuka konsisten | Lolos | Dialog mengikuti design.md §7.12; navigasi bawah §7.8 |

**Setelah Fase 1:** tetap lolos; tidak ada keputusan baru.

## Project Structure

### Documentation (this feature)

```text
specs/011-uc11-keluar/
├── spec.md
├── checklists/requirements.md
├── robustness.puml          # FIX (PDR-UC-11)
├── robustness-notes.md
├── sequence-UC-11.puml
├── class-UC-11.puml
├── design-notes.md
├── plan.md                  # berkas ini
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/get-auth-me.md
└── tasks.md                 # /speckit-tasks
```

### Source Code (repository root) — sudah ada, tidak diubah

```text
src/
├── app/
│   ├── providers/profile.ts                 # profileService
│   └── routes/akun/+page.svelte             # rute bersama /akun
├── pages/akun/
│   ├── config/messages.ts                   # judul, label, teks dialog
│   ├── model/account-page.svelte.ts         # accountPage (AccountPageView)
│   ├── model/logout-dialog.svelte.ts        # logoutDialog
│   ├── ui/AccountPage.svelte
│   └── ui/LogoutDialog.svelte
├── features/view-profile/
│   ├── config/messages.ts                   # pesan gagal dimuat
│   └── model/profile-pages.ts, profile-service.ts
├── features/login/model/auth-service.ts     # logout(), handleSessionExpired()
├── entities/user/model/user-profile.ts      # UserProfile
└── shared/
    ├── api/client.ts                        # getCurrentUser(), 401 handler
    ├── api/mock/index.ts                    # GET /api/auth/me (mock)
    └── ui/BottomNav/BottomNav.svelte        # tab Akun
```

## Tabel pemetaan kelas/metode → berkas

| Kelas.metode (class-UC-11) | Berkas | FR |
|---|---|---|
| `CitizenHomePage`/`TaskListPage` → tab Akun | `src/pages/beranda-warga/ui/CitizenHomePage.svelte`, `src/pages/tugas/ui/TaskListPage.svelte`, `src/shared/ui/BottomNav/BottomNav.svelte` | FR-001 |
| `ProfileService.openAccount()`, `loadProfile()` | `src/features/view-profile/model/profile-service.ts` | FR-002, FR-003 |
| `AccountPage.open()`, `showLoading()`, `showProfile()`, `showLoadFailed()` | `src/pages/akun/model/account-page.svelte.ts`, `src/pages/akun/ui/AccountPage.svelte` | FR-002, FR-003 |
| Tarik ke bawah → `ProfileService.loadProfile()` | `src/pages/akun/ui/AccountPage.svelte` (`PullToRefresh onRefresh={onRetry}`) | FR-009 |
| `UserProfile.fromData()` | `src/entities/user/model/user-profile.ts` | FR-002 |
| `ApiClient.getCurrentUser()` | `src/shared/api/client.ts` | FR-002 |
| `LogoutDialog.open()`, `close()` | `src/pages/akun/model/logout-dialog.svelte.ts`, `src/pages/akun/ui/LogoutDialog.svelte` | FR-004 |
| `AuthService.logout()` | `src/features/login/model/auth-service.ts` | FR-004 |
| `AuthService.handleSessionExpired()` | `src/features/login/model/auth-service.ts` | FR-006 |
| `SecureStorage.clearSession()` | `src/shared/lib/secure-storage.ts` (UC-02) | FR-004, FR-006 |
| `LoginPage.open()`, `openAfterSessionExpired()`, `showSessionExpired()` | `src/pages/masuk/model/navigation.ts`, `src/pages/masuk/ui/LoginPage.svelte` (UC-02) | FR-004, FR-006 |
| Tanpa tombol Keluar di Beranda Warga | `src/pages/beranda-warga/ui/CitizenHomePage.svelte` | FR-005 |

### Urutan panggilan (sama dengan `sequence-UC-11.puml`)

1. Tab Akun → `ProfileService.openAccount()` → `AccountPage.open()` → `loadProfile()` → `showLoading()` → `ApiClient.getCurrentUser()`.
2. Berhasil → `UserProfile.fromData()` → `showProfile()`; gagal → `showLoadFailed()` (+ Coba Lagi → `loadProfile()`); 401 → `AuthService.handleSessionExpired()`.
3. Keluar → `LogoutDialog.open()`; Ya → `AuthService.logout()` → `clearSession()` → `LoginPage.open()`; Tidak → `LogoutDialog.close()`.

## Komponen dipakai ulang

Semua komponen di atas dipakai apa adanya. `AppBar`, `BottomNav`, `Button`, dan pola Dialog dari `shared/ui` (design.md §7.8, §7.12).

## Temuan plan dan keputusan peneliti

- **P-1 (catatan, bukan perilaku):** beberapa komentar kode masih menyebut asal `UC-02` (mis. `UC-02 FR-014`). **Keputusan peneliti (2026-12-12):** komentar diperbarui ke UC-11, dengan asal lama ditulis sebagai "semula …". Hanya komentar; perilaku tidak berubah.

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.
