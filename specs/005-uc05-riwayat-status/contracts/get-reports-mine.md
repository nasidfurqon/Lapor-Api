# Kontrak · `GET /reports/mine` (UC-05)

> Usulan aplikasi mobile, disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 4, design D-3, dan research R-06/R-07. **Belum final**; harus disepakati tim web. Bila kontrak final berbeda, hanya `shared/api/client.ts`, `shared/api/types.ts`, dan mock yang diubah.

## Permintaan

`GET {VITE_API_BASE_URL}/reports/mine` · `Authorization: Bearer <token>`

| Parameter | Wajib | Keterangan |
|---|---|---|
| `status` | tidak | Nilai `IncidentStatus`. Disediakan server (butir 4), tetapi **tidak dipakai** aplikasi UC-05: saringan dijalankan di aplikasi (R-06, P-4) |

## Respons

| Kode | Isi | Di aplikasi |
|---|---|---|
| `200` | `{ "data": [ ReportSummary, … ] }` (boleh kosong) | `ReportSummaryData[]` → `Report.fromSummary()` (langkah 2) |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)`; 2b tidak ditampilkan |
| lainnya (`403`, `5xx`, …) | — | `ApiError(status)` → 2b (Riwayat Laporan) atau bagian Laporan Terakhir disembunyikan (Beranda) |
| `200` tanpa `data` berupa larik | — | `ApiError(200)` → 2b (respons tak terduga) |
| tidak terhubung / lewat `REQUEST_TIMEOUT_MS` (15 s) | — | `NetworkError` → 2b |

`ReportSummary`:

| Field | Tipe | Wajib | → `ReportSummaryData` |
|---|---|---|---|
| `report_no` | string `LA-xxxx` | ya | `reportNumber` |
| `foto_url` | string URL (foto pertama) | ya | `photoUrl` |
| `waktu` | ISO 8601 dengan zona waktu | ya | `reportedAt` (waktu lapor = waktu foto) |
| `status` | nilai `IncidentStatus` = **status kejadian** (BR-09) | ya | `status` |
| `main_report_no` | string atau `null` | ya | `mainReportNumber` (`null` → `report_no` sendiri, pola UC-03) |

Item tanpa `report_no` atau dengan `status` tidak dikenal **dilewati**. Urutan dari server tidak diandalkan; aplikasi mengurutkan sendiri menurut waktu, terbaru di atas (T-02).

**Contoh:**
```json
{ "data": [
  { "report_no": "LA-0102", "foto_url": "https://…/LA-0102-1.jpg", "waktu": "2026-11-17T10:02:00+07:00", "status": "assigned", "main_report_no": "LA-0100" },
  { "report_no": "LA-0098", "foto_url": "https://…/LA-0098-1.jpg", "waktu": "2026-11-10T08:15:00+07:00", "status": "rejected", "main_report_no": null }
] }
```

**Butir untuk tim web:**
- `status` harus status **kejadian**, bukan status laporan (BR-09);
- `foto_url` foto pertama dibutuhkan untuk kartu (clarify T-14);
- hanya laporan milik pemilik token.

## Aturan mock (`VITE_API_MODE=mock`, `shared/api/mock/report-history.ts`)

Skenario dipilih lewat `localStorage["mock-riwayat"]` (R-07). Bila kosong atau tidak dikenal, berlaku `normal`.

| Nilai | Respons |
|---|---|
| `normal` | `200`: laporan yang dikirim lewat mock `POST /reports` di sesi ini **ditambah** data contoh: 7 laporan (satu per status), 2 laporan Ditolak tambahan (alasan berbeda), laporan ganda `LA-0102` → `LA-0100` (Petugas Ditugaskan), ganda yang Ditolak, dan ganda yang Pemadaman Selesai |
| `kosong` | `200` dengan `data: []` (2a bila tidak ada draf) |
| `gagal` | `500` (2b) |
| `lambat` | tidak menjawab sampai batas waktu (2b; juga untuk melihat kerangka kartu) |
| `401` | `401` (\*a) |
| `detail-gagal` | sama dengan `normal` (detail diatur di `get-report-detail.md`) |
| `tujuh-status` | `200`: tepat 7 laporan, satu per status, tanpa laporan ganda dan tanpa laporan sesi (US3-1) |
| `dua-tolak` | `200`: 2 `rejected` + 1 `received`, tanpa `closed` (US3-2, US3-3) |
| `tiga` | `200`: tepat 3 laporan (US1-1, US8-2) |
| `empat` | `200`: 4 laporan dengan waktu berbeda (US8-1) |
| `satu` | `200`: tepat 1 laporan (US1-6, US8-3) |

Data mock hanya di memori dan tanpa log.
