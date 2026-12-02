# Kontrak · `GET /assignments` (UC-08)

> Usulan aplikasi mobile, disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 7, design D-7/D-8, dan clarify T-01, T-02, T-06, T-07, T-13. **Belum final**; harus disepakati tim web.

## Permintaan

`GET {VITE_API_BASE_URL}/assignments` · `Authorization: Bearer <token>` · tanpa parameter (milik Petugas yang masuk).

## Respons

| Kode | Isi | Di aplikasi |
|---|---|---|
| `200` | `{ "data": AssignmentItem[] }` | `TaskData[]` → `TaskItem.fromData()` (langkah 2); larik kosong → 2a |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)`; 2b tidak ditampilkan |
| lainnya (`403`, `5xx`, …) | — | `ApiError(status)` → 2b |
| `200` tanpa larik `data` | — | `ApiError(200)` → 2b (respons tak terduga) |
| tidak terhubung / lewat 15 s | — | `NetworkError` → 2b |

`AssignmentItem` (satu entri per kejadian, T-13):

| Field | Tipe | Wajib | → `TaskData` |
|---|---|---|---|
| `incident_id` | string | ya | `incidentId` |
| `main_report_no` | string (`LA-xxxx`) | ya | `mainReportNumber` |
| `status` | nilai `IncidentStatus` | ya | `status` |
| `prioritas` | `"darurat"` \| `"tidak_darurat"` \| `null` | ya | `priority` (`null` → lencana tidak tampil, T-06) |
| `waktu_ditugaskan` | ISO 8601 | ya | `assignedAt` — waktu **paling awal** Petugas itu ditugaskan atau menerima disposisi (T-13) |

Item tanpa field wajib, dengan `status` tidak dikenal, atau `waktu_ditugaskan` tidak valid **dilewati**. `prioritas` tidak dikenal → `null`.

**Aturan isi (ditentukan API, NFR-02):**
- Petugas Polres: kejadian tempat ia ditugaskan Admin Polres (BR-11).
- Petugas Instansi: kejadian yang didisposisikan kepada seluruh Petugas Instansi (BR-11).
- Personel Polsek: juga kejadian darurat tempat ia ditugaskan Admin Polsek sebelum verifikasi (BR-10), termasuk yang kemudian ditarik (tampil berstatus `rejected`).
- Semua status, termasuk `resolved`, `closed`, `rejected` (T-07). Urutan respons bebas; aplikasi mengurutkan `waktu_ditugaskan` terbaru di atas (T-02).

**Contoh:**
```json
{ "data": [
  { "incident_id": "K-0100", "main_report_no": "LA-0102", "status": "in_progress", "prioritas": "darurat",
    "waktu_ditugaskan": "2026-11-17T10:02:00+07:00" },
  { "incident_id": "K-0104", "main_report_no": "LA-0031", "status": "assigned", "prioritas": null,
    "waktu_ditugaskan": "2026-11-18T07:30:00+07:00" } ] }
```

## Aturan mock (`shared/api/mock/assignments.ts`)

Peran dari token tiruan `mock-token-<hp>` (`mock/login.ts`).

| Kondisi | Respons |
|---|---|
| `081200000102` (Petugas Polres) | K-0100 `in_progress` Darurat, K-0106 `resolved` Tidak Darurat, K-0103 `closed`, K-0105 `assigned` (laporan utama + laporan ganda) — US1-1, US1-10, US1-13 |
| `081200000103` (Petugas Instansi, Damkar) | kejadian yang didisposisikan, termasuk K-0104 tanpa prioritas — US1-3, US1-7a, US1-14 |
| `081200000104` (personel Polsek) | K-0111 `received` Darurat (ditugaskan sebelum verifikasi), K-0112 `rejected` (ditarik), K-0113 penugasan 06.10 + disposisi 07.30 → satu entri 06.10 — US1-4, US1-11, US1-15, US6 |
| `localStorage["mock-tugas"] = "kosong"` | `200` `{ "data": [] }` (2a) |
| `localStorage["mock-tugas"] = "gagal"` | `500` (2b) |
| `localStorage["mock-tugas"] = "401"` | `401` (\*a) |

**Butir untuk tim web:** satu entri per kejadian; `waktu_ditugaskan` paling awal; kode `prioritas`; semua status termasuk penugasan yang ditarik; P-09 (jumlah Petugas Polres per kejadian) masih terbuka.
