# Panduan Mulai Pengembangan Lapor Api Mobile

> Folder `dev/` berisi semua bahan persiapan pengembangan sesuai metodologi ICONIX–SDD yang sudah disepakati.
> Subfolder `repo-template/` disusun **persis seperti akar repositori**, jadi isinya tinggal disalin ke repositori `lapor-api-mobile` yang baru.

## Isi folder

```
dev/
├── README-MULAI-DEV.md              ← panduan ini
└── repo-template/                   ← salin seluruh isinya ke akar repositori
    ├── CLAUDE.md                    ← pedoman agen (aktor, status, aturan kerja)
    ├── presets/iconix-lapor/        ← preset Spec Kit: robustness di specify/clarify + perintah /speckit-design
    ├── speckit/
    │   ├── 01-constitution-input.md ← teks untuk /speckit-constitution
    │   ├── 02-tambahan-specify.md   ← salinan baca (isinya sudah di preset)
    │   └── 03-tambahan-clarify.md   ← salinan baca (isinya sudah di preset)
    └── docs/
        ├── design.md                ← token dan komponen UI
        ├── aturan-diagram.md        ← aturan notasi dan penulisan diagram ICONIX
        ├── model/                   ← gaya.puml dan class-model.puml (model kelas bersama)
        ├── 00-bpmn/                 ← BPMN to-be v12 (drawio + png)
        ├── 01-requirements/         ← katalog v0.7, domain model, use case diagram,
        │   ├── draf-use-case/       ← UC-01 … UC-10 (draf teks untuk M1)
        │   └── storyboard/          ← daftar layar + tautan prototipe Figma
        ├── 02-review/               ← templat M1, PDR, cek diagram + CDR
        ├── 03-api/                  ← kebutuhan API mobile (draf), requirement tim web
        ├── 04-testing/              ← templat Black Box Testing per UC
        ├── 05-instruksi-speckit/    ← perintah siap tempel per UC: constitution → specify → … → BBT
        └── metodologi/              ← alur metodologi, scope dan keputusan
```

---

## Mulai dari mana? Urutan kerja

### Langkah 0 — Urusan nonteknis (mulai sekarang, berjalan paralel)
1. **Kirim `docs/03-api/kebutuhan-api-mobile.md` dan Bagian 7 katalog kebutuhan ke tim web.** Sepakati model status, peran, dan pertanyaan P-08, P-09, P-11, P-13, P-14, P-15, dan P-16. Minta alamat server *staging* dan akun uji untuk setiap peran.
2. **Jadwalkan M1 (*Requirements Review*) dengan perwakilan Polres Sekadau.** Boleh dibagi per kelompok: Kelompok A sisi warga (UC-01 sampai UC-06 dan UC-10), Kelompok B sisi petugas (UC-07 sampai UC-09).
3. **Siapkan HP Android fisik** untuk menguji kamera, GPS, dan panggilan 110.

### Langkah 1 — Kerangka aplikasi (hari pertama, ±1–2 jam)
Tujuannya memastikan alur build ke APK berjalan **sebelum** bekerja dengan spesifikasi.
```bash
npx sv create lapor-api-mobile        # template minimal + TypeScript
cd lapor-api-mobile && npm install
npm i -D @sveltejs/adapter-static     # svelte.config.js: adapter-static, fallback 'index.html'
                                      # src/routes/+layout.ts: export const ssr = false;
npm i @capacitor/core && npm i -D @capacitor/cli
npx cap init                          # webDir = "build"
npm i @capacitor/android && npx cap add android
npm run build && npx cap sync && npx cap open android
```
Jika halaman awal tampil di HP, lakukan `git init`, komit, lalu beri tag `setup-kerangka`. **Jangan memasang plugin** Camera, Geolocation, atau Push sekarang; plugin dipasang saat plan.md *use case* membutuhkannya.

> Perintah di atas mengikuti dokumentasi saat ditulis. Cek opsi terbaru dengan `--help`, lalu catat versi Node, SvelteKit, dan Capacitor yang dipakai.

### Langkah 2 — Salin bahan dan siapkan Spec Kit (±1 jam)
1. Pasang Spec Kit dan inisialisasi di folder proyek yang sudah berisi kerangka aplikasi:
   ```bash
   uv tool install specify-cli
   specify version
   specify init --here --force --integration claude
   ```
   `--force` dipakai karena folder tidak kosong (Spec Kit akan menggabungkan berkasnya). Komit dulu kerangka aplikasi sebelum menjalankan perintah ini. Catat versi Spec Kit.
