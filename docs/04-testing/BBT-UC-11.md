# Black Box Testing · UC-11 Keluar dari aplikasi

> Kasus uji disusun agen pada 2026-12-12 dari skenario penerimaan `specs/011-uc11-keluar/spec.md` (satu baris = satu skenario US-x.n) dan `quickstart.md`.
> **Hasil:** peneliti menyatakan **lulus** pada 2026-12-12 ("sudah saya test dan berhasil"). Kolom *Hasil aktual* dan *Status* diisi agen berdasarkan pernyataan itu. Kolom identitas uji dan *Bukti* (tangkapan layar) dilengkapi peneliti.

- **Penguji:** peneliti · **Tanggal:** 2026-12-12 · **Perangkat / Android:** · **Build / komit:**
- **Lingkungan API:** mock / staging tim web · **Kondisi jaringan:** daring dan mode pesawat
- **Panduan menjalankan:** `specs/011-uc11-keluar/quickstart.md`

| Kode | Kriteria penerimaan (spec.md) | Teknik | Kondisi awal | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual | Bukti | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-11-01 | US1-1 (langkah 1–3) | EP | Warga sudah masuk | ketuk tab Akun | akun Warga `081200000101` | nama, nomor HP, peran "Warga", dan alamat tampil | sesuai | | Lulus |
| TC-11-02 | US1-2 (langkah 1–3) | EP | Petugas Polres sudah masuk | ketuk tab Akun di navigasi Petugas (Tugas, Notifikasi, Akun) | akun `081200000102` | nama, nomor HP, peran "Petugas Polres" tampil | sesuai | | Lulus |
| TC-11-03 | US1-3 (langkah 3) | EP | Petugas Instansi sudah masuk | buka tab Akun | akun `081200000103` (instansi) dan `081200000104` (personel Polsek) | peran "Petugas Instansi" dengan nama instansi; personel Polsek menampilkan nama Polsek | sesuai | | Lulus |
| TC-11-04 | US1-4 (langkah 2) | ST | halaman Akun pernah dibuka | ubah data profil di server/mock, lalu buka tab Akun lagi | — | data terbaru dari API yang tampil | sesuai | | Lulus |
| TC-11-14 | US1-5 (3a; FR-009) | ST | halaman Akun menampilkan profil; data profil di server/mock sudah diubah | tarik halaman Akun ke bawah | — | profil diminta lagi dan data terbaru tampil | sesuai | | Lulus |
| TC-11-05 | US2-1 (langkah 4–5) | EP | halaman Akun terbuka (profil tampil, lalu ulangi saat gagal dimuat) | tekan Keluar | — | dialog "Keluar dari akun?" dengan Ya dan Tidak | sesuai | | Lulus |
| TC-11-06 | US2-2 (langkah 6–7) | ST | Petugas Polres di dialog Keluar | tekan Ya, tutup lalu buka lagi aplikasi | — | layar Masuk tanpa pesan; setelah dibuka ulang tetap layar Masuk | sesuai | | Lulus |
| TC-11-07 | US2-3 (langkah 7; UC-04 FR-004a) | ST | Warga punya draf | keluar lewat halaman Akun, lalu masuk lagi dengan akun yang sama | akun Warga dengan 1 draf | draf masih ada | sesuai | | Lulus |
| TC-11-08 | US2-4 (FR-005) | EP | Warga di Beranda Warga | periksa Beranda | — | tidak ada tombol Keluar di Beranda | sesuai | | Lulus |
| TC-11-09 | US3-1 (2a) | EP | perangkat mode pesawat | buka tab Akun | — | "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi; tombol Keluar tampil | sesuai | | Lulus |
| TC-11-10 | US3-2 (2a) | ST | kondisi TC-11-09 | nyalakan jaringan, tekan Coba Lagi | — | profil tampil | sesuai | | Lulus |
| TC-11-11 | US3-3 (2a, langkah 4–7) | ST | kondisi TC-11-09 | tekan Keluar lalu Ya | — | layar Masuk tanpa pesan | sesuai | | Lulus |
| TC-11-12 | US3-4 (6a) | EP | dialog Keluar tampil | tekan Tidak | — | dialog tertutup; halaman Akun tetap; pengguna masih masuk | sesuai | | Lulus |
| TC-11-13 | US3-5 (sesi berakhir) | ST | token kedaluwarsa (mock `GET /api/auth/me` menjawab 401) | buka tab Akun | — | layar Masuk dengan "Sesi Anda telah berakhir. Silakan masuk kembali." | sesuai | | Lulus |

Teknik: EP = *equivalence partitioning*, BVA = *boundary value analysis*, DT = *decision table*, ST = *state transition*.

**Rekap:** lulus 14 / 14. **Kasus gagal:** ditangani lewat spec-anchored loop (catat nomor clarify atau perbaikan kode), lalu diuji ulang.
