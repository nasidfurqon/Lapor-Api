# Feature Specification: UC-06 · Menghubungi Call Center 110

**Feature Branch**: `nasidfurqon/call-110` (folder fitur: `specs/006-uc06-hubungi-110`)

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "UC-06 Menghubungi Call Center 110. Sumber perilaku satu-satunya: docs/01-requirements/draf-use-case/UC-06.md (sudah disetujui di M1). Jangan menambah atau mengubah perilaku di luar teks tersebut. Gunakan FR-10, FR-16 dan istilah domain model. Fokus: tombol membuka aplikasi telepon dengan nomor 110 terisi, tanpa memanggil otomatis. Kriteria penerimaan dapat diuji dengan Black Box Testing (kondisi batas). Layar storyboard S3, S5b, S10 hanya untuk nama layar."

## Use Case UC-06 *(ICONIX)*

| Butir | Isi |
|---|---|
| **Kode** | UC-06 |
| **Nama** | Menghubungi Call Center 110 |
| **Tujuan** | Warga dapat segera menghubungi Call Center 110 dari aplikasi melalui pintasan yang membuka aplikasi telepon dengan nomor 110 terisi, tanpa panggilan otomatis (FR-16). Ini juga melengkapi arahan menghubungi 110 bagi laporan di luar Kabupaten Sekadau (FR-10, BR-02). |
| **Aktor** | Warga |
| **Pemicu** | Warga menekan tombol Hubungi 110. |
| **Prasyarat** | Aplikasi terbuka di beranda atau di layar lokasi di luar wilayah. |
| **Layar storyboard** | S3 Beranda Warga, S5b Di Luar Wilayah (keduanya tempat tombol), S10 Panggilan 110. S10 adalah gambar aplikasi telepon bawaan dengan 110 terisi (ilustrasi pascakondisi); Lapor Api tidak punya layar S10 sendiri (clarify 2026-12-01, T-04). |
| **Rujukan** | FR-10, FR-16 · BR-02 · NFR-07, NFR-08 |
| **Use case terkait** | UC-03 (alternatif 10a menampilkan layar Di Luar Wilayah dengan tombol 110), UC-04 (alternatif 6a menampilkan layar yang sama seperti UC-03 10a) |

### Alur utama (*sunny day*)

1. Warga menekan tombol Hubungi 110.
2. Aplikasi membuka aplikasi telepon bawaan dengan nomor 110 terisi (tautan tel:110).

**Rujukan alur utama** *(dari dokumen yang sudah ada, bukan perilaku baru)*:

- *Langkah 1:* tombol berada di dua layar sesuai prasyarat, yaitu Beranda Warga (S3) dan Di Luar Wilayah (S5b). "Tombol Hubungi 110" pada teks UC adalah nama tombol, bukan labelnya.
  *Rincian (clarify 2026-12-01, T-01):* di Beranda Warga labelnya **"Hubungi Call Center 110"** (Figma Design System Mobile v0.7). Di layar Di Luar Wilayah labelnya tetap **"Telepon 110"**, sesuai UC-03 FR-014 (clarify 2026-11-30); UC-03 tidak berubah.
- *Langkah 2:* nomor yang terisi adalah tepat `110`. Aplikasi telepon hanya **dibuka**; panggilan baru dimulai bila Warga sendiri menekan tombol panggil di aplikasi telepon (kriteria penerimaan UC-06).

### Alur alternatif (*rainy day*)

