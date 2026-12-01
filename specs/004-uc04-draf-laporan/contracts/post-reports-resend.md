# Kontrak · `POST /reports` untuk kirim ulang draf (UC-04)

> Kontrak utama: `specs/003-uc03-kirim-laporan/contracts/post-reports.md`. Bentuk permintaan dan respons **tidak berubah**. Berkas ini hanya mencatat aturan yang diandalkan UC-04.

## Aturan yang diandalkan

| Aturan | Asal | Dipakai di UC-04 |
|---|---|---|
| Kiriman ulang memakai `device_report_id` yang **sama** dengan kiriman awal | FR-13, `ReportDraft.deviceReportId` → `Report.restore()` | langkah 5 |
| Bila `device_report_id` sudah pernah tersimpan, API **mengembalikan laporan lama** (200, isi sama: `report_no`, `status`, `is_duplicate`, `main_report_no`), bukan galat dan bukan laporan baru | FR-13, langkah 6 | langkah 6–7, US4 |
| 422 `code: "out_of_area"` | UC-03 8a | 6a → draf dihapus |
| `is_duplicate: true` | UC-03 8b | 6a → draf dihapus |
| 422 lain, 5xx, respons tak terduga | UC-03 8c | 6b → draf tetap |
| 401 | UC-02 \*a | \*a → draf tetap |
| Gagal terhubung / batas waktu 60 dtk | UC-03 7a | 5a → draf tetap |

## Tambahan mock (`shared/api/mock/report.ts`, R-13)

| Keterangan diawali | Respons mock |
|---|---|
| `#hilang` | laporan **disimpan** (dan dicatat per `device_report_id`), tetapi jawaban tidak pernah dikirim → batas waktu → draf. Kiriman ulang dengan `device_report_id` sama → `200` isi lama (pengecekan ID dilakukan **sebelum** kata kunci). |
| `#gagal-sekali` | kiriman **pertama** per `device_report_id` → `500` (6b); kiriman berikutnya dengan ID sama diproses normal (uji US6b-3). |

Kata kunci UC-03 (`#401`, `#500`, `#422`, `#lambat`, `#verified`) tetap berlaku dan dapat dipakai untuk uji 6b, \*a, dan 5a pada kirim ulang. Catatan: `#lambat` tidak menyimpan laporan, sedangkan `#hilang` menyimpan.

**Butir untuk tim web:** idempotensi `device_report_id` di atas (katalog Bagian 7 butir 10).
