# Aturan Diagram ICONIX untuk Lapor Api Mobile

> Pedoman wajib bagi agen dan peneliti saat membuat *domain model*, *robustness diagram*, *sequence diagram*, dan *class diagram*.
> Dasar teori ICONIX hanya dari Rosenberg, D., & Stephens, M. (2007). *Use Case Driven Object Modeling with UML: Theory and Practice*. Apress. Aturan penamaan dan PlantUML di sini adalah konvensi proyek.
> Semua diagram ditulis dalam **PlantUML** (`.puml`), satu diagram per berkas.
>
> **Tanda sumber:** **[R&S]** = aturan dari buku Rosenberg & Stephens (2007), sudah dicek ke teks buku (Bab 2, 5, dan 8). **[Proyek]** = konvensi proyek ini yang tidak diatur buku tetapi tidak bertentangan dengannya.

---

## 0. Aturan umum

### 0.1 Kepala berkas
Setiap berkas `.puml` diawali kepala berikut:
```plantuml
@startuml robustness-UC-03
' UC-03 · Mengirim laporan karhutla
' STATUS: DRAF            ← ganti menjadi: FIX (PDR-UC-03, 2026-12-05)
' SUMBER: specs/003-uc03-kirim-laporan/spec.md
!include ../../docs/model/gaya.puml
title UC-03 · Mengirim laporan karhutla — Robustness Diagram
...
@enduml
```

### 0.2 Gaya bersama
Gaya bersama ditulis sekali di `docs/model/gaya.puml`:
```plantuml
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 12
skinparam roundcorner 6
hide footbox
```

### 0.3 Penamaan
| Jenis | Aturan | Contoh |
|---|---|---|
| Actor | nama aktor dari katalog kebutuhan | `Warga`, `Petugas Polres` |
| Boundary (layar) | "Layar …" sesuai nama layar storyboard | `Layar Isi Laporan` |
| Boundary (sistem luar) | `API Lapor Api` | — |
| Control (robustness) | frasa kerja bahasa Indonesia, sesuai langkah spec | `Validasi laporan`, `Ambil lokasi GPS` |
| Entity (domain dan robustness) | nama konsep *domain model* (Indonesia) | `Laporan`, `Kejadian` |
| Kelas (sequence dan class) | bahasa Inggris, PascalCase, sesuai tabel §0.4 | `Report`, `Incident` |
| Metode | bahasa Inggris, camelCase, kata kerja | `submitReport()`, `validate()` |
| Atribut | bahasa Inggris, camelCase | `deviceReportId`, `accuracyM` |

### 0.4 Peta nama konsep → kelas
Peta ini menjaga keterlacakan antara *domain model* dan kode (NFR-08). Konsep baru dari *object discovery* ditambahkan ke tabel ini.

| Konsep (domain) | Kelas (kode) | | Konsep (domain) | Kelas (kode) |
|---|---|---|---|---|
| Pengguna | `User` | | Kejadian | `Incident` |
| Warga | `Citizen` | | Prioritas | `Priority` (enum) |
| Petugas | `Officer` | | Status Penanganan | `IncidentStatus` (enum) |
| Petugas Polres | `PoliceOfficer` | | Riwayat Status | `StatusHistory` |
| Petugas Instansi | `AgencyOfficer` | | Penugasan | `Assignment` |
| Instansi | `Agency` | | Disposisi | `Disposition` |
| Wilayah | `Region` | | Konfirmasi Selesai | `CloseConfirmation` |
| Laporan | `Report` | | Notifikasi | `Notification` |
| Draf Laporan | `ReportDraft` | | Sesi | `Session` |
| Foto | `Photo` | | Lokasi | `GeoLocation` |
| Alasan Penolakan | `RejectionReason` (enum, UC-05) | | | |

Nilai `IncidentStatus`: `received`, `verified`, `assigned`, `in_progress`, `resolved`, `closed`, `rejected`.

---

## 1. Domain model (`docs/01-requirements/domain-model.puml` dan `domain-model-updated.puml`)

**Tujuan:** menyamakan istilah dan hubungan antarkonsep di ranah masalah, bukan merancang kode.

