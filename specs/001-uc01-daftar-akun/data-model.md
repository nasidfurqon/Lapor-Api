# Data Model · UC-01 Mendaftar akun warga

> Fase 1 `/speckit-plan`. Sumber: `class-UC-01.puml` (DRAF), spec.md FR-003 sampai FR-008, dan research R-03 sampai R-05.
> Tidak ada penyimpanan lokal. Semua data hanya hidup di memori selama proses pendaftaran (FR-010).

## Entity

### `User` (abstrak) · `entities/user`
- Konsep *domain model*: **Pengguna**. Di UC-01 tidak punya anggota; ada agar hubungan `Citizen --|> User` sama dengan *domain model*.

### `Citizen extends User` · `entities/user`
- Konsep *domain model*: **Warga**.

| Atribut | Tipe | Visibilitas di kode | Aturan pemeriksaan (`validate()`) | Sumber |
|---|---|---|---|---|
| `name` | `string` | `readonly` publik (R-03) | kosong setelah *trim* → `FieldError(name, "Isian ini wajib diisi")` | FR-003, FR-003a, FR-004 |
| `phoneNumber` | `string` | `readonly` publik | kosong setelah *trim* → `FieldError(phoneNumber, "Isian ini wajib diisi")`; **tanpa** pemeriksaan format | FR-003, FR-003a, Edge Cases |
| `address` | `string` | `readonly` publik | kosong setelah *trim* → `FieldError(address, "Isian ini wajib diisi")` | FR-003, FR-003a |
| `password` | `string` | `readonly` publik | panjang 0 → `FieldError(password, "Isian ini wajib diisi")`; panjang 1–7 (dihitung **tanpa** *trim*) → `FieldError(password, "Kata sandi minimal 8 karakter")` | FR-003, FR-003a, FR-004 |

- `constructor(name, phoneNumber, address, password)`: menyimpan nilai apa adanya.
- `validate(): FieldError[]`: mengembalikan semua galat sekaligus, dengan urutan name, phoneNumber, address, password. Daftar kosong berarti valid.
- **Catatan:** kata sandi yang hanya berisi spasi (misalnya 8 spasi) **lolos** pemeriksaan klien. Ini sesuai jawaban clarify ("spasi dihitung, tidak dipangkas"; aturan *trim* hanya untuk nama, nomor HP, dan alamat).

## Tipe data pendukung

| Tipe | Lapisan / berkas | Isi | Dipakai oleh |
|---|---|---|---|
| `RegistrationField` (enum) | `shared/api/types.ts` | `name`, `phoneNumber`, `address`, `password` | `FieldError` |
| `CitizenRegistrationData` (interface) | `shared/api/types.ts` | `readonly name, phoneNumber, address, password: string` | parameter `ApiClient.postRegistration` (R-03) |
| `FieldError` | `shared/api/errors.ts` | `field: RegistrationField`, `message: string` | `Citizen.validate()`, `ApiError`, `RegistrationOutcome`, `RegisterPage` |
| `ApiError` | `shared/api/errors.ts` | `status: number`, `fieldErrors: FieldError[]`, `message: string` | `ApiClient` → `RegistrationService` |
| `NetworkError` | `shared/api/errors.ts` | — (tidak terhubung atau batas waktu habis) | `ApiClient` → `RegistrationService` |
| `RegistrationOutcomeKind` (enum) | `features/register/model/registration-outcome.ts` | `success`, `invalid`, `offline`, `phoneTaken`, `apiInvalid`, `failed` | `RegistrationOutcome` |
| `RegistrationOutcome` | `features/register/model/registration-outcome.ts` | `kind`, `fieldErrors: FieldError[]` (kosong bila tidak ada), `message: string` (kosong bila tidak ada) | balikan `RegistrationService.register()` |

## Pemetaan hasil → tampilan (`RegisterPage`)

| `kind` | Asal | Pemanggilan di `RegisterPage` | Keadaan isian |
|---|---|---|---|
| `invalid` | `Citizen.validate()` tidak kosong | `showFieldErrors(fieldErrors)` | semua tetap |
| `offline` | `isOnline()` = false, atau `NetworkError` | `showNetworkError()` | semua tetap |
| `phoneTaken` | `ApiError` 409 | `showPhoneRegistered()` lalu `clearPassword()` | nama, nomor HP, alamat tetap; kata sandi kosong |
| `apiInvalid` | `ApiError` 422 | `showApiValidationError(fieldErrors, message)`; bila `fieldErrors` dan `message` kosong → pesan umum "Pendaftaran gagal, coba lagi" | semua tetap |
| `failed` | `ApiError` kode lain | `showRegistrationFailed()` | semua tetap |
| `success` | 201 | `onRegistered()` = `openAfterRegistration()` (pages/masuk) → `LoginPage.showRegistrationSuccess()` | layar berganti |

Setiap kali Daftar ditekan, galat isian dan pesan umum dari percobaan sebelumnya dihapus lebih dulu, supaya yang tampil hanya hasil percobaan terakhir. Ini bagian dari "menandai isian yang salah" pada 4a, bukan perilaku baru.

## Keadaan

Tidak ada transisi status yang disimpan. Keadaan layar Daftar Akun cukup sebagai keadaan komponen: nilai keempat isian, galat per isian, dan satu pesan umum.