2. Salin isi `dev/repo-template/` ke akar repositori (kecuali folder `_untuk-folder-claude` yang sudah tidak dipakai). Jika `CLAUDE.md` sudah ada, gabungkan isinya.
3. Pasang preset ICONIX:
   ```bash
   specify preset add --dev ./presets/iconix-lapor --priority 5
   specify preset list
   ```
4. Buka Claude Code di folder repositori. Skill Spec Kit dipanggil dengan tanda hubung (`/speckit-specify`, dst.). Pastikan `/speckit-design` dan `/speckit-converge` muncul.
5. Jalankan `/speckit-constitution` dengan teks dari `speckit/01-constitution-input.md`.
6. Komit (termasuk folder `presets/`), lalu beri tag `setup-sdd`.

> **Penting:** jangan mengedit skill bawaan di `.claude/skills/speckit-*`. Dokumentasi Spec Kit meminta penyesuaian lewat preset atau project-local override.

### Langkah 3 — Lengkapi Tahap Requirements, lalu M1
1. Baca dan perbaiki draf `docs/01-requirements/draf-use-case/UC-xx.md`. Draf ini saya susun dari requirement v0.7 dan storyboard, jadi **periksa isinya**, terutama alur alternatif.
2. Jalankan M1 memakai storyboard Figma (mode prototipe) dan draf UC. Catat hasilnya dengan `docs/02-review/template-M1-requirements-review.md`.
3. Perbaiki draf sesuai hasil M1, ubah statusnya menjadi **DISETUJUI**, komit, lalu beri tag `M1-A` atau `M1-B`.

### Langkah 4 — Siklus per *use case* (mulai dari UC-01)
Urutan: **UC-01 → UC-02 → UC-03 → UC-04 → UC-05 → UC-07 → UC-08 → UC-09 → UC-10 → UC-06**. Untuk setiap UC:

Teks perintah lengkap untuk setiap UC ada di `docs/05-instruksi-speckit/UC-xx.md`.

| No | Langkah | Perintah / kegiatan | Bukti yang disimpan |
|---|---|---|---|
| 1 | Analysis | `/speckit-specify` dengan isi `UC-xx.md` yang disetujui | spec.md, robustness.puml, robustness-notes.md |
| 2 | Cek kesetiaan | Bandingkan spec.md dengan teks M1 | catatan singkat |
| 3 | *Object discovery* | Putuskan usulan objek baru, lalu perbarui `domain-model.puml` | komit domain model |
| 4 | Clarify (bila ada temuan) | `/speckit-clarify` | riwayat clarify di spec.md |
| 5 | **PDR** | isi `template-PDR-UC-xx.md` | PDR-UC-xx.md, tag `PDR-UC-xx` |
| 6 | Detailed design | `/speckit-design` | sequence-UC-xx.puml, class-UC-xx.puml, design-notes.md |
| 7 | Cek diagram | bagian A `template-cek-diagram-dan-CDR` | catatan cek |
| 8 | Plan | `/speckit-plan` (stack + diagram sebagai batasan) | plan.md |
| 9 | **CDR** | bagian B templat yang sama | CDR-UC-xx.md, tag `CDR-UC-xx` |
| 10 | Implementation | `/speckit-tasks` → `/speckit-implement` | tasks.md, kode |
| 11 | Converge | `/speckit-converge` → implement ulang sampai sesuai | hasil converge |
| 12 | **BBT oleh peneliti** | `template-BBT-UC-xx.md`, uji di HP | tabel uji, tangkapan layar, tag `BBT-UC-xx` |

**Saran untuk UC-01:** sebelum spesifikasi, buat dulu `src/lib/styles/tokens.css` dari `docs/design.md` §11. Komponen bersama seperti tombol, kolom isian, lencana status, dan app bar akan muncul dari plan.md UC-01 dan UC-02, lalu dipakai ulang di UC berikutnya.

**Jika API belum siap:** buat API tiruan (*mock*) yang mengikuti `kebutuhan-api-mobile.md`. Catat di Bab IV kapan beralih ke *staging* tim web.

### Langkah 5 — Setelah semua UC selesai
Lakukan *Black Box Testing* aplikasi utuh bersama calon pengguna (perwakilan warga dan petugas), lalu tulis Bab IV dari bukti yang terkumpul di `docs/02-review` dan `docs/04-testing`.

---

## Aturan yang paling sering dilupakan
- Perubahan perilaku **selalu lewat `/speckit-clarify` dulu**, baru diagram dan kode.
- Diagram yang sudah FIX tidak diubah diam-diam; tulis penanda **PERLU TINJAU ULANG**.
- `/speckit-converge` hanya mengecek. Perbaikannya lewat tasks.md dan implement.
- Komit kecil dengan tag milestone, karena riwayat komit menjadi bukti metodologi.
