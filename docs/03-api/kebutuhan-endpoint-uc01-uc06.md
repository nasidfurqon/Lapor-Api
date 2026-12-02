# Kebutuhan Endpoint API Aplikasi Mobile Lapor Api (UC-01 – UC-06)

> **Untuk:** tim web (layanan REST API).
> **Dari:** tim mobile (Android).
> **Tanggal:** 1 Desember 2026.
> **Status:** usulan dari mobile, belum menjadi kontrak final. Nama *endpoint* dan nama *field* boleh diganti tim web, asalkan isi dan aturannya terpenuhi. Kalau ada yang berbeda, mohon dikabari supaya aplikasi bisa disesuaikan.
> **Sumber rinci:** `specs/00x-*/contracts/*.md` di repositori mobile.

## Ringkasan

Sampai UC-06, aplikasi mobile membutuhkan **5 endpoint**:

| No | Endpoint | Untuk apa | Use case | Pakai token? |
|---|---|---|---|---|
| 1 | `POST /auth/register` | Warga mendaftar akun | UC-01 | tidak |
| 2 | `POST /auth/login` | Masuk, mendapat token dan peran | UC-02 (+ UC-04) | tidak |
| 3 | `POST /reports` | Mengirim laporan kebakaran (juga kirim ulang draf) | UC-03, UC-04 | ya |
| 4 | `GET /reports/mine` | Daftar laporan milik Warga yang masuk | UC-05 | ya |
| 5 | `GET /reports/{report_no}` | Detail satu laporan dan riwayat statusnya | UC-05 (nanti juga UC-10) | ya |

Use case yang tidak menambah endpoint:
- **UC-04 Simpan dan Kirim Ulang Draf.** Draf disimpan di HP. Kirim ulang memakai `POST /reports` (no. 3) dengan aturan idempoten. UC-04 juga membutuhkan `user_id` di respons masuk (no. 2).
- **UC-06 Hubungi 110.** Aplikasi hanya membuka aplikasi telepon dengan nomor 110. Tidak ada panggilan API.
- **Keluar (*logout*).** Saat ini token hanya dihapus dari HP, tanpa endpoint. Kalau tim web ingin token dicabut di server, silakan usulkan `POST /auth/logout`.

---

## A. Aturan umum (berlaku untuk semua endpoint)

| No | Aturan | Alasan |
|---|---|---|
| A1 | Semua lewat **HTTPS** dengan format **JSON**, kecuali `POST /reports` yang memakai `multipart/form-data` | NFR-04/NFR-05 draf tim web. Laporan membawa berkas foto. |
| A2 | Endpoint bertoken memakai header `Authorization: Bearer <token>` | Satu pola autentikasi untuk semua permintaan |
| A3 | **401** pada endpoint bertoken berarti token tidak sah atau kedaluwarsa. Aplikasi akan menghapus sesi dan membuka layar Masuk. | UC-02 alur \*a. Jangan pakai 401 untuk arti lain di endpoint bertoken. |
| A4 | 401 pada `POST /auth/login` berarti nomor HP atau kata sandi salah, **bukan** sesi berakhir | UC-02 4a |
| A5 | Bentuk galat 422: `{ "code"?: string, "message": string, "errors"?: { "<nama_field>": ["pesan", …] } }` | Aplikasi menampilkan pesan per isian. `code` dipakai untuk membedakan kasus khusus, misalnya `out_of_area`. |
| A6 | Waktu dalam **ISO 8601 dengan zona waktu**, contoh `2026-11-17T10:02:00+07:00` | Waktu lapor dan riwayat status ditampilkan dalam WIB |
| A7 | Nilai status memakai kode Inggris: `received`, `verified`, `assigned`, `in_progress`, `resolved`, `closed`, `rejected` | Label Indonesia diatur di aplikasi. Status lain akan dianggap respons tak terduga. |
| A8 | Nomor laporan berformat `LA-xxxx`, contoh `LA-2041` | Sudah diusulkan di draf tim web |
| A9 | URL foto di respons harus bisa dimuat langsung oleh tag `<img>`, **tanpa** header Authorization. Misalnya URL publik yang sulit ditebak atau *signed URL* yang berlaku cukup lama. | Peramban di dalam aplikasi tidak bisa menambahkan token saat memuat gambar |
| A10 | Aplikasi menunggu jawaban maksimal **15 detik**, atau **60 detik** untuk `POST /reports` (unggah foto) | Lewat dari itu dianggap tidak ada koneksi |

---

## B. Rincian endpoint

### 1. `POST /auth/register` (UC-01 Daftar Akun)

**Kebutuhan:** Warga membuat akun sendiri dari aplikasi agar bisa mengirim laporan. Akun petugas dan admin dibuat di web admin, bukan lewat endpoint ini.

