# Black Box Testing · UC-01 Mendaftar akun warga

> **DRAF kasus uji** disusun agen pada 2026-12-01 dari skenario penerimaan `specs/001-uc01-daftar-akun/spec.md` (21 skenario → 21 kasus uji; satu baris = satu skenario US-x.n). Kolom kriteria, kondisi awal, langkah, dan hasil yang diharapkan disalin dari spec; teknik dan data uji adalah usulan agen dan boleh diubah peneliti.
> **Diisi peneliti:** identitas uji di bawah, kolom *Hasil aktual*, *Bukti*, *Status*, dan rekap. Agen tidak mengisi hasil uji.

- **Penguji:** peneliti · **Tanggal:** · **Perangkat / Android:** · **Build / komit:**
- **Lingkungan API:** mock / staging tim web · **Kondisi jaringan:**
- **Panduan menjalankan:** `specs/001-uc01-daftar-akun/quickstart.md`

| Kode | Kriteria penerimaan (spec.md) | Teknik | Kondisi awal | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual | Bukti | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-01-01 | US1-1 (langkah 1–2) | EP | layar Masuk terbuka | Warga memilih untuk mendaftar | — | layar Daftar Akun terbuka dengan isian nama, nomor HP, alamat, dan kata sandi |  |  |  |
| TC-01-02 | US1-2 (langkah 3–7, batas bawah yang sah) | BVA | keempat isian terisi, kata sandi tepat 8 karakter, dan nomor HP belum terdaftar | Warga menekan Daftar | 8 karakter | layar Masuk terbuka dan menampilkan "Akun berhasil dibuat. Silakan masuk." |  |  |  |
| TC-01-03 | US1-3 (di atas batas) | BVA | keempat isian terisi, kata sandi 9 karakter, dan nomor HP belum terdaftar | Warga menekan Daftar | 9 karakter | pendaftaran berhasil seperti skenario 2 (TC-01-02) |  |  |  |
| TC-01-04 | US1-4 (pascakondisi) | EP | pendaftaran berhasil | proses selesai | — | tidak ada permintaan kode OTP atau langkah verifikasi tambahan |  |  |  |
| TC-01-05 | US2-1 (4a) | EP | isian nama kosong dan isian lain sah | Warga menekan Daftar | — | isian nama ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim |  |  |  |
| TC-01-06 | US2-2 (4a) | EP | isian nomor HP kosong dan isian lain sah | Warga menekan Daftar | — | isian nomor HP ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim |  |  |  |
| TC-01-07 | US2-3 (4a) | EP | isian alamat kosong dan isian lain sah | Warga menekan Daftar | — | isian alamat ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim |  |  |  |
| TC-01-08 | US2-4 (4a) | EP | isian kata sandi kosong dan isian lain sah | Warga menekan Daftar | — | isian kata sandi ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim |  |  |  |
| TC-01-09 | US2-5 (4a, tepat di bawah batas) | BVA | kata sandi 7 karakter dan isian lain sah | Warga menekan Daftar | 7 karakter | isian kata sandi ditandai dengan pesan "Kata sandi minimal 8 karakter" dan data tidak dikirim |  |  |  |
| TC-01-10 | US2-6 (4a, nilai terkecil yang tidak kosong) | BVA | kata sandi 1 karakter dan isian lain sah | Warga menekan Daftar | 1 karakter | isian kata sandi ditandai dengan pesan "Kata sandi minimal 8 karakter" dan data tidak dikirim |  |  |  |
| TC-01-11 | US2-7 (4a, isian berisi spasi saja) | EP | isian nama hanya berisi spasi dan isian lain sah | Warga menekan Daftar | — | isian nama ditandai dengan pesan "Isian ini wajib diisi" dan data tidak dikirim. Hal yang sama berlaku untuk nomor HP dan alamat |  |  |  |
| TC-01-12 | US2-8 (langkah 4, spasi dihitung) | BVA | kata sandi 8 karakter yang mengandung spasi (misalnya "abc d123") dan isian lain sah | Warga menekan Daftar | abc d123; 8 karakter | kata sandi lolos pemeriksaan panjang |  |  |  |
| TC-01-13 | US2-9 (langkah 4, batas dengan spasi) | BVA | kata sandi 7 karakter ditambah satu spasi di akhir (8 karakter) dan isian lain sah | Warga menekan Daftar | 7 karakter; 8 karakter | kata sandi lolos pemeriksaan panjang karena spasi tidak dipangkas |  |  |  |
| TC-01-14 | US2-10 (4a, beberapa isian salah sekaligus) | EP | keempat isian kosong | Warga menekan Daftar | — | keempat isian ditandai, masing-masing dengan pesan "Isian ini wajib diisi", dan data tidak dikirim |  |  |  |
| TC-01-15 | US3-1 (6a) | DT | nomor HP yang diisi sudah dipakai akun lain dan isian lain sah | Warga menekan Daftar | — | aplikasi menampilkan pesan "Nomor HP sudah terdaftar" pada isian nomor HP; nama, nomor HP, dan alamat tetap ada, sedangkan isian kata sandi kosong |  |  |  |
| TC-01-16 | US3-2 (6b) | EP | isian lolos pemeriksaan aplikasi tetapi API menolak dengan 422 yang menyebut isian tertentu | Warga menekan Daftar | — | pesan dari API tampil pada isian itu dan semua isian tetap di layar |  |  |  |
| TC-01-17 | US3-3 (6b) | EP | API menolak dengan 422 tanpa menyebut isian | Warga menekan Daftar | — | pesan dari API tampil sebagai pesan umum di layar dan semua isian tetap di layar |  |  |  |
| TC-01-18 | US3-5 (6b, tanpa pesan API) | EP | API menolak dengan 422 tanpa menyebut isian yang dikenal dan tanpa pesan | Warga menekan Daftar | — | aplikasi menampilkan pesan umum "Pendaftaran gagal, coba lagi" dan semua isian tetap di layar |  |  |  |
| TC-01-19 | US3-4 (6c) | EP | API mengalami galat server | Warga menekan Daftar | — | aplikasi menampilkan "Pendaftaran gagal, coba lagi" dan semua isian tetap di layar |  |  |  |
| TC-01-20 | US4-1 (5a, diperiksa sebelum mengirim) | EP | keempat isian sah dan perangkat tanpa jaringan | Warga menekan Daftar | — | aplikasi tidak mengirim data, menampilkan "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.", dan nama, nomor HP, alamat, serta kata sandi yang diketik tetap ada di isiannya |  |  |  |
| TC-01-21 | US4-2 (5a, kegagalan saat mengirim) | BVA | keempat isian sah dan perangkat terhubung ke jaringan tetapi API tidak dapat dijangkau (misalnya sinyal ada tanpa akses data) | Warga menekan Daftar | — | setelah pengiriman gagal atau batas waktu habis, aplikasi menampilkan pesan yang sama dan semua isian tetap ada |  |  |  |

Teknik: EP = *equivalence partitioning*, BVA = *boundary value analysis*, DT = *decision table*, ST = *state transition*.

**Rekap:** lulus x / 21. **Kasus gagal:** ditangani lewat spec-anchored loop (catat nomor clarify atau perbaikan kode), lalu diuji ulang.
