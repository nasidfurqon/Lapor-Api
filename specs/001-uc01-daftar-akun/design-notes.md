# Catatan Desain · UC-01 Mendaftar akun warga

> **STATUS:** DRAF · **Berkas:** `sequence-UC-01.puml`, `class-UC-01.puml`, `docs/model/class-model.puml`
> **Masukan:** `spec.md` (dengan Clarifications 2026-11-30), `robustness.puml` (FIX, PDR-UC-01), `docs/01-requirements/domain-model.puml`, `docs/aturan-diagram.md` §0.4, §3, §4
> Setelah CDR, tambahkan baris `STATUS: FIX (CDR-UC-01, tanggal)`.

## 0. Catatan masukan (perlu dirapikan peneliti)

| No | Hal | Bukti | Dampak ke desain |
|---|---|---|---|
| M-1 | Tanggal FIX belum diisi | `robustness.puml` baris 3 dan `robustness-notes.md` baris 3 masih berisi `FIX (PDR-UC-01, <tanggal>)` | Tidak ada. Isi tanggalnya agar jejak PDR lengkap. |
| M-2 | Keputusan PDR belum ditulis | Baris **Keputusan** di `docs/02-review/PDR-UC-01.md` masih kosong, dan catatan pembukanya masih "DRAF bahan PDR" | Tidak ada. Isi Keputusan agar syarat "tercatat di PDR-UC-01.md" terpenuhi. |
| M-3 | A-3 (PDR) belum diputuskan tertulis | `Periksa koneksi jaringan` diberi label langkah 5 di robustness FIX, padahal kalimat langkah 5 di spec.md tidak menyebutnya | Sequence **mengikuti robustness FIX**: `isOnline()` digambar di bawah pembatas langkah 5. Lihat temuan D-1. |
| M-4 | C-4 (PDR) belum diputuskan tertulis | `domain-model.puml` masih tanpa atribut; atribut kata sandi berstatus "perlu diputuskan" di `robustness-notes.md` §2 | Atribut `Citizen` diambil dari usulan robustness-notes, dan kata sandi ditaruh sementara. Lihat temuan D-2. |

## 1. Daftar kelas

| Kelas | Stereotip | Asal | Konsep / layar | Keterangan |
|---|---|---|---|---|
| `LoginPage` | boundary | robustness `Layar Masuk` | S2 Masuk | Dipakai bersama UC-02. UC-01 hanya menambah dua metode. |
| `RegisterPage` | boundary | robustness `Layar Daftar Akun` | S1 Daftar Akun, S1b Daftar (galat) | Satu kelas untuk kedua keadaan layar. |
| `ApiClient` | boundary | robustness `API Lapor Api` | — | Modul klien API (§3.1). Layanan tim web tidak digambar lebih dalam. |
| `RegistrationService` | control | robustness C2, CN, C3 (calon kelas pengelola) | — | Lihat alasan di §2. |
| `Citizen` | entity | robustness `Warga` (entity) | Warga (§0.4) | Turunan `User` sesuai *domain model* (`Warga --|> Pengguna`). |
| `User` | entity (abstrak) | *domain model* `Pengguna` | Pengguna (§0.4) | Tanpa anggota di UC-01; dicantumkan agar hubungan generalisasi sama dengan *domain model* (§4.3 butir 5). |
| `NetworkStatus` | utility | objek infrastruktur tambahan (§3.2 butir 9) | — | Wujud dari pemeriksaan jaringan sebelum mengirim. |
| `FieldError`, `RegistrationField` | utility, enum | tipe data pesan sequence | — | Pesan galat per isian (4a, 6b). |
| `RegistrationOutcome`, `RegistrationOutcomeKind` | utility, enum | tipe balikan `register()` | — | Membawa hasil ke layar: success, invalid, offline, phoneTaken, apiInvalid, failed. |
| `ApiError`, `NetworkError` | utility | balikan `ApiClient` di sequence | — | `ApiError(409/422/status)` dan `NetworkError` (gagal terhubung atau batas waktu habis). |

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