| Tahap | Isi yang boleh | Sumber |
|---|---|---|
| *Domain model* awal (`domain-model.puml`) | `class` dengan **nama saja** (`hide empty members`): tanpa atribut, tanpa operasi, tanpa multiplisitas | [R&S] Bab 2: Gambar 2-2 (notasi nama saja), Latihan 2-1 (multiplisitas terlalu dini), Latihan 2-2 (atribut umumnya tidak ditampilkan) |
| *Updated domain model* (`domain-model-updated.puml`, selama *robustness analysis* dan setelah PDR) | *domain model* awal + kelas baru hasil temuan + **nama atribut** yang ditemukan dari teks *use case*, prototipe layar, atau kebutuhan fungsional. Tanpa operasi, tanpa multiplisitas | [R&S] Bab 5: *Updating Your Domain (Static) Model* (Gambar 5-19) |
| Hubungan | hanya **generalisasi** (*is-a*, `--|>`), **agregasi** (*has-a*, `o--`), dan **asosiasi** bernama (`--` dengan label arah `>`). **Tanpa multiplisitas** | [R&S] Bab 2, pedoman 9; Latihan 2-1 |

Tidak boleh ada di *domain model*:
- metode, tipe data, dan multiplisitas (itu urusan *class diagram*);
- komposisi (`*--`) dan dependensi (`..>`); bukan jenis hubungan *domain model* di buku;
- penanda kelas abstrak (`abstract class`, `{abstract}`); keputusan desain yang terlalu dini untuk *domain model* ([R&S] Bab 2, Exercise 2-3, hlm. 43–44). Kelas induk generalisasi cukup ditulis sebagai `class` biasa;
- atribut yang sebenarnya rujukan ke kelas lain (pola *foreign key*), misalnya nomor laporan utama; nyatakan sebagai hubungan (pedoman 5–6);
- kelas teknis seperti layar, API, controller, *store*, atau *service*;
- nama bahasa Inggris.

Kapan diperbarui:
- [R&S] Kelas yang hilang ditambahkan ke *domain model* saat ditemukan di *robustness analysis*.
- [Proyek] Kelas baru ditulis dulu sebagai **usulan objek baru**, lalu dimasukkan setelah disetujui peneliti (*object discovery*). Setiap perubahan dikomit tersendiri dengan pesan `model: tambah <Konsep> (UC-xx)`.

---

## 2. Robustness diagram (`specs/<fitur>/robustness.puml`)

### 2.1 Simbol yang dipakai (hanya empat)
| Stereotip ICONIX | PlantUML | Bentuk | Arti |
|---|---|---|---|
| Actor | `actor "Warga" as A` | orang | pengguna atau peran |
| Boundary | `boundary "Layar Isi Laporan" as B1` | lingkaran dengan garis tegak di kiri | titik interaksi: layar, dialog, atau antarmuka sistem luar |
| Control | `control "Validasi laporan" as C1` | lingkaran dengan panah | logika atau fungsi; satu control = satu "kata kerja" dari spec |
| Entity | `entity "Laporan" as E1` | lingkaran dengan garis bawah | objek data dari *domain model* |

Jangan memakai `class`, `component`, `usecase`, `database`, atau `participant` di robustness diagram.

### 2.2 Aturan hubungan (Rosenberg & Stephens, 2007)
Aturan dasarnya: kata benda (actor, boundary, entity) berbicara melalui kata kerja (control).

| Dari \ Ke | Actor | Boundary | Control | Entity |
|---|---|---|---|---|
| **Actor** | ✗ | ✓ | ✗ | ✗ |
| **Boundary** | ✓ | ✗ | ✓ | ✗ |
| **Control** | ✗ | ✓ | ✓ | ✓ |
| **Entity** | ✗ | ✗ | ✓ | ✗ |

Ringkasnya:
- actor hanya ke boundary;
- boundary ke actor atau control;
- control ke boundary, control, atau entity;
- **tidak boleh** boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.

