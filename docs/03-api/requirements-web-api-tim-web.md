# Requirement Aplikasi Web dan Layanan API Lapor Api (dari tim web, draft 1)

> Salinan acuan dari draft 1 tim web (Lalu Gilang Wirapati), 17 November 2026. Beberapa butir **sudah berbeda** dengan keputusan mobile v0.7 (lihat `docs/01-requirements/katalog-kebutuhan.md` Bagian 7), misalnya nama status, peran Operator Polsek → Admin Polsek, pengubah status, dan disposisi ke seluruh instansi.
> **[SEPAKATI]** = harus sama dengan aplikasi Android; **[SESUAIKAN]** = angka atau pilihan teknis yang belum ditetapkan.

Usulan nomor laporan: **`LA-2041`** **[SEPAKATI]**.

## A. Functional Requirement

### A.1 Akun dan Autentikasi
| Kode | Requirement |
|---|---|
| FR-01 | Pelapor mendaftar akun dengan nama, nomor HP, email, dan kata sandi. Ditolak bila nomor HP atau email sudah terdaftar. |
| FR-02 | Pengguna masuk dengan nomor HP atau email dan kata sandi, lalu diarahkan ke halaman sesuai perannya. |
| FR-03 | Sistem menolak akun Pelapor yang masuk ke aplikasi web, akun nonaktif, dan token kedaluwarsa. |
| FR-04 | Admin Polres mengelola akun Operator Polsek dan Petugas Instansi (Polsek atau Instansi wajib dipilih). |

### A.2 Penerimaan Laporan
| Kode | Requirement |
|---|---|
| FR-05 | Laporan berisi foto, koordinat GPS perangkat, akurasi, waktu lapor, dan keterangan opsional maks. 300 karakter, tanpa kategori. |
| FR-06 | Ditolak bila tanpa foto, berkas bukan gambar, atau keterangan > 300 karakter. |
| FR-07 | Lokasi harus di dalam Kabupaten Sekadau; di luar wilayah tidak disimpan dan diarahkan ke 110. |
| FR-08 | Koordinat EXIF dibandingkan dengan koordinat perangkat (Haversine); diberi tanda bila > 50 m. |
| FR-09 | Bila koordinat perangkat tidak ada, koordinat EXIF dipakai; ditolak bila keduanya tidak ada. **[SEPAKATI]** |
| FR-10 | Polsek wilayah ditentukan otomatis dari kecamatan. |
| FR-11 | Laporan ≤ 50 m dari laporan utama kejadian dengan tiket terbuka dikaitkan sebagai laporan ganda; tidak membuat kejadian baru dan statusnya mengikuti laporan utama. |
| FR-12 | Laporan bukan ganda disimpan dengan nomor unik dan status awal, membuat kejadian baru, dan mencatat riwayat pertama. |
| FR-13 | Kiriman ulang dengan nomor unik perangkat yang sama dikembalikan tanpa disimpan ulang. **[SEPAKATI]** |
| FR-14 | Notifikasi laporan baru dikirim bersamaan kepada Admin Polres dan Operator Polsek wilayah. |

### A.3 Pemantauan oleh Pelapor
| Kode | Requirement |
|---|---|
| FR-15 | Daftar laporan milik pelapor (disaring menurut status) dan detail (foto, lokasi, keterangan, status, riwayat bertanggal). |
| FR-16 | Notifikasi setiap status berubah; detail menyebut nama petugas tanpa posisi tim, alasan penolakan, dan laporan utama. |

### A.4 Daftar, Peta, dan Verifikasi
| Kode | Requirement |
|---|---|
| FR-17–FR-20 | Dasbor dan peta kejadian, laporan baru tanpa muat ulang, detail laporan, petunjuk titik panas NASA FIRMS. |
| FR-21 | Admin Polres memverifikasi laporan (juga laporan gandanya). |
| FR-22 | Admin Polres meminta cek lapangan ke Operator Polsek sebagai kegiatan. |
| FR-23 | Admin Polres menolak laporan dengan alasan baku; tiket ditutup; laporan tidak dihapus. |

### A.5 Penanganan
| Kode | Requirement |
|---|---|
| FR-24, FR-28 | Operator Polsek mencatat penyiagaan dan keberangkatan personel sebagai kegiatan. **[SEPAKATI]** |
| FR-25 | Admin Polres meneruskan laporan terverifikasi ke satu atau lebih instansi. |
| FR-26 | Penanda "belum direspons" bila belum ada instansi mengonfirmasi dalam 60 menit. |
| FR-27 | Petugas Instansi mengonfirmasi penugasan dan memulai penanganan. |
| FR-29 | Status hanya maju satu tahap; perubahan oleh akun tidak berwenang ditolak. |
| FR-30 | Petugas Instansi menyatakan penanganan selesai; tiket ditutup. |
| FR-31 | Setiap perubahan status dan kegiatan dicatat di riwayat. |

## B. Non-Functional Requirement
| Kode | Requirement |
|---|---|
| NFR-01 | Hak akses berdasarkan peran; setiap endpoint memeriksa token dan peran. |
| NFR-02 | Kata sandi disimpan sebagai hash, minimal 8 karakter. |
| NFR-03 | Nomor HP pelapor hanya ditampilkan kepada Admin Polres dan Operator Polsek. |
| NFR-04 | Komunikasi web, Android, dan API melalui HTTPS. |
| NFR-05 | JSON dan kode HTTP: 200/201, 401, 403, 409, 422. **[SEPAKATI]** |
| NFR-06 | Haversine dan cek batas kecamatan di API; jarak dibandingkan dengan 50 m sebelum dibulatkan. |
| NFR-07 | Stack: Bun + ElysiaJS, SvelteKit, PostgreSQL, Leaflet + OpenStreetMap. |
| NFR-08 | Teks antarmuka Indonesia; nama dalam kode Inggris. |
| NFR-09 | Laporan dan riwayat status tidak dihapus. |
| NFR-10, NFR-11 | Fallback bila NASA FIRMS tidak tersedia; peramban desktop terbaru. |
