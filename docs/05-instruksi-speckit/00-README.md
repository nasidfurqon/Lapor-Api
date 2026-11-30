# Instruksi Spec Kit per Use Case

Folder ini berisi teks perintah siap tempel untuk Claude Code, mulai dari *constitution* sampai pengujian, untuk setiap *use case*. Ganti bagian `<...>` sebelum menjalankan.

## Cara memanggil perintah di Claude Code
Dokumentasi Spec Kit menulis perintah dalam notasi titik (`/speckit.specify`). Pada integrasi Claude Code, perintah dipasang sebagai skill di `.claude/skills/speckit-<perintah>/SKILL.md` dan **dipanggil dengan tanda hubung**: `/speckit-constitution`, `/speckit-specify`, `/speckit-clarify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`, `/speckit-converge`. Perintah dari preset proyek: `/speckit-design`. Blok perintah di folder ini sudah memakai bentuk tanda hubung.

## Sekali di awal (setelah `specify init`)
1. **Constitution** — jalankan `/speckit-constitution` dengan teks dari `speckit/01-constitution-input.md`.
2. **Preset ICONIX** — pasang `specify preset add --dev ./presets/iconix-lapor --priority 5`. Preset ini menambahkan langkah robustness ke specify dan clarify serta perintah baru `/speckit-design`. **Jangan mengedit berkas skill bawaan di `.claude/skills/`**; dokumentasi Spec Kit melarangnya dan perubahan akan hilang saat upgrade.
3. Periksa: `specify preset list` dan `specify artifact info command:speckit.specify --json` (lapisan preset `iconix-lapor` harus aktif), lalu pastikan `/speckit-design` muncul di Claude Code.
4. **Token UI** — sebelum UC-01, minta agen membuat `src/lib/styles/tokens.css` persis dari `docs/design.md` §11 (bukan bagian spec mana pun; komit `chore: token desain`).
5. Tag `setup-sdd`.

## Gerbang mutu opsional bawaan Spec Kit
Dokumentasi menyediakan `/speckit-checklist` (cek mutu spec) dan `/speckit-analyze` (cek konsistensi spec–plan–tasks, hanya membaca, dijalankan setelah tasks dan sebelum implement). Keduanya tidak termasuk alur metodologi skripsi, tetapi `/speckit-analyze` boleh dipakai sebagai alat bantu tambahan sebelum implement; catat hasilnya bila dipakai.

## Urutan per use case
| UC | Nama | Prasyarat | Instruksi |
|---|---|---|---|
| UC-01 | Mendaftar akun warga | Kerangka aplikasi dan tokens.css sudah ada. Ini UC pertama. | [UC-01.md](UC-01.md) |
| UC-02 | Masuk ke aplikasi | UC-01 selesai (komponen dasar tersedia). | [UC-02.md](UC-02.md) |
| UC-03 | Mengirim laporan karhutla | UC-02 selesai (warga sudah bisa masuk). | [UC-03.md](UC-03.md) |
| UC-04 | Menyimpan dan mengirim ulang draf laporan | UC-03 selesai. UC ini memperluas (extend) UC-03. | [UC-04.md](UC-04.md) |
| UC-05 | Memantau status dan riwayat laporan | UC-03 dan UC-04 selesai. | [UC-05.md](UC-05.md) |
| UC-07 | Menerima notifikasi | UC-02 (peran) dan UC-05 (detail laporan) selesai; UC-08 untuk tujuan notifikasi petugas boleh menyusul. | [UC-07.md](UC-07.md) |
| UC-08 | Melihat kejadian yang ditugaskan | UC-02 selesai (peran petugas). | [UC-08.md](UC-08.md) |
| UC-09 | Memperbarui status penanganan | UC-08 selesai. | [UC-09.md](UC-09.md) |
| UC-10 | Menyatakan pemadaman selesai | UC-05 selesai. | [UC-10.md](UC-10.md) |
| UC-06 | Menghubungi Call Center 110 | UC-03 selesai (tombol berada di Beranda dan layar di luar wilayah). | [UC-06.md](UC-06.md) |

## Pola setiap berkas UC
specify (+robustness) → cek → *object discovery* → clarify (bila perlu) → **PDR** → design → cek diagram → plan → **CDR** → tasks → implement → converge → **BBT** → tag.


