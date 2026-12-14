# Kesesuaian Kebutuhan API Mobile dengan API Web (UC-01 – UC-10)

> **Dicek:** 2 Desember 2026, dari **kode** repo `laporapi-api-web` (`apps/api/src`, commit `0731d2f`), bukan hanya `docs/api-endpoints-mobile.md`.
> **Pembanding:** kontrak mobile di `specs/00x-*/contracts/*.md` dan `src/shared/api/client.ts`.
> **Aturan tindak lanjut:**
> - Bila endpoint web sudah ada tetapi format berbeda (nama field, huruf besar status, bentuk galat, path), **mobile yang menyesuaikan**.
> - Bila kebutuhan mobile belum ada di web, **dikonfirmasi ke peneliti** dulu (bagian C).

## A. Ringkasan per endpoint

| UC | Kebutuhan mobile | Endpoint web | Status |
|---|---|---|---|
| UC-01 | `POST /auth/register` | `POST /api/auth/register` | ada, beda format → mobile menyesuaikan |
| UC-02 | `POST /auth/login` | `POST /api/auth/login` (+ `channel: "android"`) | ada, beda format → mobile menyesuaikan |
| UC-03/04 | `POST /reports` (multipart, idempoten) | `POST /api/reports` (`clientId` idempoten) | ada, beda format → mobile menyesuaikan; **C3** |
| UC-05 | `GET /reports/mine` | `GET /api/reports/mine` | ada, beda format → mobile menyesuaikan |
| UC-05/10 | `GET /reports/{report_no}` | `GET /api/reports/:id` (UUID) | ada, beda format → mobile menyesuaikan; **C2** |
| UC-05/08 | foto via URL | `GET /api/reports/:id/photo` (butuh token) | ada → mobile mengambil foto dengan token |
| UC-07 | `GET /notifications` | `GET /api/notifications` | ada, field lebih sedikit → mobile menurunkan dari data lain |
| UC-07 | `POST /devices` + push FCM | — | **belum ada (C1)** |
| UC-08 | `GET /assignments` | `GET /api/assignments` | ada, beda format → mobile menyesuaikan |
| UC-08 | `GET /incidents/{id}` | `GET /api/reports/:id` (bentuk petugas) | ada, beda format → mobile menyesuaikan |
| UC-09 | `PATCH /incidents/{id}/status` | `POST /api/reports/:id/status` `{ nextStatus }` | ada, beda format → mobile menyesuaikan |
| UC-10 | `POST /incidents/{id}/close` | `POST /api/reports/:id/close` | ada, beda format → mobile menyesuaikan |

## B. Perbedaan format yang disesuaikan di mobile

### B.0 Umum
| Hal | Mobile (lama) | Web | Penyesuaian di mobile |
|---|---|---|---|
| Alamat dasar | `{BASE}/…` | `{BASE}/api/…` | `VITE_API_BASE_URL` diisi `http://<host>:3000/api` |
| Status | huruf kecil (`in_progress`) | huruf besar (`IN_PROGRESS`) + `statusLabel` | peta nilai API → `IncidentStatus`; label tetap dari aplikasi |
| Bentuk galat | `{ code?, message, errors: { k: string[] } }` | `{ error: { code, message, fields?: { k: string } , …extra } }` | pembaca galat membaca `error.code`, `error.message`, `error.fields` |
| Waktu | ISO 8601 + zona | ISO 8601 UTC (`…Z`) | tidak ada perubahan; `new Date()` sudah benar, tampilan tetap WIB |
| ID | `report_no` / `incident_id` | UUID `id` laporan untuk semua aksi | rute dan pemanggilan memakai `id`; nomor `LA-xxxx` hanya tampilan |
| 401 | sesi berakhir | `UNAUTHENTICATED`, `TOKEN_EXPIRED`, `ACCOUNT_INACTIVE` | semua 401 pada permintaan bertoken tetap → \*a |

### B.1 `POST /api/auth/register` (UC-01)
- Field: `nama` → `name`, `no_hp` → `phoneNumber`, `alamat` → `address`, `kata_sandi` → `password`.
- Galat:
  - `409 ALREADY_REGISTERED` → 6a.
  - `422 VALIDATION_ERROR` dengan `fields: { phoneNumber: "…" }` → 6b. `fields` dipetakan ke isian.
