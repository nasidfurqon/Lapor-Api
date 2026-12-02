# Kontrak · `POST /incidents/{id}/close` (UC-10)

> Usulan aplikasi mobile, disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 6, design D-5/D-11, research R-05, dan clarify T-02, T-06, T-07. **Belum final**; harus disepakati tim web.

## Permintaan

`POST {VITE_API_BASE_URL}/incidents/{id}/close` · `Authorization: Bearer <token>` · tanpa badan · `{id}` = `incident_id` dari `GET /reports/{no}` (`ReportDetailData.incidentId`, di-*encode* `encodeURIComponent`).

Validasi di API (NFR-02): kejadian berstatus `resolved`; akun adalah **pelapor laporan utama** kejadian (clarify T-07). API mencatat Konfirmasi Selesai dan mengubah status menjadi `closed` dengan entri riwayat Ditutup bertanggal.

## Respons

| Kode | Isi | Di aplikasi (`ReportHistoryService.confirmClose()`) |
|---|---|---|
| `200` / `204` | diabaikan (juga bila Warga sudah menekan Batal selama mengirim; hasil tetap ditampilkan) | `closeDialog.close()` → `reloadDetail()` → berhasil: `showClosed()` (langkah 7); gagal: `showLoadFailed()` tanpa Kotak Info Sukses (DT-1) |
| `409` | — (kejadian sudah `closed`, termasuk ditutup otomatis) | `closeDialog.close()` → `reloadDetail()` → berhasil: `showAlreadyClosed()`; gagal: `showLoadFailed()` (6a) |
| `403` | — (bukan pelapor laporan utama) | `closeDialog.close()` → `showNotAuthorized()` (6c) |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)` → `closeDialog.close()`; tanpa pesan UC-10 |
| lainnya (`404`, `422`, `5xx`, …) | — | `ApiError(status)` → `closeDialog.close()` → `showCloseFailed()` (6b; R-05) |
| tidak terhubung / lewat 15 s | — | `NetworkError` → `closeDialog.close()` → `showCloseFailed()` (6b) |

Efek samping di API (tidak terlihat aplikasi): laporan ganda pada kejadian yang sama ikut berstatus Ditutup (BR-09); penutupan otomatis 3 hari tidak lagi berlaku.

## Aturan mock (`shared/api/mock/report-history.ts`, research R-12)

Setiap permintaan menambah `localStorage["mock-selesai-hitung"]` satu.

| `localStorage["mock-selesai"]` | Respons |
|---|---|
| kosong / `normal`; kejadian `resolved` | `200`; kejadian dicatat `closed` dengan Konfirmasi Selesai (memori), riwayat + Ditutup (waktu sekarang) |
| kosong / `normal`; kejadian sudah `closed` (mis. ditutup lewat mock sebelumnya) | `409` |
| `409` | kejadian dicatat ditutup **otomatis** dulu (tanpa Konfirmasi Selesai), lalu `409` |
| `409-gagal` | seperti `409`, dan `GET /reports/{no}` berikutnya `500` sekali |
| `muat-ulang-gagal` | seperti `normal`, dan `GET /reports/{no}` berikutnya `500` sekali (DT-1) |
| `403` | `403` |
| `gagal` | `500` |
| `batas-waktu` | tidak menjawab sampai dibatalkan klien (→ `NetworkError`) |
| `lambat` | menunggu 5 s, lalu seperti `normal` (US8-5) |
| `401` | `401` |
| `incident_id` tidak dikenal | `404` |

**Butir untuk tim web:** hanya pelapor **laporan utama** (403 untuk pelapor laporan ganda dan akun lain); 409 bila sudah `closed`; apakah 422 mungkin (diperlakukan seperti 6b); balikan tidak dipakai aplikasi.
