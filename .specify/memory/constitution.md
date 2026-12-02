<!--
Sync Impact Report
- Version change: 1.2.0 → 1.3.0 (MINOR: kegunaan plugin peluncur aplikasi diperluas)
- Prinsip yang diubah: tidak ada (Prinsip I–VII tetap)
- Bagian yang diubah: Batasan Teknologi dan Arsitektur → Plugin Capacitor
  + `@capacitor/app-launcher` juga boleh membuka tautan `geo:` dan `https` peta web untuk
  Buka peta UC-08 serta mengetahui apakah berhasil dibuka (alur 5a)
- Bagian yang ditambah / dihapus: tidak ada
- Alasan: UC-08 alur 5a (clarify T-10) butuh deteksi berhasil/gagal membuka aplikasi peta;
  keputusan peneliti 2026-12-02 saat /speckit-plan UC-08
- Template yang bergantung: tidak diubah (dibaca saat runtime); CLAUDE.md tidak menyebut
  batasan ini, jadi tidak perlu diubah
- TODO tertunda: tidak ada
- Catatan: laporan ini bahan tinjauan sementara; hapus sebelum komit.
-->

# Constitution Lapor Api Mobile

Aplikasi Android untuk pelaporan kebakaran hutan dan lahan (karhutla) di wilayah hukum Polres
Sekadau, Kalimantan Barat. Proyek ini adalah penelitian skripsi yang memadukan ICONIX Process
dengan Spec-Driven Development (GitHub Spec Kit).

## Prinsip Inti

### I. Satu Use Case, Satu Spesifikasi

- Setiap use case WAJIB punya tepat satu `spec.md` di satu folder fitur `specs/`, dengan kode
  tetap UC-01 sampai UC-10 sesuai `docs/01-requirements/katalog-kebutuhan.md`.
- `spec.md` adalah sumber kebenaran perilaku use case tersebut.
- `/speckit-specify` HANYA dipakai untuk use case baru. Setelah `spec.md` ada, perubahan
  dilakukan lewat `/speckit-clarify`.

Alasan: keterlacakan dari kebutuhan ke kode bergantung pada pemetaan satu-satu UC ↔ spec.

### II. Spec Dulu, Kode Kemudian

- Setiap perubahan perilaku WAJIB lebih dulu diperbarui di `spec.md` melalui `/speckit-clarify`,
  baru kemudian diagram, plan, dan kode.
- Agen DILARANG menambah perilaku di luar `spec.md`.
- Agen DILARANG menebak aturan yang rancu; aturan tersebut WAJIB dicatat sebagai *temuan* di
  `robustness-notes.md` atau `design-notes.md`.

Alasan: *spec-anchored loop* menjaga spec, diagram, dan kode tetap selaras untuk penilaian
skripsi.

### III. Rancangan ICONIX

- Setiap use case WAJIB melewati robustness diagram (dikunci di PDR), lalu sequence diagram dan
  class diagram (dikunci di CDR) sebelum kode ditulis.
- Semua diagram WAJIB ditulis dalam PlantUML dan mengikuti `docs/aturan-diagram.md`.
- Setiap metode kelas WAJIB berasal dari pesan di sequence diagram.
- Diagram berstatus FIX tidak diubah tanpa penanda `PERLU TINJAU ULANG` di catatannya.

Alasan: ICONIX menjamin setiap baris kode dapat ditelusuri balik ke langkah use case.

### IV. Peran dan Kewenangan

- Aktor aplikasi mobile: Warga, Petugas Polres, dan Petugas Instansi (Damkar, BPBD, Manggala
  Agni, DLH, TNI, dan personel Polsek).
- HANYA Petugas Polres yang ditugaskan yang boleh mengubah status menjadi `in_progress` dan
  `resolved`.
- HANYA Warga pelapor yang boleh mengubah `resolved` menjadi `closed`.
- Petugas Instansi HANYA melihat detail dan lokasi; tidak ada tombol ubah status atau
  konfirmasi.
- Akun admin (Admin Polres, Admin Polsek) WAJIB ditolak saat masuk ke aplikasi mobile.

