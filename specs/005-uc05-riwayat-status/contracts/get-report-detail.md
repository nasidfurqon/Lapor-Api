# Kontrak · `GET /reports/{no}` (UC-05; dipakai ulang UC-10)

> Usulan aplikasi mobile, disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 5, design D-5 – D-7, dan research R-07/R-08. **Belum final**; harus disepakati tim web.

## Permintaan

`GET {VITE_API_BASE_URL}/reports/{no}` · `Authorization: Bearer <token>` · `{no}` = `report_no` (di-*encode* dengan `encodeURIComponent`)

## Respons

| Kode | Isi | Di aplikasi |
|---|---|---|
| `200` | `ReportDetail` | `ReportDetailData` → `Report.fromDetail()` (langkah 5) |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)`; 4a tidak ditampilkan |
| lainnya (`403`, `404`, `5xx`, …) | — | `ApiError(status)` → 4a |
| `200` tanpa `report_no`, dengan `status` tidak dikenal, atau tanpa `lat`/`lng` angka | — | `ApiError(200)` → 4a (respons tak terduga) |
| tidak terhubung / lewat 15 s | — | `NetworkError` → 4a |

`ReportDetail`:

| Field | Tipe | Wajib | → `ReportDetailData` |
|---|---|---|---|
| `report_no` | string | ya | `reportNumber` |
| `foto_urls` | string[] (≥ 1, urutan tampil) | ya | `photoUrls` ("1 / N", T-09) |
| `waktu` | ISO 8601 | ya | `reportedAt` |
| `lat`, `lng` | angka | ya | `latitude`, `longitude` |
| `akurasi` | angka (meter) | ya | `accuracyM` |
| `keterangan` | string (boleh kosong) | ya | `description` |
| `status` | nilai `IncidentStatus` (status kejadian) | ya | `status` |
| `main_report_no` | string atau `null` | ya | `mainReportNumber` (`null` → `report_no`) |
| `alasan_tolak` | kode alasan atau `null` | ya bila `status = rejected` | `rejectionReason` (tabel di bawah; kode tidak dikenal → `other`) |
| `catatan_admin` | string atau `null` | tidak | `adminNote` (`""` diperlakukan `null`, T-08) |
| `petugas_polres` | `{ "nama": string }` atau `null` | tidak | `policeOfficerName`; **tanpa** posisi atau kontak (BR-14) |
| `riwayat` | `[{ "status": IncidentStatus, "waktu": ISO 8601 }]`, terlama dahulu | ya (≥ 1) | `statusHistory: StatusHistoryData[]`; **tanpa** nama pengubah (T-07) |

**Kode alasan tolak → `RejectionReason`** (label BR-13 di `entities/incident/config/messages.ts`):

| Kode API (usulan) | `RejectionReason` | Label |
|---|---|---|
| `pembakaran_terkendali` | `wasteBurningOrControlled` | Pembakaran sampah atau terkendali |
| `lokasi_tidak_sesuai` | `locationMismatch` | Lokasi tidak sesuai |
| `foto_tidak_jelas` | `unclearOrNotFire` | Foto tidak jelas atau bukan kebakaran |
| `laporan_iseng` | `prank` | Laporan iseng |
| `lainnya` | `other` | Lainnya |

**Contoh (laporan ganda yang ditolak):**
```json
{ "report_no": "LA-0105", "foto_urls": ["https://…/1.jpg", "https://…/2.jpg"], "waktu": "2026-11-17T10:02:00+07:00",
  "lat": -0.0312, "lng": 110.9876, "akurasi": 8, "keterangan": "Asap tebal di belakang kebun",
  "status": "rejected", "main_report_no": "LA-0104", "alasan_tolak": "lainnya", "catatan_admin": null,
  "petugas_polres": null,
  "riwayat": [ { "status": "received", "waktu": "2026-11-17T10:02:00+07:00" },
               { "status": "rejected", "waktu": "2026-11-17T11:30:00+07:00" } ] }
```

**Butir untuk tim web:**
- kode `alasan_tolak` sesuai daftar baku BR-13 (D-7);
- `catatan_admin` sebaiknya wajib untuk `lainnya` di web admin (T-08);
- `riwayat` tanpa nama pengubah (T-07);
- `petugas_polres` hanya nama, tanpa posisi (BR-14);
- UC-10 akan memakai endpoint yang sama (`resolved_at`, butir 5).

## Aturan mock (`shared/api/mock/report-history.ts`)

| `localStorage["mock-riwayat"]` | Respons |
|---|---|
| `detail-gagal` | `500` untuk permintaan detail **pertama** per nomor, lalu `200` (uji 4a → Coba Lagi berhasil) |
| `401` | `401` |
| lainnya | `200` dari data contoh yang sama dengan daftar. Laporan hasil mock `POST /reports` di sesi ini memakai foto yang dikirim (URL objek), `riwayat` = [Diterima], dan tanpa petugas |
| nomor tidak dikenal | `404` (→ 4a) |

**Data contoh** mencakup:
- tujuh status;
- lima alasan tolak, termasuk "Laporan iseng" dan "Lainnya" tanpa catatan (US4-6, US4-7);
- laporan 1 foto dan 3 foto;
- keterangan kosong dan tepat 300 karakter;
- petugas "Bripka Andi" pada Petugas Ditugaskan sampai Ditutup;
- laporan Ditutup dengan riwayat enam tahap.
