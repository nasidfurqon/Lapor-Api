# Tambahan untuk berkas perintah `/speckit.specify`

Tempel bagian di bawah **di akhir** berkas instruksi `/speckit.specify` (lokasinya di `.claude/`, periksa setelah `specify init`). Setelah itu komit dengan pesan `feat(speckit): tambah langkah robustness pada specify`.

---
## Langkah tambahan (penyesuaian penelitian ICONIX)

Masukan perintah ini adalah teks use case yang sudah disetujui di Requirements Review (`docs/01-requirements/draf-use-case/UC-xx.md`). Format spec.md wajib memuat: kode UC, tujuan, aktor, pemicu, prasyarat, alur utama bernomor, alur alternatif (nomor langkah + huruf), pascakondisi, aturan bisnis (kode BR), rujukan FR/NFR, dan kriteria penerimaan yang dapat diuji.

Setelah spec.md selesai ditulis:

1. Buat `robustness.puml` di folder fitur yang sama dengan **mengikuti `docs/aturan-diagram.md` §0 dan §2**: kepala berkas berstatus DRAF, hanya simbol `actor`/`boundary`/`control`/`entity`, matriks hubungan, penamaan, dan boundary `API Lapor Api`.
2. Petakan **setiap langkah alur utama dan alur alternatif** ke objek dan hubungannya. Aturan Rosenberg: actor hanya terhubung ke boundary, boundary ke control, control ke entity atau control lain.
3. Ambil entity dari `docs/01-requirements/domain-model.puml`. Objek yang belum ada **tidak ditambahkan diam-diam**; tulis sebagai **Usulan objek baru** di `robustness-notes.md`.
4. Jangan menebak langkah yang rancu. Langkah yang tidak dapat dipetakan, atau yang tidak menjelaskan respons sistem, dicatat sebagai **Temuan** di `robustness-notes.md` untuk diperjelas lewat /speckit.clarify.
5. Tulis `robustness-notes.md` dengan format `docs/aturan-diagram.md` §2.5, lalu jalankan daftar cek §2.6.
6. Akhiri dengan ringkasan: jumlah langkah yang terpetakan, usulan objek baru, dan temuan.
---
