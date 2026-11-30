# Pengecekan Diagram dan CDR · UC-xx <nama use case>

## A. Pengecekan diagram (setelah /speckit-design)
| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | | |
| Objek sequence sesuai robustness yang FIX | | |
| Setiap metode class berasal dari pesan sequence | | |
| Tidak ada perilaku di luar spec.md | | |

Belum sesuai → perbaiki diagram atau jalankan ulang design. Spec belum jelas → clarify, lalu design ulang.

## B. CDR (setelah /speckit-plan)
| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | | |
| plan.md tidak menambah fungsi di luar spec.md | | |
| Teknologi dan plugin sesuai CLAUDE.md | | |

Plan belum selaras → /speckit-plan ulang. Ada perilaku belum tertulis → clarify → design → cek → plan.

**Keputusan:** Lolos / Ulang