Alasan: kewenangan status mencerminkan prosedur penanganan karhutla di Polres Sekadau.

### V. Andal di Jaringan Lemah

- Laporan yang gagal terkirim WAJIB disimpan sebagai draf lokal yang bertahan setelah aplikasi
  dimulai ulang.
- Setiap laporan WAJIB membawa nomor unik dari perangkat agar tidak tersimpan ganda di server.
- Lokasi HANYA diambil saat laporan dibuat; pelacakan lokasi di latar belakang DILARANG.

Alasan: wilayah Sekadau banyak bersinyal lemah, dan laporan kebakaran tidak boleh hilang.

### VI. Privasi dan Keamanan

- Komunikasi dengan server HANYA melalui HTTPS.
- Token sesi WAJIB disimpan di penyimpanan aman perangkat.
- Kata sandi TIDAK PERNAH disimpan di perangkat.
- Nomor HP dan token DILARANG ditulis ke log.
- Posisi petugas TIDAK PERNAH ditampilkan kepada warga.

Alasan: aplikasi memproses data pribadi warga dan data operasional kepolisian.

### VII. Antarmuka Konsisten

- Teks antarmuka berbahasa Indonesia; nama di kode (variabel, kelas, nilai status) berbahasa
  Inggris.
- Warna, huruf, jarak, dan komponen WAJIB memakai token dari `docs/design.md` (diturunkan ke
  berkas token CSS); nilai warna atau ukuran yang ditulis langsung DILARANG.
- Area sentuh minimal 44 dp.

Alasan: konsistensi visual dan aksesibilitas bagi pengguna lapangan.

## Batasan Teknologi dan Arsitektur

**Stack**

- SvelteKit dengan TypeScript, `@sveltejs/adapter-static` (SPA, `ssr = false`,
  `fallback: 'index.html'`), dan Capacitor untuk Android.
- Framework UI atau pustaka *state management* lain DILARANG ditambahkan tanpa alasan yang
  dicatat di `plan.md`.

**Backend**

- REST API milik tim web (JSON melalui HTTPS).
- Aturan wilayah Sekadau, jarak laporan ganda ≤ 50 m, validasi transisi status, dan penutupan
  otomatis 3 hari berada di API. Aplikasi mobile DILARANG menduplikasi logika tersebut.
- Kode HTTP yang WAJIB ditangani:

  | Kode | Penanganan |
  |---|---|
  | 200/201 | sukses |
  | 401 | kembali ke layar masuk |
  | 403 | sembunyikan tindakan |
  | 409 | muat status terbaru |
  | 422 | tampilkan galat |

**Plugin Capacitor**

- Plugin HANYA dipasang jika dibutuhkan `plan.md` sebuah use case: kamera, geolokasi, jaringan,
  filesystem atau preferences, push notifications, penyimpanan aman, pengaturan aplikasi
  (membuka halaman izin aplikasi di pengaturan perangkat), dan peluncur aplikasi.
- Plugin peluncur aplikasi WAJIB berupa plugin resmi `@capacitor/app-launcher` dan HANYA dipakai
  untuk:
  - membuka aplikasi telepon bawaan lewat tautan `tel:` serta mengetahui apakah aplikasi itu
    berhasil dibuka (UC-06). Plugin ini DILARANG dipakai untuk memanggil otomatis, dan aplikasi
    DILARANG meminta izin `CALL_PHONE`;
  - membuka lokasi kejadian di aplikasi peta lewat tautan `geo:` atau di peramban lewat tautan
    `https` peta web, serta mengetahui apakah tautan itu berhasil dibuka (UC-08 Buka peta, alur
    5a). Tidak ada plugin peta, SDK peta, atau pelacakan lokasi yang ditambahkan.
- Plugin pengaturan aplikasi BOLEH berupa plugin native lokal di proyek Android, asalkan tanpa
  dependensi pihak ketiga dan hanya berisi metode yang dibutuhkan `plan.md`.

**Arsitektur: Feature-Sliced Design (FSD)**

