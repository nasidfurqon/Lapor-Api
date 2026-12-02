# Permintaan Tim Mobile ke Tim Web (API Lapor Api)

> **Untuk:** tim web, repo `laporapi-api-web`.
> **Dari:** tim mobile (Android).
> **Tanggal:** 2 Desember 2026.
> **Dasar:** pengecekan kode `apps/api/src` (commit `0731d2f`) terhadap kebutuhan aplikasi mobile UC-01 – UC-10.

Sebagian besar endpoint sudah sesuai. Perbedaan nama field, huruf besar status, bentuk galat, dan pemakaian UUID **sudah disesuaikan di sisi mobile**, jadi tidak perlu diubah.

Dokumen ini hanya berisi hal yang **belum ada** di API dan dibutuhkan aplikasi mobile.

---

## Wajib

### 1. Pendaftaran perangkat dan notifikasi push (UC-07)

**Masalah.** Belum ada `POST /api/devices` dan pengiriman push FCM. Akibatnya notifikasi tidak muncul di HP. Daftar notifikasi di dalam aplikasi (`GET /api/notifications`) sudah berjalan.

**Kebutuhan:**

```http
POST /api/devices
Authorization: Bearer <token>
Content-Type: application/json

{ "token": "<token FCM perangkat>", "platform": "android" }
```

| Aturan | Keterangan |
|---|---|
| Kapan dipanggil | Setiap kali pengguna berhasil masuk, dan setiap kali aplikasi dibuka dengan sesi tersimpan |
| Pemilik perangkat | Satu token perangkat hanya milik **akun yang terakhir masuk**. Bila token yang sama dikirim akun lain, kaitan lama dipindah, supaya notifikasi akun sebelumnya tidak lagi sampai ke HP itu. |
| Idempoten | Token dan akun yang sama dikirim berulang tidak membuat data ganda |
| Respons | `200`, `201`, atau `204`, isi bebas. `401` bila token sesi tidak sah. |

**Isi pesan push.** Setiap notifikasi yang disimpan di tabel `notifications` juga dikirim lewat FCM ke perangkat penerima:

```json
{
  "message": {
    "token": "<token perangkat>",
    "notification": { "title": "<sama dengan title di GET /api/notifications>", "body": "<sama dengan body>" },
    "data": {
      "id": "<id notifikasi>",
      "reportId": "<reportId notifikasi>",
      "recipientId": "<id pengguna penerima>",
      "createdAt": "<ISO 8601>"
    },
    "android": { "priority": "high" }
  }
}
```

- `title` dan `body` harus **sama persis** dengan item di `GET /api/notifications`.
- `recipientId` dipakai aplikasi agar notifikasi milik akun lain tidak membuka detail laporan.
- Semua nilai `data` berupa string. Tanpa tombol aksi di notifikasi.

---

### 2. Akurasi GPS pada detail laporan untuk Warga (UC-05)

**Masalah.** `GET /api/reports/:id` untuk peran `CITIZEN` (fungsi `citizenDetail` di `services/citizen-view.ts`) tidak mengirim `gpsAccuracy`. Layar Detail Laporan Warga menampilkan "Akurasi ±N m". Detail untuk petugas sudah mengirimnya.

**Kebutuhan:** tambahkan satu field di objek `report`:

```json
"gpsAccuracy": 8
```

Satuannya meter, nilainya sama dengan `gpsAccuracy` yang dikirim saat laporan dibuat. Bila tidak ada, isi `null`.

---

### 3. Cara menghitung batas 300 karakter keterangan (UC-03)

**Masalah.** `services/report-service.ts` memeriksa `description.length > 300`. `String.length` di JavaScript menghitung satuan UTF-16, sehingga satu emoji dihitung 2. Aplikasi mobile menghitung per karakter (*code point*), sehingga emoji dihitung 1. Akibatnya keterangan yang di aplikasi masih ≤ 300 karakter bisa ditolak API dengan `422`, dan Warga hanya melihat pesan "Gagal mengirim laporan".

**Kebutuhan:** hitung per *code point*:

```ts
if ([...description].length > DESCRIPTION_MAX) errors.description = `Keterangan maksimal ${DESCRIPTION_MAX} karakter`;
```

---

## Disarankan (tidak menghalangi aplikasi mobile)

| No | Hal | Kondisi sekarang | Harapan mobile |
|---|---|---|---|
| 4 | Notifikasi perubahan status untuk Warga | dikirim **per laporan**. Warga yang punya dua laporan dalam satu kejadian menerima dua notifikasi untuk satu perubahan. | satu notifikasi per Warga per perubahan, dengan `reportId` = laporan **terbaru** milik Warga itu pada kejadian tersebut |
| 5 | `assignedAt` di `GET /api/assignments` | `assignedAt ?? dispatchedAt` (waktu penugasan didahulukan) | waktu **paling awal** dari penugasan dan disposisi untuk petugas itu |
| 6 | Penerima notifikasi penugasan dan penarikan personel Polsek | perlu dipastikan | hanya personel Polsek yang ditugaskan. Notifikasi disposisi dikirim ke seluruh Petugas Instansi, termasuk personel Polsek. |

---

## Untuk informasi: yang sudah disesuaikan di sisi mobile

Hal-hal berikut **tidak perlu diubah** oleh tim web:

