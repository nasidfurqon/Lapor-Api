# Instruksi Spec Kit per Use Case

Folder ini berisi teks perintah siap tempel untuk Claude Code, mulai dari *constitution* sampai pengujian, untuk setiap *use case*. Ganti bagian `<...>` sebelum menjalankan.

## Sekali di awal (setelah `specify init`)
1. **Constitution** — jalankan `/speckit.constitution` dengan teks dari `speckit/01-constitution-input.md`.
2. **Modifikasi perintah** — tempel `speckit/02-tambahan-specify.md` dan `speckit/03-tambahan-clarify.md` ke berkas perintahnya; komit terpisah.
3. **Skill design** — pindahkan `_untuk-folder-claude/skills/speckit.design/` ke `.claude/skills/speckit.design/`.
4. **Token UI** — sebelum UC-01, minta agen membuat `src/lib/styles/tokens.css` persis dari `docs/design.md` §11 (bukan bagian spec mana pun; komit `chore: token desain`).
5. Tag `setup-sdd`.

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

Catatan: nama perintah mengikuti Spec Kit yang dipasang (`/speckit.specify` atau `/speckit-specify`). Sesuaikan jika berbeda.
