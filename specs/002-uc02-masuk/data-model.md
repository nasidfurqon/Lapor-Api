# Data Model · UC-02 Masuk ke aplikasi

> Sumber: `class-UC-02.puml` (DRAF), `spec.md` (FR-001a sampai FR-011), `research.md` R-03, R-07, R-08. Nama di kode berbahasa Inggris (NFR-08).

## Entity

### `Session` «entity» — `entities/user/model/session.ts`

Konsep domain **Sesi** (disetujui di *object discovery* PDR-UC-02).

| Atribut | Tipe | Aturan |
|---|---|---|
| `token` | `string` | Tidak kosong. Tidak pernah ditulis ke log. |
| `role` | `UserRole` | Hanya `citizen`, `policeOfficer`, atau `agencyOfficer`. `admin` tidak pernah menjadi `Session` (4c). |

- Dibuat oleh `AuthService` setelah `checkRole()` lolos (langkah 5) atau setelah `loadSession()` mengembalikan data sah (PL).
- `implements SessionData`, sehingga dapat diserahkan ke `SecureStorage` tanpa `shared` mengimpor `entities`.
- Hubungan `User "1" -- "0..1" Session` bersifat konseptual (D-8); tidak ada objek `User` di UC-02.

### `User` «entity» (abstrak) — sudah ada (UC-01), tidak berubah.

## Enum

### `UserRole` — `shared/api/types.ts`

| Nilai kode | Nilai API (R-08) | Beranda (FR-004) |
|---|---|---|
| `citizen` | `warga` | `CitizenHomePage` (`/beranda`) |
| `policeOfficer` | `petugas_polres` | `TaskListPage` (`/tugas`) |
| `agencyOfficer` | `petugas_instansi` (termasuk personel Polsek) | `TaskListPage` (`/tugas`) |
| `admin` | `admin`, `admin_polres`, `admin_polsek` | ditolak (4c) |
| — (`null`) | nilai lain, kosong, atau tidak ada | ditolak (4d) |

### `LoginOutcomeKind` — `features/login/model/login-outcome.ts`

| Nilai | Langkah | Tindakan `LoginPage` | Isian setelahnya (FR-008a) |
|---|---|---|---|
| `success` | 6 | tidak ada (beranda sudah dibuka `AuthService`) | — |
| `invalid` | 2a | `showFieldErrors(fieldErrors)` | tetap |
| `offline` | 3a | `showNetworkError()` | tetap |
| `invalidCredentials` | 4a | `showInvalidCredentials()`, `clearPassword()` | nomor HP tetap, kata sandi kosong |
| `accountDisabled` | 4b | `showAccountDisabled()`, `clearPassword()` | nomor HP tetap, kata sandi kosong |
| `adminRejected` | 4c | `showAdminRejected()`, `clearPassword()` | nomor HP tetap, kata sandi kosong |
| `failed` | 4d | `showLoginFailed()` | tetap |

## Utility

| Kelas | Lokasi | Atribut | Aturan |
|---|---|---|---|
| `LoginCredentials` | `features/login/model/login-credentials.ts` | `phoneNumber: string`, `password: string` (readonly) | `implements LoginRequestData`. `validate()`: `phoneNumber.trim() === ''` → `FieldError(phoneNumber, "Isian ini wajib diisi")`; `password.length === 0` (tanpa *trim*) → `FieldError(password, "Isian ini wajib diisi")`. Urutan: phoneNumber, password. Tidak ada pemeriksaan format/panjang lain (FR-001a). Hanya di memori. |
| `LoginRequestData` (interface) | `shared/api/types.ts` | `phoneNumber`, `password` | Bentuk data `ApiClient.postLogin`. |
| `LoginResult` | `shared/api/types.ts` | `token: string`, `role: UserRole \| null` | Hasil pemetaan balikan 200 (R-07, R-08). `role = null` juga bila `token` tidak sah. |
| `LoginOutcome` | `features/login/model/login-outcome.ts` | `kind: LoginOutcomeKind`, `fieldErrors: FieldError[]` (bawaan `[]`) | Balikan `AuthService.login()`. |
| `SessionData` (interface) | `shared/lib/secure-storage.ts` | `token: string`, `role: UserRole` | Bentuk JSON di kunci `session` (R-03). |
| `SecureStorage` | `shared/lib/secure-storage.ts` | — | Native: plugin `@aparajita/capacitor-secure-storage`. Web: memori modul (R-02). `loadSession()` mengembalikan `null` untuk data tidak sah. |
| `FieldError`, `RegistrationField`, `ApiError`, `NetworkError`, `NetworkStatus` | sudah ada (UC-01) | — | Dipakai ulang tanpa perubahan (D-1). |

## Keadaan `AuthService.currentSession`

| Peristiwa | Nilai |
|---|---|
| Aplikasi dibuka, tidak ada token | `null` |
| Aplikasi dibuka, token tersimpan sah (PL) | `Session` dari data tersimpan |
| Masuk berhasil (langkah 5) | `Session` baru |
| 401 pada permintaan bertoken (\*a) | `null` (dan `clearSession()`) |

`setTokenProvider` membaca `currentSession?.token ?? null` setiap permintaan.

## Keadaan layar Masuk

Masukan: nomor HP, kata sandi. Keluaran tampilan: galat per isian (2a), satu pesan umum (3a, 4a–4d, \*a), pesan berhasil daftar (UC-01). Setiap tekan Masuk menghapus pesan umum dan galat isian sebelumnya (research R-12).