- Path `/api/...`, status huruf besar, dan bentuk galat `{ error: { code, message, fields } }`.
- Nama field: `phoneNumber`, `deviceLat`, `clientId`, `reportNumber`, `primaryReportNumber`, `history`, `rejection`, dan seterusnya.
- Endpoint memakai UUID `id`. Mobile menerjemahkan nomor `LA-xxxx` ke UUID sendiri.
- Masuk dengan `channel: "android"`. `403 ACCOUNT_INACTIVE` dan `403 CHANNEL_NOT_ALLOWED` dibedakan lewat `code`.
- `POST /api/reports/:id/status` hanya membalas status baru. Mobile memuat ulang detail sesudahnya.
- Foto lewat `GET /api/reports/:id/photo` dengan header Authorization.
- Penugasan ditarik dibaca dari `sectorPersonnel[].withdrawnAt`.
- Ditutup otomatis dibaca dari catatan riwayat "Ditutup otomatis setelah 3 hari tanpa konfirmasi Warga". **Mohon teks catatan ini tidak diubah**, atau beri tahu kami bila diubah.
- Satu foto per laporan.

Rincian pemetaan lengkap ada di `docs/03-api/kesesuaian-api-web.md` repo mobile.

## Status pemenuhan (dicek 2 Desember 2026, repo web commit `46b6079`)

| No | Permintaan | Status di API web | Penyesuaian di mobile |
|---|---|---|---|
| 1 | `POST /api/devices` + push FCM | **Dipenuhi.** `routes/devices.ts`, `DeviceService` (satu token = akun terakhir masuk, idempoten), `PushService` (FCM HTTP v1; `data`: `id`, `reportId`, `recipientId`, `createdAt`) | `device-notifications.ts` membaca `data` versi web. `registerDevice()` sudah sesuai. |
| 2 | `gpsAccuracy` pada detail Warga | **Dipenuhi** (`citizen-view.ts`) | tidak perlu; `client.ts` sudah membacanya |
| 3 | Batas 300 per *code point* | **Dipenuhi** (`[...description].length`) | tidak perlu |
| 4 | Satu notifikasi per Warga per perubahan | **Dipenuhi** (`NotificationService.latestPerCitizen`) | tidak perlu |
| 5 | `assignedAt` paling awal | **Dipenuhi** (`LEAST(a.assigned_at, dp.dispatched_at)`) | tidak perlu |
| 6 | Penerima penugasan/penarikan personel Polsek | **Sesuai**: penugasan dan penarikan hanya ke personel yang ditugaskan; disposisi ke seluruh Petugas Instansi termasuk personel Polsek | tidak perlu |

**Syarat agar push benar-benar sampai:**
- Server API harus diberi `FCM_SERVICE_ACCOUNT_FILE` atau `FCM_SERVICE_ACCOUNT_JSON`. Tanpa itu, push dilewati diam-diam.
- Service account tersebut harus dari **proyek Firebase yang sama** dengan `android/app/google-services.json` aplikasi mobile.
- Teks catatan tutup otomatis tetap "Ditutup otomatis setelah 3 hari tanpa konfirmasi Warga" (sesuai permintaan).

---

## Permintaan tambahan (3 Desember 2026)

### 7. Pemeriksaan wilayah Sekadau untuk Warga (UC-03 clarify 2026-12-02)

**Kebutuhan.** Beranda Warga menampilkan koordinat Warga dan memberi tahu bila Warga berada di luar Kabupaten Sekadau, **sebelum** laporan dibuat. Aturan proyek: aplikasi mobile tidak menentukan wilayah sendiri, jadi pemeriksaannya harus lewat API, memakai batas kecamatan yang sama dengan `POST /api/reports` (`OUTSIDE_SERVICE_AREA`).

**Usulan endpoint:**

```http
GET /api/areas/check?lat=-0.0312&lng=110.9876
Authorization: Bearer <token>   (peran CITIZEN)
```

Respons `200`:

```json
{ "inside": true, "district": { "name": "Sekadau Hilir" } }
```

Bila di luar wilayah: `{ "inside": false, "district": null }`.

| Kode | Arti |
|---|---|
| `200` | hasil pemeriksaan (`inside` wajib boolean) |
| `422 VALIDATION_ERROR` | `lat`/`lng` kosong atau bukan angka dalam rentang |
| `401` | token tidak sah |

- Hasil **harus sama** dengan pemeriksaan wilayah di `POST /api/reports`. Titik yang dinyatakan `inside: true` tidak boleh ditolak `OUTSIDE_SERVICE_AREA` saat dikirim, dan sebaliknya.
- Tanpa efek samping. Tidak menyimpan koordinat Warga (data pribadi).
- Selama endpoint belum ada, aplikasi menganggap pemeriksaan gagal: lencana tidak tampil dan Warga tetap dapat melapor. API tetap menolak di akhir (8a).

**Status butir 7 (dicek 3 Desember 2026, repo web `94ca6b7`): dipenuhi.**

- `GET /api/areas/check` ada di `apps/api/src/routes/areas.ts` dengan `AreaService`, hanya untuk Warga (`403` untuk peran lain).
- Endpoint memakai `GeoService.findDistrict` yang sama dengan `POST /api/reports`, jadi hasilnya selalu konsisten dengan `OUTSIDE_SERVICE_AREA`.
- Balikan `{ inside, district: { name } | null }`, `422` untuk `lat`/`lng` tidak sah, dan `Cache-Control: no-store`. Koordinat tidak disimpan.
- Sudah sesuai dengan `ApiClient.checkArea()` mobile, jadi mobile tidak perlu diubah.

