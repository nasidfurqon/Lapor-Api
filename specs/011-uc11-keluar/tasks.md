---
description: "Daftar tugas UC-11 Keluar dari aplikasi (implementasi dari iterasi UC-02)"
---

# Tasks: UC-11 · Keluar dari aplikasi

**Input**: `specs/011-uc11-keluar/`:
- plan.md (FIX, CDR-UC-11), spec.md;
- research.md (R-01 – R-03), data-model.md, quickstart.md, contracts/get-auth-me.md;
- sequence-UC-11.puml, class-UC-11.puml, design-notes.md (FIX, CDR-UC-11).

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (pola UC-01 – UC-10). Gerbangnya adalah `npm run check`, `npm run lint`, dan Black Box Testing oleh peneliti di perangkat Android mengikuti `quickstart.md`.

**Organization**: per *user story* spec.md: US1 (P1) → US2 (P1) → US3 (P2).

**Catatan proses**:
- Iterasi UC-11 **tidak menulis kode baru** (research R-01). Semua perilaku sudah dibangun pada iterasi UC-02 (`specs/002-uc02-masuk/tasks.md` Phase 11, T040–T054). Tugas di bawah mencatat pemetaan itu dan sudah ditandai selesai setelah diperiksa terhadap spec UC-11.
- Satu-satunya perubahan di `src/` adalah komentar keterlacakan (plan P-1, keputusan peneliti 2026-12-12).

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

Tidak ada tugas. Tidak ada dependensi atau plugin baru.

## Phase 2: Foundational

- [X] T001 Pastikan `ApiClient.getCurrentUser()` (`GET /api/auth/me`) dan rute mock-nya tersedia di `src/shared/api/client.ts` dan `src/shared/api/mock/index.ts`, `src/shared/api/mock/login.ts`. *(sudah dari UC-02 T041, T042)*
- [X] T002 Pastikan entity `UserProfile` (`fromData`) ada di `src/entities/user/model/user-profile.ts`. *(sudah dari UC-02 T043)*

## Phase 3: User Story 1 · Melihat profil di halaman Akun (P1)

- [X] T003 [US1] Tab Akun di `src/shared/ui/BottomNav/BottomNav.svelte` untuk Warga (Beranda, Laporan, Notifikasi, Akun) dan Petugas (Tugas, Notifikasi, Akun), diteruskan dari halaman bernavigasi bawah (FR-001). *(sudah dari UC-02 T048, T049)*
- [X] T004 [US1] `ProfileService.openAccount()` dan `loadProfile()` di `src/features/view-profile/model/profile-service.ts` (FR-002). *(sudah dari UC-02 T044)*
- [X] T005 [US1] `AccountPage` menampilkan nama, nomor HP, peran, alamat (Warga), instansi/Polsek (Petugas Instansi) di `src/pages/akun/` dan rute `src/app/routes/akun/+page.svelte`; profil hanya di memori (FR-002). *(sudah dari UC-02 T045, T047, T050, T051)*

## Phase 4: User Story 2 · Keluar akun (P1)

- [X] T006 [US2] Tombol Keluar di halaman Akun membuka `LogoutDialog` ("Keluar dari akun?", Ya/Tidak) di `src/pages/akun/` (FR-004). *(sudah dari UC-02 T046, T047)*
- [X] T007 [US2] Ya → `AuthService.logout()` menghapus sesi lalu membuka layar Masuk tanpa pesan; draf tidak dihapus (FR-004, UC-04 FR-004a). *(sudah dari UC-04 dan UC-02 T046)*
- [X] T008 [US2] Beranda Warga tanpa tombol Keluar (FR-005). *(sudah dari UC-02 T052)*

## Phase 5: User Story 3 · Gagal dimuat, batal keluar, sesi berakhir (P2)

- [X] T009 [US3] Profil gagal dimuat → pesan "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi; Keluar tetap tampil (FR-003). *(sudah dari UC-02 T044, T047)*
- [X] T010 [US3] Tidak → dialog tertutup, tetap di halaman Akun (6a). *(sudah dari UC-02 T046)*
- [X] T011 [US3] 401 saat profil diminta → `AuthService.handleSessionExpired()` lewat handler 401 `ApiClient` (FR-006). *(sudah dari UC-02)*

## Phase 6: Polish

- [X] T012 [P] Perbarui komentar keterlacakan di `src/` dari UC-02 ke UC-11 (plan P-1): `features/view-profile`, `pages/akun`, `app/routes/akun`, `app/providers/profile.ts`, `entities/user/model/user-profile.ts`, `shared/ui/BottomNav`, `shared/api/client.ts`, `shared/api/mock/login.ts`, tab Akun di `pages/beranda-warga`, `pages/tugas`, `pages/riwayat`, `pages/notifikasi`, dan `features/login/model/auth-service.ts` (`logout()`). Hanya komentar.
- [ ] T013 Jalankan `npm run check` dan `npm run lint` di Windows (peneliti).
- [X] T014 Black Box Testing di perangkat Android mengikuti `quickstart.md` dan `docs/04-testing/BBT-UC-11.md` (peneliti): lulus 14 / 14, 2026-12-12.

## Phase 7: Convergence (`/speckit-converge`, 2026-12-12)

Hasil pemeriksaan kode terhadap spec UC-11: FR-001 – FR-008 dan US1–US3 **terpenuhi**; tidak ada temuan `missing`, `partial`, atau `contradicts`. Dua temuan kecil:

| ID | Jenis | Severity | Sumber | Bukti | Sisa pekerjaan |
|---|---|---|---|---|---|
| F1 | unrequested | LOW | spec UC-11 (Coba Lagi hanya di 2a) | `src/pages/akun/ui/AccountPage.svelte` memasang `PullToRefresh onRefresh={onRetry}`: menarik halaman ke bawah meminta ulang profil | Putuskan: catat di spec lewat clarify, atau hapus dari halaman Akun |
| F2 | unrequested | LOW | FR-002 (profil diminta setiap halaman dibuka) | `ProfileService.openAccount()` memanggil `loadProfile()`, dan rute `src/app/routes/akun/+page.svelte` juga memanggil `loadProfile()` saat dipasang, sehingga membuka tab Akun dari halaman lain mengirim dua permintaan profil | Putuskan: biarkan (hasil tampilan sama), atau hapus salah satu panggilan |

- [X] T015 [US1] F1: keputusan peneliti 2026-12-12 — perilaku dicatat di spec (clarify sesi 2026-12-12: alternatif 3a, FR-009, US1-5); robustness, sequence, class, design-notes, plan, dan BBT diperbarui. Kode tidak berubah.
- [X] T016 [US1] F2: keputusan peneliti 2026-12-12 — dibiarkan (temuan LOW diterima); spec tetap terpenuhi.
