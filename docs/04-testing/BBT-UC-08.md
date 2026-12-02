# Black Box Testing · UC-08 Melihat kejadian yang ditugaskan

> Kasus uji disusun agen pada 2026-12-02 dari skenario penerimaan `specs/008-uc08-tugas-petugas/spec.md` (satu baris = satu skenario US-x.n), `quickstart.md` No 1 – 19, dan kasus UC-07 yang ditunda ke BBT UC-08 (`BBT-UC-07.md`: TC-07-19, -20, -26, -28, -29, -30).
> **Hasil:** diisi peneliti. Kolom *Hasil aktual*, *Bukti* (tangkapan layar), dan *Status* (Lulus / Gagal) dikosongkan. Kasus yang tidak dapat diuji tanpa API tim web atau UC-09 sudah ditandai **Tidak diuji** beserta rujukan lanjutannya.
> **Batas pengujian:** API tim web belum tersambung. Daftar dan detail diuji dengan API tiruan (`VITE_API_MODE=mock`, `src/shared/api/mock/assignments.ts`; aturan di `contracts/`). Penyaringan penerima (BR-10, BR-11) dan satu entri per kejadian (T-13) ditentukan API, sehingga mock hanya membuktikan bahwa aplikasi **menampilkan** apa yang dikirim API. Notifikasi push diuji dengan pesan uji Firebase Console (proyek `lapor-api`, aplikasi `com.lapor_api.app`) memakai bentuk muatan `specs/007-uc07-notifikasi/contracts/push-payload.md`.

- **Penguji:** peneliti · **Tanggal:** · **Perangkat / Android:** Redmi Note 8 Pro / · **Build / komit:**
- **Lingkungan API:** mock + Firebase Console (push) · **Kondisi jaringan:** daring; mode pesawat untuk 2b/4d dan peta mini gagal
- **Prasyarat build:** `android/app/google-services.json` ada (tanpa berkas ini aplikasi *crash* saat membuka sesi; lihat catatan `tasks.md`)
- **Akun tiruan** (kata sandi `sandi1234`): Petugas Polres `081200000102`; Petugas Instansi Damkar `081200000103`; personel Polsek (peran Petugas Instansi) `081200000104`
- **Skenario mock** lewat `localStorage["mock-tugas"]`: `normal` (bawaan), `kosong`, `gagal`, `detail-gagal`, `401`. Di peramban: DevTools → Application → Local Storage; di perangkat: `chrome://inspect` → Console → `localStorage.setItem('mock-tugas', '…')`, lalu buka ulang tab Tugas.
- **Data mock** (`contracts/get-assignments.md`, `get-incident-detail.md`):

| Akun | Kejadian (nomor laporan utama · status · prioritas · ditugaskan) |
|---|---|
| Polres `…102` | K-0100 `LA-0102` Pemadaman Berlangsung · Darurat · 17 Nov 10.02 (3 foto, keterangan 300 karakter, lintang 0,0412) · K-0105 `LA-0012` Petugas Ditugaskan · Tidak Darurat · 17 Nov 09.15 (keterangan "Asap tebal") · K-0106 `LA-0106` Pemadaman Selesai · Tidak Darurat · 16 Nov 13.20 · K-0103 `LA-0103` Ditutup · Darurat · 16 Nov 08.00 (riwayat penuh) |
| Damkar `…103` | K-0100 (disposisi 17 Nov 09.50) · K-0104 `LA-0031` Petugas Ditugaskan · **tanpa prioritas** · 18 Nov 07.30 (keterangan kosong) |
| Polsek `…104` | K-0112 `LA-0044` Ditolak · Darurat · 19 Nov 08.30 (**penugasan ditarik**, lintang −0,1205) · K-0111 `LA-0111` Diterima · Darurat · 19 Nov 07.05 (riwayat 1 entri) · K-0113 `LA-0113` Petugas Ditugaskan · Darurat · 18 Nov 06.10 (penugasan 06.10 + disposisi 07.30) |

