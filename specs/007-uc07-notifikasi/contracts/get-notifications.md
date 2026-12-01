# Kontrak · `GET /notifications` (UC-07)

> Usulan aplikasi mobile dari `docs/03-api/kebutuhan-api-mobile.md` butir 10, design D-8/D-9, dan research R-07. **Belum final**; harus disepakati tim web. Bila kontrak final berbeda, hanya `shared/api/client.ts`, `shared/api/types.ts`, dan mock yang diubah.

## Permintaan

`GET {VITE_API_BASE_URL}/notifications` · `Authorization: Bearer <token>` · tanpa parameter.

## Respons

| Kode | Isi | Di aplikasi |
|---|---|---|
| `200` | `{ "data": [ NotificationItem, … ] }` (boleh kosong) | `NotificationData[]` → `Notification.fromData()`; kosong → 2a |
| `401` | — | *handler* \*a UC-02, lalu `ApiError(401)`; 2b tidak ditampilkan |
| lainnya (`403`, `5xx`, …) | — | `ApiError(status)` → 2b |
| `200` tanpa `data` berupa larik | — | `ApiError(200)` → 2b (respons tak terduga) |
| tidak terhubung / lewat `REQUEST_TIMEOUT_MS` (15 s) | — | `NetworkError` → 2b |

`NotificationItem` (bentuknya sama dengan `data` muatan push, `push-payload.md`):

| Field | Tipe | Wajib | → `NotificationData` |
|---|---|---|---|
| `id` | string | ya | `id` |
| `judul` | string | ya | `title` (ditampilkan apa adanya, T-01) |
| `isi` | string | ya | `body` (ditampilkan apa adanya, T-01) |
| `waktu` | ISO 8601 dengan zona waktu | ya | `sentAt` (urutan terbaru di atas; format `17 Nov 2026 · 10.02 WIB`) |
| `jenis` | `status_berubah` · `penugasan_polres` · `disposisi` · `penugasan_polsek` · `penarikan` | ya | `eventType` (R-07) |
| `incident_id` | string | ya | `incidentId` |
| `report_no` | string `LA-xxxx` atau `null` | ya | `reportNumber`; wajib berisi untuk Warga (nomor laporan **terbaru** milik Warga pada kejadian itu, T-10); `null` untuk Petugas |
| `recipient_id` | string (= `user_id` balikan `POST /auth/login`) | ya | `recipientId` (3a, T-11) |

Item dengan field wajib kosong atau `jenis` tidak dikenal **dilewati**. Urutan dari server tidak diandalkan; aplikasi mengurutkan sendiri (FR-003a).

**Contoh (Warga):**
```json
{ "data": [
  { "id": "n-31", "judul": "Status laporan berubah", "isi": "Laporan LA-0102 kini Terverifikasi.", "waktu": "2026-11-17T10:02:00+07:00", "jenis": "status_berubah", "incident_id": "K-12", "report_no": "LA-0102", "recipient_id": "u-7" }
] }
```

**Butir untuk tim web:**
- hanya notifikasi milik pemilik token;
- notifikasi disimpan di server (aplikasi tidak menyimpan salinan, T-02);
- cakupan peristiwa sesuai spec: Warga setiap perubahan setelah Diterima, satu notifikasi per Warga per perubahan (T-10); penerima 1c (T-09);
- tanpa tanda dibaca (T-04).

## Aturan mock (`VITE_API_MODE=mock`, `shared/api/mock/notifications.ts`)

Skenario dipilih lewat `localStorage["mock-notifikasi"]`: `normal` (bawaan; 3 notifikasi sesuai peran sesi tiruan, termasuk satu `penarikan` untuk Petugas Instansi), `kosong` (→ 2a), `galat` (`500` → 2b), `lambat` (lewat batas waktu → 2b), `401` (→ \*a).