- **`RegistrationService` sebagai kelas control nyata.** `robustness-notes.md` mencatat C2 *Periksa isian pendaftaran*, CN *Periksa koneksi jaringan*, dan C3 *Kirim data pendaftaran* saling berkomunikasi dan memegang entity Warga, sehingga menjadi calon kelas pengelola (§2.3 butir 9). Satu kelas dengan satu operasi `register()` menjaga urutan 4 → 5 → 6 dan pemetaan kode galat (409/422/lainnya) di satu tempat, sehingga `RegisterPage` hanya menampilkan hasil. Ini bukan "controller besar", karena tugas menampilkan tetap di boundary.
- **Pemeriksaan isian ada di `Citizen.validate()`.** Aturannya: nama, nomor HP, dan alamat yang di-*trim* kosong menghasilkan "Isian ini wajib diisi"; kata sandi kosong menghasilkan pesan yang sama; kata sandi yang terisi tetapi panjangnya kurang dari 8 (dihitung **tanpa** *trim*) menghasilkan "Kata sandi minimal 8 karakter" (FR-003, FR-003a, FR-004).
- **`NetworkStatus` (utility).** Objek infrastruktur yang mewujudkan pemeriksaan jaringan sebelum mengirim (FR-008 bagian 1). Bisa dipakai ulang di UC-03 dan UC-04.
- **`ApiClient` menerjemahkan kegagalan transport.** Gagal terhubung dan batas waktu habis dikembalikan sebagai `NetworkError` (5a, FR-008 bagian 2). Respons HTTP non-sukses dikembalikan sebagai `ApiError(status, fieldErrors, message)`. *Endpoint* `POST /auth/register` hanya contoh dari `docs/03-api/kebutuhan-api-mobile.md`, belum kontrak final.
- **`FieldError`, `RegistrationOutcome`, `ApiError`, `NetworkError`** adalah tipe data pesan. Kelas-kelas ini tidak punya metode, sehingga tidak melanggar aturan §4.3 butir 2.
- **Privasi (FR-010, NFR-06).** `Citizen.password` hanya hidup di memori selama proses pendaftaran dan tidak disimpan ke penyimpanan perangkat mana pun. Nomor HP dan kata sandi tidak ditulis ke log, termasuk di `ApiClient` saat terjadi galat.
- **Navigasi.** `LoginPage → RegisterPage.open()` (C1) dan `RegisterPage → LoginPage.openAfterRegistration()` (C5). Pesan berhasil ditampilkan oleh `LoginPage.showRegistrationSuccess()` (C4) setelah layar Masuk terbuka, sesuai rincian langkah 7.
- **Teks pesan** diambil apa adanya dari spec.md: "Isian ini wajib diisi", "Kata sandi minimal 8 karakter", "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.", "Nomor HP sudah terdaftar", "Pendaftaran gagal, coba lagi", dan "Akun berhasil dibuat. Silakan masuk.". Pesan 6b berasal dari API.
- **Komponen UI** (`docs/design.md`, hanya nama): galat isian memakai keadaan Galat pada `Kolom Isian` (§7.3, masih usulan di Figma, lihat §12 butir 2). Pesan umum 5a, 6b tanpa isian, dan 6c tidak punya komponen baku di design.md, sehingga pilihannya diserahkan ke plan.

## 3. Operasi baru

| Kelas | Operasi | Pesan asal di sequence |
|---|---|---|
| `LoginPage` | `openAfterRegistration(): void` | `RP -> LP : openAfterRegistration()` (langkah 7) |
| `LoginPage` | `showRegistrationSuccess(): void` | `LP -> LP : showRegistrationSuccess()` (langkah 7) |
| `RegisterPage` | `open(): void` | `LP -> RP : open()` (langkah 1) |
| `RegisterPage` | `showFieldErrors(fieldErrors: FieldError[]): void` | `RP -> RP : showFieldErrors(fieldErrors)` (4a) |
| `RegisterPage` | `showNetworkError(): void` | `RP -> RP : showNetworkError()` (5a, dua tempat) |
| `RegisterPage` | `showPhoneRegistered(): void` | `RP -> RP : showPhoneRegistered()` (6a) |
| `RegisterPage` | `clearPassword(): void` | `RP -> RP : clearPassword()` (6a) |
| `RegisterPage` | `showApiValidationError(fieldErrors: FieldError[], message: string): void` | `RP -> RP : showApiValidationError(fieldErrors, message)` (6b) |
| `RegisterPage` | `showRegistrationFailed(): void` | `RP -> RP : showRegistrationFailed()` (6c) |
| `RegistrationService` | `register(citizen: Citizen): Promise<RegistrationOutcome>` | `RP -> S : register(citizen)` (langkah 3) |
| `Citizen` | `Citizen(name, phoneNumber, address, password)` | `RP -> C : new Citizen(...)` (langkah 3) |
| `Citizen` | `validate(): FieldError[]` | `S -> C : validate()` (langkah 4) |
| `NetworkStatus` | `isOnline(): Promise<boolean>` | `S -> N : isOnline()` (langkah 5) |
| `ApiClient` | `postRegistration(citizen: Citizen): Promise<void>` | `S -> API : postRegistration(citizen)` (langkah 5) |