| Kode | Kriteria penerimaan (spec.md) | Teknik | Kondisi awal | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual | Bukti | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-08-01 | US1-1 (langkah 1–2; FR-20; BR-11) | EP | masuk sebagai Petugas Polres | tekan tab Tugas | `081200000102`, mock `normal` | Daftar Tugas menampilkan tepat 4 kartu (`LA-0102`, `LA-0012`, `LA-0106`, `LA-0103`), masing-masing dengan lencana status dan prioritas | | | |
| TC-08-02 | US1-2 (hanya milik Petugas) | EP | — | — | — | — | — | — | Tidak diuji (penyaringan oleh API; mock hanya satu akun Polres; BBT integrasi) |
| TC-08-03 | US1-3 (disposisi ke seluruh Petugas Instansi) | EP | — | — | — | — | — | — | Tidak diuji (butuh dua instansi berbeda dari API; BBT integrasi). Sebagian: K-0100 tampil di daftar Polres dan Damkar (TC-08-01, TC-08-13) |
| TC-08-04 | US1-4 (sebelum verifikasi; BR-10) | EP | masuk sebagai personel Polsek | tekan tab Tugas | `081200000104` | kartu `LA-0111` berlabel "Diterima" dan lencana "Darurat" | | | |
| TC-08-05 | US1-5 (Instansi lain tidak melihat penugasan Polsek) | EP | masuk sebagai Damkar | tekan tab Tugas | `081200000103` | `LA-0111` tidak tampil | | | |
| TC-08-06 | US1-6 (tepat satu entri) | BVA | — | — | — | — | — | — | Tidak diuji (mock tanpa akun berisi satu kejadian; BBT integrasi) |
| TC-08-07 | US1-7 (label prioritas) | EP | daftar Polres tampil | periksa lencana prioritas | `…102` | `LA-0102`, `LA-0103`: "DARURAT" dengan ikon segitiga; `LA-0012`, `LA-0106`: "TIDAK DARURAT" | | | |
| TC-08-08 | US1-7a (prioritas kosong; T-06) | BVA | masuk sebagai Damkar | lihat kartu `LA-0031`, lalu buka detailnya | `…103` | kartu dan detail `LA-0031` **tanpa** lencana prioritas; status, nomor, dan bagian lain tetap tampil | | | |
| TC-08-09 | US1-8 (label status Indonesia; NFR-08) | EP | daftar ketiga akun | periksa label status | ketiga akun | label "Diterima", "Petugas Ditugaskan", "Pemadaman Berlangsung", "Pemadaman Selesai", "Ditutup", "Ditolak"; tidak ada nilai Inggris (`in_progress` dll.). Catatan: "Terverifikasi" tidak ada di mock | | | |
| TC-08-10 | US1-9 (tab Tugas dari Notifikasi; UC-07 T-12) | ST | Petugas di layar Notifikasi | tekan tab Tugas | `…102` | Daftar Tugas terbuka dan kartu tampil | | | |
| TC-08-11 | US1-10 (status akhir tetap tampil; T-07) | EP | daftar Polres | periksa kartu | `…102` | `LA-0106` "Pemadaman Selesai" dan `LA-0103` "Ditutup" tetap tampil | | | |
| TC-08-12 | US1-11 (penugasan ditarik tetap tampil; T-07/T-08) | EP | daftar Polsek | periksa kartu | `…104` | `LA-0044` tetap tampil dengan label "Ditolak" | | | |
| TC-08-13 | US1-12 (isi kartu; T-01) | EP | daftar Polres | periksa kartu pertama | `…102` | "DARURAT", "Pemadaman Berlangsung", "LA-0102", "Ditugaskan 17 Nov 2026 · 10.02 WIB"; tanpa judul, jarak, atau hitungan | | | |
| TC-08-14 | US1-13 (urutan terbaru di atas; T-02) | BVA | daftar Polres | periksa urutan | `…102` | `LA-0102` (17 Nov 10.02) → `LA-0012` (17 Nov 09.15) → `LA-0106` (16 Nov 13.20) → `LA-0103` (16 Nov 08.00); dua kejadian di hari yang sama terurut menurut jam | | | |
| TC-08-15 | US1-14 (waktu disposisi; T-01) | EP | daftar Damkar | periksa kartu `LA-0031` | `…103` | "Ditugaskan 18 Nov 2026 · 07.30 WIB" | | | |
| TC-08-16 | US1-15 (penugasan + disposisi; T-13) | BVA | daftar Polsek | periksa kartu `LA-0113` | `…104` | `LA-0113` tampil **satu kali** dengan "Ditugaskan 18 Nov 2026 · 06.10 WIB" dan berada paling bawah | | | |
| TC-08-17 | US2-1 (detail; FR-20) | EP | daftar Polres | ketuk `LA-0102` | `…102` | detail berisi foto, keterangan, tanggal lapor, koordinat + akurasi + peta mini, prioritas, status, dan riwayat | | | |
| TC-08-18 | US2-2 (tidak tertukar) | BVA | daftar Polres | ketuk `LA-0012`, Kembali, ketuk `LA-0102` | `…102` | masing-masing detail sesuai nomor yang diketuk | | | |
| TC-08-19 | US2-3 (riwayat minimum) | BVA | daftar Polsek | ketuk `LA-0111` | `…104` | riwayat berisi satu tahap "Diterima" beserta waktunya (aktif) dan tahap berikutnya redup | | | |
| TC-08-20 | US2-4 (riwayat penuh) | BVA | daftar Polres | ketuk `LA-0103` | `…102` | enam tahap Diterima → Ditutup, masing-masing dengan tanggal-waktu | | | |
| TC-08-21 | US2-5 (keterangan 0 karakter) | BVA | daftar Damkar | ketuk `LA-0031` | `…103` | tanpa paragraf keterangan; foto, lokasi, status, riwayat tetap tampil | | | |
| TC-08-22 | US2-6 (keterangan 300 karakter) | BVA | daftar Polres | ketuk `LA-0102` | `…102` | seluruh 300 karakter tampil tanpa terpotong | | | |
| TC-08-23 | US2-7 (konsisten dengan daftar) | EP | TC-08-17 | bandingkan lencana detail dengan kartu | `LA-0102` | label status dan prioritas sama | | | |
| TC-08-24 | US2-8 (hanya laporan utama; T-09) | EP | daftar Polres | ketuk `LA-0012` | `…102` | foto, keterangan "Asap tebal", dan lokasi laporan utama `LA-0012` saja | | | |
| TC-08-25 | US2-9 (foto 3 dan 1; T-09; convergence T050) | BVA | TC-08-17 lalu detail `LA-0012` | geser foto; buka detail berfoto satu | `LA-0102` (3 foto), `LA-0012` (1 foto) | `LA-0102`: "1 / 3" dapat digeser sampai "3 / 3"; `LA-0012`: tanpa penanda | | | |
| TC-08-26 | US2-10 (peta mini gagal) | ST | detail sudah termuat, lalu mode pesawat | buka detail lain yang ubin petanya belum tersimpan | `…102` | area peta "Peta tidak dapat dimuat."; koordinat, akurasi, bagian lain, Buka peta tetap | | | |
| TC-08-27 | US2-11 (linimasa Petugas Ditugaskan; T-11) | EP | daftar Polres | ketuk `LA-0012` | `…102` | Diterima, Terverifikasi, Petugas Ditugaskan dengan tanggal-waktu tanpa nama pengubah; Petugas Ditugaskan aktif; tiga tahap berikutnya redup | | | |
| TC-08-28 | US2-12 (status akhir Ditolak) | BVA | daftar Polsek | ketuk `LA-0044` | `…104` | riwayat Diterima → Ditolak tanpa tahap redup | | | |
| TC-08-29 | US3-1 (Buka peta; kriteria penerimaan) | EP | detail `LA-0102` (Polres) | tekan Buka peta | lintang 0,0412, bujur 110,9874 | aplikasi peta terbuka dengan penanda pada 0,0412, 110,9874 | | | |
| TC-08-30 | US3-2 (Petugas Instansi) | EP | detail `LA-0102` (Damkar) | tekan Buka peta | `…103` | aplikasi peta terbuka pada koordinat yang sama | | | |
| TC-08-31 | US3-3 (lintang negatif) | BVA | detail `LA-0044` (Polsek) | tekan Buka peta | −0,1205, 110,8501 | penanda di selatan khatulistiwa | | | |
| TC-08-32 | US3-4 (kembali ke aplikasi) | ST | TC-08-29 | kembali ke Lapor Api | — | detail `LA-0102` masih tampil | | | |
| TC-08-33 | US3-5 (5a peramban; T-10) | DT | aplikasi peta dinonaktifkan | tekan Buka peta | `LA-0102` | peta web terbuka di peramban pada koordinat yang sama | | | |
| TC-08-34 | US3-6 (5a gagal; T-10) | DT | aplikasi peta dan peramban dinonaktifkan | tekan Buka peta | `LA-0102` | "Lokasi tidak dapat dibuka di aplikasi peta."; detail dan koordinat tetap | | | |
| TC-08-35 | US4-1 (P2i tanpa tombol; FR-24) | EP | masuk sebagai Damkar | buka detail `LA-0031` | `…103` | tidak ada tombol ubah status atau konfirmasi; Buka peta ada | | | |
| TC-08-36 | US4-2 (personel Polsek tanpa tombol) | EP | masuk sebagai Polsek | buka detail `LA-0113` | `…104` | tidak ada tombol ubah status atau konfirmasi | | | |
| TC-08-37 | US4-3 (semua status) | DT | Damkar dan Polsek | buka setiap detail | `…103`, `…104` | pada Diterima, Petugas Ditugaskan, Pemadaman Berlangsung, Ditolak tidak pernah ada tombol ubah status/konfirmasi. Catatan: Terverifikasi, Pemadaman Selesai, Ditutup tidak ada di daftar Instansi mock | | | |
| TC-08-38 | US4-4 (hanya P2 bertombol) | DT | — | — | — | — | — | — | Tidak diuji (tombol ditambah UC-09; T-12; BBT UC-09) |
| TC-08-39 | US5-1, US5-2 (tombol perubahan status → UC-09) | EP | — | — | — | — | — | — | Tidak diuji (UC-09; BBT UC-09) |
| TC-08-40 | US5-3 (P2 tanpa tombol sebelum UC-09; T-12) | EP | masuk sebagai Polres | buka detail `LA-0102` | `…102` | foto, keterangan, lokasi, prioritas, status, riwayat, Buka peta; **tanpa** tombol perubahan status (aktif, nonaktif, maupun sementara) | | | |
| TC-08-41 | US6-1 (P2t; BR-10; T-08) | EP | masuk sebagai Polsek | ketuk `LA-0044` ("Ditolak") | `…104` | Kotak Info "Penugasan Anda pada kejadian ini ditarik karena laporan ditolak. Anda tidak perlu menuju lokasi." di bawah lencana dan nomor | | | |
| TC-08-42 | US6-2 (isi P2t) | EP | TC-08-41 | periksa isi layar | `LA-0044` | foto, lokasi, prioritas, status Ditolak, riwayat, Buka peta tetap; tanpa tombol ubah status/konfirmasi | | | |
| TC-08-43 | US6-3 (penarikan tidak menular) | BVA | daftar Polsek | ketuk `LA-0111`, lalu `LA-0113` | `…104` | detail tanpa Kotak Info penarikan | | | |
| TC-08-44 | US6-4 (notifikasi penarikan → P2t; UC-07 TC-07-29) | ST | Polsek masuk, izin diberikan | kirim pesan uji Firebase, ketuk di perangkat dan di daftar Notifikasi | `jenis=penarikan`, `incident_id=K-0112`, `recipient_id=mock-user-081200000104` | P2t `LA-0044` dengan Kotak Info penarikan | | | |
| TC-08-45 | UC-07 US3-2 (notifikasi penugasan → P2; TC-07-19) | ST | Polres masuk | kirim pesan uji, ketuk | `jenis=penugasan_polres`, `incident_id=K-0100`, `recipient_id=mock-user-081200000102` | detail `LA-0102` (P2), bukan Daftar Tugas | | | |
| TC-08-46 | UC-07 US3-3 (tujuan tidak tertukar; TC-07-20) | BVA | Polres menerima dua notifikasi | ketuk notifikasi kedua | `incident_id=K-0100` dan `K-0105` | masing-masing membuka detail kejadiannya (`LA-0102` / `LA-0012`) | | | |
| TC-08-47 | UC-07 US4-4 (disposisi → P2i; TC-07-26) | ST | Damkar masuk | kirim pesan uji, ketuk | `jenis=disposisi`, `incident_id=K-0104`, `recipient_id=mock-user-081200000103` | detail `LA-0031` (P2i) | | | |
| TC-08-48 | UC-07 US4-6 (tanpa tombol dari notifikasi; TC-07-28) | EP | TC-08-47 | periksa detail | `LA-0031` | tidak ada tombol ubah status atau konfirmasi | | | |
| TC-08-49 | UC-07 US4-8 (penugasan Polsek → P2i; TC-07-30) | ST | Polsek masuk | kirim pesan uji, ketuk | `jenis=penugasan_polsek`, `incident_id=K-0113`, `recipient_id=mock-user-081200000104` | detail `LA-0113` tanpa Kotak Info penarikan | | | |
| TC-08-50 | US7-1 (401 daftar; \*a UC-02) | ST | Polres di layar lain | set `mock-tugas=401`, buka tab Tugas | `…102` | "Sesi Anda telah berakhir. Silakan masuk kembali." dan layar Masuk; tanpa pesan 2b | | | |
| TC-08-51 | US7-2 (401 detail) | ST | daftar sudah tampil | set `mock-tugas=401`, ketuk kartu | `…102` | sama dengan TC-08-50; tanpa pesan 4d | | | |
| TC-08-52 | US8-1 (2a; batas nol entri) | BVA | Polres masuk | set `mock-tugas=kosong`, buka tab Tugas | `…102` | "Belum ada tugas." | | | |
| TC-08-53 | US8-2 (2b jaringan mati) | EP | Polres masuk, mode pesawat | buka tab Tugas | `…102` | "Daftar tugas tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi; tanpa kartu | | | |
| TC-08-54 | US8-3 (2b → Coba Lagi) | ST | TC-08-53 | matikan mode pesawat, tekan Coba Lagi | `…102` | kartu tampil | | | |
| TC-08-55 | US8-4 (galat server) | EP | Polres masuk | set `mock-tugas=gagal`, buka tab Tugas | `…102` | pesan 2b. Catatan: kondisi batas waktu tidak memiliki skenario mock | | | |
| TC-08-56 | US8-5 (tarik saat gagal; T-05) | ST | daftar tampil, lalu mode pesawat | tarik daftar ke bawah | `…102` | pesan 2b; kartu lama tidak tampil | | | |
| TC-08-57 | US8-6 (4d → Coba Lagi) | ST | daftar tampil | set `mock-tugas=detail-gagal`, ketuk kartu, tekan Coba Lagi | `…102` | "Detail kejadian tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." → setelah Coba Lagi detail kejadian yang sama tampil | | | |
| TC-08-58 | US8-7 (tab dibuka memuat ulang; T-05) | ST | `mock-tugas=kosong`, "Belum ada tugas." tampil | hapus `mock-tugas`, tekan tab Notifikasi lalu tab Tugas | `…102` | kartu tampil (meniru penugasan baru dari web) | | | |
| TC-08-59 | US8-8 (tarik-untuk-segarkan; T-05) | ST | sama dengan TC-08-58, tetap di Daftar Tugas | tarik daftar ke bawah | `…102` | kartu tampil | | | |
| TC-08-60 | US8-9 (kembali tanpa muat ulang; FR-009c) | ST | daftar Polres digulir | buka detail `LA-0103`, kembali dengan tombol Kembali aplikasi; ulangi dengan tombol Kembali sistem | `…102` | tidak ada kerangka memuat; posisi gulir sama | | | |
| TC-08-61 | SC-002 (≤ 2 ketukan ke peta) | EP | Daftar Tugas tampil | ketuk kartu, tekan Buka peta | `…102` | aplikasi peta terbuka setelah 2 ketukan | | | |
| TC-08-62 | Regresi UC-05 setelah P-5/T050 (foto dan peta Detail Laporan) | EP | masuk sebagai Warga `081200000101` | buka Detail Laporan dari Riwayat | mock riwayat `normal` | foto: penanda hanya bila > 1 foto; peta mini dan "Peta tidak dapat dimuat." tetap berfungsi | | | |
| TC-08-63 | Regresi UC-02 (masuk Petugas) | EP | aplikasi baru dibuka | masuk sebagai Petugas Polres dan Damkar | `…102`, `…103` | tiba di Daftar Tugas `/tugas` dengan navigasi bawah [Tugas, Notifikasi] | | | |

