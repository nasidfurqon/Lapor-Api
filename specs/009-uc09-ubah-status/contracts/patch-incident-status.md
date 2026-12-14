# Kontrak · `PATCH /incidents/{id}/status` (UC-09)

> Usulan aplikasi mobile, disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 9, design D-5/D-9, research R-01/R-06, dan clarify T-04 – T-06. **Belum final**; harus disepakati tim web. Bentuk balikan 200 sama dengan `GET /incidents/{id}` (`specs/008-uc08-tugas-petugas/contracts/get-incident-detail.md`).

## Permintaan

`PATCH {VITE_API_BASE_URL}/incidents/{id}/status` · `Authorization: Bearer <token>` · `Content-Type: application/json` · `{id}` = `incident_id` (di-*encode* `encodeURIComponent`).

```json
{ "status": "in_progress" }
```

| Field | Tipe | Nilai | Asal |
|---|---|---|---|
| `status` | string | `"in_progress"` (langkah 2) atau `"resolved"` (langkah 5) | `Incident.nextOfficerStatus()` |

Validasi transisi (BR-05) dan kewenangan (BR-06) dilakukan API (NFR-02); aplikasi hanya mengirim tahap berikutnya.

## Respons

| Kode | Isi | Di aplikasi (`IncidentDetailService.confirmStatusChange()`) |
|---|---|---|
| `200` | `IncidentDetail` sesudah perubahan (status baru, `riwayat` dengan entri baru bertanggal) | `IncidentDetailData` → `Incident.fromDetail()` → `presentDetail()` → `showStatusUpdated()` (langkah 3, 6–7) |
| `409` | — (status saat ini bukan tahap sebelumnya: mis. kiriman sebelumnya sudah tersimpan tetapi jawabannya hilang, atau status akhir) | `reloadDetail()` → `GET /incidents/{id}` → `showStatusChanged()`; gagal → `showLoadFailed()` (rincian kiriman ulang 2a/5a) |
| `403` | — (bukan Petugas Polres yang ditugaskan, atau penugasan dicabut) | `showNotAuthorized()` (pengaman 403) |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)`; tanpa pesan UC-09 |
| lainnya (`404`, `422`, `5xx`, …) | — | `ApiError(status)` → `showSendFailed()` (2a/5a; R-06) |
| `200` tidak memenuhi kontrak `IncidentDetail` | — | `ApiError(200)` → `showSendFailed()` |
| tidak terhubung / lewat 15 s | — | `NetworkError` → `showSendFailed()` (2a/5a) |

Efek samping di API (tidak terlihat aplikasi): pemberitahuan pelapor (langkah 3, UC-07) dan permintaan konfirmasi pelapor + hitung mundur 3 hari (langkah 6, UC-10, BR-16).

**Contoh (langkah 3, K-0105):**
```json
{ "incident_id": "K-0105", "main_report_no": "LA-0012", "status": "in_progress", "prioritas": "darurat",
  "foto_urls": ["https://…/1.jpg"], "waktu": "2026-11-17T10:02:00+07:00",
  "lat": 0.0412, "lng": 110.9874, "akurasi": 8, "keterangan": "Asap tebal",
  "riwayat": [ { "status": "received", "waktu": "2026-11-17T10:02:00+07:00" },
               { "status": "verified", "waktu": "2026-11-17T10:20:00+07:00" },
               { "status": "assigned", "waktu": "2026-11-17T10:30:00+07:00" },
               { "status": "in_progress", "waktu": "2026-12-02T14:05:00+07:00" } ],
  "penugasan_ditarik": false }
```

## Aturan mock (`shared/api/mock/assignments.ts`, research R-08)

| Kondisi | Respons |
|---|---|
| `localStorage["mock-ubah-status"]` kosong / `normal`; akun Petugas Polres; `K-xxxx` milik akun; transisi `assigned → in_progress` atau `in_progress → resolved` | `200` `IncidentDetail` dengan status baru dan entri riwayat baru (waktu sekarang). Status disimpan di memori (`statusOverride`) sehingga Daftar Tugas dan detail berikutnya ikut berubah |
| transisi lain (mis. status sudah berubah karena `statusOverride`) | `409` |
| bukan akun Petugas Polres, atau id bukan milik akun | `403` |
| `"409"` | status kejadian di memori dimajukan satu tahap dulu (seolah diubah pihak lain), lalu `409` |
| `"409-gagal"` | seperti `"409"`, dan `GET /incidents/{id}` berikutnya `500` sekali |
| `"403"` | `403` |
| `"gagal"` | `500` |
| `"batas-waktu"` | tidak menjawab sampai dibatalkan klien (→ `NetworkError`) |
| `"lambat"` | menunggu 5 s, lalu seperti `normal` (US6-6) |
| `"401"` | `401` |

**Butir untuk tim web:** balikan 200 = `IncidentDetail` (R-01); 403 vs 409 seperti tabel; apakah 422 mungkin (design P-2); P-09 (jumlah Petugas Polres per kejadian).