### 2.3 Cara menggambar
1. **[R&S]** Kerjakan teks *use case* kalimat demi kalimat. **Satu diagram per *use case***, berisi alur utama dan semua alur alternatif.
2. **[R&S]** **Tempelkan teks *use case* langsung di diagram** (pedoman 10). Di PlantUML ditulis sebagai `note` di sisi kiri yang berisi teks alur utama dan alternatif dari spec.md.
3. **[R&S]** **Arah panah tidak penting** (pedoman 5). [Proyek] Gunakan `-->` mengikuti urutan alur agar mudah dibaca; label opsional berupa nomor langkah (`"4a"`).
4. **[R&S]** **Satu boundary untuk setiap layar**, dengan nama yang tidak ambigu (pedoman 7).
5. **[R&S]** Control umumnya adalah **fungsi perangkat lunak yang logis**, bukan kelas pengendali nyata (pedoman 6). Jangan membuat satu "controller besar" per *use case*.
6. **[R&S]** Entity diambil dari *domain model* (pedoman 9). [Proyek] Objek baru ditulis sebagai **usulan objek baru** sampai disetujui (lihat §1).
7. **[R&S]** *Use case* lain yang dipanggil boleh ditarik ke diagram (pedoman 4). Contohnya UC-03 dapat menampilkan simbol UC-04 pada alur jaringan tidak tersedia.
8. **[R&S]** Robustness adalah **rancangan konseptual awal**, bukan rancangan rinci (pedoman 3). Jangan memasukkan detail teknis seperti nama berkas, plugin, atau *endpoint*.
9. **[R&S]** Kumpulan control yang saling berkomunikasi menandakan calon kelas pengelola (*manager class*). Catat di robustness-notes.md untuk dipertimbangkan pada *detailed design*.
10. **[Proyek]** Control milik alur alternatif diberi awalan nomor langkah, misalnya `control "8a Tampilkan di luar wilayah"`.
11. **[Proyek]** Layanan API tim web digambar sebagai satu boundary `API Lapor Api`, sesuai pengertian boundary di buku sebagai antarmuka sistem dengan dunia luar. Entity menggambarkan data sebagaimana dikenal aplikasi.
12. **[Proyek]** Satu layar muncul satu kali; kembali ke layar yang sama digambar dengan panah ke boundary yang sama.

### 2.4 Contoh kerangka (UC-01, ringkas)
```plantuml
@startuml robustness-UC-01
' UC-01 · Mendaftar akun warga
' STATUS: DRAF
!include ../../docs/model/gaya.puml
left to right direction
title UC-01 · Mendaftar akun warga — Robustness Diagram
note as UCT
  <b>UC-01 Mendaftar akun warga</b>
  1. Warga membuka layar Daftar dari layar Masuk.
  2–3. Warga mengisi nama, nomor HP, alamat, sandi, lalu menekan Daftar.
  4. Aplikasi memeriksa isian. 5–6. Data dikirim dan API menyimpan akun.
  7. Aplikasi menampilkan berhasil dan membuka layar Masuk.
  4a. Isian salah: tandai isian. 6a. HP terdaftar: tampilkan pesan.
end note
actor "Warga" as A
boundary "Layar Masuk" as BM
boundary "Layar Daftar" as BD
boundary "API Lapor Api" as API
control "Buka layar daftar" as C1
control "Validasi isian" as C2
control "Kirim pendaftaran" as C3
control "Tampilkan berhasil" as C4
control "4a Tampilkan galat isian" as C4a
control "6a Tampilkan HP terdaftar" as C6a
entity "Warga" as E1
A --> BM
BM --> C1
C1 --> BD
A --> BD
BD --> C2
C2 --> C3
C2 --> C4a : "4a"
C4a --> BD
C3 --> API
C3 --> E1
C3 --> C4
C3 --> C6a : "6a"
C6a --> BD
C4 --> BM
@enduml
```

### 2.5 `robustness-notes.md`
Isinya tiga bagian:
- **Pemetaan langkah** (tabel langkah → objek);
- **Usulan objek baru** (nama, alasan, langkah sumber);
- **Temuan** (langkah yang rancu atau respons sistem yang belum jelas).

Setelah PDR, tambahkan baris `STATUS: FIX (PDR-UC-xx, tanggal)`.

### 2.6 Daftar cek robustness
- [ ] Teks *use case* ditempel di diagram sebagai `note`.
- [ ] Hanya empat simbol; aturan hubungan §2.2 tidak dilanggar.
- [ ] Setiap langkah alur utama dan alternatif terpetakan.
- [ ] Nama boundary sesuai storyboard; nama entity sesuai *domain model*.
- [ ] Tidak ada perilaku di luar spec.md.

---

## 3. Sequence diagram (`specs/<fitur>/sequence-UC-xx.puml`)

### 3.1 Peserta dan bentuknya
| Jenis | PlantUML | Isi di Lapor Api |
|---|---|---|
| Actor | `actor "Warga" as A` | aktor dari robustness |
| Boundary | `boundary "ReportFormPage" as P` | halaman atau komponen Svelte (nama kelas Inggris + komentar nama layar) |
| Boundary sistem luar | `boundary "ApiClient" as API` | modul klien API; layanan tim web tidak digambar lebih dalam |
| Control | `control "ReportService" as S` | **hanya jika** control robustness diwujudkan sebagai kelas nyata; alasannya ditulis di design-notes.md |
| Entity | `entity "Report" as R` | model data atau *store* |