- **2a.** Perangkat tidak dapat menelepon: aplikasi menampilkan nomor 110 untuk dihubungi manual.
  *Rincian (clarify 2026-12-01, T-03, diperbarui atas arahan peneliti):* "tidak dapat menelepon" berarti **aplikasi telepon tidak dapat dibuka** (perangkat tanpa aplikasi telepon). Aplikasi tidak memeriksa SIM atau sinyal seluler; HP tanpa SIM atau dalam mode pesawat tetap mengikuti alur utama (aplikasi telepon terbuka berisi 110). Tombol 110 tetap tampil di semua perangkat; 2a baru berlaku setelah tombol ditekan.
  *Rincian (clarify 2026-12-01, T-02):* nomor ditampilkan sebagai **teks di layar asal** (Beranda Warga atau Di Luar Wilayah), tepat di bawah tombol 110: "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." dengan nomor **110** ditulis besar. Tidak ada dialog dan tidak ada tombol tutup; teks tetap tampil sampai Warga meninggalkan layar itu. Menekan tombol lagi tidak menggandakan teks.

> Kalimat alur utama, alternatif 2a, prasyarat, dan pascakondisi sama persis dengan `UC-06.md` v0.7. Hal yang tidak dijelaskan teks **tidak ditebak**, tetapi dicatat sebagai *temuan* di `robustness-notes.md` §3. Keempat temuan (T-01 label tombol, T-02 tampilan 2a, T-03 arti "tidak dapat menelepon", T-04 arti S10) sudah dijawab lewat clarify 2026-12-01; semua *Rincian* bertanda clarify berasal dari jawaban itu.

## Clarifications

### Session 2026-12-01

- Q: Label apa yang dipakai tombol 110 di Beranda Warga dan di layar Di Luar Wilayah? (T-01) → A: Beranda Warga: "Hubungi Call Center 110" (Figma v0.7). Di Luar Wilayah tetap "Telepon 110" (UC-03 FR-014 tidak berubah).
- Q: Apa yang digambarkan layar storyboard S10 "Panggilan 110": aplikasi telepon bawaan, tampilan 2a, atau layar perantara Lapor Api? (T-04) → A: Aplikasi telepon bawaan dengan 110 terisi (ilustrasi pascakondisi). Lapor Api tidak punya layar S10 sendiri dan tidak ada layar perantara.
- Q: Kondisi apa yang dianggap "perangkat tidak dapat menelepon" (2a), dan apakah tombol 110 tetap tampil di perangkat seperti itu? (T-03) → A: Hanya bila aplikasi telepon tidak dapat dibuka (mis. tablet Wi-Fi). Tombol tetap tampil di semua perangkat. *(Diperbarui atas arahan peneliti 2026-12-01: cakupan UC-06 hanya membuka aplikasi telepon dengan nomor 110 terisi, jadi jawaban awal yang juga memeriksa SIM dan sinyal seluler dibatalkan; HP tanpa SIM/mode pesawat mengikuti alur utama.)*
- Q: Bagaimana nomor 110 ditampilkan saat perangkat tidak dapat menelepon: dialog, teks di layar asal, atau pesan singkat? (T-02) → A: Teks di layar asal, tepat di bawah tombol: "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." dengan nomor 110 ditulis besar. Tetap tampil sampai layar ditinggalkan; tanpa tombol tutup.
- Q: Perangkat apa yang dipakai untuk pengujian UC-06? (arahan peneliti, setelah implement) → A: Hanya HP Android (aplikasi ini aplikasi mobile), dengan mode pesawat mati dan menyala. Tablet Wi-Fi dan HP tanpa SIM tidak dipakai. Karena HP selalu punya aplikasi telepon bawaan, kondisi 2a tidak terjadi saat BBT; perilaku 2a tetap ada di spec dan kode, dan diperiksa lewat `/speckit-converge`, bukan BBT.

### Pascakondisi

Aplikasi telepon terbuka dengan nomor 110.

### Aturan bisnis dan kebutuhan

- **FR-10**: Jika laporan ditolak karena berada di luar Kabupaten Sekadau, aplikasi menampilkan pesan dan tombol untuk menghubungi 110. *(Pesan dan tampilnya tombol diatur UC-03; UC-06 mengatur apa yang terjadi saat tombol ditekan.)*
- **FR-16**: Aplikasi menyediakan pintasan panggilan ke Call Center 110.
- **BR-02**: Laporan hanya diterima jika lokasinya berada di Kabupaten Sekadau. Laporan di luar wilayah ditolak dengan arahan untuk menghubungi 110. *(diperiksa API; dasar tombol di layar Di Luar Wilayah)*
- **NFR-07**: Izin diminta saat pertama kali dibutuhkan. Karena UC-06 tidak melakukan panggilan otomatis, tidak ada izin yang dibutuhkan untuk langkah 1–2.
- **NFR-08**: Teks antarmuka berbahasa Indonesia.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Menghubungi 110 dari Beranda Warga (Priority: P1)

