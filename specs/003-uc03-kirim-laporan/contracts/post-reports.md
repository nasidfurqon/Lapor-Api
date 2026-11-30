# Kontrak · `POST /reports` (UC-03; dipakai ulang UC-04)

> Usulan aplikasi mobile, disusun dari `docs/03-api/kebutuhan-api-mobile.md` butir 3 dan design D-2, D-3, D-4. **Belum final**; harus disepakati tim web. Bila kontrak final berbeda, hanya `shared/api/client.ts`, `shared/api/types.ts`, dan mock yang diubah.

## Permintaan

`POST {VITE_API_BASE_URL}/reports` · `Authorization: Bearer <token>` · `Content-Type: multipart/form-data`

| Isian | Tipe | Keterangan |
|---|---|---|
| `foto` | berkas `image/jpeg` (`report.jpg`) | sudah diperkecil, EXIF asli (termasuk GPS bila ada) disalin ulang (R-04) |
| `lat` | angka desimal (string) | lintang perangkat |
| `lng` | angka desimal (string) | bujur perangkat |
| `akurasi` | angka (meter) | akurasi GPS perangkat, apa adanya |
| `waktu` | ISO 8601 dengan zona waktu | waktu foto diambil |
| `keterangan` | string | boleh kosong; ≤ 300 karakter dihitung per *code point*, tanpa *trim* (D-4) |
| `device_report_id` | UUID | nomor unik perangkat; kiriman ulang memakai nilai sama (FR-13) |

## Respons

| Kode | Isi | Di aplikasi |
|---|---|---|
| `201` (atau `200` untuk kiriman ulang, UC-04) | `{ "report_no": "LA-0042", "status": "received", "is_duplicate": false, "main_report_no": null }` | `ReportResult` → `sent` (langkah 9) |
| `201` laporan ganda | `{ "report_no": "LA-0043", "status": "verified", "is_duplicate": true, "main_report_no": "LA-0042" }`; `status` = status kejadian yang diikuti | `ReportResult` → `duplicate` (8b) |
| `422` di luar wilayah | `{ "code": "out_of_area", "message": "…" }` | `OutOfAreaError` → `outOfArea` (8a) |
| `422` validasi | `{ "message": "…", "errors": { "foto": ["…"] } }` | `ApiError(422)` → `failed` (8c) |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)` → `sessionExpired` |
| `403` | — | `ApiError(403)` → `failed` (8c). Hanya mungkin bila akun bukan Warga; tombol LAPOR sudah tersembunyi bagi peran lain (constitution: 403 → sembunyikan tindakan; analyze K1) |
| lainnya (`5xx`, dll.) | — | `ApiError(status)` → `failed` (8c) |
| `2xx` tanpa `report_no` atau dengan `status` tidak dikenal | — | `ApiError(status)` → `failed` (8c, respons tak terduga) |
| tidak terhubung / lewat 60 detik | — | `NetworkError` → `offline` (7a) |

**Butir untuk tim web:** `code: "out_of_area"` (D-2); `report_no` Warga sendiri pada laporan ganda (D-3); `status` = nilai `IncidentStatus`; cara menghitung 300 karakter (D-4); `device_report_id` idempoten (FR-13); P-15.

## Aturan mock (`VITE_API_MODE=mock`, `shared/api/mock/report.ts`)

Diperiksa berurutan:

| Kondisi | Respons |
|---|---|
| keterangan diawali `#401` | `401` |
| keterangan diawali `#500` | `500` |
| keterangan diawali `#422` | `422` validasi `{ errors: { foto: ["Berkas bukan gambar."] } }` |
| keterangan diawali `#lambat` | tidak menjawab sampai batas waktu (→ 7a) |
| `device_report_id` pernah dikirim | `200` dengan isi yang sama seperti kiriman pertama (tidak disimpan ulang) |
| lokasi di luar kotak lat −0,60…0,45 / lng 110,55…111,45 | `422 { code: "out_of_area" }` |
| ≤ 50 m (Haversine) dari laporan utama mock | `201` ganda; `status` = status kejadian itu |
| lainnya | `201` laporan baru `LA-` + 4 digit berurutan (mulai `LA-0001`), `status: received`; bila keterangan diawali `#verified`, kejadian disimpan berstatus `verified` |

Data mock hanya di memori dan hilang saat aplikasi dimuat ulang. Untuk uji 50 m di Android, kirim dua laporan dari titik yang sama (jarak 0 m), atau pakai mode `live` dengan data uji tim web.