Urutan peserta dari kiri ke kanan: actor → boundary layar → control/kelas logika → entity → ApiClient.

### 3.2 Aturan
1. **[R&S]** **Satu diagram per *use case*** yang memuat alur utama dan semua alur alternatif (*sunny* dan *rainy day*), agar tidak ada alternatif yang terlewat.
2. **[R&S]** **Tempelkan teks *use case* dalam `note` di margin kiri** sebagai langkah pertama. Teks di margin ini menjadi "kontrak" perilaku yang harus terlacak ke pesan. Di PlantUML ditulis sebagai `note left of A` berisi seluruh teks spec.md di awal diagram.
   [Proyek] Selain itu, setiap langkah ditandai pembatas `== 5. Warga menekan Kirim Laporan ==` agar pemetaan kalimat → pesan mudah dicek.
3. Alur alternatif memakai `alt` / `else` / `opt` dengan label nomor langkah: `alt 8a lokasi di luar Sekadau (422)`.
4. **[R&S]** Mulai dari objek hasil robustness: boundary dan entity menjadi objek, sedangkan **control menjadi satu atau lebih pesan** (hanya sesekali menjadi objek pengendali nyata). Setiap pesan berarti mengalokasikan operasi ke kelas penerima (*behavior allocation*).
   [Proyek] Nama pesan = nama metode pada kelas penerima, dengan parameter bila perlu: `S -> R : validate()`.
5. Pesan sinkron memakai `->`. Pesan balikan `-->` hanya bila nilai balikannya dipakai (misalnya `API --> S : ReportResult`).
6. Pesan ke API ditulis sebagai metode ApiClient, dengan *endpoint* di catatan: `S -> API : postReport(form)` + `note right: POST /reports`.
7. Jangan menggambar logika di dalam API (wilayah, 50 m, transisi status). Cukup balikan dan kode HTTP-nya.
8. `activate`/`deactivate` opsional; jika dipakai, harus konsisten dalam satu diagram.
9. **[R&S]** Sequence diagram lebih konkret daripada robustness, jadi **boleh menambah objek infrastruktur pembantu**, misalnya penyimpanan atau klien API. [Proyek] Setiap objek tambahan dijelaskan di design-notes.md, misalnya `SecureStorage`.

### 3.3 Contoh potongan
```plantuml
== 5. Warga menekan Kirim Laporan ==
A -> P : tekan "Kirim Laporan"
P -> S : submit(form)
== 6. Aplikasi memeriksa foto dan keterangan ==
S -> R : validate()
alt 6a foto belum ada / keterangan > 300
  S --> P : ValidationError
  P -> P : showFieldErrors(errors)
else valid
  == 7. Kirim ke API ==
  S -> API : postReport(form)
  note right: POST /reports (multipart)
  alt 8a di luar Sekadau (422 out_of_area)
    API --> S : OutOfAreaError
    S -> P : showOutOfArea()
  else 8b laporan ganda
    API --> S : ReportResult(isDuplicate=true)
    S -> P : showDuplicate(mainReportNo)
  else berhasil
    API --> S : ReportResult
    S -> P : showSent(reportNo, status)
  end
end
```

### 3.4 Daftar cek sequence
- [ ] Semua langkah spec.md ada sebagai pembatas `== … ==`.
- [ ] Semua alur alternatif ada di blok `alt`/`opt`.
- [ ] Setiap pesan dapat dipetakan ke control robustness.
- [ ] Tidak ada perilaku atau objek di luar spec dan robustness.

---

## 4. Class diagram

### 4.1 Berkas
- `specs/<fitur>/class-UC-xx.puml` — kelas yang terlibat di *use case* ini.
- `docs/model/class-model.puml` — **model bersama** gabungan semua UC. Setiap UC menambah atau memperbarui model ini; kelas tidak boleh digandakan.

### 4.2 Bentuk penulisan
```plantuml
class Report <<entity>> {
  - deviceReportId: string
  - photo: Photo
  - location: GeoLocation
  - description: string
  - createdAt: Date
  + validate(): ValidationResult
}
enum IncidentStatus {
  received
  verified
  assigned
  in_progress
  resolved
  closed
  rejected
}
class ReportFormPage <<boundary>> {
  + submit(form: ReportForm): void
  + showFieldErrors(errors: FieldError[]): void
}
```

