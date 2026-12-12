# Kontrak · `GET /api/auth/me` (dipakai UC-11)

Sama dengan kontrak yang dipakai UC-02 revisi (design D-12); tidak ada perubahan.

- **Permintaan:** `GET /api/auth/me` dengan header token sesi.
- **200:** data pengguna yang sedang masuk → `UserProfileData` (`name`, `phoneNumber`, `role`, `address`, `unitName`). Tanpa pengguna, nama kosong, atau peran bukan Warga/Petugas → diperlakukan sebagai respons tak terduga (2a).
- **401:** sesi berakhir → handler sesi berakhir (`AuthService.handleSessionExpired()`).
- **Galat lain, batas waktu, atau tanpa jaringan:** 2a (profil gagal dimuat).
