# Kebutuhan API dari Sisi Mobile (draf untuk disepakati dengan tim web)

> Bukan kontrak final. Daftar ini menjelaskan data dan operasi yang dibutuhkan aplikasi mobile v0.7, agar tim web dapat menyusun kontrak resmi.
> Simpan kontrak final dari tim web di folder ini (misalnya `openapi.yaml`). Sebelum kontrak final ada, gunakan API tiruan (*mock*) yang mengikuti draf ini.
> Nama *endpoint* di bawah hanya contoh.

| No | Operasi | Contoh endpoint | Dipakai UC | Catatan |
|---|---|---|---|---|
| 1 | Daftar akun warga | `POST /auth/register` | UC-01 | nama, no_hp, alamat, kata_sandi; 409 jika HP terdaftar; 422 validasi |
| 2 | Masuk | `POST /auth/login` | UC-02 | balikan: token, peran (`warga`, `petugas_polres`, `petugas_instansi`, admin ditolak), **`user_id` (stabil per akun; UC-04 draf per akun, `specs/004-uc04-draf-laporan/contracts/post-auth-login-user-id.md`)**, nama, instansi |
| 3 | Kirim laporan | `POST /reports` (multipart) | UC-03, UC-04 | foto, lat, lng, akurasi, waktu, keterangan ≤300, `device_report_id`; balikan: nomor `LA-xxxx`, status, `is_duplicate`, `main_report_no`, atau 422 `out_of_area`. **`device_report_id` idempoten: ID yang sama dikirim ulang → 200 dengan isi laporan lama, bukan galat dan bukan laporan baru (UC-04 FR-13, `specs/004-uc04-draf-laporan/contracts/post-reports-resend.md`)** |
| 4 | Daftar laporan saya | `GET /reports/mine?status=` | UC-05 | status mengikuti kejadian |
| 5 | Detail laporan | `GET /reports/{no}` | UC-05, UC-10 | foto, keterangan, lokasi, status, petugas Polres, alasan tolak, laporan utama, riwayat bertanggal, `resolved_at` |
| 6 | Nyatakan selesai | `POST /incidents/{id}/close` | UC-10 | hanya pelapor; 409 jika sudah closed |
| 7 | Daftar tugas petugas | `GET /assignments` | UC-08 | kejadian yang ditugaskan atau didisposisikan; prioritas; status |
| 8 | Detail kejadian (petugas) | `GET /incidents/{id}` | UC-08 | tanpa data yang tidak perlu (NFR-09) |
| 9 | Ubah status | `PATCH /incidents/{id}/status` | UC-09 | `in_progress` atau `resolved`; hanya Petugas Polres yang ditugaskan; 403 / 409 |
| 10 | Daftar notifikasi | `GET /notifications` | UC-07 | |
| 11 | Daftarkan token push | `POST /devices` | UC-07 | token FCM perangkat (menunggu P-08) |

**Butir yang harus disepakati:** P-08 (FCM), P-09 (jumlah Petugas Polres per kejadian), P-11 (lupa sandi), P-13 (GPS gagal), P-14 (siapa yang boleh menutup laporan ganda), P-15 (laporan ganda pada kejadian Resolved), P-16 (label status), format nomor `LA-xxxx`, dan kode HTTP 200/201/401/403/409/422.
