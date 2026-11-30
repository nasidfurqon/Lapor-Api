# Pengecekan Diagram dan CDR · UC-01 Mendaftar akun warga

## A. Pengecekan diagram (setelah /speckit-design)
| Pemeriksaan                                          | Hasil | Catatan |
| ---------------------------------------------------- | ----- | ------- |
| Setiap langkah spec.md tergambar di sequence diagram | Lolos |         |
| Objek sequence sesuai robustness yang FIX            | Lolos |         |
| Setiap metode class berasal dari pesan sequence      | Lolos |         |
| Tidak ada perilaku di luar spec.md                   | Lolos |         |

Belum sesuai → perbaiki diagram atau jalankan ulang design. Spec belum jelas → clarify, lalu design ulang.

## B. CDR (setelah /speckit-plan)
| Pemeriksaan                                   | Hasil | Catatan |
| --------------------------------------------- | ----- | ------- |
| Alur pesan dan metode tercermin di plan.md    | Lolos |         |
| plan.md tidak menambah fungsi di luar spec.md | Lolos |         |
| Teknologi dan plugin sesuai CLAUDE.md         | Lolos |         |

Plan belum selaras → /speckit-plan ulang. Ada perilaku belum tertulis → clarify → design → cek → plan.

**Keputusan:** Lolos

## Catatan revisi setelah CDR

| Tanggal | Butir | Perubahan | Keputusan |
|---|---|---|---|
| 2026-11-30 | P-1 (plan.md; design-notes.md §7) | `class-UC-01.puml` dan `docs/model/class-model.puml` diselaraskan dengan aturan lapisan FSD: interface `CitizenRegistrationData <<utility>>` ditambahkan; `ApiClient.postRegistration(citizen: CitizenRegistrationData)`; `Citizen ..|> CitizenRegistrationData`; atribut `Citizen`, `FieldError`, `RegistrationOutcome`, `ApiError` menjadi `+ {readOnly}`. Nama kelas dan metode, sequence, robustness, dan spec tidak berubah. | **Diterima.** Class diagram tetap **FIX (CDR-UC-01, 2026-11-30)** |
