# Research · UC-11 Keluar dari aplikasi

Tidak ada *NEEDS CLARIFICATION* di Technical Context. Semua keputusan teknis sudah diambil pada iterasi UC-02 (design D-9 s.d. D-13) dan dipakai ulang.

## R-01 · Kode yang sudah ada dipakai apa adanya

- **Decision:** UC-11 tidak menulis kode baru; kode halaman Akun dan keluar akun dari iterasi UC-02 menjadi implementasi UC-11.
- **Rationale:** perilaku spec UC-11 sama persis dengan FR-012 – FR-014 spec 002 (clarify 2026-12-02) yang sudah diimplementasikan (T040–T054) dan lolos CDR revisi 2026-12-02. Pemisahan UC-11 adalah perubahan model, bukan perubahan perilaku.
- **Alternatives considered:** menulis ulang slice `pages/akun` khusus UC-11 (ditolak: menggandakan kode tanpa perubahan perilaku).

## R-02 · Profil diambil dari `GET /api/auth/me`

- **Decision:** tetap memakai `ApiClient.getCurrentUser()` (`GET /api/auth/me`) setiap halaman Akun dibuka.
- **Rationale:** FR-002 melarang profil disimpan di perangkat; endpoint ini sudah disepakati dengan tim web (UC-02 design D-12).
- **Alternatives considered:** memakai data balikan masuk (ditolak di UC-02: data bisa basi dan harus disimpan).

## R-03 · Keluar tanpa API

- **Decision:** keluar akun hanya menghapus sesi di perangkat (`AuthService.logout()` → `SecureStorage.clearSession()`), tanpa memanggil API.
- **Rationale:** keluar harus tetap berhasil tanpa jaringan (FR-003, SC-003); kontrak API tidak menyediakan endpoint keluar.
- **Alternatives considered:** memanggil endpoint *logout* server (tidak ada di kontrak tim web).