Warga yang berada di Beranda Warga menekan tombol "Hubungi Call Center 110". Aplikasi telepon bawaan terbuka dengan nomor 110 sudah terisi, dan panggilan belum dimulai sampai Warga sendiri menekan tombol panggil.

**Why this priority**: FR-16 dan pascakondisi UC-06. Beranda adalah satu-satunya tempat pintasan 110 yang selalu tersedia bagi Warga.

**Independent Test**: Di HP Android fisik ber-SIM, masuk sebagai Warga, tekan tombol "Hubungi Call Center 110" di Beranda Warga, lalu periksa aplikasi telepon dan riwayat panggilan.

**Acceptance Scenarios**:

1. **Given** Warga berada di Beranda Warga di HP yang dapat menelepon, **When** Warga menekan tombol berlabel "Hubungi Call Center 110", **Then** aplikasi telepon bawaan terbuka dengan nomor `110` terisi. *(langkah 1–2; FR-16; pascakondisi; clarify T-01)*
2. **Given** aplikasi telepon sudah terbuka dari tombol "Hubungi Call Center 110", **When** Warga tidak menekan tombol panggil selama 30 detik, **Then** tidak ada panggilan keluar yang berlangsung dan riwayat panggilan perangkat tidak mencatat panggilan baru ke 110. *(kriteria penerimaan UC-06 "tanpa melakukan panggilan otomatis")*
3. **Given** aplikasi telepon terbuka dari tombol "Hubungi Call Center 110", **When** isian nomor diperiksa, **Then** isinya tepat tiga digit `110`, tanpa awalan (mis. `+62`, `0`) dan tanpa tambahan karakter. *(langkah 2; kondisi batas isi nomor)*
4. **Given** Warga baru pertama kali menekan tombol "Hubungi Call Center 110" sejak aplikasi dipasang, **When** tombol ditekan, **Then** aplikasi telepon langsung terbuka tanpa permintaan izin telepon dan tanpa dialog konfirmasi dari Lapor Api. *(langkah 1 → 2 berurutan langsung; NFR-07; kondisi batas penekanan pertama)*
5. **Given** Warga sudah membuka aplikasi telepon dari tombol "Hubungi Call Center 110" lalu kembali ke Lapor Api tanpa menelepon, **When** Warga menekan tombol "Hubungi Call Center 110" sekali lagi, **Then** aplikasi telepon terbuka lagi dengan isian tepat `110` (bukan `110110`). *(langkah 1–2; kondisi batas penekanan berulang)*
6. **Given** HP ber-SIM dalam mode pesawat (diuji juga dengan mode pesawat mati sebagai pembanding), **When** Warga menekan tombol "Hubungi Call Center 110" di Beranda Warga, **Then** pada kedua kondisi aplikasi telepon terbuka dengan nomor `110` terisi; Lapor Api tidak menampilkan pesan galat. *(langkah 2 tidak memakai API dan tidak memeriksa SIM/sinyal; kondisi batas; clarify T-03; arahan pengujian 2026-12-01)*

---

### User Story 2 - Menghubungi 110 dari layar Di Luar Wilayah (Priority: P1)

Laporan Warga ditolak karena lokasinya di luar Kabupaten Sekadau, sehingga layar Di Luar Wilayah tampil dengan arahan menghubungi 110. Warga menekan tombol 110 di layar itu dan aplikasi telepon terbuka dengan nomor 110 terisi.