**Permintaan** (`application/json`, tanpa token):

```json
{ "nama": "Budi Santoso", "no_hp": "081234567890", "alamat": "Desa Sungai Ayak, Belitang Hilir", "kata_sandi": "rahasia123" }
```

| Field | Wajib | Keterangan |
|---|---|---|
| `nama` | ya | |
| `no_hp` | ya | Dikirim apa adanya. Aplikasi tidak memeriksa format, jadi pemeriksaan format ada di API (balas 422 bila salah). |
| `alamat` | ya | |
| `kata_sandi` | ya | Minimal 8 karakter. Disimpan sebagai hash (NFR-02). |

**Respons:**

| Kode | Badan | Arti di aplikasi |
|---|---|---|
| `201` | bebas (tidak dibaca) | Berhasil, lalu Warga diarahkan ke layar Masuk |
| `409` | bebas | "Nomor HP sudah terdaftar" |
| `422` | format A5, contoh `{ "message": "Data tidak valid", "errors": { "no_hp": ["Format nomor HP tidak sesuai"] } }` | Pesan ditampilkan di isian yang sesuai. Kunci `errors` memakai nama field permintaan. |
| `5xx` | bebas | "Pendaftaran gagal, coba lagi" |

**Perlu disepakati:**
- Draf tim web (FR-01) meminta **email**, sedangkan spec mobile meminta **alamat** dan tidak meminta email. Mohon tetapkan salah satu. Kalau email wajib, spec mobile perlu diubah lewat clarify.

---

### 2. `POST /auth/login` (UC-02 Masuk; tambahan UC-04)

**Kebutuhan:** Warga, Petugas Polres, dan Petugas Instansi masuk ke aplikasi. Dari respons, aplikasi perlu tahu **peran** untuk membuka beranda yang tepat dan menolak admin, **token** untuk permintaan berikutnya, serta **user_id** supaya draf laporan di HP terpisah per akun bila satu HP dipakai beberapa orang.

**Permintaan** (`application/json`, tanpa token):

```json
{ "no_hp": "081234567890", "kata_sandi": "rahasia123" }
```

**Respons 200:**

```json
{ "token": "eyJhbGciOi…", "peran": "warga", "user_id": "1042", "nama": "Budi Santoso", "instansi": null }
```

| Field | Wajib | Keterangan |
|---|---|---|
| `token` | ya | Token sesi. Disimpan aman di HP. Kosong berarti respons dianggap galat. |
| `peran` | ya | Salah satu dari `warga`, `petugas_polres`, `petugas_instansi`. Personel Polsek termasuk `petugas_instansi`. |
| `user_id` | ya | String atau angka, **stabil per akun** (tidak berubah setiap kali masuk). Dipakai sebagai pemilik draf. |
| `nama` | tidak | Untuk tampilan |
| `instansi` | tidak | Nama instansi Petugas Instansi, misalnya "Damkar" atau "Polsek Belitang". `null` untuk Warga. |

**Respons galat:**

| Kode | Arti | Pesan di aplikasi |
|---|---|---|
| `401` | Nomor HP atau kata sandi salah | "Nomor HP atau kata sandi salah" |
| `423` | Akun dinonaktifkan | Akun tidak aktif |
| `403` | Akun berperan Admin Polres atau Admin Polsek (admin hanya memakai web) | Akun tidak bisa dipakai di aplikasi mobile |
| `5xx` / lainnya | Galat server | Gagal masuk, coba lagi |

**Perlu disepakati:**
- Kode **423** untuk akun nonaktif dan **403** untuk admin. Kalau API tetap mengembalikan 200 untuk admin, nilai `peran`-nya apa? Aplikasi saat ini mengenali `admin`, `admin_polres`, dan `admin_polsek`.
- Draf tim web (FR-02) mengizinkan masuk dengan **email**. Spec mobile hanya memakai nomor HP.
- Berapa lama token berlaku, dan apakah ada *refresh token*? Saat ini aplikasi hanya meminta Warga masuk ulang setelah 401.

---

### 3. `POST /reports` (UC-03 Kirim Laporan; UC-04 Kirim Ulang Draf)

**Kebutuhan:** Warga mengirim laporan kebakaran berisi satu foto, lokasi GPS perangkat, waktu, dan keterangan opsional. API yang memeriksa wilayah Sekadau, laporan ganda (≤ 50 m), dan memberi nomor laporan. Kalau sinyal putus, laporan disimpan sebagai draf di HP lalu dikirim ulang, jadi API harus **idempoten** agar laporan tidak tercatat dua kali.

**Permintaan** (`multipart/form-data`, bertoken, hanya peran `warga`):

