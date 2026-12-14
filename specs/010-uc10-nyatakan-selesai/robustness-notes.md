# Catatan Robustness · UC-10 Menyatakan pemadaman selesai

> **STATUS:** FIX (PDR-UC-10, 2026-12-02; revisi DT-1 2026-12-02) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-10.md` v0.7; FR-23; BR-16, BR-17; rujukan UC-05 5c/4a untuk layar Detail Laporan dan pesan gagal memuat, UC-07 untuk notifikasi permintaan konfirmasi, UC-03 untuk \*b, UC-02 untuk sesi berakhir; Clarifications 2026-12-02, 5 jawaban)
> Tidak ada temuan terbuka. Tidak ada usulan objek atau atribut baru; usulan `Kejadian.cara penutupan` ditolak peneliti lewat clarify 2026-12-02 (jawaban ke-6). `domain-model.puml` tidak berubah. Bahan PDR: `docs/02-review/PDR-UC-10.md` (Lolos, disetujui peneliti 2026-12-02).
> **Revisi sesudah PDR (DT-1, 2026-12-02):** label jalur gagal memuat ulang menjadi `6a/7`; hanya penamaan, tanpa objek atau hubungan baru; disetujui peneliti (opsi 1); lihat §3.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| Prasyarat | Kejadian milik warga berstatus Pemadaman Selesai; detail = layar Detail Laporan UC-05 (5c), dibuka dari Riwayat Laporan atau notifikasi UC-07 | Kejadian, Status Penanganan | dibaca lewat langkah 1 (C1 → EK; C0 → ES) |
| 1 | Warga membuka detail laporan berstatus Pemadaman Selesai | Warga, Layar Detail Pemadaman Selesai, *Ambil detail laporan*, Sesi, API Lapor Api, Laporan, Kejadian | AW → BS15 → C1 → ESe, BAPI, EL, EK; C1 → C0 |
| 2 | Kotak Info permintaan + batas (waktu Pemadaman Selesai + 72 jam) (T-01); tombol hanya bagi pelapor laporan utama (T-07) | *Periksa tombol sesuai status dan laporan utama*, Status Penanganan, Laporan, Kejadian, *Tampilkan permintaan konfirmasi dan batas waktu*, Riwayat Status, Layar Detail Pemadaman Selesai | C0 → ES, EL, EK; C0 → C2 → ER; C2 → BS15 → AW |
| 3 | Warga menekan Nyatakan pemadaman selesai | Warga, Layar Detail Pemadaman Selesai, *Tampilkan dialog konfirmasi* | AW → BS15 → C3 |
| 4 | Dialog konfirmasi: laporan akan ditutup dan tidak dapat dibuka kembali | *Tampilkan dialog konfirmasi*, Dialog Konfirmasi Selesai | C3 → BS15d → AW |
| 5 | Warga menekan Ya, api sudah padam | Warga, Dialog Konfirmasi Selesai, *Kirim penutupan laporan* | AW → BS15d → C6 |
| 6 | Kirim closed ke API; dialog terbuka, Ya nonaktif + indikator memuat (T-03) | *Kirim penutupan laporan*, *Nonaktifkan tombol selama mengirim*, Sesi, Kejadian, Konfirmasi Selesai, API Lapor Api | C6 → ESe, EK, EKS, BAPI; C6 → C6s → BS15d |
| 7 | Tetap di detail, seluruh detail dimuat ulang, lencana Ditutup + linimasa, Kotak Info Sukses (T-04) | *Tampilkan Ditutup berhasil*, *Ambil detail laporan*, *Periksa tombol …*, *Tampilkan status Ditutup*, Status Penanganan, Riwayat Status, Layar Laporan Ditutup | C6 → C7s → C1 (→ C0 → C7 → ES, ER, BS15c); C7s → BS15c → AW; gagal memuat ulang → C1 → C6af → BS15, Coba Lagi BS15 → C1 (DT-1) |
| 5a | Batal: dialog ditutup, status tidak berubah | Dialog Konfirmasi Selesai, *5a Tutup dialog tanpa mengubah status*, Layar Detail Pemadaman Selesai | BS15d → C5a → BS15 |
| \*a | Ditutup otomatis oleh API; dikenali dari tidak adanya Konfirmasi Selesai pada data API; Kotak Info ditutup otomatis setiap kali dibuka (T-05) | *Periksa tombol …*, *~\*a Tampilkan Ditutup otomatis*, Konfirmasi Selesai, Status Penanganan, Riwayat Status, Layar Ditutup Otomatis | C0 → EKS; C0 → CXa → EKS, ES, ER; CXa → BS15t → AW |
| 6a | 409: Kotak Info Peringatan, seluruh detail dimuat ulang; gagal memuat = pesan 4a UC-05 + Coba Lagi (T-06) | *6a Tampilkan laporan sudah ditutup*, *Ambil detail laporan*, *6a/7 Tampilkan gagal memuat detail*, Layar Laporan Ditutup, Layar Detail Pemadaman Selesai | C6 → C6a → C1, BS15c; C1 → C6af → BS15; BS15 → C1 (Coba Lagi) |
| 6b | (clarify) Gagal terkirim: Kotak Info Galat; status dan tombol tetap; kirim ulang manual (T-02) | *6b Tampilkan laporan belum ditutup*, Layar Detail Pemadaman Selesai | C6 → C6b → BS15; kirim ulang = jalur langkah 3 lagi |
| 6c | (clarify) 403: Kotak Info Galat; tombol + Kotak Info permintaan disembunyikan selama layar terbuka (T-07) | *6c Tampilkan tidak berwenang dan sembunyikan tombol*, Layar Detail Pemadaman Selesai | C6 → C6c → BS15 |
| \*b | Api menyala lagi: laporan baru (UC-03) lewat LAPOR, tanpa ajakan di layar Ditutup (T-08) | Warga, Layar Beranda Warga, *~\*b Lanjut ke kirim laporan UC-03* | AW → BBW → CXb |
| (UC-02) | 401 saat memuat detail atau mengirim | *Lanjut ke sesi berakhir UC-02* | C1, C6 → CS |

**Ringkasan:** 13 dari 13 langkah terpetakan: 7 alur utama, 4 alternatif dari teks UC (5a, \*a, 6a, \*b), dan 2 alternatif hasil clarify (6b, 6c). Prasyarat dan rujukan sesi berakhir UC-02 ikut dipetakan. Pascakondisi ("Kejadian berstatus Ditutup") tercermin pada `C7 → ES` dan `CXa → ES`. Kriteria penerimaan "laporan yang sudah ditutup tidak dapat diubah" tercermin pada `C0 → C7`/`C0 → CXa` (Ditutup tanpa tombol) dan tidak adanya panah dari BS15c/BS15t ke control pengubah status.

**Perubahan dari clarify 2026-12-02:**
- **T-01:** label `C2 → ER` menjadi "waktu Pemadaman Selesai + 72 jam"; tidak ada objek baru (batas dihitung, bukan disimpan).
- **T-02:** ditambah control `6b Tampilkan laporan belum ditutup`. Kirim ulang manual memakai jalur langkah 3, tanpa control antrean.
- **T-03:** ditambah control `Nonaktifkan tombol selama mengirim` (ke Dialog Konfirmasi Selesai).
- **T-04:** ditambah control `Tampilkan Ditutup berhasil` (Kotak Info Sukses, hanya setelah menutup, hilang setelah 4 detik — jawaban ke-8) yang memuat ulang detail lewat `Ambil detail laporan`. `Tampilkan status Ditutup` tetap dipakai saat detail Ditutup dibuka biasa.
- **T-05 dan jawaban ke-6:** `~*a Tampilkan Ditutup otomatis` membaca `Konfirmasi Selesai`: Kejadian Ditutup tanpa Konfirmasi Selesai berarti ditutup otomatis. `Periksa tombol …` ikut membaca `Konfirmasi Selesai` untuk memilih C7 atau CXa. Usulan atribut `Kejadian.cara penutupan` ditolak.
- **T-06:** `6a Muat status terbaru` diganti `6a Tampilkan laporan sudah ditutup` (Kotak Info Peringatan) yang memuat ulang lewat `Ambil detail laporan`. Ditambah `6a Tampilkan gagal memuat detail` (kini `6a/7 …`, revisi DT-1) dan panah Coba Lagi `BS15 → C1`.
- **T-07:** `Periksa tombol sesuai status` menjadi `Periksa tombol sesuai status dan laporan utama` dan membaca `Laporan`/`Kejadian` (nomor laporan utama). Ditambah control `6c Tampilkan tidak berwenang dan sembunyikan tombol`. Tanpa muat ulang dinyatakan dengan tidak adanya panah dari `C6c` ke API atau entity.
- **T-08:** tidak ada perubahan objek. Panah \*b tetap lewat `Layar Beranda Warga`, dan tidak ada panah dari BS15c/BS15t ke `~*b Lanjut ke kirim laporan UC-03`.

**Catatan gambar:**
- **Aktor:** hanya Warga (pelapor). Petugas Polres yang memicu Pemadaman Selesai digambar di UC-09.
- **Boundary:**
  - `Layar Detail Pemadaman Selesai` (S15), `Layar Laporan Ditutup` (S15c), dan `Layar Ditutup Otomatis` (S15t) mengikuti nama storyboard, satu boundary per layar (§2.3 butir 4). Ketiganya adalah keadaan layar Detail Laporan UC-05 (clarify UC-05 5c; T-04/T-05), sama seperti P3/P4 di UC-09 yang tetap digambar terpisah.
  - Kotak Info Peringatan 6a digambar ke `Layar Laporan Ditutup` karena status terbaru setelah 409 adalah Ditutup. Bila Ditutup otomatis, layar yang sama tampil dalam keadaan S15t lewat `C1 → C0 → CXa`.
  - `Dialog Konfirmasi Selesai` (S15d) adalah dialog (boundary menurut §2.1), dengan nama sejalan `Dialog Konfirmasi Perubahan Status` UC-09.
  - `Layar Beranda Warga` dipakai ulang dari UC-03/UC-05/UC-07 dengan nama sama persis, hanya sebagai pintu masuk UC-03 pada \*b.
  - `API Lapor Api` sebagai satu boundary sistem luar (§2.3 butir 11). Penutupan otomatis 3 hari terjadi di dalam API (NFR-02).
- **Control:**
  - `Ambil detail laporan` (langkah 4–5 UC-05) dipakai ulang untuk langkah 1, pemuatan ulang langkah 7, 6a, dan Coba Lagi.
  - Status tidak berubah pada 5a, 6b, dan 6c dinyatakan dengan **tidak adanya** panah dari control alternatif ke `Status Penanganan`.
  - Alur sesi berakhir diberi nama `Lanjut ke sesi berakhir UC-02` tanpa awalan `*a`, karena `*a` dan `*b` sudah dipakai teks UC-10.
- **Entity:** semua dari *domain model*: Sesi, Laporan, Kejadian (`nomor laporan utama`), Status Penanganan, Riwayat Status (`waktu perubahan`), Konfirmasi Selesai.
- **Calon kelas pengelola (§2.3 butir 9):** pengelola penutupan laporan: `Tampilkan dialog konfirmasi`, `5a Tutup dialog …`, `Kirim penutupan laporan`, `Nonaktifkan tombol selama mengirim`, `Periksa tombol sesuai status dan laporan utama`, dan control tampilan hasilnya (`Tampilkan Ditutup berhasil`, `6a …`, `6b …`, `6c …`). `Ambil detail laporan` dan `6a/7 Tampilkan gagal memuat detail` dapat memakai ulang pengelola detail laporan UC-05 (4a). Polanya mirip pengelola perubahan status UC-09 (dialog, kirim, nonaktif, 403/409, gagal kirim). Diputuskan di *detailed design*.

## 2. Usulan objek baru

Tidak ada. Semua entity yang dibutuhkan sudah ada di `docs/01-requirements/domain-model.puml`, dan peta §0.4 tidak berubah.

**Usulan yang ditolak:** atribut `cara penutupan` (oleh warga / otomatis) pada Kejadian ditolak lewat clarify 2026-12-02 (jawaban ke-6). Penutupan otomatis dimodelkan sebagai Kejadian Ditutup **tanpa** Konfirmasi Selesai (Konfirmasi Selesai 0..1 — 1 Kejadian). Data detail API perlu memuat ada/tidaknya Konfirmasi Selesai; hal ini perlu disepakati dengan tim web (kebutuhan API no. 5).

**Tidak diusulkan:**
- "Batas konfirmasi" sebagai atribut: dihitung dari `Riwayat Status.waktu perubahan` tahap Pemadaman Selesai + 72 jam (T-01).
- Penanda "tidak berwenang" di perangkat: T-07 menetapkan tanpa penanda tersimpan.
- Antrean penutupan: T-02 menetapkan kirim ulang manual.
- Penanda "laporan utama" baru: domain model sudah punya `Kejadian.nomor laporan utama` (UC-05).

**Butir untuk storyboard dan Figma:**
- S15: Kotak Info "Petugas menyatakan pemadaman selesai. Konfirmasi bahwa api sudah benar-benar padam sebelum {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis." (T-01); keadaan laporan ganda tanpa tombol dengan Kotak Info "Petugas menyatakan pemadaman selesai. Menunggu konfirmasi pelapor utama sampai {tanggal-jam batas}. Tanpa konfirmasi, laporan ditutup otomatis." (T-07, jawaban ke-7).
- S15d: judul dan isi dialog, tombol **Ya, api sudah padam** (nonaktif + indikator memuat saat mengirim, T-03) dan **Batal**.
- S15c: Kotak Info Sukses "Laporan ditutup. Terima kasih atas konfirmasi Anda." (T-04), hilang otomatis setelah 4 detik (jawaban ke-8); Kotak Info Peringatan 409 "Laporan ini sudah ditutup. Status terbaru ditampilkan." (T-06).
- S15t: Kotak Info "Laporan ditutup otomatis karena tidak ada konfirmasi dalam 3 hari." (T-05).
- S15: Kotak Info Galat "Laporan belum ditutup. Periksa jaringan lalu coba lagi." (T-02) dan "Anda tidak berwenang menutup laporan ini." (T-07).

## 3. Temuan

Tidak ada temuan terbuka. T-01–T-08 sudah terjawab lewat clarify 2026-12-02 (lihat bagian Clarifications di `spec.md`):

| Kode | Langkah | Jawaban ringkas |
|---|---|---|
| T-01 | 2 | Kotak Info + tanggal-jam batas = waktu Pemadaman Selesai + 72 jam, dihitung aplikasi; batas lewat tetapi masih resolved → tampil apa adanya |
| T-02 | 6 → 6b | Kotak Info Galat; status dan tombol tetap; kirim ulang manual, tanpa antrean |
| T-03 | 6 | Dialog tetap terbuka; Ya nonaktif + indikator memuat |
| T-04 | 7 | S15c = keadaan Detail Laporan; muat ulang seluruh detail; Kotak Info Sukses hanya setelah menutup, hilang setelah 4 detik (jawaban ke-8) |
| T-05 | \*a | S15t = keadaan Detail Laporan; ditutup otomatis = Ditutup tanpa Konfirmasi Selesai pada data API (jawaban ke-6); Kotak Info ditutup otomatis setiap kali dibuka |
| T-06 | 6a | Kotak Info Peringatan; muat ulang seluruh detail; gagal = 4a UC-05 + Coba Lagi |
| T-07 | Aktor → 6c | Hanya pelapor laporan utama melihat tombol; laporan ganda melihat Kotak Info "Menunggu konfirmasi pelapor utama …" (jawaban ke-7); 403 → Kotak Info Galat, tombol disembunyikan selama layar terbuka |
| T-08 | \*b | Tanpa ajakan laporan baru di layar Ditutup |

### Revisi sesudah PDR · DT-1 (clarify 2026-12-02)

Temuan design DT-1 (`design-notes.md` §5) dijawab peneliti: bila penutupan sudah tersimpan tetapi pemuatan ulang detail di langkah 7 gagal, berlaku pesan 4a UC-05 + Coba Lagi, tanpa Kotak Info Sukses (spec.md *Rincian* langkah 7, FR-006, US1-5b). Usulan bertanda PERLU TINJAU ULANG **disetujui peneliti (opsi 1, 2026-12-02)** dan diterapkan ke `robustness.puml`:

| Unsur | Sebelum | Sesudah |
|---|---|---|
| control `C6af` | `6a Tampilkan gagal memuat detail` | `6a/7 Tampilkan gagal memuat detail` |
| panah `C1 --> C6af` | `"6a gagal memuat"` | `"6a/7 gagal memuat"` |
| panah `C6af --> BS15` | `"6a pesan 4a UC-05 + Coba Lagi"` | `"6a/7 pesan 4a UC-05 + Coba Lagi"` |
| note teks UC, langkah 7 | — | "muat ulang gagal = 4a UC-05, tanpa Kotak Info Sukses [DT-1]" |
| baris STATUS | `FIX (PDR-UC-10, 2026-12-02)` | `FIX (PDR-UC-10, 2026-12-02; revisi DT-1 2026-12-02)` |

Jalur langkah 7 memakai panah yang sudah ada (`C7s → C1`, `C1 → C6af`, `C6af → BS15`, `BS15 → C1`). Tidak ada objek atau hubungan baru, sehingga aturan §2.2 dan jumlah panah (57) tetap; status tetap FIX dan revisi dicatat di `docs/02-review/PDR-UC-10.md`. Render ulang 4077 × 1509 px tanpa galat.

**Artefak hilir:** `sequence-UC-10.puml` dan `design-notes.md` sudah disesuaikan; class tidak berubah; plan, tasks, dan kode belum ada.

## 4. Daftar cek robustness (`docs/aturan-diagram.md` §2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (UCT: alur utama, 5a, \*a, 6a, 6b, 6c, \*b, rujukan UC-02, pascakondisi, beserta penanda clarify).
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`); aturan hubungan §2.2 tidak dilanggar (diperiksa per panah: actor hanya ke boundary; boundary hanya ke actor/control; tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity).
- [x] Setiap langkah alur utama dan alternatif terpetakan (13/13, §1).
- [x] Nama boundary sesuai storyboard (S15, S15d, S15c, S15t; Layar Beranda Warga dari UC-03) dan nama entity sesuai *domain model*.
- [x] Tidak ada perilaku di luar spec.md; 6b dan 6c berasal dari clarify yang tercatat di spec.md.

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Prasyarat belum menyebut Warga sudah masuk, berbeda dengan UC Warga lainnya.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").

