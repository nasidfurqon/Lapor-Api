# Kontrak · `POST /auth/login` (UC-02)

> **Status:** usulan aplikasi mobile, **belum disepakati tim web**. Sumber: `docs/03-api/kebutuhan-api-mobile.md` no. 2, keputusan desain D-2 dan D-7 (`design-notes.md`), `research.md` R-07 sampai R-09.
> Bila kontrak final berbeda, yang berubah hanya `shared/api/client.ts`, `shared/api/types.ts` (pemetaan peran), dan `shared/api/mock/login.ts`.

## Permintaan

```http
POST /auth/login
Content-Type: application/json
Accept: application/json

{ "no_hp": "081200000101", "kata_sandi": "sandi1234" }
```

Tanpa header `Authorization`.

## Respons

| Status | Badan | Arti | Hasil di aplikasi |
|---|---|---|---|
| 200 | `{ "token": string, "peran": string, "nama"?: string, "instansi"?: string }` | akun diterima | `LoginResult(token, role)` → `checkRole()` (peran admin → 4c, tidak dikenal → 4d, lainnya → langkah 5–6) |
| 401 | bebas | nomor HP atau kata sandi salah | 4a. **Tidak** memicu \*a. |
| 423 | bebas | akun dinonaktifkan | 4b |
| 403 | bebas | akun berperan admin | 4c |
| lainnya non-2xx | bebas | galat server / tak terduga | 4d |
| — | — | gagal terhubung atau batas waktu 15 detik habis | 3a (`NetworkError`) |

**Pemetaan `peran`:** lihat `data-model.md` (`UserRole`). Nilai admin belum diketahui; `admin`, `admin_polres`, `admin_polsek` dipetakan ke `admin`.

**Butir yang harus disepakati tim web:** kode 401/423/403, nilai `peran` untuk admin, bentuk balikan 200, dan 401 sebagai tanda token kedaluwarsa pada permintaan bertoken lain.

## Permintaan bertoken lain (\*a)

Semua permintaan selain `POST /auth/login` dan `POST /auth/register` membawa `Authorization: Bearer <token>` bila ada sesi. Respons 401 → `AuthService.handleSessionExpired()`. UC-02 belum punya permintaan bertoken (temuan P-2).

## Aturan mock (`VITE_API_MODE=mock`, `shared/api/mock/login.ts`)

Kata sandi benar untuk semua akun uji: `sandi1234`. Jeda 400 ms seperti mock pendaftaran. Mock tidak menulis log dan tidak menyimpan kata sandi.

| Nomor HP | Kata sandi benar | Kata sandi salah |
|---|---|---|
| `081200000101` | 200, `peran: "warga"` | 401 |
| `081200000102` | 200, `peran: "petugas_polres"` | 401 |
| `081200000103` | 200, `peran: "petugas_instansi"` (Damkar) | 401 |
| `081200000104` | 200, `peran: "petugas_instansi"` (personel Polsek) | 401 |
| `081200000423` | 423 (akun nonaktif) | 401 |
| `081200000403` | 403 (Admin Polres) | 401 |
| `081200000413` | 403 (Admin Polsek) | 401 |
| `081200000201` | 200, `peran: "admin_polres"` (admin lolos API) | 401 |
| `081200000202` | 200, `peran: ""` (peran kosong) | 401 |
| `081200000203` | 200, `peran: "operator"` (peran tidak dikenal) | 401 |
| `081200000500` | 500 | 500 |
| `081200000408` | tidak menjawab (batas waktu → 3a) | tidak menjawab |
| nomor lain | 401 | 401 |

Token mock: `mock-token-<nomor HP>`.
