---
name: speckit.design
description: ICONIX Detailed Design untuk satu use case. Membuat sequence diagram
  dan class diagram rinci dari spec.md dan robustness diagram yang sudah lolos PDR.
  Jalankan setelah PDR, sebelum plan.
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: github-spec-kit
  source: preset:iconix-lapor
user-invocable: true
disable-model-invocation: false
---

# Speckit Design Skill

## User Input

```text
$ARGUMENTS
```

Gunakan masukan pengguna di atas (kode UC atau folder fitur) untuk menentukan folder fitur yang aktif.

# speckit.design — Detailed Design (ICONIX) untuk satu use case

## Masukan wajib
Jika salah satu masukan tidak ada, hentikan dan laporkan.
- `specs/<fitur-aktif>/spec.md`
- `specs/<fitur-aktif>/robustness.puml` berstatus **FIX** (lolos PDR, tercatat di `docs/02-review/PDR-UC-xx.md`)
- `docs/01-requirements/domain-model.puml` (*updated domain model*)
- `docs/design.md` (hanya untuk nama komponen UI, bukan perilaku)
- `docs/aturan-diagram.md` — **wajib diikuti**: §3 untuk sequence, §4 untuk class, §0.4 untuk peta nama konsep → kelas
- `docs/model/class-model.puml` (model kelas bersama)

## Langkah
1. **Sequence diagram.** Buat `sequence-UC-xx.puml` (PlantUML) yang memuat **alur utama dan seluruh alur alternatif** dalam satu diagram, memakai blok `alt`/`opt`.
   - Peserta diambil dari *robustness diagram*: actor, boundary (layar Svelte), control, dan entity.
   - Layanan REST API tim web digambarkan sebagai peserta eksternal `API Lapor Api`.
   - Setiap control pada *robustness diagram* diwujudkan sebagai satu atau lebih pesan antarobjek.
2. **Behavior allocation.** Setiap pesan yang diterima sebuah objek menjadi operasi pada kelas objek itu.
3. **Class diagram.** Buat atau perbarui `class-UC-xx.puml` berisi kelas, atribut beserta tipe data TypeScript, metode, dan relasi.
   - Setiap metode harus berasal dari pesan pada sequence diagram.
   - Nama kelas dan atribut berbahasa Inggris (NFR-08); nama konsep mengikuti *domain model*.
   - Kelas yang sudah ada di use case lain dipakai ulang, tidak digandakan.
   - Gabungkan kelas baru ke `docs/model/class-model.puml`.
   - Jalankan daftar cek `docs/aturan-diagram.md` §3.4 dan §4.4 sebelum menulis ringkasan.
4. **Larangan.**
   - Jangan menambah perilaku yang tidak ada di spec.md.
   - Jangan mengubah `robustness.puml` yang FIX.
   - Langkah yang tidak bisa digambarkan dicatat di `design-notes.md` sebagai **temuan untuk /speckit-clarify**.
5. **Ringkasan.** Tulis ringkasan di `design-notes.md`: daftar kelas, operasi baru, dan temuan. Ringkasan ini juga memuat tabel cek berikut:

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|

Tabel ini menjadi bahan **pengecekan diagram** oleh peneliti sebelum `/speckit-plan`.