**Why this priority**: FR-10 dan BR-02. Bagi laporan di luar wilayah, tombol ini adalah satu-satunya jalan lanjut yang diberikan aplikasi.

**Independent Test**: Dengan API tiruan yang menolak lokasi di luar Sekadau (UC-03 10a), kirim laporan hingga layar Di Luar Wilayah tampil, lalu tekan tombol 110.

**Acceptance Scenarios**:

1. **Given** layar Di Luar Wilayah tampil setelah Warga mengirim laporan (UC-03 10a), **When** Warga menekan tombol berlabel "Telepon 110", **Then** aplikasi telepon bawaan terbuka dengan nomor `110` terisi. *(langkah 1–2; FR-10, FR-16; sama dengan UC-03 US3-3)*
2. **Given** layar Di Luar Wilayah tampil setelah Warga menekan Kirim ulang pada draf (UC-04 6a), **When** Warga menekan tombol 110, **Then** aplikasi telepon bawaan terbuka dengan nomor `110` terisi. *(langkah 1–2; UC-04 6a → UC-03 10a)*
3. **Given** aplikasi telepon terbuka dari layar Di Luar Wilayah, **When** Warga tidak menekan tombol panggil selama 30 detik, **Then** tidak ada panggilan keluar dan riwayat panggilan tidak mencatat panggilan baru ke 110. *(kriteria penerimaan UC-06)*
4. **Given** Warga membuka aplikasi telepon dari layar Di Luar Wilayah lalu kembali ke Lapor Api tanpa menelepon, **When** layar Lapor Api diperiksa, **Then** layar Di Luar Wilayah masih tampil dengan tombol 110 dan tombol Kembali ke Beranda, sehingga Warga dapat menekan tombol 110 lagi. *(prasyarat; UC-03 FR-014 tetap berlaku)*

---

### User Story 3 - Perangkat tidak dapat menelepon (Priority: P2)

Warga memakai perangkat yang aplikasi teleponnya tidak dapat dibuka (perangkat tanpa aplikasi telepon). Saat Warga menekan tombol 110, Lapor Api menampilkan nomor 110 agar Warga dapat menghubunginya secara manual.

**Why this priority**: alternatif 2a. Hampir semua Warga memakai HP yang punya aplikasi telepon, jadi P2.

**Independent Test**: tidak diuji dalam BBT (arahan peneliti 2026-12-01): pengujian hanya di HP, dan HP selalu punya aplikasi telepon bawaan sehingga 2a tidak terjadi. Skenario di bawah tetap menjadi acuan perilaku dan diperiksa lewat `/speckit-converge` (kode `Call110Button` dan `PhoneDialer`).

**Acceptance Scenarios**:

1. **Given** Warga berada di Beranda Warga pada perangkat yang aplikasi teleponnya tidak dapat dibuka, **When** Warga menekan tombol "Hubungi Call Center 110", **Then** Lapor Api menampilkan nomor `110` untuk dihubungi manual dan tetap berjalan (tidak tertutup atau macet). *(2a; clarify T-03)*
2. **Given** layar Di Luar Wilayah tampil pada perangkat yang aplikasi teleponnya tidak dapat dibuka, **When** Warga menekan tombol "Telepon 110", **Then** Lapor Api menampilkan nomor `110` untuk dihubungi manual dan tetap berjalan. *(2a; clarify T-03)*
3. **Given** nomor 110 ditampilkan karena 2a, **When** tampilan diperiksa, **Then** tepat di bawah tombol 110 pada layar asal tampil "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." dengan nomor tepat `110` ditulis besar; tidak ada dialog dan tidak ada tombol tutup. *(2a; kondisi batas isi nomor; clarify T-02)*
4. **Given** perangkat yang aplikasi teleponnya tidak dapat dibuka, **When** Beranda Warga dibuka, **Then** tombol "Hubungi Call Center 110" tetap tampil. *(clarify T-03: tombol tampil di semua perangkat)*
5. **Given** teks 2a sudah tampil di bawah tombol, **When** Warga menekan tombol 110 sekali lagi, **Then** teks 2a tetap tampil satu kali (tidak berganda). *(2a; kondisi batas penekanan berulang; clarify T-02)*
6. **Given** teks 2a tampil di Beranda Warga, **When** Warga pindah ke tab Laporan lalu kembali ke Beranda, **Then** teks 2a tidak tampil lagi sampai tombol ditekan kembali. *(2a; clarify T-02 "sampai layar ditinggalkan")*

