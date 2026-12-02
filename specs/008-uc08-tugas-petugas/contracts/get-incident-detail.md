# Kontrak · `GET /incidents/{id}` (UC-08)

> Usulan aplikasi mobile, disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 8, design D-4/D-8, dan clarify T-06, T-08, T-09, T-11. **Belum final**; harus disepakati tim web. UC-09 akan memakai endpoint yang sama.

## Permintaan

`GET {VITE_API_BASE_URL}/incidents/{id}` · `Authorization: Bearer <token>` · `{id}` = `incident_id` (di-*encode* `encodeURIComponent`).

## Respons

| Kode | Isi | Di aplikasi |
|---|---|---|
| `200` | `IncidentDetail` | `IncidentDetailData` → `Incident.fromDetail()` (langkah 4) |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)`; 4d tidak ditampilkan |
| lainnya (`403`, `404`, `5xx`, …) | — | `ApiError(status)` → 4d |
| `200` tidak memenuhi kontrak (tanpa `incident_id`, `status` tidak dikenal, `lat`/`lng` bukan angka, `foto_urls` kosong, `riwayat` kosong) | — | `ApiError(200)` → 4d |
| tidak terhubung / lewat 15 s | — | `NetworkError` → 4d |

`IncidentDetail` — data **laporan utama** saja (T-09):

| Field | Tipe | Wajib | → `IncidentDetailData` |
|---|---|---|---|
| `incident_id` | string | ya | `id` |
| `main_report_no` | string | ya | `mainReportNumber` |
| `status` | nilai `IncidentStatus` | ya | `status` |
| `prioritas` | `"darurat"` \| `"tidak_darurat"` \| `null` | ya | `priority` (`null` → tanpa lencana, T-06) |
| `foto_urls` | string[] (≥ 1, urutan tampil) | ya | `photoUrls` ("1 / N") |
| `waktu` | ISO 8601 (waktu lapor laporan utama) | ya | `reportedAt` |
| `lat`, `lng` | angka (lintang boleh negatif) | ya | `latitude`, `longitude` |
| `akurasi` | angka (meter) | ya | `accuracyM` (tidak ada → `0`) |
| `keterangan` | string (boleh kosong, ≤ 300) | ya | `description` |
| `riwayat` | `[{ "status", "waktu" }]`, terlama dahulu, tanpa nama pengubah | ya (≥ 1) | `statusHistory` (T-11) |
| `penugasan_ditarik` | boolean | ya | `assignmentWithdrawn` — `true` hanya bila penugasan **Petugas yang meminta** ditarik (BR-10, T-08, D-4) |

**Tidak dikirim:** nomor HP atau identitas pelapor (NFR-09), posisi petugas, data laporan ganda.

**Contoh (personel Polsek, penugasan ditarik):**
```json
{ "incident_id": "K-0112", "main_report_no": "LA-0044", "status": "rejected", "prioritas": "darurat",
  "foto_urls": ["https://…/1.jpg"], "waktu": "2026-11-19T08:15:00+07:00",
  "lat": -0.1205, "lng": 110.8501, "akurasi": 12, "keterangan": "",
  "riwayat": [ { "status": "received", "waktu": "2026-11-19T08:15:00+07:00" },
               { "status": "rejected", "waktu": "2026-11-19T09:40:00+07:00" } ],
  "penugasan_ditarik": true }
```

## Aturan mock (`shared/api/mock/assignments.ts`)

| Kondisi | Respons |
|---|---|
| `incident_id` dari daftar mock akun itu | `200` sesuai data contoh: K-0100 3 foto + keterangan 300 karakter; K-0103 riwayat penuh sampai `closed`; K-0105 laporan utama LA-0012 + laporan ganda (hanya laporan utama dikirim); K-0111 riwayat 1 entri; K-0112 `penugasan_ditarik: true`, lintang negatif −0,1205; K-0104 `prioritas: null`, keterangan kosong |
| `localStorage["mock-tugas"] = "detail-gagal"` | `500` untuk permintaan detail **pertama** per id, lalu `200` (4d → Coba Lagi) |
| `localStorage["mock-tugas"] = "401"` | `401` |
| id tidak dikenal atau bukan milik akun | `404` (→ 4d) |

**Butir untuk tim web:** data laporan utama saja; `penugasan_ditarik` per Petugas yang meminta; `prioritas` boleh `null`; tanpa nomor HP pelapor; riwayat tanpa nama pengubah.
