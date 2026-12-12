# Catatan Robustness · UC-11 Keluar dari aplikasi

> **STATUS:** FIX (PDR-UC-11, 2026-12-12) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-11.md` v1.0)
> Objek dan hubungan dipindah dari `specs/002-uc02-masuk/robustness.puml` (bagian halaman Akun dan keluar akun, disetujui peneliti 2026-12-02; lihat `specs/002-uc02-masuk/robustness-notes.md` §6). Label panah diganti dengan nomor langkah UC-11.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| 1 | Pengguna menekan tab Akun di navigasi bawah | Warga, Petugas (actor), Layar Beranda Warga, Layar Daftar Tugas, *Tampilkan profil* | AW → BW → CPr; AP → BT → CPr |
| 2 | Aplikasi mengambil profil dari API | *Tampilkan profil*, Sesi (entity), API Lapor Api | CPr → ES (token); CPr → API |
| 3 | Aplikasi menampilkan nama, nomor HP, peran (+ alamat / instansi atau Polsek) | *Tampilkan profil*, Pengguna (entity), Layar Akun | CPr → EP; CPr → BA → AW/AP |
| 4 | Pengguna menekan Keluar | Warga, Petugas, Layar Akun, *Tampilkan konfirmasi keluar* | AW/AP → BA → CK1 |
| 5 | Aplikasi bertanya "Keluar dari akun?" | *Tampilkan konfirmasi keluar*, Dialog Keluar Akun | CK1 → BKA |
| 6 | Pengguna menekan Ya | Warga, Petugas, Dialog Keluar Akun, *Keluar akun* | AW/AP → BKA → CK2 |
| 7 | Aplikasi menghapus sesi dan membuka layar Masuk; draf tidak dihapus | *Keluar akun*, Sesi, Layar Masuk | CK2 → ES; CK2 → BM |
| 2a | Profil gagal dimuat: pesan + Coba Lagi; Keluar tetap dapat dipakai | *2a Tampilkan profil gagal dimuat*, Layar Akun | CPr → CPrF → BA; BA → CPr (Coba Lagi) |
| 3a | Pengguna menarik halaman Akun ke bawah: profil diminta lagi | Warga, Petugas, Layar Akun, *Tampilkan profil* | AW/AP → BA → CPr |
| 6a | Pengguna menekan Tidak: tetap di halaman Akun | Dialog Keluar Akun, *Tampilkan konfirmasi keluar*, Layar Akun | BKA → CK1 → BA |
| Sesi berakhir | API menjawab 401 saat profil diminta: hapus sesi, layar Masuk dengan pesan | *Tampilkan profil*, *Akhiri sesi dan buka layar Masuk*, Sesi, Layar Masuk | CPr → CXa → ES; CXa → BM |

**Ringkasan:** 11 dari 11 langkah terpetakan (7 alur utama, 4 alur alternatif).

**Catatan gambar:**
- Layar asal tab Akun digambar dengan boundary `Layar Beranda Warga` (S3) dan `Layar Daftar Tugas` (P1), karena tab ada di navigasi bawah kedua layar itu. Isi kedua layar bukan bagian UC-11.
- `Dialog Keluar Akun` (S3c) memakai nama yang sama dengan UC-04 dan UC-02 sebelumnya.
- `Draf Laporan` sengaja **tidak** dihubungkan ke `Keluar akun`, karena keluar akun tidak menghapus draf (UC-04 FR-004a).
- Data profil tidak disimpan: `Tampilkan profil` hanya membaca `Sesi` dan menampilkan `Pengguna`.
- **Calon kelas pengelola (§2.3 butir 9):** `Tampilkan profil` dan `2a Tampilkan profil gagal dimuat` menjadi satu layanan profil; `Keluar akun` dan `Akhiri sesi dan buka layar Masuk` memakai layanan sesi yang sama dengan UC-02. Sudah ada di kode (`ProfileService`, `AuthService`).

## 2. Usulan objek baru

Tidak ada. `Pengguna` dan `Sesi` sudah ada di `docs/01-requirements/domain-model.puml`.

## 3. Temuan

Tidak ada temuan perilaku. Semua perilaku sudah dijawab lewat clarify UC-02 sesi 2026-12-02 dan clarify UC-04 sesi 2026-11-30.

**Catatan untuk peneliti:**
- Teks UC-11 belum melalui *Requirements Review* (M1). Pertimbangkan konfirmasi singkat ke perwakilan Polres Sekadau, atau catat alasannya di Bab IV (perilaku sudah ada sebelumnya di UC-02).

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`).
- [x] Hanya empat simbol. Aturan hubungan §2.2 tidak dilanggar: actor → boundary; boundary → actor/control; control → boundary/control/entity; tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.
- [x] Setiap langkah alur utama dan alternatif terpetakan (10/10).
- [x] Nama boundary sesuai storyboard (Layar Akun = S12, Dialog Keluar Akun = S3c, Layar Masuk = S2); boundary sistem luar `API Lapor Api`; entity sesuai *domain model*.
- [x] Tidak ada perilaku di luar spec.md.

## 5. PERLU TINJAU ULANG · alternatif 3a tarik ke bawah (clarify 2026-12-12, setelah PDR) · DIPUTUSKAN 2026-12-12

- Asal: `/speckit-converge` F1 menemukan *PullToRefresh* di halaman Akun yang belum ada di spec. Peneliti memutuskan perilaku itu dicatat di spec (alternatif 3a, FR-009).
- Usulan diagram: `AW → BA`, `AP → BA`, dan `BA → CPr` berlabel `3a`. Tidak ada objek baru; matriks §2.2 tetap dipatuhi.
- Dampak hilir: `sequence-UC-11.puml` (blok `opt 3a`), label relasi `AccountPage → ProfileService` di `class-UC-11.puml`, `design-notes.md`, `plan.md`, `BBT-UC-11.md`. Kode tidak berubah.
- **Keputusan peneliti (2026-12-12):** disetujui dan diterapkan.
