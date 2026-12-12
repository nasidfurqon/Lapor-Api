# Pemeriksaan Diagram Menyeluruh · 3 Desember 2026

Temuan peneliti atas seluruh diagram UC-01 sampai UC-10 dan tindak lanjutnya.

## Temuan utama

| Temuan | Tindak lanjut |
|---|---|
| Robustness UC-09: P3, P4, P3e digambar sebagai boundary terpisah dari P2 | Digabung menjadi satu boundary "Layar Detail Kejadian Petugas Polres" (`PDR-UC-09.md` catatan revisi) |
| Robustness UC-10: S15, S15c, S15t digambar terpisah | Digabung menjadi "Layar Detail Laporan" (`PDR-UC-10.md` catatan revisi) |

## Temuan kecil

| Temuan | Tindak lanjut |
|---|---|
| Pembatas langkah `== n. … ==` dianggap belum lengkap (UC-01, 02, 03, 04, 09, 10) | Diperiksa otomatis dengan mencocokkan langkah alur utama di spec dengan pembatas di sequence. UC-01, 02, 03, 04, dan 09 sudah lengkap: pembatasnya berada di dalam blok `alt`/`else` (bersarang). UC-10 langkah 1 sudah ada sebagai "Prasyarat dan 1.". Yang memang belum ada hanya **UC-10 langkah 5**, dan sudah ditambahkan. |
| Status kepala berkas UC-01 belum lengkap | `robustness.puml`: `FIX (PDR-UC-01, 2026-11-30)`; `sequence-UC-01.puml`: `FIX (CDR-UC-01, 2026-11-30)`. Tanggal diambil dari commit diagram `98773f1` (2026-11-30); belum ada tag PDR/CDR UC-01. |
| Penanda "PERLU TINJAU ULANG UC-03" tertinggal di `class-UC-05.puml` dan `class-model.puml` | Ditutup: "ditinjau ulang UC-03, DITERIMA CDR-UC-05 2026-12-01" |
| UC-04: `ReportService.setOfflineHandler()` hanya muncul di note | Ditambahkan pesan `[-> RS : setOfflineHandler(handler)` dalam pembatas "Perangkaian saat aplikasi dibuka" |

## Kosmetik (keputusan peneliti: disamakan dengan kode akhir)

| Temuan | Tindak lanjut |
|---|---|
| Konstruktor `Incident(...)` di `class-UC-03` dan `class-UC-05` (juga `class-UC-08`) | Disamakan dengan `class-model.puml` |
| `ReportHistoryService(...)` di `class-UC-05` tanpa `closeDialog` | Disamakan dengan `class-model.puml` |
| `IncidentDetailService(...)` di `class-UC-08` tanpa `dialog` | Disamakan dengan `class-model.puml` |
| `Report.photo: Photo` di `class-UC-04` | Menjadi `Photo | null` |
| Kode HTTP sebagai label panah di robustness UC-02, UC-09, UC-10 | Diganti alasan konseptual. Pemeriksaan otomatis setelah perbaikan: tidak ada kode HTTP di label panah robustness mana pun. Kode HTTP di dalam note dibiarkan, karena note berisi teks spec. |

Pemeriksaan keseimbangan blok `{ }` di `class-model.puml` dan seluruh `class-UC-*.puml`: lolos. Diagram belum dirender ulang dengan PlantUML; perlu dicek peneliti.
