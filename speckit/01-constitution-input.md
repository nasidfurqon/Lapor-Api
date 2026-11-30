# Masukan untuk `/speckit-constitution`

Salin teks di bawah sebagai argumen `/speckit-constitution` di Claude Code.

---
Prinsip proyek Lapor Api Mobile:

1. **Spesifikasi per use case.** Satu spec.md untuk satu use case, dengan kode tetap UC-01 sampai UC-10 sesuai docs/01-requirements/katalog-kebutuhan.md. Spec.md adalah sumber kebenaran perilaku.
2. **Spec dulu, kode kemudian.** Setiap perubahan perilaku harus lebih dulu diperbarui di spec.md melalui /speckit-clarify. /speckit-specify hanya dijalankan untuk use case baru.
3. **Notasi ICONIX.** Robustness, sequence, dan class diagram ditulis dalam PlantUML mengikuti Rosenberg & Stephens (2007). Nama objek mengikuti domain model.
4. **Mobile adalah klien.** Aturan wilayah, jarak laporan ganda 50 m, validasi transisi status, dan penutupan otomatis 3 hari berada di REST API tim web. Aplikasi hanya menampilkan hasilnya dan menangani kode 401, 403, 409, dan 422.
5. **Peran dan kewenangan.** Aktor mobile adalah Warga, Petugas Polres, dan Petugas Instansi (termasuk personel Polsek). Hanya Petugas Polres yang mengubah status menjadi in_progress dan resolved; hanya Warga pelapor yang mengubah resolved menjadi closed. Admin tidak memakai aplikasi mobile.
6. **Bekerja di jaringan lemah.** Laporan yang gagal terkirim disimpan sebagai draf lokal dengan nomor unik perangkat. Lokasi hanya diambil saat laporan dibuat, tidak dilacak di latar belakang.
7. **Antarmuka.** Teks berbahasa Indonesia; kode berbahasa Inggris. Gaya visual memakai token dari docs/design.md.
8. **Pengujian.** Setiap use case diuji dengan Black Box Testing berdasarkan kriteria penerimaan di spec.md sebelum lanjut ke use case berikutnya.
9. **Jejak kerja.** Semua artefak, catatan review, dan modifikasi perintah Spec Kit disimpan di repositori dengan komit dan tag milestone.
---