| Field | Tipe | Keterangan |
|---|---|---|
| `foto` | berkas `image/jpeg` | Sudah diperkecil di HP. EXIF asli, termasuk GPS bila ada, tetap disertakan (untuk FR-08 dan FR-09 tim web). |
| `lat` | desimal | Lintang dari GPS perangkat |
| `lng` | desimal | Bujur dari GPS perangkat |
| `akurasi` | angka (meter) | Akurasi GPS perangkat |
| `waktu` | ISO 8601 | Waktu foto diambil |
| `keterangan` | string | Boleh kosong. Maksimal **300 karakter**, dihitung per *code point* (emoji = 1), tanpa memangkas spasi. |
| `device_report_id` | UUID | Nomor unik buatan HP untuk setiap laporan. Kiriman ulang draf memakai nilai **yang sama**. |

**Respons berhasil:**

| Kasus | Kode | Badan |
|---|---|---|
| Laporan baru | `201` | `{ "report_no": "LA-0042", "status": "received", "is_duplicate": false, "main_report_no": null }` |
| Laporan ganda (≤ 50 m dari kejadian terbuka) | `201` | `{ "report_no": "LA-0043", "status": "verified", "is_duplicate": true, "main_report_no": "LA-0042" }` |
| Kiriman ulang dengan `device_report_id` yang sudah tersimpan | `200` | Isi **sama persis** dengan jawaban kiriman pertama. Tidak membuat laporan baru dan bukan galat. |

| Field | Keterangan |
|---|---|
| `report_no` | Nomor laporan **milik Warga ini**, juga pada laporan ganda |
| `status` | **Status kejadian** yang diikuti laporan ini (A7). Untuk laporan ganda, ini status kejadian utama. |
| `is_duplicate` | `true` bila digabung ke kejadian yang sudah ada |
| `main_report_no` | Nomor laporan utama bila ganda, selain itu `null` |

**Respons galat:**

| Kode | Badan | Arti di aplikasi |
|---|---|---|
| `422` | `{ "code": "out_of_area", "message": "…" }` | Lokasi di luar Kabupaten Sekadau. Laporan tidak disimpan dan Warga diarahkan menghubungi 110. **`code` ini wajib** agar bisa dibedakan dari galat validasi. |
| `422` | `{ "message": "…", "errors": { "foto": ["Berkas bukan gambar"] } }` | Validasi gagal (tanpa foto, bukan gambar, keterangan > 300) |
| `401` | — | Sesi berakhir (A3). Laporan disimpan sebagai draf. |
| `403` | — | Akun bukan Warga |
| `5xx` | — | "Gagal mengirim laporan, coba lagi" |

**Perlu disepakati:**
- `code: "out_of_area"` pada 422.
- Idempotensi `device_report_id` (FR-13 tim web, sudah **[SEPAKATI]**). Sampai kapan ID disimpan di server?
- Cara menghitung 300 karakter (per *code point*).
- Bagaimana dengan laporan ganda pada kejadian yang sudah `resolved` (P-15)? Apakah masih digabung atau dibuat kejadian baru?

---

### 4. `GET /reports/mine` (UC-05 Riwayat dan Status Laporan)

**Kebutuhan:** Warga melihat daftar semua laporan yang pernah dikirim beserta status penanganannya. Data yang sama dipakai untuk bagian **Laporan Terakhir** di Beranda Warga (3 laporan terbaru). Saringan menurut status dilakukan di aplikasi, jadi API cukup mengembalikan seluruh daftar.

**Permintaan:** `GET /reports/mine` (bertoken). Parameter `?status=` boleh disediakan tetapi belum dipakai aplikasi.

**Respons 200:**

```json
{
  "data": [
    { "report_no": "LA-0102", "foto_url": "https://…/LA-0102-1.jpg", "waktu": "2026-11-17T10:02:00+07:00", "status": "assigned", "main_report_no": "LA-0100" },
    { "report_no": "LA-0098", "foto_url": "https://…/LA-0098-1.jpg", "waktu": "2026-11-10T08:15:00+07:00", "status": "rejected", "main_report_no": null }
  ]
}
```

| Field | Wajib | Keterangan |
|---|---|---|
| `data` | ya | Larik, boleh kosong `[]` |
| `report_no` | ya | |
| `foto_url` | ya | Foto pertama, untuk gambar mini di kartu (A9) |
| `waktu` | ya | Waktu lapor |
| `status` | ya | **Status kejadian**, bukan status laporan (BR-09). Laporan ganda ikut status kejadian utamanya. |
| `main_report_no` | ya | Nomor laporan utama bila ganda, selain itu `null` |

**Galat:** `401` (A3); kode lain atau tidak terhubung → "Gagal memuat laporan" dengan tombol Coba Lagi.

