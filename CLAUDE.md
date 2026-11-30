# CLAUDE.md — Pedoman Agen untuk Repositori `lapor-api-mobile`

## 1. Ringkasan proyek
- **Aplikasi:** Lapor Api, aplikasi *mobile* Android untuk pelaporan kebakaran hutan dan lahan (karhutla) di wilayah hukum Polres Sekadau, Kalimantan Barat.
- **Konteks:** skripsi Informatika Undip. Metode pengembangannya ICONIX Process yang dipadukan dengan Spec-Driven Development (GitHub Spec Kit).
- **Batas tanggung jawab:**
  - repositori ini **hanya aplikasi mobile**;
  - aplikasi web admin dan layanan REST API dikerjakan tim web (Lalu Gilang Wirapati);
  - logika wilayah Sekadau, jarak laporan ganda ≤ 50 m, validasi transisi status, dan penutupan otomatis 3 hari **berada di API**, bukan di aplikasi ini.

## 2. Aktor aplikasi mobile
| Aktor | Ringkasnya |
|---|---|
| Warga | daftar, masuk, kirim laporan, simpan draf, pantau status, nyatakan pemadaman selesai, hubungi 110 |
| Petugas Polres | melihat kejadian yang ditugaskan, mengubah status menjadi In Progress dan Resolved |
| Petugas Instansi | Damkar, BPBD, Manggala Agni, DLH, TNI, **dan personel Polsek**. Hanya melihat detail dan lokasi, tanpa tombol ubah status atau konfirmasi |

Admin Polres dan Admin Polsek memakai aplikasi web. Akun admin yang mencoba masuk ke aplikasi ini ditolak.

## 3. Status laporan
`received → verified → assigned → in_progress → resolved → closed`, atau `rejected`.
Label di layar dan warnanya diatur di `docs/design.md` §2.3. Nilai status di kode berbahasa Inggris, teks antarmuka berbahasa Indonesia.

## 4. Teknologi
- SvelteKit + TypeScript dengan `@sveltejs/adapter-static` (SPA, `fallback: 'index.html'`, `ssr = false`).
- Capacitor untuk Android. Plugin dipasang hanya saat dibutuhkan oleh `plan.md` sebuah *use case*.
- REST API tim web melalui HTTPS dan JSON, dengan kode HTTP 200/201, 401, 403, 409, dan 422.
- Arsitektur: **Feature-Sliced Design** (`app` → `pages` → `widgets` → `features` → `entities` → `shared`):
  - impor hanya ke lapisan di bawah;
  - antar-slice lewat public API `index.ts`;
  - rute di `src/app/routes` hanya merangkai halaman;
  - API lewat `shared/api`.
- Diagram ICONIX tidak memuat lokasi folder. Nama kelas/metode di kode harus sama dengan class diagram, dan lokasi berkasnya dicatat di tabel pemetaan plan.md.
- Gaya visual: token CSS di `src/app/styles/tokens.css`, diturunkan dari `docs/design.md`. **Jangan menulis warna atau ukuran langsung.**

## 5. Sumber kebenaran (baca sebelum bekerja)
| Berkas | Isi |
|---|---|
| `docs/01-requirements/katalog-kebutuhan.md` | aturan bisnis BR, kebutuhan FR/NFR, daftar UC, *domain model* awal, pertanyaan terbuka |
| `docs/01-requirements/draf-use-case/UC-xx.md` | teks *use case* yang disetujui di M1. Ini masukan untuk `/speckit-specify` |
| `docs/01-requirements/domain-model.puml` | *domain model* (diperbarui setelah *object discovery*) |
| `docs/01-requirements/storyboard/storyboard.md` | daftar layar dan tautan prototipe Figma |
| `docs/design.md` | token dan komponen UI |
| `docs/aturan-diagram.md` | aturan notasi dan penulisan semua diagram ICONIX |
| `docs/model/class-model.puml` | model kelas bersama (gabungan semua UC) |
| `docs/03-api/` | kontrak API dari tim web |
| `docs/metodologi/alur-metodologi.md` | urutan tahap ICONIX–SDD |

## 6. Aturan kerja agen
1. **Satu *use case* = satu folder fitur di `specs/`**, dengan kode tetap UC-01 sampai UC-10.
2. **Tidak menambah perilaku** di luar spec.md. Langkah yang rancu **tidak ditebak**: catat sebagai *temuan* di `robustness-notes.md` atau `design-notes.md`.
3. **Perubahan perilaku selalu lewat `/speckit-clarify` dulu**, baru diagram dan kode (*spec-anchored loop*).
4. **`/speckit-specify` hanya untuk *use case* baru.** Setelah spec.md ada, perubahan memakai clarify.
5. **Diagram berstatus FIX** (lolos PDR atau CDR) tidak diubah tanpa menulis penanda `PERLU TINJAU ULANG` di catatannya.
6. **Diagram wajib mengikuti `docs/aturan-diagram.md`.** Isinya mencakup simbol yang boleh dipakai, matriks hubungan robustness, cara menulis teks use case di sequence, format atribut dan metode class, peta nama konsep → kelas, kepala berkas dan status, serta daftar cek. Semua diagram ditulis dalam PlantUML dengan gaya `docs/model/gaya.puml`.
7. **Penamaan berkas di folder fitur:** `spec.md`, `robustness.puml`, `robustness-notes.md`, `sequence-UC-xx.puml`, `class-UC-xx.puml`, `design-notes.md`, `plan.md`, `tasks.md`.
8. **`/speckit-converge` hanya mengecek (append-only).** Kekurangan dicatat di tasks.md, lalu dikerjakan ulang dengan `/speckit-implement`.
9. **Data pribadi:**
   - jangan mencatat nomor HP atau token ke log;
   - token sesi disimpan aman;
   - kata sandi tidak pernah disimpan di perangkat.
10. **Komit kecil** dengan pesan jelas. Gunakan tag milestone: `M1-…`, `PDR-UC-xx`, `CDR-UC-xx`, `BBT-UC-xx`.

## 7. Spec Kit
- Perintah dipanggil dalam bentuk skill: `/speckit-specify`, `/speckit-clarify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`, `/speckit-converge`, dan `/speckit-design` (dari preset `presets/iconix-lapor`).
- **Jangan mengedit skill Spec Kit di `.claude/skills/speckit-*`.** Penyesuaian dilakukan di `presets/iconix-lapor/`, lalu preset dipasang ulang.

## 8. Urutan per *use case*
specify (+robustness) → cek kesetiaan spec → *object discovery* → clarify bila perlu → **PDR** → design → cek diagram → plan → **CDR** → tasks → implement → converge → *Black Box Testing* oleh peneliti → komit dan tag.