- Lapisan dari atas ke bawah: `app` (rute, layout, penjaga peran, gaya global) → `pages`
  (layar) → `widgets` (blok UI yang dipakai ulang) → `features` (tindakan pengguna) →
  `entities` (konsep bisnis: report, incident, draft, user, assignment, notification) →
  `shared` (api, ui dasar, lib, config).
- Sebuah slice HANYA boleh mengimpor lapisan di bawahnya; impor ke samping atau ke atas
  DILARANG. Rujukan antar-entity memakai notasi `@x`.
- Setiap slice punya public API `index.ts` tanpa `export *`. Segmen standar: `ui`, `api`,
  `model`, `lib`, `config`.
- Rute SvelteKit berada di `src/app/routes` dan HANYA merangkai halaman dari `pages`.
- Semua panggilan API WAJIB lewat `shared/api`.
- Struktur folder adalah keputusan implementasi; diagram ICONIX tidak memuat lokasi folder.
  Keterlacakan dijaga lewat nama kelas/metode di kode yang sama dengan class diagram, serta
  tabel pemetaan kelas → berkas di `plan.md`.

**Mock API**

- Selama kontrak final belum tersedia, `shared/api/mock` meniru bentuk data di `docs/03-api/`
  dan dapat diganti ke staging lewat variabel lingkungan.

## Alur Kerja dan Pengujian

**Siklus per use case** (berurutan):
specify → clarify (bila perlu) → PDR → design → cek diagram → plan → CDR → tasks → implement →
converge → Black Box Testing.

- Use case berikutnya baru dimulai setelah use case sebelumnya lolos pengujian.

**Pengujian**

- Black Box Testing dilakukan oleh peneliti di perangkat Android fisik.
- Kasus uji diturunkan dari kriteria penerimaan `spec.md`, memakai teknik *equivalence
  partitioning*, *boundary value analysis*, *decision table*, dan *state transition*.
- Hasil uji dicatat di `docs/04-testing/`.
- Tidak ada TDD maupun unit test otomatis. `tasks.md` tidak memuat tugas penulisan test
  otomatis kecuali diminta peneliti.

**Gerbang kualitas**

- Setiap implementasi WAJIB lolos `npm run check` dan `npm run build` tanpa galat sebelum
  converge.
- `/speckit-converge` HANYA mengecek dan menambah tugas di `tasks.md` (append-only).
  Implement dan converge diulang sampai hasilnya *Converged*.

**Uji akhir**

- Setelah semua use case selesai, aplikasi utuh diuji bersama calon pengguna.

## Tata Kelola

- Constitution ini mengalahkan kebiasaan bawaan agen. Pelanggaran yang terpaksa WAJIB dicatat
  dan dibenarkan di `plan.md` (bagian Constitution Check / Complexity Tracking).
- Penyesuaian Spec Kit dilakukan lewat preset `presets/iconix-lapor`, lalu preset dipasang
  ulang. Skill bawaan di `.claude/skills/speckit-*` DILARANG diedit langsung.
- Semua artefak, catatan review (M1, PDR, CDR), dan hasil uji disimpan di repositori. Komit
  dibuat kecil dengan pesan jelas dan tag milestone `M1-*`, `PDR-UC-xx`, `CDR-UC-xx`, dan
  `BBT-UC-xx`.
- Kepatuhan diperiksa di setiap gerbang: PDR (robustness), CDR (sequence, class, plan), dan
  converge (kode terhadap spec dan tasks).
- **Amandemen:** perubahan constitution memerlukan persetujuan peneliti, dicatat versinya, dan
  dikomit tersendiri.
- **Versi** mengikuti *semantic versioning*:
  - MAJOR: prinsip dihapus atau didefinisikan ulang secara tidak kompatibel;
  - MINOR: prinsip atau bagian baru, atau panduan diperluas secara material;
  - PATCH: klarifikasi, perbaikan kata, atau salah ketik.
- Panduan kerja harian agen ada di `CLAUDE.md`, yang wajib selaras dengan constitution ini.

**Version**: 1.3.0 | **Ratified**: 2026-11-30 | **Last Amended**: 2026-12-02