Total: 14 operasi (termasuk konstruktor) pada 6 kelas.

## 4. Tabel cek: langkah spec → pesan sequence → objek robustness → metode class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| 1. Warga membuka layar Daftar Akun dari layar Masuk | `A -> LP : tekan "Daftar Akun"`; `LP -> RP : open()` | Warga (actor) → Layar Masuk → *Buka layar daftar akun* (C1) → Layar Daftar Akun | `RegisterPage.open()` |
| 2. Warga mengisi nama, nomor HP, alamat, kata sandi | `A -> RP : isi nama, nomor HP, alamat, kata sandi` | Warga (actor) → Layar Daftar Akun | — (masukan aktor) |
| 3. Warga menekan Daftar | `A -> RP : tekan "Daftar"`; `RP -> C : new Citizen(...)`; `RP -> S : register(citizen)` | Layar Daftar Akun → *Periksa isian pendaftaran* (C2) | `Citizen(...)`, `RegistrationService.register()` |
| 4. Memeriksa isian wajib dan kata sandi ≥ 8 | `S -> C : validate()`; `C --> S : FieldError[]` | C2 → Warga (entity) | `Citizen.validate()` |
| 5. Mengirim data pendaftaran ke API | `S -> N : isOnline()`; `S -> API : postRegistration(citizen)` | C2 → *Periksa koneksi jaringan* (CN) → *Kirim data pendaftaran* (C3) → Warga (entity); C3 → API Lapor Api | `NetworkStatus.isOnline()`, `ApiClient.postRegistration()` |
| 6. API menyimpan akun warga | `API --> S : sukses` | C3 → API Lapor Api | — (di API; balikan saja, §3.2 butir 7) |
| 7. Pesan berhasil dan layar Masuk terbuka | `S --> RP : RegistrationOutcome(success)`; `RP -> LP : openAfterRegistration()`; `LP -> LP : showRegistrationSuccess()` | C3 → *Buka layar masuk* (C5) → Layar Masuk; C5 → *Tampilkan akun berhasil dibuat* (C4) → Layar Masuk | `LoginPage.openAfterRegistration()`, `LoginPage.showRegistrationSuccess()` |
| 4a. Isian kosong / kata sandi < 8 | `alt 4a`: `S --> RP : RegistrationOutcome(invalid, fieldErrors)`; `RP -> RP : showFieldErrors(fieldErrors)` | C2 → *4a Tandai isian yang salah* (C4a) → Layar Daftar Akun | `RegisterPage.showFieldErrors()` |
| 5a. Jaringan tidak tersedia, sebelum mengirim | `alt 5a perangkat tidak terhubung`: `S --> RP : RegistrationOutcome(offline)`; `RP -> RP : showNetworkError()` | CN → *5a Tampilkan jaringan tidak tersedia* (C5a) → Layar Daftar Akun | `RegisterPage.showNetworkError()` |
| 5a. Jaringan tidak tersedia, saat mengirim | `alt 5a gagal terhubung / batas waktu habis`: `API --> S : NetworkError`; `S --> RP : RegistrationOutcome(offline)`; `RP -> RP : showNetworkError()` | C3 → C5a → Layar Daftar Akun | `RegisterPage.showNetworkError()` |
| 6a. Nomor HP sudah terdaftar (409) | `else 6a`: `API --> S : ApiError(409)`; `S --> RP : RegistrationOutcome(phoneTaken)`; `RP -> RP : showPhoneRegistered()`; `RP -> RP : clearPassword()` | C3 → *6a Tampilkan nomor HP sudah terdaftar* (C6a) → Layar Daftar Akun; C6a → *6a Kosongkan isian kata sandi* (C6a2) → Layar Daftar Akun | `RegisterPage.showPhoneRegistered()`, `RegisterPage.clearPassword()` |
| 6b. Validasi API (422) | `else 6b`: `API --> S : ApiError(422, fieldErrors, message)`; `S --> RP : RegistrationOutcome(apiInvalid, …)`; `RP -> RP : showApiValidationError(fieldErrors, message)` | C3 → *6b Tampilkan galat validasi API* (C6b) → Layar Daftar Akun | `RegisterPage.showApiValidationError()` |
| 6c. Galat server / respons tak terduga | `else 6c`: `API --> S : ApiError(status)`; `S --> RP : RegistrationOutcome(failed)`; `RP -> RP : showRegistrationFailed()` | C3 → *6c Tampilkan pendaftaran gagal* (C6c) → Layar Daftar Akun | `RegisterPage.showRegistrationFailed()` |
| Pascakondisi: tidak ada OTP | Tidak ada pesan OTP | Tidak ada objek OTP | Tidak ada metode OTP |

