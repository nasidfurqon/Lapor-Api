# Kontrak · `POST /auth/login`: tambahan `user_id` (UC-04, D-1)

> **Status:** usulan aplikasi mobile, **belum disepakati tim web**. Ini perubahan atas `specs/002-uc02-masuk/contracts/post-auth-login.md` (UC-02, FIX → **PERLU TINJAU ULANG**, lihat `specs/002-uc02-masuk/design-notes.md` §8). Sumber: `design-notes.md` D-1 dan §7, `research.md` R-06.
> Bila kontrak final berbeda, yang berubah hanya `shared/api/client.ts` (`postLogin`), `shared/api/types.ts` (`LoginResult`), dan `shared/api/mock/login.ts`.

## Perubahan respons 200

```json
{ "token": "…", "peran": "warga", "user_id": "1042", "nama": "…", "instansi": null }
```

| Field | Tipe | Aturan di aplikasi |
|---|---|---|
| `user_id` | string atau angka | diubah ke string → `LoginResult.userId`. Kosong, `null`, atau tidak ada → `role = null` → 4d (respons tak terduga, sama dengan token kosong). |

Status lain (401, 423, 403, galat) **tidak berubah**.

## Penyimpanan sesi

`SessionData` = `{ token, role, userId }` di penyimpanan aman (UC-02 R-01). Data sesi tanpa `userId` string tak kosong → `loadSession()` = `null` → layar Masuk (sekali setelah pembaruan aplikasi).

## Pemakaian

`AuthService.currentUserId()` → `ReportDraft.ownerId` (UC-04). ID tidak ditulis ke log.

## Mock (`shared/api/mock/login.ts`)

Respons 200 ditambah `"user_id": "mock-user-<no_hp>"`. Akun uji berbeda → `user_id` berbeda (uji US2-6/US2-7).

**Butir untuk tim web:** `user_id` stabil per akun (tidak berubah antar-masuk).