## PERLU TINJAU ULANG · alternatif *b dikeluarkan (clarify 2026-12-14) · DIPUTUSKAN 2026-12-14

Alternatif \*b ("Api menyala lagi setelah ditutup: warga membuat laporan baru (UC-03)") bukan langkah UC-10. Isinya awal UC-03 dan aturan BR-17. Kode bintang juga bukan pola R&S, dan teks alur tidak boleh merujuk UC lain.

- Teks use case: \*b dihapus. Aturannya tetap di BR-17 dan FR-010, dicatat sebagai catatan di bawah alur alternatif spec.
- `robustness.puml`: boundary `Layar Beranda Warga`, control `~*b Lanjut ke kirim laporan UC-03`, dan dua panahnya dihapus.
- `sequence-UC-10.puml`: bagian \*b (`A -> CH : tekan "LAPOR"`, `CH -> RS : startReport()`) dan peserta `CitizenHomePage` serta `ReportService` dihapus.
- `class-UC-10.puml`: kelas `CitizenHomePage`, `ReportService`, dan hubungan `startReport` dihapus.

Baris tabel lama yang menyebut \*b, `CitizenHomePage`, atau `ReportService` adalah catatan riwayat. Kode tidak berubah; tombol LAPOR milik UC-03.

**Keputusan peneliti (2026-12-14):** "iya keluarkan saja".
