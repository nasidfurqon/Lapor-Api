# Data Model · UC-11 Keluar dari aplikasi

UC-11 tidak menambah atau mengubah data. Konsep yang dipakai sudah ada di *domain model* dan kode.

| Konsep (domain) | Kelas (kode) | Isi yang dipakai UC-11 | Aturan |
|---|---|---|---|
| Pengguna | `UserProfile` (dari `UserProfileData`) | `name`, `phoneNumber`, `role`, `address` (Warga), `unitName` (instansi atau Polsek) | Hanya ditampilkan; tidak disimpan di perangkat (FR-002) |
| Sesi | `Session` (disimpan sebagai `SessionData` di penyimpanan aman) | token, peran, `userId` | Dihapus saat Ya ditekan (FR-004) atau saat API menjawab 401 (FR-006) |
| Draf Laporan | `ReportDraft` (UC-04) | — | Tidak disentuh saat keluar (UC-04 FR-004a) |

**Transisi:** Sesi tersimpan → (Ya di dialog Keluar, atau 401) → tidak ada sesi. Tidak ada transisi status laporan.