### 4.3 Aturan
1. **[R&S]** **Stereotip hanya tiga**: `<<boundary>>`, `<<control>>`, atau `<<entity>>`, untuk kelas yang berasal dari robustness (boundary dan control) atau dari domain model (entity, R&S Bab 5, penjelasan Gambar 5-2). **Kelas pembantu** yang muncul saat desain (layanan teknis, wadah data, galat, antarmuka navigasi) **ditulis tanpa stereotip**. R&S menyebut kelas seperti ini (*helper*, *infrastructure*, *factory classes*) ditambahkan ke class diagram saat desain (hlm. 29 dan 211). `«interface»` dan `{abstract}` tetap dipakai karena notasi UML. Stereotip `<<utility>>` tidak dipakai lagi (keputusan 2026-12-04).
2. **[R&S]** **Setiap metode berasal dari pesan sequence diagram** yang diterima kelas itu (*behavior allocation*). Metode tanpa pesan asal tidak boleh ada.
3. **Atribut** ditulis `- nama: Tipe` dengan tipe TypeScript: `string`, `number`, `boolean`, `Date`, `Blob`, nama kelas, atau enum. **Metode** ditulis `+ nama(param: Tipe): TipeBalikan`.
4. **Hubungan:**
   - asosiasi `--` dengan multiplisitas (`"1" -- "0..*"`);
   - komposisi `*--` untuk bagian yang tidak hidup sendiri (Report–Photo);
   - agregasi `o--`;
   - generalisasi `--|>`;
   - ketergantungan `..>` untuk pemakaian sementara (Page ..> Service).
5. Nama dan hubungan entity harus konsisten dengan *domain model* (lewat tabel §0.4).
6. Jangan memasukkan detail framework (lifecycle Svelte, props internal) kecuali dipanggil di sequence.
7. **[Proyek]** Nama kelas, atribut, dan metode di class diagram **sama persis** dengan nama di kode. **Lokasi folder atau berkas tidak ditulis di diagram**; pemetaan kelas → berkas dicatat di tabel plan.md.

### 4.4 Daftar cek class
- [ ] Setiap metode punya pesan asal di sequence.
- [ ] Atribut bertipe; enum status sesuai §0.4.
- [ ] Stereotip lengkap; tidak ada kelas ganda di model bersama.
- [ ] Hubungan entity sesuai *domain model*.
- [ ] Nama kelas dan metode dapat ditemukan dengan nama yang sama di kode (dicek saat CDR dan converge).

---

## 5. Use case diagram (`docs/01-requirements/use-case-diagram.puml`)
- Elemen: `actor`, `usecase`, dan `rectangle "Aplikasi Mobile Lapor Api"` sebagai batas sistem.
- Hubungan: asosiasi actor–usecase dan `<<extend>>` (UC-04 → UC-03) dengan kondisi.
- [R&S] Aktor adalah peran (*role*); satu *use case* boleh ditunjuk lebih dari satu aktor (Bab 3). **Tidak memakai generalisasi aktor**, karena buku tidak membahasnya: Petugas Polres dan Petugas Instansi masing-masing dihubungkan langsung ke UC-02, UC-07, UC-08, dan hanya Petugas Polres ke UC-09.
- [R&S] Buku tidak menganjurkan berlama-lama memperdebatkan stereotip hubungan *use case*. Cukup pakai `<<extend>>`/`<<include>>` (atau `<<invokes>>`/`<<precedes>>` yang dipakai buku) dengan konsisten.
- Nama *use case* berbentuk kata kerja + objek, dengan kode tetap (`UC-03 Mengirim laporan karhutla`).
- Admin web tidak digambar sebagai aktor aplikasi mobile.

---

## 6. Status dan perubahan diagram
| Status | Arti | Boleh diubah oleh |
|---|---|---|
| `DRAF` | baru dibuat atau sedang diperbaiki | agen, lewat specify, clarify, atau design |
| `FIX (PDR-UC-xx, tanggal)` | robustness lolos PDR | hanya lewat clarify, dengan penanda `PERLU TINJAU ULANG` untuk diputuskan peneliti |
| `FIX (CDR-UC-xx, tanggal)` | sequence dan class lolos CDR | sama seperti di atas; artefak hilir (plan, tasks, kode) diulang sesuai *spec-anchored loop* |