- Catatan: web memeriksa format nomor HP dan menormalkannya. Hasilnya cocok dengan 6b; tidak ada perubahan perilaku.

### B.2 `POST /api/auth/login` (UC-02, UC-04)
- Permintaan: `{ phoneNumber, password, channel: "android" }`.
- Respons:
  - `token`;
  - `user.id` → `userId`;
  - `user.role` dipetakan: `CITIZEN` → Warga, `POLICE_OFFICER` → Petugas Polres, `AGENCY_OFFICER` → Petugas Instansi (termasuk personel Polsek).
- Galat:

  | Web | Mobile |
  |---|---|
  | `401 INVALID_CREDENTIALS` | 4a |
  | `403 ACCOUNT_INACTIVE` | 4b (mobile dulu mengharapkan 423) |
  | `403 CHANNEL_NOT_ALLOWED` | 4c (admin) |
  | lainnya | 4d |

  Kedua galat 403 dibedakan lewat `error.code`.
- `expiresAt` (12 jam) belum dipakai. 401 `TOKEN_EXPIRED` tetap memicu \*a.

### B.3 `POST /api/reports` (UC-03, UC-04)

**Field permintaan:**

| Mobile (lama) | Web |
|---|---|
| `foto` | `photo` |
| `lat` | `deviceLat` |
| `lng` | `deviceLng` |
| `akurasi` | `gpsAccuracy` |
| `waktu` | `reportedAt` |
| `keterangan` | `description` |
| `device_report_id` | `clientId` |

**Respons:**
- `201` untuk laporan baru, atau `200` untuk kiriman ulang dengan `clientId` yang sama (sesuai FR-13).
- Isi `report`:

  | Field web | Dipakai mobile sebagai |
  |---|---|
  | `id` | (baru) |
  | `reportNumber` | `report_no` |
  | `status` | `status` |
  | `isDuplicate` | `is_duplicate` |
  | `primaryReportNumber` | `main_report_no` |
  | `incidentId` | (baru) |

**Galat:**

| Web | Mobile |
|---|---|
| `422 OUTSIDE_SERVICE_AREA` | 8a (dulu `out_of_area`) |
| `422 LOCATION_UNAVAILABLE` | 8c. Mobile selalu mengirim koordinat perangkat, jadi ini hanya terjadi bila data rusak. |
| `422 VALIDATION_ERROR` | 8c |

### B.4 `GET /api/reports/mine` (UC-05)

`{ reports: [...] }` (dulu `{ data: [...] }`). Pemetaan field:

| Web | Mobile |
|---|---|
| `id` | (baru) |
| `reportNumber` | `report_no` |
| `photoUrl` (relatif, butuh token) | `foto_url` |
| `reportedAt` | `waktu` |
| `status` | `status` |
| `primaryReportNumber` | `main_report_no` |

Status yang dikirim web adalah status laporan, tetapi web mengubah semua laporan dalam satu kejadian bersama-sama, jadi nilainya sama dengan status kejadian (BR-09 terpenuhi).

### B.5 `GET /api/reports/:id`, bentuk Warga (UC-05, UC-10)

Pemetaan field:

| Mobile | Web |
|---|---|
| `report_no` | `reportNumber` |
| `foto_urls[]` | `[photoUrl]` (web hanya punya satu foto per laporan; tampil "1 / 1") |
| `waktu` | `reportedAt` |
| `lat`, `lng` | `latitude`, `longitude` |
| `akurasi` | **tidak ada (C2)** |
| `keterangan` | `description` (bisa `null` → `""`) |
| `main_report_no` | `primaryReportNumber` |
| `alasan_tolak` | `rejection.code` |
| `catatan_admin` | `rejection.note` |
| `petugas_polres.nama` | `handlingOfficer.name` |
| `riwayat[]` | `history[]` (`status`, `createdAt`). `actorName` diabaikan (T-07). |

Kode alasan tolak:

