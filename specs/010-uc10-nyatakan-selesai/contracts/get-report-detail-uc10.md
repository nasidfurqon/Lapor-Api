# Kontrak · `GET /reports/{no}` — perluasan UC-10

> Tambahan pada `specs/005-uc05-riwayat-status/contracts/get-report-detail.md` (kontrak dasar tetap berlaku). Disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 5, design D-3/D-6/D-7, research R-03/R-04, dan clarify T-01, T-05, jawaban ke-6. **Belum final**; harus disepakati tim web.

## Field tambahan pada `ReportDetail`

| Field | Tipe | Wajib | → `ReportDetailData` |
|---|---|---|---|
| `incident_id` | string | diharapkan untuk `status = resolved` | `incidentId` (tidak ada → `''`) |
| `konfirmasi_selesai` | boolean | diharapkan untuk `status = closed` | `hasCloseConfirmation = (konfirmasi_selesai !== false)` |

## Aturan yang dipakai UC-10 (longgar, FR-014; keputusan peneliti 2026-12-02)

- Batas konfirmasi = `waktu` entri `riwayat` berstatus `resolved` terakhir + 72 jam (research R-03). `resolved_at` (kebutuhan API no. 5) tidak dibaca terpisah; nilainya harus sama dengan `waktu` entri itu.
- `main_report_no` menentukan laporan utama vs laporan ganda (tombol hanya untuk laporan utama, clarify T-07).
- Data tidak lengkap **tidak** dianggap respons tak terduga:

| Kondisi | Di aplikasi |
|---|---|
| `status = resolved` tanpa `incident_id` | detail UC-05 tanpa bagian UC-10 (tanpa Kotak Info permintaan dan tombol) |
| `status = resolved` tanpa entri `resolved` di `riwayat` | idem |
| `status = closed` tanpa `konfirmasi_selesai` boolean | lencana "Ditutup" saja; Kotak Info ditutup otomatis hanya bila `konfirmasi_selesai: false` |

**Contoh (Pemadaman Selesai, laporan utama):**
```json
{ "report_no": "LA-0115", "incident_id": "K-LA-0115", "foto_urls": ["https://…/1.jpg"],
  "waktu": "2026-12-02T06:00:00+07:00", "lat": -0.0312, "lng": 110.9876, "akurasi": 8,
  "keterangan": "Api di ladang dekat sungai.", "status": "resolved", "main_report_no": null,
  "alasan_tolak": null, "catatan_admin": null, "petugas_polres": { "nama": "Bripka Andi" },
  "riwayat": [ { "status": "received", "waktu": "2026-12-02T06:00:00+07:00" },
               { "status": "verified", "waktu": "2026-12-02T06:20:00+07:00" },
               { "status": "assigned", "waktu": "2026-12-02T06:40:00+07:00" },
               { "status": "in_progress", "waktu": "2026-12-02T07:30:00+07:00" },
               { "status": "resolved", "waktu": "2026-12-02T10:02:00+07:00" } ] }
```
→ batas tampil "5 Des 2026 · 10.02 WIB".

**Contoh (Ditutup otomatis):** `"status": "closed", "konfirmasi_selesai": false`, riwayat diakhiri `{ "status": "closed", … }`.

## Aturan mock tambahan (`shared/api/mock/report-history.ts`)

- Semua data contoh mendapat `incident_id = "K-" + (main_report_no ?? report_no)` dan `konfirmasi_selesai` (Ditutup biasa: `true`; `LA-0118`: `false`), kecuali `LA-0122` (tanpa `incident_id`) dan `LA-0123` (tanpa `konfirmasi_selesai`) untuk uji FR-014.
- Kejadian di `closedIncidents` (lihat `post-incident-close.md`) tampil `closed` untuk setiap laporannya, dengan entri riwayat Ditutup dan `konfirmasi_selesai` sesuai cara penutupan.
- `failNextDetail` (skenario `409-gagal`, `muat-ulang-gagal`): `500` sekali, lalu normal.
- Skenario `mock-riwayat` UC-05 tetap berlaku tanpa perubahan.

**Butir untuk tim web:** `incident_id` dan `konfirmasi_selesai` pada detail laporan; `resolved_at` = waktu entri riwayat `resolved`.