**Cakupan control robustness:** ke-12 control (C1, C2, CN, C3, C4, C5, C4a, C5a, C6a, C6a2, C6b, C6c) punya pesan di sequence. Boundary dan entity robustness masing-masing menjadi satu peserta: `LoginPage`, `RegisterPage`, `ApiClient`, dan `Citizen`.

## 5. Temuan

| Kode | Temuan | Bukti | Saran |
|---|---|---|---|
| D-1 | Pemeriksaan jaringan (`isOnline()`) digambar di bawah pembatas `== 5. ==`, mengikuti robustness FIX (CN berlabel "5"). Kalimat langkah 5 di spec.md tidak menyebut pemeriksaan ini; yang menyebutnya rincian 5a dan FR-008. Ini sama dengan butir A-3 di PDR. | spec.md baris 30 dan 40; `robustness.puml` `C2 --> CN : "5"` | **Temuan untuk /speckit-clarify**: tambahkan rincian ke langkah 5 ("sebelum mengirim, aplikasi memeriksa koneksi perangkat"). Robustness FIX tidak diubah. Bila peneliti memilih memindahkan CN ke 5a, robustness perlu penanda **PERLU TINJAU ULANG**. |
| D-2 | Tempat atribut kata sandi belum diputuskan (C-4 di PDR). Untuk sementara `password: string` diletakkan di `Citizen`, karena hanya dibutuhkan selama pendaftaran. Kelas `Citizen` juga akan dipakai UC-02 dan seterusnya, sehingga atribut ini bisa ikut terbawa ke sesi masuk. | `class-UC-01.puml` `Citizen`; `robustness-notes.md` §2 | Putuskan saat CDR: (a) tetap di `Citizen`, dengan catatan hanya di memori; atau (b) pisahkan ke objek data pendaftaran, yang berarti **usulan objek baru** ke *domain model* dan peta §0.4. |
| D-3 | Bentuk balikan 422 belum ada di kontrak API, sehingga `ApiError.fieldErrors` mengandaikan API menyebut isian yang salah. | `robustness-notes.md` §3, "Butir untuk tim web" | Sepakati dengan tim web sebelum plan. Bila API tidak menyebut isian, jalur 6b selalu memakai pesan umum (sudah tercakup spec). |
| D-4 | Batas waktu habis termasuk 5a, tetapi lamanya batas waktu tidak diatur spec. | FR-008; Edge Cases spec.md | Ini detail implementasi, bukan perilaku. Tetapkan nilainya di plan.md dan jangan tebak di diagram. |

## 6. Daftar cek

### §3.4 Sequence