Teknik: EP = *equivalence partitioning*, BVA = *boundary value analysis*, DT = *decision table*, ST = *state transition*.

## Rekap

| Jumlah kasus | Lulus | Gagal | Tidak diuji |
|---|---|---|---|
| 63 | | | 5 |

**Tidak diuji (5 baris), dengan rujukan lanjutan:**
- **Butuh API tim web (penyaringan penerima dan variasi data): 3 kasus.** TC-08-02 (US1-2), TC-08-03 (US1-3), TC-08-06 (US1-6). Diuji di **BBT integrasi** setelah API tersambung.
- **Butuh UC-09 (tombol perubahan status): 2 baris, 3 skenario.** TC-08-38 (US4-4), TC-08-39 (US5-1, US5-2). Diuji di **BBT UC-09**.
- **Cakupan sebagian** (tetap diuji, dicatat di kolom harapan): TC-08-09, TC-08-37 (status yang tidak ada di mock), dan TC-08-55 (batas waktu).

**Verifikasi perangkat (research.md):** R-01 (deteksi aplikasi peta/peramban untuk 5a) — TC-08-33, TC-08-34.

**Kasus UC-07 yang ditutup di sini:** TC-07-19 → TC-08-45, TC-07-20 → TC-08-46, TC-07-26 → TC-08-47, TC-07-28 → TC-08-48, TC-07-29 → TC-08-44, TC-07-30 → TC-08-49.

**Keputusan:** diisi peneliti setelah pengujian · tag `BBT-UC-08` (oleh peneliti). Kasus gagal ditangani lewat *spec-anchored loop* (clarify atau perbaikan kode), lalu diuji ulang.
