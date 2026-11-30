# Scope dan Keputusan Pengembangan (ringkas, 28 Nov 2026)

- **Web (tim web):** Admin Polres dan Admin Polsek, untuk verifikasi, penolakan, disposisi, penugasan, prioritas, dan penarikan personel.
- **Mobile (repositori ini):** Warga, Petugas Polres, dan Petugas Instansi. Personel Polsek memakai role Petugas Instansi, dan Petugas Instansi tidak memiliki tombol konfirmasi.
- **Status:** Received → Verified → Assigned → In Progress → Resolved → Closed, atau Rejected. Closed dan Rejected adalah status akhir.
- **Prioritas:** Darurat atau Tidak Darurat, ditetapkan Admin Polsek; tidak mengubah status.
- **Disposisi:** selalu ke seluruh instansi, ditambah penugasan Petugas Polres.
- **Penutupan:** warga menyatakan selesai, atau otomatis setelah 3 hari. Laporan tidak dibuka ulang.
- **BPMN to-be:** `docs/00-bpmn/Diagram_Bab_III_Lapor_Api_v12.drawio`.