**Perlu disepakati:**
- Hanya laporan **milik pemilik token** yang dikembalikan.
- Tanpa *pagination* dulu (satu Warga diperkirakan tidak punya banyak laporan). Kalau tim web ingin *pagination*, mohon usulkan formatnya.

---

### 5. `GET /reports/{report_no}` (UC-05; nanti dipakai juga UC-10)

**Kebutuhan:** Warga membuka satu laporan untuk melihat foto, lokasi di peta, keterangan, status saat ini, siapa Petugas Polres yang menangani, alasan bila ditolak, laporan utama bila ganda, dan **riwayat status bertanggal**.

**Permintaan:** `GET /reports/LA-0105` (bertoken). Nomor di-*encode* URL.

**Respons 200:**

```json
{
  "report_no": "LA-0105",
  "foto_urls": ["https://…/1.jpg", "https://…/2.jpg"],
  "waktu": "2026-11-17T10:02:00+07:00",
  "lat": -0.0312, "lng": 110.9876, "akurasi": 8,
  "keterangan": "Asap tebal di belakang kebun",
  "status": "rejected",
  "main_report_no": "LA-0104",
  "alasan_tolak": "lainnya",
  "catatan_admin": null,
  "petugas_polres": null,
  "riwayat": [
    { "status": "received", "waktu": "2026-11-17T10:02:00+07:00" },
    { "status": "rejected", "waktu": "2026-11-17T11:30:00+07:00" }
  ]
}
```

| Field | Wajib | Keterangan |
|---|---|---|
| `report_no` | ya | |
| `foto_urls` | ya (≥ 1) | Semua foto, berurutan (A9) |
| `waktu` | ya | Waktu lapor |
| `lat`, `lng` | ya | Angka, untuk peta |
| `akurasi` | ya | Meter |
| `keterangan` | ya | Boleh string kosong |
| `status` | ya | Status kejadian (A7) |
| `main_report_no` | ya | `null` bila bukan laporan ganda |
| `alasan_tolak` | ya bila `rejected` | Kode baku BR-13, lihat tabel di bawah |
| `catatan_admin` | tidak | Catatan admin saat menolak, terutama untuk alasan `lainnya` |
| `petugas_polres` | tidak | `{ "nama": "Bripka Andi" }` atau `null`. **Hanya nama**, tanpa posisi, lokasi, atau nomor HP (BR-14). |
| `riwayat` | ya (≥ 1) | Urut dari yang terlama. **Tanpa** nama pengubah status. |

**Kode `alasan_tolak` (BR-13):**

| Kode | Label di aplikasi |
|---|---|
| `pembakaran_terkendali` | Pembakaran sampah atau terkendali |
| `lokasi_tidak_sesuai` | Lokasi tidak sesuai |
| `foto_tidak_jelas` | Foto tidak jelas atau bukan kebakaran |
| `laporan_iseng` | Laporan iseng |
| `lainnya` | Lainnya |

**Galat:** `401` (A3). `403` (bukan pemilik), `404` (tidak ada), atau `5xx` → "Gagal memuat detail" dengan tombol Coba Lagi.

**Perlu disepakati:**
- Daftar kode alasan tolak di atas harus sama dengan pilihan di web admin.
- Warga hanya boleh membuka laporan miliknya sendiri; laporan orang lain dibalas `403` atau `404`.
- Untuk UC-10 nanti akan ditambah `resolved_at` (waktu pemadaman dinyatakan selesai).

---

## C. Ringkasan butir yang perlu dijawab tim web

| No | Butir | Endpoint |
|---|---|---|
| 1 | Pendaftaran memakai **alamat** (mobile) atau **email** (draf web)? | 1 |
| 2 | Masuk hanya dengan nomor HP, atau juga email? | 2 |
| 3 | Kode 423 (akun nonaktif) dan 403 (admin); nilai `peran` untuk admin | 2 |
| 4 | `user_id` stabil per akun di respons masuk | 2 |
| 5 | Masa berlaku token dan perlu tidaknya *refresh token* / `POST /auth/logout` | 2 |
| 6 | `code: "out_of_area"` pada 422 | 3 |
| 7 | Idempotensi `device_report_id` (200 dengan isi lama) dan lama penyimpanan ID | 3 |
| 8 | Hitungan 300 karakter per *code point* | 3 |
| 9 | Laporan ganda pada kejadian yang sudah `resolved` (P-15) | 3 |
| 10 | `status` di daftar dan detail = **status kejadian** (BR-09) | 4, 5 |
| 11 | URL foto bisa dimuat tanpa header Authorization | 4, 5 |
| 12 | Kode `alasan_tolak` baku (BR-13) | 5 |
| 13 | `petugas_polres` hanya nama; `riwayat` tanpa nama pengubah | 5 |
| 14 | Nama status: draf web memakai nama lama; mobile memakai 7 kode di A7 | semua |
