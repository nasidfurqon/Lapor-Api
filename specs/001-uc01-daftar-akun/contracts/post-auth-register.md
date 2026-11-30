# Kontrak · `POST /auth/register` (UC-01)

> **Status:** usulan mobile, **belum kontrak final** tim web. Sumber: `docs/03-api/kebutuhan-api-mobile.md` no. 1 ("nama, no_hp, alamat, kata_sandi; 409 jika HP terdaftar; 422 validasi"). Bentuk 422 adalah asumsi (research R-10, temuan desain D-3) dan harus dikonfirmasi tim web.
> Dipakai oleh `ApiClient.postRegistration(citizen)` di `src/shared/api/client.ts`, dan ditiru oleh `src/shared/api/mock/`.

## Permintaan

```http
POST {VITE_API_BASE_URL}/auth/register
Content-Type: application/json
Accept: application/json
```

```json
{
  "nama": "string",
  "no_hp": "string",
  "alamat": "string",
  "kata_sandi": "string"
}
```

| Kunci API | Isian di kode (`RegistrationField`) | Pemeriksaan klien (spec) |
|---|---|---|
| `nama` | `name` | wajib; spasi saja = kosong |
| `no_hp` | `phoneNumber` | wajib; spasi saja = kosong; **tanpa** pemeriksaan format |
| `alamat` | `address` | wajib; spasi saja = kosong |
| `kata_sandi` | `password` | wajib; ≥ 8 karakter, dihitung tanpa *trim* |

Nilai dikirim **apa adanya** seperti yang diketik warga. Spec tidak mengatur pemangkasan nilai yang dikirim, jadi *trim* hanya dipakai untuk pemeriksaan kosong. Tidak ada header `Authorization` karena pendaftaran tidak memakai sesi.

## Respons dan pemetaan di aplikasi

| Kode | Badan | Dipetakan `ApiClient` menjadi | `RegistrationOutcomeKind` | Langkah spec |
|---|---|---|---|---|
| 201 | bebas (diabaikan) | sukses (`Promise<void>` selesai) | `success` | 6 → 7 |
| 409 | bebas (diabaikan) | `ApiError(status=409)` | `phoneTaken` | 6a |
| 422 | `{ "message": string, "errors"?: { "<kunci>": string[] } }` | `ApiError(status=422, fieldErrors, message)`; kunci dikenal → `FieldError` pada isian itu; kunci tak dikenal atau `errors` tidak ada → hanya `message` | `apiInvalid` | 6b; bila tanpa isian dikenal dan `message` kosong → layar memakai "Pendaftaran gagal, coba lagi" |
| kode non-2xx lain (mis. 500, 503) | bebas | `ApiError(status)` | `failed` | 6c |
| 2xx selain 201 | bebas | diperlakukan sukses | `success` | 6 → 7 |
| tidak terhubung / batas waktu 15 detik habis | — | `NetworkError` | `offline` | 5a |

Teks yang tampil di layar diambil dari spec, kecuali 6b yang memakai pesan dari API:
- 409 → "Nomor HP sudah terdaftar" (pada isian nomor HP; kata sandi dikosongkan)
- 6c → "Pendaftaran gagal, coba lagi"
- 5a → "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi."

## Aturan mock (`VITE_API_MODE=mock`) untuk *Black Box Testing*

Mock hanya alat uji. Aturannya meniru respons di atas dan bukan perilaku aplikasi.

| Nomor HP yang diisi | Respons mock |
|---|---|
| `081200000409`, atau nomor yang sudah berhasil didaftarkan sebelumnya selama aplikasi berjalan | 409 |
| `081200000422` | 422 dengan `errors: { "no_hp": ["Format nomor HP tidak sesuai"] }` (6b, dengan isian) |
| `081200000423` | 422 hanya dengan `message: "Data pendaftaran tidak valid"` (6b, pesan umum) |
| `081200000424` | 422 dengan badan kosong `{}` (6b, tanpa isian dan tanpa pesan → "Pendaftaran gagal, coba lagi") |
| `081200000500` | 500 (6c) |
| `081200000408` | tidak menjawab sampai batas waktu habis (5a, saat mengirim) |
| nomor lain | 201 |

Mock tidak menulis isi permintaan ke log dan tidak menyimpan kata sandi. Daftar nomor yang sudah terdaftar hanya disimpan di memori dan hilang saat aplikasi ditutup.
