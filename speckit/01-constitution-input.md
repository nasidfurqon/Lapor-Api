# Masukan untuk `/speckit-constitution`

Salin seluruh teks di antara garis sebagai argumen `/speckit-constitution` di Claude Code.

**Catatan sesuai dokumentasi Spec Kit:**
- *Constitution* berisi **prinsip dan batasan yang berlaku untuk semua fitur**. Setiap tahap berikutnya (specify, plan, tasks, implement) dinilai terhadapnya.
- Karena itu, *tech stack*, arsitektur, dan kebijakan pengujian ditulis di sini sebagai **batasan tingkat proyek**.
- Rincian teknis per *use case* (rute, plugin, *endpoint*) tetap diberikan saat `/speckit-plan`. Specify hanya berisi apa dan mengapa, tanpa teknologi.
- Setelah dijalankan, periksa berkas *constitution* yang dibuat Spec Kit, lalu komit.

---
Buat constitution untuk proyek "Lapor Api Mobile": aplikasi Android untuk pelaporan kebakaran hutan dan lahan di wilayah Polres Sekadau. Proyek ini adalah penelitian skripsi yang memadukan ICONIX Process dengan Spec-Driven Development. Susun menjadi bagian Prinsip Inti, Batasan Teknologi dan Arsitektur, Alur Kerja dan Pengujian, serta Tata Kelola.

## Prinsip Inti
1. **Satu use case, satu spesifikasi.** Satu spec.md untuk satu use case dengan kode tetap UC-01 sampai UC-10 (docs/01-requirements/katalog-kebutuhan.md). spec.md adalah sumber kebenaran perilaku. /speckit-specify hanya untuk use case baru.
2. **Spec dulu, kode kemudian.** Setiap perubahan perilaku diperbarui lebih dulu di spec.md melalui /speckit-clarify, baru diagram, plan, dan kode. Agen tidak boleh menambah perilaku di luar spec.md dan tidak boleh menebak aturan yang rancu (catat sebagai temuan).
3. **Rancangan ICONIX.** Setiap use case melewati robustness diagram (dikunci di PDR), lalu sequence dan class diagram (dikunci di CDR) sebelum kode. Diagram ditulis dalam PlantUML mengikuti docs/aturan-diagram.md. Metode kelas harus berasal dari pesan di sequence diagram.
4. **Peran dan kewenangan.** Aktor mobile: Warga, Petugas Polres, dan Petugas Instansi (termasuk personel Polsek). Hanya Petugas Polres yang ditugaskan yang mengubah status menjadi in_progress dan resolved. Hanya Warga pelapor yang mengubah resolved menjadi closed. Petugas Instansi hanya melihat. Akun admin ditolak di aplikasi mobile.
5. **Andal di jaringan lemah.** Laporan yang gagal terkirim disimpan sebagai draf lokal yang tahan *restart*, dengan nomor unik perangkat agar tidak tersimpan ganda. Lokasi hanya diambil saat laporan dibuat, tanpa pelacakan latar belakang.
6. **Privasi dan keamanan.** Komunikasi hanya melalui HTTPS. Token sesi disimpan di penyimpanan aman, kata sandi tidak pernah disimpan, dan nomor HP serta token tidak ditulis ke log. Posisi petugas tidak pernah ditampilkan kepada warga.
7. **Antarmuka konsisten.** Teks antarmuka berbahasa Indonesia; nama di kode berbahasa Inggris. Warna, huruf, jarak, dan komponen memakai token dari docs/design.md, tanpa nilai yang ditulis langsung. Area sentuh minimal 44 dp.

## Batasan Teknologi dan Arsitektur
- **Stack:** SvelteKit dengan TypeScript, @sveltejs/adapter-static (SPA, ssr = false, fallback index.html), dan Capacitor untuk Android. Tidak menambah framework UI atau *state management* lain tanpa alasan yang dicatat di plan.md.
- **Backend:** REST API milik tim web (JSON, HTTPS). Aturan wilayah Sekadau, jarak laporan ganda 50 m, validasi transisi status, dan penutupan otomatis 3 hari berada di API. Aplikasi mobile tidak menduplikasi logika tersebut.
- **Kode HTTP yang ditangani:** 200/201, 401 (kembali ke layar masuk), 403 (sembunyikan tindakan), 409 (muat status terbaru), dan 422 (tampilkan galat).
- **Plugin Capacitor** hanya dipasang jika dibutuhkan plan.md sebuah use case: kamera, geolokasi, jaringan, *filesystem* atau *preferences*, *push notifications*, dan penyimpanan aman.
- **Arsitektur: Feature-Sliced Design (FSD).**
  - Lapisan dari atas ke bawah: `app` (rute, layout, penjaga peran, gaya global) → `pages` (layar) → `widgets` (blok UI yang dipakai ulang) → `features` (tindakan pengguna) → `entities` (konsep bisnis: report, incident, draft, user, assignment, notification) → `shared` (api, ui dasar, lib, config).
  - Aturan impor: sebuah slice hanya boleh mengimpor lapisan di bawahnya, tidak ke samping atau ke atas. Rujukan antar-entity memakai notasi `@x`.
  - Setiap slice punya public API `index.ts` tanpa `export *`. Segmen standar: `ui`, `api`, `model`, `lib`, `config`.
  - Rute SvelteKit berada di `src/app/routes` dan hanya merangkai halaman dari `pages`. Semua panggilan API lewat `shared/api`.
  - Struktur folder adalah keputusan implementasi; diagram ICONIX tidak memuat lokasi folder. Keterlacakan dijaga lewat nama kelas/metode yang sama dengan class diagram dan tabel pemetaan kelas → berkas di plan.md.
- **Mock API:** selama kontrak final belum tersedia, `shared/api/mock` meniru bentuk data di docs/03-api/ dan dapat diganti ke *staging* lewat variabel lingkungan.

## Alur Kerja dan Pengujian
- **Siklus per use case, berurutan:** specify → clarify (bila perlu) → PDR → design → cek diagram → plan → CDR → tasks → implement → converge → Black Box Testing. Use case berikutnya baru dimulai setelah use case sebelumnya lolos pengujian.
- **Pengujian memakai Black Box Testing** oleh peneliti di perangkat Android fisik, dengan kasus uji yang diturunkan dari kriteria penerimaan spec.md. Tekniknya: *equivalence partitioning*, *boundary value analysis*, *decision table*, dan *state transition*. Hasil dicatat di docs/04-testing/.
- **Tidak ada TDD maupun unit test otomatis.** Tasks tidak perlu memuat tugas penulisan test otomatis kecuali diminta. Setiap implementasi wajib lolos `npm run check` dan `npm run build` tanpa galat sebelum converge.
- **Converge** hanya mengecek dan menambah tugas di tasks.md. Implement dan converge diulang sampai hasilnya Converged.
- Setelah semua use case selesai, aplikasi utuh diuji bersama calon pengguna.

## Tata Kelola
- Constitution ini mengalahkan kebiasaan bawaan agen. Pelanggaran yang terpaksa harus dicatat dan dibenarkan di plan.md.
- Penyesuaian Spec Kit dilakukan lewat preset `presets/iconix-lapor`, bukan dengan mengedit skill bawaan.
- Semua artefak, catatan review (M1, PDR, CDR), dan hasil uji disimpan di repositori. Komit dibuat kecil, dengan tag milestone `M1-*`, `PDR-UC-xx`, `CDR-UC-xx`, dan `BBT-UC-xx`.
- Perubahan constitution memerlukan persetujuan peneliti dan dicatat versinya.
---