- [x] Semua langkah spec.md ada sebagai pembatas `== … ==`: langkah 1–7.
- [x] Semua alur alternatif ada di blok `alt`: 4a, 5a (sebelum dan saat mengirim), 6a, 6b, dan 6c.
- [x] Setiap pesan dapat dipetakan ke control robustness (tabel §4).
- [x] Tidak ada perilaku di luar spec. Objek tambahan hanya infrastruktur dan tipe data (§2).
- [x] Teks *use case* ditempel sebagai `note left of A` (§3.2 butir 2).
- [x] Pesan ke API ditulis sebagai metode `ApiClient`, dan *endpoint* ada di `note right` (§3.2 butir 6).
- [x] Tidak ada logika API yang digambar (§3.2 butir 7).
- [x] `activate`/`deactivate` tidak dipakai, jadi konsisten (§3.2 butir 8).

### §4.4 Class

- [x] Setiap metode punya pesan asal di sequence (14/14, tabel §3).
- [x] Atribut bertipe TypeScript. `IncidentStatus` tetap sesuai §0.4 di model bersama, dan UC-01 tidak memakainya.
- [x] Stereotip lengkap. Tidak ada kelas ganda di `class-model.puml`, yang sebelumnya hanya berisi `IncidentStatus`.
- [x] Hubungan entity sesuai *domain model*: `Citizen --|> User` (Warga → Pengguna).
- [ ] Nama kelas dan metode ada di kode dengan nama yang sama. **Belum dapat dicek**, karena kode belum ditulis. Dicek saat CDR dan converge.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan agen. Render dan cek keterbacaannya sebelum pengecekan diagram dan CDR.

## 7. Penyelarasan P-1 (2026-11-30) · SELESAI DITINJAU

> Diagram `class-UC-01.puml` berstatus FIX (CDR-UC-01). Perubahan di bawah diterapkan atas permintaan peneliti untuk menyelaraskan diagram dengan plan.md (temuan **P-1**, research R-03) sebelum `/speckit-implement`.
> Penanda semula: **PERLU TINJAU ULANG**. **Keputusan peneliti (2026-11-30): diterima.** Tercatat di `docs/02-review/CDR-UC-01.md`. Status diagram: `FIX (CDR-UC-01, 2026-11-30)`.

**Alasan:** di FSD, `ApiClient` berada di lapisan `shared`, sehingga tidak boleh mengimpor `Citizen` dari `entities`. Tanpa penyelarasan ini, nama tipe dan visibilitas di kode berbeda dari diagram, dan `/speckit-converge` akan menandainya sebagai kekurangan.

| No | Sebelum | Sesudah | Pesan sequence terdampak |
|---|---|---|---|
| 1 | `ApiClient.postRegistration(citizen: Citizen)` | `ApiClient.postRegistration(citizen: CitizenRegistrationData)` | Tidak ada; `S -> API : postRegistration(citizen)` tetap, karena `Citizen` memenuhi interface itu |
| 2 | — | `interface CitizenRegistrationData <<utility>>` (`name`, `phoneNumber`, `address`, `password`, semua `{readOnly}`) | — (tipe data, tanpa metode) |
| 3 | — | `Citizen ..|> CitizenRegistrationData` | — |
| 4 | `ApiClient ..> Citizen : mengirim` | `ApiClient ..> CitizenRegistrationData : mengirim` | — |
| 5 | Atribut `Citizen` `- name`, `- phoneNumber`, `- address`, `- password` | `+ {readOnly} …` | — |
| 6 | Atribut `FieldError`, `RegistrationOutcome`, `ApiError` bertanda `-` | `+ {readOnly} …` (dibaca `RegisterPage` dan `RegistrationService`) | — |

**Tidak berubah:** semua nama kelas dan metode, `sequence-UC-01.puml`, `robustness.puml`, dan perilaku spec.md. Jumlah metode tetap 14, dan setiap metode tetap punya pesan asal di sequence (§4.3 butir 2).

**Berkas yang ikut diselaraskan:** `docs/model/class-model.puml` (bagian UC-01), plan.md (tabel pemetaan dan P-1), serta tasks.md (catatan proses).

**Daftar cek §4.4 setelah perubahan:**
- [x] Setiap metode punya pesan asal di sequence (14/14).
- [x] Atribut bertipe; enum sesuai.
- [x] Stereotip lengkap, termasuk `CitizenRegistrationData <<utility>>`. Tidak ada kelas ganda di model bersama.
- [x] Hubungan entity sesuai *domain model* (`Citizen --|> User`).
- [ ] Nama di kode sama dengan diagram. Dicek saat implement dan converge (kode belum ada).