---

### Edge Cases

- **Tanpa panggilan otomatis:** pada semua jalur (Beranda Warga, Di Luar Wilayah dari UC-03 10a, Di Luar Wilayah dari UC-04 6a), panggilan hanya dimulai oleh Warga di aplikasi telepon (US1-2, US2-3).
- **Isi nomor:** tepat `110`, pada penekanan pertama maupun berulang (US1-3, US1-5, US3-3).
- **Penekanan pertama:** tidak ada izin telepon yang diminta dan tidak ada dialog konfirmasi (US1-4).
- **Jaringan dan mode pesawat:** UC-06 tidak memanggil API dan tidak memeriksa SIM atau sinyal, sehingga aplikasi telepon tetap terbuka berisi 110 baik mode pesawat menyala maupun mati (US1-6). Karena tidak ada panggilan API, alur \*a UC-02 (sesi berakhir) tidak berlaku di UC-06.
- **Kembali dari aplikasi telepon:** layar asal Lapor Api tetap tampil dan tombol dapat ditekan lagi (US1-5, US2-4).
- **Perangkat tidak dapat menelepon (2a):** hanya bila aplikasi telepon tidak dapat dibuka; teks berisi nomor 110 tampil di bawah tombol pada layar asal, Lapor Api tidak tertutup, dan tombol tetap tampil (US3; clarify T-02, T-03). Teks tidak berganda saat tombol ditekan lagi dan hilang setelah layar ditinggalkan (US3-5, US3-6).
- **Di luar cakupan UC-06:** tombol 110 di layar selain Beranda Warga dan Di Luar Wilayah (mis. layar Masuk atau Riwayat Laporan) tidak dibuat, karena prasyarat hanya menyebut dua layar itu.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Beranda Warga MUST menampilkan tombol berlabel "Hubungi Call Center 110". *(prasyarat, langkah 1; FR-16; clarify 2026-12-01, T-01)*
- **FR-002**: Layar Di Luar Wilayah MUST tetap menampilkan tombol berlabel "Telepon 110" sebagaimana diatur UC-03 FR-014. *(prasyarat, langkah 1; FR-10, BR-02; clarify 2026-12-01, T-01)*
- **FR-003**: Saat Warga menekan tombol 110 di Beranda Warga atau di layar Di Luar Wilayah, aplikasi MUST membuka aplikasi telepon bawaan perangkat dengan nomor tepat `110` terisi. *(langkah 2; FR-16; pascakondisi)*
- **FR-004**: Aplikasi MUST NOT memulai panggilan telepon sendiri. Panggilan hanya dimulai bila Warga menekan tombol panggil di aplikasi telepon. *(kriteria penerimaan UC-06)*
- **FR-005**: Aplikasi MUST NOT menyisipkan langkah lain antara penekanan tombol dan terbukanya aplikasi telepon, termasuk permintaan izin telepon atau dialog konfirmasi. *(langkah 1 → 2; NFR-07)*
- **FR-006**: Membuka aplikasi telepon dari tombol 110 MUST NOT bergantung pada koneksi ke API maupun internet. *(langkah 2 tanpa API)*
- **FR-007**: Setelah Warga kembali dari aplikasi telepon ke Lapor Api, layar asal (Beranda Warga atau Di Luar Wilayah) MUST tetap tampil dan tombol 110 MUST dapat ditekan lagi dengan hasil yang sama seperti FR-003. *(langkah 1–2 dapat diulang; tidak ada perubahan keadaan di UC-06)*
- **FR-008**: Jika aplikasi telepon tidak dapat dibuka (perangkat tidak dapat menelepon), aplikasi MUST tetap berjalan tanpa tertutup, dan MUST menampilkan di layar asal, tepat di bawah tombol 110, teks "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." dengan nomor `110` ditulis besar. Teks ini MUST NOT berupa dialog dan tidak memiliki tombol tutup; teks MUST tetap tampil sampai Warga meninggalkan layar itu dan MUST NOT tampil ganda bila tombol ditekan lagi. *(2a; clarify 2026-12-01, T-02, T-03)*
- **FR-008a**: Tombol 110 MUST tetap tampil di Beranda Warga dan layar Di Luar Wilayah pada semua perangkat, termasuk yang tidak dapat menelepon. Aplikasi MUST NOT memeriksa SIM atau sinyal seluler sebelum membuka aplikasi telepon. *(clarify 2026-12-01, T-03, diperbarui)*
- **FR-009**: Teks antarmuka MUST berbahasa Indonesia. *(NFR-08; batasan, bukan perilaku baru)*

