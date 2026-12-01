# Kontrak · `POST /devices` (UC-07)

> Usulan aplikasi mobile dari `docs/03-api/kebutuhan-api-mobile.md` butir 11, clarify T-06, dan research R-05. **Belum final** (menunggu P-08).

## Permintaan

`POST {VITE_API_BASE_URL}/devices` · `Authorization: Bearer <token>` · `Content-Type: application/json`

```json
{ "token": "<token perangkat dari layanan push>", "platform": "android" }
```

Dikirim setiap pengguna berhasil masuk dan setiap aplikasi dibuka dengan sesi tersimpan, apa pun status izin notifikasi (FR-001a).

## Respons

| Kode | Di aplikasi |
|---|---|
| `200` / `201` / `204` | selesai, tanpa tampilan |
| `401` | *handler* \*a UC-02 |
| lainnya, tidak terhubung, lewat `REQUEST_TIMEOUT_MS` | diam, tanpa pesan; dicoba lagi pada masuk/pembukaan berikutnya (FR-001a) |

**Butir untuk tim web:**
- token dikaitkan ke akun pemilik token sesi; satu perangkat hanya milik **akun yang masuk terakhir** (bila token sama dikirim akun lain, kaitan lama dipindah), sehingga notifikasi akun sebelumnya tidak lagi dikirim ke perangkat itu (T-06);
- idempoten untuk token dan akun yang sama.

**Privasi:** token perangkat tidak ditulis ke log aplikasi (FR-012).

## Aturan mock

`shared/api/mock/notifications.ts`: selalu `204` setelah jeda singkat; `localStorage["mock-perangkat"] = "galat"` → `500` (untuk US7-5).