## 8. PERLU TINJAU ULANG · Rincian 6b setelah converge (2026-11-30)

> `sequence-UC-01.puml` dan `class-UC-01.puml` berstatus **FIX (CDR-UC-01)**, jadi tidak ditimpa. Usulan di bawah menunggu keputusan peneliti.

- **Sumber:** spec.md (Clarifications, 6b, FR-007a, US3-5). Bila API menjawab 422 tanpa isian yang dikenal dan tanpa pesan → pesan umum "Pendaftaran gagal, coba lagi".
- **Sequence:** pesan tidak berubah (`S --> RP : RegistrationOutcome(apiInvalid, fieldErrors, message)`; `RP -> RP : showApiValidationError(fieldErrors, message)`). Usulannya hanya menambah teks rincian di `note left of A` baris 6b: `tanpa isian dan tanpa pesan → "Pendaftaran gagal, coba lagi"`.
- **Class:** tidak berubah. Pilihan teks pengganti terjadi di dalam `RegisterPage.showApiValidationError()`.
- **Artefak hilir terdampak (spec-anchored loop):**
  - plan.md: tidak berubah, karena pemetaan sama;
  - contracts/post-auth-register.md, data-model.md, quickstart.md: diperbarui (nomor mock `081200000424`, skenario 10b);
  - tasks.md: tugas baru T043;
  - kode: `src/pages/daftar/ui/RegisterPage.svelte` dan `src/shared/api/mock/register.ts`.

## 9. PERLU TINJAU ULANG · stereotip «utility» dihapus (2026-12-04, setelah CDR) · DITERIMA 2026-12-04

**Perubahan:** semua `<<utility>>` dihapus dari `class-UC-01.puml` dan `docs/model/class-model.puml`. Kelas pembantu (layanan teknis, wadah data, galat, antarmuka navigasi) kini ditulis **tanpa stereotip**. Stereotip yang tersisa hanya `<<boundary>>`, `<<control>>`, dan `<<entity>>`; `«interface»` dan `{abstract}` tetap karena notasi UML.

**Alasan:** ICONIX hanya mengenal tiga stereotip kelas (R&S Bab 5, penjelasan Gambar 5-2). Entity berarti kelas dari domain model, jadi kelas pembantu tidak boleh dipaksa menjadi entity. R&S menyebut kelas pembantu (*helper*, *infrastructure*, *factory classes*) memang ditambahkan ke class diagram saat desain (hlm. 29 dan 211) tanpa kategori robustness. Selain itu, «Utility» di UML standar berarti kelas tanpa objek dengan anggota static saja, sedangkan sebagian kelas pembantu proyek ini punya konstruktor dan atribut objek.

**Dampak:** hanya penanda di diagram. Nama kelas, atribut, metode, hubungan, dan kode tidak berubah. Sebutan "utility" atau «utility» di bagian sebelumnya, di plan.md, data-model.md, tasks.md, dan dokumen CDR adalah catatan riwayat sebelum keputusan ini; artinya sekarang "kelas pembantu tanpa stereotip". Aturan baru: `docs/aturan-diagram.md` §4.3 butir 1.

**Keputusan peneliti (2026-12-04): diterima** (dipilih peneliti lewat dialog keputusan).

## 10. PERLU TINJAU ULANG · penyelarasan diagram dengan kode (2026-12-05, setelah CDR) · DITERIMA 2026-12-05

**Temuan:** pemeriksaan otomatis nama kelas, atribut, metode, parameter, dan tipe di class dan sequence diagram terhadap kode `src/` (TypeScript compiler API).

**Perubahan (diagram mengikuti kode; kode tidak diubah):**
- `ApiError`: atribut `+ {readOnly} code: string` ditambahkan (ada di kode `shared/api/errors.ts`).

Perubahan yang sama diterapkan pada salinan versi R&S di `docs/diagram-rs/`.

**Keputusan peneliti (2026-12-05): diterima** (dipilih peneliti lewat dialog keputusan).
