# Catatan Robustness · UC-07 Menerima notifikasi

> **STATUS:** FIX (PDR-UC-07, 2026-12-01) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-07.md` v0.7; FR-17, FR-18, FR-19; rujukan UC-05 FR-001/clarify T-01 untuk tab Notifikasi, UC-05 untuk Detail Laporan, UC-02 untuk \*a; Clarifications 2026-12-01 sesi 1–3, 12 jawaban)
> Bahan PDR: `docs/02-review/PDR-UC-07.md` (Lolos, disetujui peneliti 2026-12-01). Tidak ada temuan terbuka. Usulan objek §2 disetujui dan sudah dimasukkan ke `domain-model.puml`. Butir tim web di §3 tetap perlu dikonfirmasi.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| Prasyarat (izin) | Pengguna mengizinkan notifikasi: izin diminta sekali per perangkat saat pertama tiba di beranda sesuai peran; penjelasan + Lanjutkan, lalu dialog izin sistem (T-05) | Layar Beranda Warga, Layar Daftar Tugas, *Periksa izin pernah diminta*, *Tampilkan penjelasan izin*, Dialog Izin Notifikasi, *Minta izin notifikasi* | aktor → BBW/BDT → CQ → CPJ → BIZ → aktor; aktor → BIZ → CMI |
| Prasyarat (sesi) | Pengguna sudah masuk; perangkat didaftarkan untuk akun itu setiap masuk dan setiap aplikasi dibuka, apa pun izinnya; perangkat milik akun yang masuk terakhir; gagal tanpa pesan (T-06) | Sesi, *Daftarkan perangkat*, API Lapor Api | ESe → CD → BAPI |
| 1 | API mengirim notifikasi push saat peristiwa relevan bagi pengguna | API Lapor Api, *Terima notifikasi*, Kejadian | BAPI → C1 → EK |
| 2 | Tampil di perangkat dan tersimpan di daftar Notifikasi. Daftar disimpan di API, diminta setiap layar dibuka dan saat tarik-untuk-segarkan, terbaru di atas (T-02); entri berisi judul, isi, dan waktu dari API (T-01); dibuka dari tab Notifikasi; navigasi Petugas: Tugas, Notifikasi (T-12) | *Terima notifikasi*, Notifikasi, *Periksa izin notifikasi*, *Tampilkan notifikasi di perangkat*, Notifikasi Perangkat; Layar Notifikasi Warga/Petugas, *Ambil daftar notifikasi*, *Tampilkan daftar notifikasi*, Sesi; *Buka daftar tugas*, Layar Daftar Tugas | C1 → EN; C1 → CI → C2 → BN → aktor; aktor → BNW/BNP → C2l → BAPI/ESe/EN; C2l → C2t → BNW/BNP; BNP → CT → BDT |
| 3 | Pengguna mengetuk notifikasi (di perangkat atau entri daftar) | aktor, Notifikasi Perangkat, Layar Notifikasi Warga/Petugas, *Buka tujuan notifikasi*, Notifikasi | aktor → BN → C3; BNW/BNP → C3; C3 → EN |
| 4 | Buka detail sesuai peran dan jenis peristiwa: Warga → Detail Laporan; Petugas Polres → P2; Petugas Instansi → P2i; penarikan → P2t (T-08) | *Buka tujuan notifikasi*, Pengguna, *Buka detail laporan UC-05*, Laporan, Layar Detail Laporan; *Buka detail kejadian UC-08*, Kejadian, Layar Detail Kejadian Petugas Polres/Instansi, Layar Penugasan Ditarik | C3 → EP; C3 → C4w → EL, BDL → AW; C3 → C4p → EK, BDKP → APP, BDKI/BPT → AI |
| 1a | Warga: setiap perubahan setelah Diterima (termasuk Pemadaman Selesai + konfirmasi, Ditutup otomatis, Ditolak); semua pelapor termasuk laporan ganda; 1 notifikasi per Warga, membuka laporan terbaru Warga (T-10) | *Terima notifikasi*, Status Penanganan, Notifikasi Perangkat → Warga; *Buka detail laporan UC-05*, Laporan | C1 → ES; BN → AW; C4w → EL |
| 1b | Petugas Polres: saat ditugaskan Admin Polres | *Terima notifikasi*, Penugasan, Notifikasi Perangkat → Petugas Polres | C1 → EPn; BN → APP |
| 1c | Petugas Instansi: disposisi (seluruh Petugas Instansi), penugasan personel Polsek darurat dan penarikan (hanya personel yang ditugaskan, T-09); tanpa tombol aksi (di `note`) | *Terima notifikasi*, Disposisi, Penugasan, Notifikasi Perangkat → Petugas Instansi; Layar Penugasan Ditarik | C1 → EDs, EPn; BN → AI; C4p → BPT |
| 1d | Izin ditolak: daftar tetap dapat dilihat; Kotak Info Peringatan + Buka Pengaturan (T-05) | *Periksa izin notifikasi* (tidak ke *Tampilkan notifikasi di perangkat*); jalur daftar; *1d Tampilkan notifikasi dimatikan*, *1d Buka pengaturan aplikasi*, Pengaturan Perangkat | C2t → CI → C1dk → BNW/BNP; BNW/BNP → C1do → BS; aktor → BNW/BNP → C2l → C2t |
| 2a | Belum ada notifikasi: "Belum ada notifikasi." (T-03) | *Ambil daftar notifikasi*, *2a Tampilkan belum ada notifikasi*, Layar Notifikasi Warga/Petugas | C2l → C2a → BNW/BNP |
| 2b | Daftar gagal dimuat: pesan + Coba Lagi, tanpa entri lama (T-03) | *Ambil daftar notifikasi*, *2b Tampilkan gagal memuat notifikasi*, Layar Notifikasi Warga/Petugas | C2l → C2b → BNW/BNP; BNW/BNP → C2l (Coba Lagi) |
| 3a | Notifikasi diketuk tanpa sesi atau saat akun lain masuk: aplikasi dibuka tanpa detail; tanpa sesi → Masuk, akun lain → berandanya; setelah masuk → beranda (T-11) | *Buka tujuan notifikasi*, Sesi, *3a Buka aplikasi tanpa detail*, Layar Masuk, Layar Beranda Warga, Layar Daftar Tugas | C3 → ESe; C3 → C3a → BM/BBW/BDT; BM → aktor |
| \*a | (rujukan UC-02) 401 saat memanggil API | *~\*a Lanjut ke sesi berakhir UC-02* | C2l → CXa; CD → CXa |

**Ringkasan:** 12 dari 12 langkah terpetakan: 4 alur utama, 4 alternatif dari teks UC (1a–1d), 3 alternatif dari clarify sesi 2 (2a, 2b, 3a), dan \*a sebagai rujukan UC-02. Prasyarat izin dan sesi ikut dipetakan. Pascakondisi ("mengetahui peristiwa baru dan dapat membuka detailnya") tercermin pada `BN → aktor` dan `C3 → C4w/C4p → layar tujuan → aktor`.

**Perubahan dari clarify 2026-12-01 (sesi 1):**
- **T-02:** control `Simpan ke daftar notifikasi` dihapus. Notifikasi tersimpan di API; aplikasi hanya membaca `Notifikasi` (`C1 → EN`) dan meminta daftar lewat `Ambil daftar notifikasi`.
- **T-01:** isi entri (judul, isi, waktu dari API) ditulis di `note`. Objek tidak berubah; atributnya diusulkan di §2.
- **T-05:** ditambah `Layar Beranda Warga`, `Layar Daftar Tugas`, `Dialog Izin Notifikasi`, dan `Pengaturan Perangkat`, serta control `Periksa izin pernah diminta`, `Tampilkan penjelasan izin`, `Minta izin notifikasi`, `1d Tampilkan notifikasi dimatikan`, dan `1d Buka pengaturan aplikasi`. Polanya mengikuti izin UC-03 2a: dialog izin sistem tidak digambar sebagai boundary.
- **T-08:** ditambah boundary `Layar Penugasan Ditarik` (P2t, UC-08) sebagai tujuan notifikasi penarikan.
- **T-12:** ditambah control `Buka daftar tugas` untuk tab Tugas; tab Notifikasi digambar sebagai panah aktor → layar, seperti tab Laporan di UC-05.

**Perubahan dari clarify 2026-12-01 (sesi 2):**
- **T-03:** ditambah control `2a Tampilkan belum ada notifikasi` dan `2b Tampilkan gagal memuat notifikasi`, serta panah Coba Lagi `BNW/BNP → C2l`.
- **T-06:** panah `ESe → CD` kini final ("masuk / aplikasi dibuka"). `Minta izin notifikasi` sengaja tidak dihubungkan ke `Daftarkan perangkat`, karena pendaftaran tidak bergantung pada izin. Gagal mendaftar tanpa pesan, jadi tidak ada control tampilan galat.
- **T-07:** hanya ditulis di `note`; objek tidak berubah (tampil di perangkat lewat jalur langkah 2 yang sama).
- **T-10:** ditulis di `note`; label `C4w → EL` menegaskan nomor laporan diambil dari notifikasi.
- **T-11:** ditambah boundary `Layar Masuk` (UC-02, nama sama persis) dan control `3a Buka aplikasi tanpa detail`; `Buka tujuan notifikasi` membaca `Sesi` untuk mencocokkan akun.

**Perubahan dari clarify 2026-12-01 (sesi 3):**
- **T-04:** tidak ada tanda dibaca; hanya ditulis di `note`, objek tidak berubah.
- **T-09:** penerima 1c ditulis di `note`; penerima ditentukan API, jadi objek tidak berubah.

**Usulan dari clarify 2026-12-01 (sesi 4, DT-1) — PERLU TINJAU ULANG → diputuskan** (robustness FIX):
- Spec kini menetapkan bahwa **sampai UC-08 selesai** ketukan notifikasi Petugas membuka Daftar Tugas (FR-004, US3-5, US4-11).
- Usulan perubahan diagram: tambah satu panah `C4p → BDT : "4 sebelum UC-08 (DT-1)"` (control → boundary, sesuai matriks §2.2) dan satu baris di `note` ("sampai UC-08 selesai: Daftar Tugas"). Tidak ada objek baru; `Layar Daftar Tugas` sudah ada.
- Alternatif: diagram tidak diubah, karena tujuan akhir P2/P2i/P2t tetap benar dan perilaku sementara cukup dicatat di sini dan di spec.
- **Keputusan peneliti 2026-12-01:** panah tetap langsung dari `Buka detail kejadian UC-08` ke objek detail kejadian (`Layar Detail Kejadian Petugas Polres/Instansi`, `Layar Penugasan Ditarik`). Usulan panah `C4p → BDT` **ditolak**; `robustness.puml` tidak diubah dan status tetap `FIX (PDR-UC-07, 2026-12-01)`. Perilaku sementara (Daftar Tugas sebelum UC-08) hanya dicatat di spec (FR-004, US3-5, US4-11) dan diwujudkan di *detailed design* (D-6).

**Catatan gambar:**
- **Aktor:** tiga aktor, bukan satu aktor induk "Petugas", karena 1b dan 1c berbeda menurut peran dan tujuan langkah 4 berbeda (P2, P2i, P2t).
- **Boundary:**
  - `Layar Notifikasi Warga` (S11) dan `Layar Notifikasi Petugas` (P0): satu boundary per layar storyboard.
  - `Notifikasi Perangkat` dan `Pengaturan Perangkat` adalah antarmuka sistem dengan dunia luar (§2.3 butir 11), sejalan dengan `Kamera Perangkat`/`Pengaturan Perangkat` di UC-03 dan `Aplikasi Telepon` di UC-06. Nama `Pengaturan Perangkat` sama persis dengan UC-03.
  - `Dialog Izin Notifikasi` adalah penjelasan izin dengan tombol Lanjutkan; tidak ada nomor storyboard (butir Figma §2).
  - Dipakai ulang dengan nama sama persis: `Layar Masuk` dan `Layar Daftar Tugas` (UC-02), `Layar Beranda Warga` (UC-03/05), dan `Layar Detail Laporan` (UC-05).
  - `Layar Detail Kejadian Petugas Polres` (P2), `Layar Detail Kejadian Petugas Instansi` (P2i), dan `Layar Penugasan Ditarik` (P2t) milik UC-08; namanya diambil dari storyboard.
- **Control:**
  - `Buka detail laporan UC-05` dan `Buka detail kejadian UC-08` menarik *use case* lain (§2.3 butir 7).
  - `Daftarkan perangkat` berjalan setiap masuk dan setiap aplikasi dibuka (T-06), terlepas dari izin.
  - `Periksa izin notifikasi` dipakai dua kali: menentukan tampil di perangkat (langkah 2) dan menentukan Kotak Info 1d di layar Notifikasi.
  - Larangan tombol aksi bagi Petugas Instansi (BR-18, FR-24) adalah batasan tampilan, bukan langkah; ditulis di `note`.
- **Entity:** semua dari *domain model*: Sesi, Pengguna, Notifikasi, Kejadian, Status Penanganan, Penugasan, Disposisi, Laporan.
- **Calon kelas pengelola (§2.3 butir 9):**
  - pengelola izin: `Periksa izin pernah diminta`, `Tampilkan penjelasan izin`, `Minta izin notifikasi`, `Periksa izin notifikasi`, `1d Buka pengaturan aplikasi`;
  - pengelola push: `Daftarkan perangkat`, `Terima notifikasi`, `Tampilkan notifikasi di perangkat`, `Buka tujuan notifikasi`, `3a Buka aplikasi tanpa detail`;
  - pengelola daftar: `Ambil daftar notifikasi`, `Tampilkan daftar notifikasi`, `2a Tampilkan belum ada notifikasi`, `2b Tampilkan gagal memuat notifikasi`.

  Diputuskan di *detailed design*. Pembukaan pengaturan aplikasi dapat memakai ulang mekanisme UC-03 2a.

## 2. Usulan objek baru

Tidak ada kelas baru. Ketiga usulan di bawah **disetujui peneliti 2026-12-01** (*object discovery*) dan sudah dimasukkan ke `docs/01-requirements/domain-model.puml` (atribut `Notifikasi` + catatan jenis peristiwa, dan hubungan `Notifikasi "0..*" -- "0..1" Laporan : membuka`). Peta §0.4 tidak berubah (`Notifikasi` → `Notification`).

| Usulan | Jenis | Alasan | Langkah sumber |
|---|---|---|---|
| Notifikasi.**judul**, Notifikasi.**isi**, Notifikasi.**waktu** | atribut | Ditampilkan di setiap entri daftar persis seperti dikirim API (clarify T-01); waktu juga dasar urutan terbaru di atas (T-02) | 2 |
| Notifikasi.**jenis peristiwa** | atribut | Aplikasi perlu membedakan peristiwa untuk memilih tujuan ketukan: penarikan → P2t, lainnya → P2/P2i/Detail Laporan (FR-004, T-08). Nilai: perubahan status (termasuk permintaan konfirmasi), penugasan Petugas Polres, disposisi, penugasan personel Polsek, penarikan (T-10) | 1a, 1b, 1c, 4 |
| Hubungan Notifikasi **0..\* — 0..1** Laporan ("membuka") | hubungan | T-10: notifikasi Warga membawa nomor laporan terbaru milik Warga pada kejadian itu, dan aplikasi tidak boleh memilih laporan lain (FR-005a). Tidak dapat diturunkan dengan pasti lewat Warga → Laporan → Kejadian bila Warga punya >1 laporan. Notifikasi Petugas tidak punya Laporan (0..1) | 1a, 4 |

**Tidak diusulkan:** "Perangkat"/"token perangkat" dan "izin notifikasi". Keduanya konsep teknis perangkat, bukan konsep ranah masalah (§1); cukup muncul di *detailed design*.

**Butir untuk storyboard dan Figma:**
- Navigasi bawah Warga setelah UC-07: Beranda, Laporan, Notifikasi. Navigasi bawah Petugas: Tugas, Notifikasi. Tab Akun menunggu UC yang mengaturnya (T-12).
- Layar S11 dan P0: entri berisi judul, isi, dan waktu `17 Nov 2026 · 10.02 WIB` (T-01). Keadaan izin ditolak menampilkan Kotak Info Peringatan "Notifikasi dimatikan. Aktifkan di pengaturan agar Anda tidak ketinggalan kabar." dan tombol Buka Pengaturan (T-05).
- Layar S11/P0: keadaan kosong "Belum ada notifikasi." dan keadaan gagal "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi (T-03).
- Dialog penjelasan izin "Izinkan notifikasi agar Anda segera tahu perkembangan laporan dan penugasan." dengan tombol Lanjutkan, di atas Beranda Warga/Daftar Tugas (T-05). Belum ada di storyboard.

## 3. Temuan

**Sudah terjawab** lewat `/speckit-clarify` 2026-12-01 (lihat `spec.md` bagian Clarifications):

| Kode | Sesi | Pokok | Jawaban |
|---|---|---|---|
| T-02 | 1 | Sumber dan urutan daftar | Dari API setiap layar Notifikasi dibuka dan saat tarik-untuk-segarkan; terbaru di atas; tanpa salinan di perangkat |
| T-08 | 1 | Tujuan ketukan Petugas | Penugasan/disposisi → P2 atau P2i; penarikan → P2t Penugasan Ditarik; isi layar diatur UC-08; tanpa layar sementara |
| T-12 | 1 | Jalan masuk daftar Petugas | Navigasi bawah Petugas dibuat di UC-07: Tugas dan Notifikasi; Akun menunggu |
| T-05 | 1 | Meminta izin notifikasi | Sekali per perangkat saat pertama tiba di beranda sesuai peran (penjelasan + Lanjutkan → dialog sistem); bila ditolak, Kotak Info Peringatan + Buka Pengaturan di layar Notifikasi |
| T-01 | 1 | Isi entri daftar | Judul dan isi dari API apa adanya + waktu `17 Nov 2026 · 10.02 WIB`; seluruh entri dapat diketuk |
| T-03 | 2 | Daftar kosong dan gagal memuat | 2a "Belum ada notifikasi."; 2b "Notifikasi tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi, tanpa entri lama; Kotak Info izin tetap tampil |
| T-06 | 2 | Pendaftaran perangkat | Setiap masuk dan setiap aplikasi dibuka, apa pun izinnya; perangkat milik akun yang masuk terakhir; gagal tanpa pesan, dicoba lagi |
| T-10 | 2 | Cakupan peristiwa Warga | Setiap perubahan setelah Diterima (termasuk Ditutup otomatis); semua pelapor termasuk laporan ganda; 1 notifikasi per Warga per perubahan, membuka laporan terbaru Warga |
| T-11 | 2 | Ketukan tanpa sesi yang cocok | Aplikasi dibuka tanpa detail: tanpa sesi → Masuk; akun lain → berandanya; setelah masuk → beranda |
| T-07 | 2 | Notifikasi saat aplikasi terbuka | Tetap tampil di perangkat; layar Notifikasi yang terbuka tidak dimuat ulang otomatis |
| T-04 | 3 | Tanda sudah dibaca | Tidak ada; entri tampil sama; tab Notifikasi tanpa lencana |
| T-09 | 3 | Penerima peristiwa personel Polsek | Penugasan/penarikan hanya ke personel Polsek yang ditugaskan; disposisi ke seluruh Petugas Instansi |

**Masih terbuka:** tidak ada.

**Butir untuk tim web:**
- P-08: layanan push dan konfigurasinya.
- Bentuk data notifikasi: judul, isi, waktu (T-01), jenis peristiwa, rujukan kejadian, nomor laporan terbaru milik Warga (T-10), dan pemilik akun agar aplikasi dapat menerapkan 3a (T-11).
- Pendaftaran perangkat mengaitkan perangkat ke akun yang masuk terakhir (T-06).
- Cakupan peristiwa Warga: setiap perubahan setelah Diterima, termasuk Ditutup otomatis dan pelapor laporan ganda; satu notifikasi per Warga per perubahan (T-10).
- T-09: penugasan/penarikan personel Polsek hanya dikirim ke personel yang ditugaskan; disposisi ke seluruh Petugas Instansi (perlu konfirmasi).
- Endpoint draf: `GET /notifications`, `POST /devices` (`docs/03-api/kebutuhan-api-mobile.md` butir 10–11).

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`), termasuk aktor, prasyarat, alternatif 1a–1d, 2a, 2b, 3a, \*a, rincian clarify sesi 1–3, dan pascakondisi.
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`): 3 actor, 13 boundary, 19 control, 8 entity. Aturan hubungan §2.2 dicek per panah dengan skrip (**84 panah**, 0 pelanggaran):
  - actor → boundary (mis. `AW → BBW/BIZ/BNW/BN`, `APP/AI → BDT/BIZ/BNP/BN`);
  - boundary → actor/control (mis. `BBW/BDT → CQ`, `BIZ → CMI`, `BAPI → C1`, `BNW/BNP → C2l` (buka dan Coba Lagi), `BNW/BNP → C3/C1do`, `BM → aktor`, `BDL/BDKP/BDKI/BPT → aktor`);
  - control → boundary/control/entity (mis. `C2a/C2b → BNW/BNP`, `C3a → BM/BBW/BDT`, `C3 → ESe/EP`, `C1do → BS`);
  - entity → control (`ESe → CD`);
  - tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.

  Semua objek terhubung.
- [x] Setiap langkah alur utama dan alternatif terpetakan (12/12, ditambah prasyarat).
- [x] Nama boundary sesuai storyboard (S2 Masuk, S3 Beranda Warga, S9 Detail Laporan, S11, P0, P1 Daftar Tugas, P2, P2i, P2t; `Pengaturan Perangkat` sama dengan UC-03). `Dialog Izin Notifikasi` belum ada di storyboard dan dicatat di §2. Nama entity sesuai *domain model*.
- [x] Tidak ada perilaku di luar spec.md. Tidak ada temuan terbuka.

> Diagram sudah dirender dengan PlantUML dari ekstensi VS Code (`plantuml.jar`, jebbs 2.18.1) tanpa galat; gambar 4096 × 2960 px. Gambarnya padat (43 objek, `note` 64 baris), tetapi semua label terbaca. Panah ganda `BNW/BNP → C2l` digabung menjadi satu panah berlabel "2, 1d, 2b Coba Lagi"; `*a` di `note` ditulis `~*a` agar tidak dirender sebagai butir daftar.

## PERLU TINJAU ULANG · koreksi prasyarat/pascakondisi (clarify 2026-12-13) · DIPUTUSKAN 2026-12-13

Prasyarat "mengizinkan notifikasi" bertentangan dengan alternatif 1d (izin ditolak); pascakondisi "mengetahui" tidak dapat diamati.

Hanya catatan teks use case di robustness dan sequence yang berubah. Objek, pesan, dan hubungan tetap.

**Keputusan peneliti (2026-12-13):** disetujui ("langsung sesuaikan semua").