### Key Entities *(include if feature involves data)*

UC-06 tidak membaca maupun mengubah data domain. Tidak ada konsep `domain-model.puml` yang terlibat selain aktor **Warga**. Nomor 110 adalah nilai tetap dari teks UC-06, bukan konsep domain (lihat `robustness-notes.md` §2).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kasus uji *Black Box Testing* yang diturunkan dari skenario penerimaan US1 dan US2 lulus di HP Android fisik ber-SIM, dengan mode pesawat mati dan menyala. US3 (2a) tidak diuji di BBT karena tidak dapat terjadi di HP yang punya aplikasi telepon; kesesuaiannya diperiksa di `/speckit-converge`.
- **SC-002**: 0 panggilan keluar yang dimulai tanpa Warga menekan tombol panggil, pada semua percobaan dari kedua layar.
- **SC-003**: Pada 100% percobaan, aplikasi telepon terbuka berisi tepat `110`.
- **SC-004**: Warga dapat sampai ke aplikasi telepon berisi 110 dengan tepat **1 ketukan** dari Beranda Warga atau layar Di Luar Wilayah.

## Assumptions

- Sumber perilaku adalah teks `UC-06.md` v0.7 (disetujui di M1 menurut `docs/05-instruksi-speckit/UC-06.md`; kepala berkas `UC-06.md` sendiri masih tertulis DRAF), ditambah keputusan UC-03 yang sudah FIX tentang layar Di Luar Wilayah (UC-03 FR-014, research R-19). Hal yang tidak diatur dicatat sebagai temuan di `robustness-notes.md` §3, tidak diasumsikan di sini (CLAUDE.md §6.2).
- Nama layar S3 Beranda Warga dan S5b Di Luar Wilayah diambil dari storyboard. S10 Panggilan 110 menggambarkan aplikasi telepon bawaan (clarify T-04), bukan layar Lapor Api.
- "Tidak melakukan panggilan otomatis" diartikan: aplikasi telepon terbuka dengan nomor terisi dan Warga sendiri yang menekan tombol panggil. Ini dari teks alur utama dan kriteria penerimaan UC-06, bukan perilaku baru.
- Karena tidak ada panggilan otomatis, langkah 1–2 tidak memerlukan izin telepon (NFR-07 tidak memicu permintaan izin).
- Letak tombol di Beranda Warga mengikuti Figma page **Design System Mobile · v0.7** (tombol "Hubungi Call Center 110", `docs/design.md` §8 baris Beranda dan §12 butir 3). Letak visual bukan perilaku; label sudah diputuskan (clarify T-01).
- Pengujian memakai HP Android fisik ber-SIM (`README-MULAI-DEV.md`: siapkan HP Android fisik untuk menguji panggilan 110), dengan mode pesawat mati dan menyala. Aplikasi ini aplikasi mobile, jadi tablet tidak dipakai (arahan peneliti 2026-12-01).
