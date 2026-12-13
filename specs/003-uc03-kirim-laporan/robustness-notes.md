# Catatan Robustness · UC-03 Mengirim laporan karhutla

> **STATUS:** FIX (PDR-UC-03, 2026-11-30) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-03.md` v0.7 dan bagian Clarifications sesi 2026-11-30)
> STATUS: FIX (PDR-UC-03, 2026-11-30). Bahan PDR: `docs/02-review/PDR-UC-03.md`. Empat boundary di luar storyboard (`Layar Pratinjau Foto`, `Dialog Batalkan Laporan`, `Kamera Perangkat`, `Pengaturan Perangkat`) disetujui peneliti.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| 1 | Warga menekan LAPOR di beranda; izin diperiksa | Warga (actor), Layar Beranda Warga, *Mulai laporan*, *Periksa izin kamera dan lokasi* | A → BB → C1 → CI |
| 2 | Kamera terbuka; Warga memotret; pratinjau Ulangi / Lanjutkan; satu foto | *Buka kamera*, Kamera Perangkat, *Tampilkan pratinjau foto*, Layar Pratinjau Foto, *Simpan foto dan waktu lapor*, Foto, Laporan, Layar Isi Laporan | CI → C2 → BK; A → BK → CP → BP; A → BP; BP → C2 (Ulangi); BP → CF (Lanjutkan); CF → EF; CF → EL; CF → BL |
| 3 | Lokasi GPS dan akurasi diambil saat layar Isi Laporan terbuka; waktu lapor = waktu foto | *Ambil lokasi GPS*, Lokasi, *Simpan foto dan waktu lapor*, Laporan, Layar Isi Laporan | CF → C3 → ELo; C3 → BL; waktu dicatat di CF → EL |
| 4 | Warga menulis keterangan; penghitung "n/300", ketikan > 300 tidak dipotong | Warga, Layar Isi Laporan, *Hitung karakter keterangan* | A → BL → CH → BL |
| 5 | Warga menekan Kirim Laporan | Warga, Layar Isi Laporan, *Periksa isian laporan* | A → BL → C6 |
| 6 | Memeriksa foto, lokasi, dan keterangan ≤ 300 | *Periksa isian laporan*, Laporan, Foto, Lokasi | C6 → EL; C6 → EF; C6 → ELo |
| 7 | Memperkecil foto tanpa menghapus EXIF lokasi, mengirim beserta nomor unik perangkat | *Perkecil foto*, Foto, *Kirim laporan*, Laporan, API Lapor Api | C6 → C7 → EF; C7 → C7k → EL; C7k → API |
| 8 | API menyimpan sebagai kejadian baru berstatus Diterima, mengembalikan nomor laporan | API Lapor Api, *Kirim laporan*, *Tampilkan laporan terkirim* | C7k → API (penyimpanan, wilayah, jarak di API); C7k → C9 |
| 9 | Layar Laporan Terkirim: "Laporan terkirim", nomor, status Diterima, Kembali ke Beranda | *Tampilkan laporan terkirim*, Laporan, Kejadian, Status Penanganan, Layar Laporan Terkirim, *Kembali ke beranda* | C9 → EL/EK/ES; C9 → BT → A; BT → CB → BB |
| 2a | Izin belum ada: penjelasan + Lanjutkan, minta izin berurutan; ditolak (atau permanen): pesan + Buka Pengaturan / Kembali | *2a Tampilkan penjelasan izin*, Layar Izin Kamera dan Lokasi, *2a Minta izin*, *2a Tampilkan cara mengaktifkan izin*, *2a Buka pengaturan izin*, Pengaturan Perangkat, *Kembali ke beranda* | CI → C2a1 → BI; A → BI → C2a2; C2a2 → C2 (diizinkan); C2a2 → C2a3 (ditolak); CI → C2a3 (permanen); C2a3 → BI; BI → C2a4 → BS; BI → CB → BB |
| 2b | Kamera dibatalkan sebelum ada foto: kembali ke Beranda | Kamera Perangkat, *Kembali ke beranda* | BK → CB → BB |
| 3a | Lokasi gagal 30 detik / layanan mati: pesan + Coba Lagi | *3a Tampilkan aktifkan GPS*, Layar Isi Laporan, *Ambil lokasi GPS* | C3 → C3a → BL; BL → C3 (Coba Lagi) |
| 4a | Keluar sebelum Kirim: "Batalkan laporan?"; ya = isian dibuang, ke Beranda; tidak = tetap | *4a Tampilkan konfirmasi batal*, Dialog Batalkan Laporan, *Buang isian laporan*, *4a Lanjutkan mengisi*, Laporan, *Kembali ke beranda* | BL → C4a → BD; A → BD; BD → CX → EL; CX → CB → BB; BD → C4b → BL |
| 6a | Keterangan > 300 (atau foto belum ada, pengaman): pesan pada bagian yang salah; lokasi belum ada: pesan 3a | *6a Tandai bagian yang salah*, *3a Tampilkan aktifkan GPS*, Layar Isi Laporan | C6 → C6a → BL; C6 → C3a → BL (C7, C7k tidak dilalui) |
| 7a | Tidak terhubung / gagal terhubung / batas waktu habis: lanjut ke UC-04 | *7a Lanjut ke UC-04* | C7k → C7a |
| 8a | Di luar Sekadau: pesan + Telepon 110 + Kembali ke Beranda; isian dibuang | *8a Tampilkan di luar wilayah*, Layar Di Luar Wilayah, *Buang isian laporan*, *Kembali ke beranda* | C7k → C8a → BW → A; C8a → CX → EL; BW → CB → BB |
| 8b | Laporan ganda: pesan, nomor laporan Warga, nomor laporan utama, status yang diikuti, Kembali ke Beranda | *8b Tampilkan laporan ganda*, Laporan, Kejadian, Status Penanganan, Layar Laporan Ganda, *Kembali ke beranda* | C7k → C8b → EL/EK/ES; C8b → BG → A; BG → CB → BB |
| 8c | Galat validasi API / server / respons tak terduga: "Gagal mengirim laporan, coba lagi"; isian tetap | *8c Tampilkan gagal mengirim*, Layar Isi Laporan | C7k → C8c → BL |
| \*a | 401 saat mengirim: alur \*a UC-02 | *\*a Lanjut ke sesi berakhir UC-02* | C7k → CXa (rincian di robustness UC-02) |

**Ringkasan:** 19 dari 19 langkah terpetakan (9 alur utama, 10 alur alternatif).

**Perubahan dari versi sebelum clarify:**
- Boundary baru `Layar Pratinjau Foto` dan control `Tampilkan pratinjau foto`; Ulangi kembali ke `Buka kamera` (T-06).
- Control `Simpan foto laporan` menjadi `Simpan foto dan waktu lapor` (waktu lapor = waktu foto, T-05); control `Ambil lokasi GPS dan waktu` menjadi `Ambil lokasi GPS`, dipanggil saat layar Isi Laporan terbuka; Coba Lagi `BL → C3`; `Periksa isian laporan` kini memeriksa `Lokasi` dan dapat menuju 3a (T-03, T-04).
- Alternatif baru 2b (`BK → CB`) dan 4a (`Dialog Batalkan Laporan`, `4a Tampilkan konfirmasi batal`, `4a Lanjutkan mengisi`, `Buang isian laporan`) (T-06, T-13).
- 2a: tombol Buka Pengaturan (`2a Buka pengaturan izin` → boundary `Pengaturan Perangkat`) dan Kembali; penolakan permanen `CI → C2a3` (T-02).
- Control `Hitung karakter keterangan` untuk penghitung "n/300" (T-12).
- Control bersama `Kembali ke beranda` untuk 2a, 2b, 4a, dan tombol Kembali ke Beranda di S5, S5b, S5c (T-11).
- 8a membuang isian (`C8a → CX`); 8b memakai `Laporan` untuk nomor laporan Warga (T-11).
- Alternatif baru 8c dan \*a (T-07). 7a kini mencakup batas waktu habis; tidak ada perubahan objek (T-09).
- Teks pesan hasil clarify ditambahkan ke `note` sebagai rincian (T-01).

**Catatan gambar:**
- **Boundary layar** memakai nama storyboard: `Layar Beranda Warga` (S3), `Layar Izin Kamera dan Lokasi` (S3a), `Layar Isi Laporan` (S4 dan S4b), `Layar Laporan Terkirim` (S5), `Layar Di Luar Wilayah` (S5b), `Layar Laporan Ganda` (S5c). S4b digambar sebagai keadaan `Layar Isi Laporan` (§2.3 butir 4 dan 12). Pesan 3a, 6a, dan 8c tampil di layar yang sama.
- **Boundary di luar storyboard** (perlu ditambahkan ke storyboard atau disetujui di PDR):
  - `Layar Pratinjau Foto`: lahir dari clarify langkah 2. Usulan kode storyboard: **S3b Pratinjau Foto**.
  - `Dialog Batalkan Laporan`: dialog konfirmasi 4a (§2.1 menyebut dialog sebagai boundary). Usulan: **S4c Konfirmasi Batal**.
  - `Kamera Perangkat` dan `Pengaturan Perangkat`: antarmuka sistem perangkat, bukan layar aplikasi dan bukan *domain object*.
- **GPS** tidak digambar sebagai boundary karena tidak ada interaksi aktor dengannya (§2.3 butir 8).
- **UC-04, UC-02, UC-06** (§2.3 butir 7): simbol `usecase` dilarang (§2.1), jadi UC-04 diwakili `7a Lanjut ke UC-04` dan \*a UC-02 diwakili `~*a Lanjut ke sesi berakhir UC-02`. Tombol Telepon 110 adalah isi `Layar Di Luar Wilayah`; menekannya adalah UC-06.
- **Tanda `*`**: pelajaran dari UC-02 (`PERLU TINJAU ULANG` di `specs/002-uc02-masuk/robustness-notes.md` §5), jadi `note` dan nama control memakai `~*a` agar tidak dirender sebagai butir daftar.
- **Langkah 8 dan pascakondisi** dikerjakan API (NFR-02); diagram hanya menunjukkan cabang hasil `Kirim laporan` (8, 8a, 8b, 8c, 7a, \*a).
- **Calon kelas pengelola (§2.3 butir 9):**
  - *Periksa isian laporan*, *Perkecil foto*, *Kirim laporan*, dan control tampil hasil (9, 8a, 8b, 8c) memegang `Laporan`, `Foto`, `Kejadian`: calon satu kelas pengelola pengiriman laporan. *Kirim laporan* beserta cabang 7a, 8a–8c dipakai ulang UC-04 (6a UC-04).
  - *Simpan foto dan waktu lapor*, *Ambil lokasi GPS*, *Hitung karakter keterangan*, *Buang isian laporan*: calon kelas pengelola formulir laporan.
  - *Periksa izin kamera dan lokasi* beserta 2a: kemungkinan dipakai ulang untuk izin notifikasi (UC-07).
  - *Kembali ke beranda*: navigasi bersama. Diputuskan pada *detailed design*.

## 2. Usulan objek baru

Tidak ada usulan objek baru. Semua entity (`Laporan`, `Foto`, `Lokasi`, `Kejadian`, `Status Penanganan`) sudah ada di `domain-model.puml`.

**Usulan atribut** untuk *updated domain model* (belum dimasukkan; menunggu keputusan peneliti saat PDR):

| Kelas | Atribut | Langkah sumber | Catatan |
|---|---|---|---|
| Laporan | nomor laporan | 8, 9, 8b | Format `LA-xxxx` (NFR-10); diberikan API. Pada 8b, nomor laporan Warga ikut ditampilkan |
| Laporan | nomor unik perangkat | 7 | Dipakai ulang UC-04 agar tidak tersimpan ganda (FR-13); kapan dibuat: T-08 |
| Laporan | waktu lapor | 2, 3 | = waktu foto diambil (clarify) |
| Laporan | keterangan | 4, 6 | Opsional, ≤ 300 karakter, dihitung apa adanya (BR-01, clarify) |
| Laporan | nomor laporan utama | 8b | Mungkin cukup diwakili hubungan Kejadian "1 utama + 0..* ganda" yang sudah ada |
| Lokasi | lintang, bujur, akurasi | 3 | BR-01, FR-06; akurasi tanpa ambang (clarify) |
| Foto | EXIF lokasi | 7 | Dipertahankan saat diperkecil (NFR-05) |
| Kejadian | status (lewat Status Penanganan) | 8, 9, 8b | Hubungan Kejadian–Status sudah ada lewat Riwayat Status |

## 3. Temuan

Temuan T-01 sampai T-07, T-09, T-11 sampai T-13 sudah terjawab lewat `/speckit-clarify` pada 2026-11-30 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-01 | Teks pesan | Izin, GPS, 6a, 8a, 8b, 8c, Laporan Terkirim: ditetapkan di spec (Q2–Q5) |
| T-02 | Izin | Diperiksa saat LAPOR; penjelasan + Lanjutkan; ditolak/permanen → pesan + Buka Pengaturan / Kembali |
| T-03 | Pengambilan GPS | Saat Isi Laporan terbuka; 30 detik; Coba Lagi; tanpa lokasi tidak dikirim |
| T-04 | Ambang akurasi | Tidak ada; dikirim apa adanya |
| T-05 | Waktu lapor | Waktu foto diambil |
| T-06 | Kamera, foto ulang, jumlah foto | Pratinjau Ulangi/Lanjutkan; satu foto; kamera dibatalkan → Beranda |
| T-07 | Galat API lain | 8c (validasi/server/tak terduga) dan \*a UC-02 (401) |
| T-09 | Batas waktu habis | Termasuk 7a (lanjut UC-04) |
| T-11 | Layar hasil | Isi dan tombol S5, S5b (isian dibuang), S5c (nomor laporan Warga ikut tampil) |
| T-12 | Hitung keterangan | Penghitung "n/300"; tidak dipotong; spasi dihitung |
| T-13 | Keluar sebelum Kirim | Konfirmasi "Batalkan laporan?" |

**Temuan yang masih terbuka** (kuota clarify 5 pertanyaan habis; keduanya tidak mengubah objek robustness):

| Kode | Langkah | Temuan | Saran penanganan |
|---|---|---|---|
| T-08 | 7, 7a | Kapan nomor unik perangkat dibuat dan apakah tetap sama bila Kirim ditekan lagi setelah 8c. | Diputuskan di *detailed design*; usulan: dibuat sekali saat laporan dibuat (setelah Lanjutkan) dan dipakai ulang untuk setiap percobaan kirim laporan yang sama. Bila ternyata mengubah perilaku yang teramati, bawa ke clarify berikutnya. |
| T-10 | 7 | Ukuran target foto setelah diperkecil (NFR-05, P-06). | Bukan perilaku baru; angka ditetapkan di plan bersama tim web. Kasus uji memakai "lebih kecil dari asli dan EXIF lokasi tetap". |

**Butir untuk tim web (bukan temuan perilaku mobile):**
- Kontrak `POST /reports` (`docs/03-api/kebutuhan-api-mobile.md` butir 3) harus membedakan 8a (422 `out_of_area`), 8b (`is_duplicate`, `main_report_no`, status kejadian, dan nomor laporan Warga sendiri), 8c (422 validasi lain), 401, dan kiriman ulang dengan `device_report_id` yang sama (FR-13).
- P-15 (laporan ganda pada kejadian Resolved) memengaruhi hasil 8b, tetapi keputusannya di API.

**Butir untuk storyboard:** tambah layar pratinjau foto (usulan S3b) dan dialog "Batalkan laporan?" (usulan S4c); perbarui S3a (tombol Buka Pengaturan dan Kembali) dan S4 (penghitung "n/300", "Mencari lokasi…", tombol Coba Lagi).

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`), termasuk rincian hasil clarify.
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`). Aturan hubungan §2.2 dicek per panah (79 panah): actor → boundary; boundary → actor/control (`BD → C4b`, bukan `BD → BL`); control → boundary/control/entity; tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity. Semua objek terhubung.
- [x] Setiap langkah alur utama dan alternatif terpetakan (19/19).
- [x] Nama boundary sesuai storyboard (S3, S3a, S4/S4b, S5, S5b, S5c); boundary sistem luar `API Lapor Api`; entity sesuai *domain model*. Pengecualian dicatat: `Layar Pratinjau Foto`, `Dialog Batalkan Laporan`, `Kamera Perangkat`, `Pengaturan Perangkat`.
- [x] Tidak ada perilaku di luar spec.md.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan ini. Cek render sebelum PDR.

## 5. PERLU TINJAU ULANG · lokasi dan wilayah di Beranda Warga (clarify 2026-12-02, setelah CDR) · DIPUTUSKAN 2026-12-02

> `robustness.puml` berstatus FIX (PDR-UC-03) dan **tidak diubah**. Clarify 2026-12-02 menambah FR-019, FR-020, dan FR-021, mengubah FR-004 dan FR-016, serta menambah US9. Usulan untuk diputuskan peneliti:

| Objek | Jenis | Hubungan |
|---|---|---|
| `Tampilkan penjelasan izin lokasi` (CL1) | control baru | `BB → CL1 → BB` (penjelasan + Lanjutkan, sekali per perangkat); `CL1 → C2a2` (minta izin) |
| `Ambil lokasi beranda` (CL2) | control baru | `BB → CL2` (Beranda dibuka / ditarik); `CL2 → ELo`; `CL2 → BB` (koordinat + akurasi, "Mencari lokasi…", "Izin lokasi belum diberikan.", "Lokasi tidak ditemukan. Aktifkan GPS.") |
| `Periksa wilayah` (CW) | control baru | `CL2 → CW → API` (endpoint wilayah baru); `CW → BB` (lencana "Di luar wilayah Sekadau"; gagal → tanpa lencana) |
| `Tampilkan popup di luar wilayah` (CW2) | control baru | `C1 → CW2 → BWP`; `BWP → CB` (Tutup) |
| `Popup Di Luar Wilayah` (BWP) | boundary baru (dialog di S3; usulan storyboard **S3d**) | `A → BWP`; `BWP → (UC-06 Hubungi 110)` |
| `Mulai laporan` (C1) | control yang sudah ada | tambahan: `C1 → CL2` (ambil lokasi lagi bila gagal); `C1 → C3a`-pola Beranda (pesan GPS, kamera tidak dibuka); `C1 → CW2` (di luar wilayah); `C1 → CI` tetap (izin ditolak → minta lagi) |

- Entity `Lokasi` sudah ada. Wilayah adalah atribut hasil API, bukan entity baru (FR-016).
- `Ambil lokasi GPS` (C3) di Isi Laporan **tetap** (koordinat laporan diambil ulang, US9-10).

**Usulan untuk domain model:** tidak ada objek baru.

**Kebutuhan API baru (diminta ke tim web):** endpoint pemeriksaan wilayah untuk Warga, mis. `GET /api/areas/check?lat=&lng=`. Jawaban `{ "inside": boolean, "district": { "name" } | null }`. Lihat `docs/03-api/permintaan-ke-tim-web.md` bagian "Permintaan tambahan".

**Dampak lintas UC:**
- UC-07: urutan penjelasan izin di Beranda (izin lokasi dulu, lalu notifikasi).
- UC-06: tombol Hubungi 110 di popup.
- UC-04: draf tetap dapat dibuat bila wilayah tidak dapat diperiksa.

**Dampak hilir (UC-03 sudah lewat CDR dan diimplementasikan):**
- `sequence-UC-03.puml`, `class-UC-03.puml`, `class-model.puml`:
  - layanan lokasi Beranda;
  - `ApiClient.checkArea()`;
  - metode `CitizenHomePage` (tampil koordinat/lencana/pesan);
  - popup luar wilayah;
  - perubahan `ReportService.startReport()`.
- `plan.md`, `tasks.md`, `quickstart.md`.
- Kode:
  - Beranda;
  - `features/submit-report`;
  - `shared/lib/location-provider`;
  - `shared/api` dan mock;
  - urutan izin di `notification-permission`.
- `docs/design.md` §8 Beranda; storyboard S3/S3d.

**Keputusan peneliti (2026-12-02):** usulan disetujui dan diterapkan di `robustness.puml`: boundary `Popup Di Luar Wilayah`, control `Tampilkan penjelasan izin lokasi`, `Ambil lokasi beranda`, `Periksa wilayah`, `Tampilkan popup di luar wilayah`. Semua panah baru boundary↔control, control→entity, atau control→control (matriks §2.2). Tombol Hubungi 110 di popup memakai UC-06 (tidak digambar, pola 8a). Berikutnya: `/speckit-design` → CDR revisi → `/speckit-tasks` → `/speckit-implement`.

## 6. Penyuntingan nomor langkah (2026-12-13) · DIPUTUSKAN PENELITI 2026-12-13

> Ini catatan penyuntingan, bukan sesi clarify, karena alur dan perilaku tidak berubah.

Bagian Beranda di teks UC-03 dijadikan langkah awal alur utama, sehingga nomor langkah lain bergeser.

| Lama | Baru |
|---|---|
| bagian "Lokasi dan wilayah di Beranda Warga" (di luar langkah) | langkah 1–2; alternatif 1a, 2a, 2b, 2c, 2d, 3a, 3b |
| langkah 1–9 | langkah 3–11 |
| 2a, 2b, 3a, 4a | 4a, 4b, 5a, 6a |
| 6a, 7a | 8a, 9a |
| 8a, 8b, 8c | 10a, 10b, 10c |
| `~*a` | `~*a` (tetap) |

Perubahan di `robustness.puml` hanya label panah, awalan nama control (mis. `2a …` → `4a …`), komentar, catatan teks use case, dan baris STATUS.

Objek, alias, dan hubungan tidak berubah, jadi cek §2.6 tetap berlaku.

§1–§5 di atas memakai nomor lama; bacalah dengan tabel ini.

**Keputusan peneliti (2026-12-13):** disetujui lewat dialog ("Catatan penyuntingan", langsung di `main`).