| Web | Mobile |
|---|---|
| `CONTROLLED_BURNING` | `wasteBurningOrControlled` |
| `LOCATION_MISMATCH` | `locationMismatch` |
| `UNCLEAR_PHOTO` | `unclearOrNotFire` |
| `PRANK` | `prank` |
| `OTHER` | `other` |

UC-10:
- `incident_id` → mobile memakai `id` laporan untuk `POST /api/reports/:id/close`.
- `konfirmasi_selesai` diturunkan dari entri `history` berstatus `CLOSED`:
  - `actorName` kosong, atau `note` = "Ditutup otomatis setelah 3 hari tanpa konfirmasi Warga" → `false` (ditutup otomatis);
  - selain itu → `true`.
- Batas konfirmasi tetap dihitung dari entri `RESOLVED` + 72 jam. Hasilnya sama dengan `autoCloseAt` web.

### B.6 Foto (UC-05, UC-08)

`GET /api/reports/:id/photo` butuh header `Authorization`, sedangkan `<img src>` tidak bisa membawanya. Mobile akan mengambil foto lewat `ApiClient` (dengan token), lalu menampilkannya sebagai *object URL*.

### B.7 `GET /api/notifications` (UC-07)

Web hanya mengirim `id`, `reportId`, `title`, `body`, `isRead`, `createdAt`. Pemetaan:

| Mobile | Dari web |
|---|---|
| `judul` | `title` |
| `isi` | `body` |
| `waktu` | `createdAt` |
| `isRead` | diabaikan (T-04) |
| `report_no` (Warga) | ketukan membuka detail memakai `reportId` |
| `incident_id` (Petugas) | ketukan membuka detail memakai `reportId`. Endpoint detail petugas menerima ID laporan mana pun dalam satu kejadian. |
| `jenis = penarikan` | diturunkan dari detail: bila penugasan Petugas yang masuk sudah ditarik, layar P2t yang dibuka (lihat B.9) |
| `recipient_id` | hanya diperlukan untuk push (C1); daftar dari API memang selalu milik pemilik token |

### B.8 `GET /api/assignments` (UC-08)

`{ assignments: [...] }`. Pemetaan:

| Mobile | Web |
|---|---|
| `incident_id` | `incidentId` (kunci daftar). Rute detail memakai `reportId`. |
| `main_report_no` | `reportNumber` |
| `status` | `status` |
| `prioritas` | `priority`: `EMERGENCY` → darurat, `NON_EMERGENCY` → tidak darurat, `null` |
| `waktu_ditugaskan` | `assignedAt` |

Bila satu kejadian muncul lebih dari sekali, mobile menggabungkannya menjadi satu entri dengan waktu paling awal (T-13).

### B.9 `GET /api/reports/:id`, bentuk petugas (UC-08, UC-09)

Pemetaan field:

| Mobile | Web |
|---|---|
| `incident_id` | `incident.id` |
| `main_report_no` | `primaryReport?.reportNumber ?? reportNumber` |
| `prioritas` | `priority?.value` |
| `foto_urls` | `[photoUrl]` |
| `akurasi` | `gpsAccuracy` (bisa `null` → 0) |
| `riwayat` | `history` dengan `type = "STATUS"` saja, tanpa nama pengubah |
| `penugasan_ditarik` | entri `sectorPersonnel` dengan `id` = `userId` sesi dan `withdrawnAt` terisi |

Data yang diabaikan karena tidak ada di spec mobile: `reporter`, `duplicates`, `dispositions`, `policeOfficer`, `hotspots`.

### B.10 `POST /api/reports/:id/status` (UC-09)

- Permintaan: `{ nextStatus: "IN_PROGRESS" | "RESOLVED" }`.
- Respons `200` hanya `{ message, report: { id, status } }`, bukan detail lengkap. Setelah berhasil, mobile memanggil `GET /api/reports/:id` untuk menampilkan riwayat terbaru.
- Galat:

  | Web | Mobile |
  |---|---|
  | `403 FORBIDDEN` / `403 NOT_ASSIGNED` | pengaman 403 |
  | `409 INVALID_TRANSITION` | rincian kiriman ulang 2a/5a |
  | `422` / lainnya | 2a/5a |

### B.11 `POST /api/reports/:id/close` (UC-10)

