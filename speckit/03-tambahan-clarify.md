# Tambahan untuk berkas perintah `/speckit.clarify`

Tempel di akhir berkas instruksi `/speckit.clarify`, lalu komit dengan pesan `feat(speckit): sinkronkan robustness pada clarify`.

---
## Langkah tambahan (penyesuaian penelitian ICONIX)

Setelah jawaban peneliti dituliskan ke spec.md:

1. Perbarui `robustness.puml` agar sesuai dengan spec.md terbaru, tetap mengikuti `docs/aturan-diagram.md` §2.
2. Perbarui `robustness-notes.md`: hapus temuan yang sudah terjawab, tambahkan usulan objek baru bila ada.
3. Jika `robustness.puml` sudah berstatus FIX (lolos PDR), jangan langsung menimpanya. Tulis perubahan yang diusulkan dan beri penanda **PERLU TINJAU ULANG** di `robustness-notes.md` untuk diputuskan peneliti.
4. Jika use case sudah melewati CDR, sebutkan artefak hilir yang ikut terdampak (sequence, class, plan, tasks, kode) agar diulang sesuai spec-anchored loop.
---