- Galat:

  | Web | Mobile |
  |---|---|
  | `409 ALREADY_CLOSED` | 6a |
  | `409 NOT_RESOLVED` / `409 ALREADY_PROCESSED` | 6a (muat ulang detail) |
  | `403` | 6c |
- Catatan aturan: web mengizinkan pelapor laporan ganda menutup kejadian (P-14). Mobile tetap hanya menampilkan tombol untuk laporan utama (spec T-07), jadi tidak ada perubahan perilaku di mobile.

## C. Kebutuhan mobile yang belum diakomodasi web (dikonfirmasi peneliti 2 Desember 2026)

Keputusan peneliti untuk ketiganya: **mobile tidak mengubah perilaku; diminta ke tim web.**

| Kode | Celah | Dampak di mobile |
|---|---|---|
| **C1** | Tidak ada `POST /devices` dan push FCM | UC-07: notifikasi tidak tampil di perangkat. Daftar notifikasi tetap jalan. Pendaftaran perangkat gagal tanpa pesan (sesuai FR-001a), tetapi selalu gagal. |
| **C2** | Detail laporan bentuk Warga tidak memuat akurasi GPS (`gpsAccuracy`). Bentuk petugas memuatnya. | UC-05: "Akurasi ±N m" di Detail Laporan tidak bisa diisi. |
| **C3** | Batas 300 karakter keterangan di web dihitung dengan `String.length` (UTF-16, emoji = 2), sedangkan mobile menghitung per *code point* (emoji = 1, D-4) | Keterangan ≤ 300 *code point* yang berisi emoji bisa ditolak `422`, dan Warga melihat galat umum 8c |

**Permintaan ke tim web:**
- **C1:** buat `POST /api/devices` (`{ token, platform }`, satu perangkat milik akun yang terakhir masuk) dan kirim push FCM dengan `data` minimal `reportId` dan `recipientId`. Sampai ada, mobile tetap memanggilnya; kegagalan tidak ditampilkan (FR-001a).
- **C2:** tambahkan `gpsAccuracy` pada `GET /api/reports/:id` bentuk Warga (`citizenDetail`). Mobile sudah membacanya; selama belum ada, nilainya 0.
- **C3:** hitung batas 300 karakter keterangan per *code point* (`[...description].length`), bukan `description.length`.

### Status implementasi mobile
- `src/shared/api/client.ts` sudah memakai format API web (bagian B).
- API tiruan (`src/shared/api/mock/index.ts`) meniru rute dan format web, sambil tetap memakai handler dan skenario BBT lama.
- Berkas `specs/00x-*/contracts/*.md` tetap menjadi catatan kontrak per UC. **Format kawat yang berlaku adalah dokumen ini.**

### Catatan untuk tim web (tidak menghalangi mobile)
- Notifikasi Warga dikirim **per laporan**, bukan satu per Warga per perubahan (spec mobile T-10). Warga yang punya dua laporan dalam satu kejadian akan menerima dua notifikasi.
- `assignedAt` memakai waktu penugasan dulu, baru waktu disposisi (`assignedAt ?? dispatchedAt`), bukan yang paling awal dari keduanya (T-13).

### Pembaruan 2 Desember 2026 (repo web `46b6079`)

C1, C2, C3 serta catatan notifikasi per Warga dan `assignedAt` sudah dipenuhi tim web. Rincian dan syarat FCM ada di `permintaan-ke-tim-web.md` bagian "Status pemenuhan". Satu-satunya penyesuaian mobile: pembacaan `data` push di `src/shared/lib/device-notifications.ts` (`reportId` → tujuan ketukan, `recipientId` → cek 3a, `createdAt` → waktu).

### Pembaruan 3 Desember 2026 (repo web `94ca6b7`)

`GET /api/areas/check` (UC-03 revisi FR-020) tersedia. Kesesuaiannya dengan mobile:
- path dan query `lat`, `lng`: sama;
- `inside` (boolean) → `AreaCheckData.inside`;
- `district.name` → `districtName`;
- `401` → \*a; `403`/`422`/galat lain → tanpa lencana (FR-020).

Tidak ada penyesuaian kode mobile.

