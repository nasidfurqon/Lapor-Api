# Pengecekan Diagram dan CDR · UC-11 Keluar dari aplikasi

> Bahan pemeriksaan disiapkan agen pada 2026-12-12 di branch `nasidfurqon/logout`. Keputusan **Lolos** dicatat atas persetujuan peneliti pada tanggal yang sama. `sequence-UC-11.puml`, `class-UC-11.puml`, `design-notes.md`, dan `plan.md` berstatus `FIX (CDR-UC-11, 2026-12-12)`. Atas persetujuan peneliti, bagian yang sama dihapus dari sequence/class UC-02 (design-notes UC-02 §12), dan komentar kode diperbarui ke UC-11 (plan P-1).

- **Berkas:** specs/011-uc11-keluar/spec.md, robustness.puml (FIX, PDR-UC-11), sequence-UC-11.puml, class-UC-11.puml, design-notes.md, plan.md, research.md, data-model.md, quickstart.md, contracts/get-auth-me.md

## A. Pengecekan diagram (setelah /speckit-design)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Setiap langkah spec.md tergambar di sequence diagram | Sesuai | Langkah 1–7, 2a, 6a, dan sesi berakhir punya pesan; pembatas `== … ==` per langkah (2–3 dan 6–7 digabung karena satu blok `alt`). Tabel cek di `design-notes.md` §3. |
| Objek sequence sesuai robustness yang FIX | Sesuai | Boundary layar (S3, P1, S12, S3c, S2) dan `ApiClient` ↔ `API Lapor Api`; control robustness diwujudkan sebagai pesan ke `ProfileService` dan `AuthService`; entity `UserProfile` ↔ Pengguna, `SecureStorage`/`Session` ↔ Sesi. |
| Setiap metode class berasal dari pesan sequence | Sesuai | 16 operasi di `class-UC-11.puml`, semuanya punya pesan asal. Konstruktor `ProfileService(...)` dan anggota antarmuka `AccountPageView`/`LoginPageNavigation`/`PageNavigation` adalah bentuk injeksi yang sama dengan UC-02. |
| Tidak ada perilaku di luar spec.md | Sesuai | Pesan, nama, dan urutan sama dengan bagian halaman Akun di sequence/class UC-02 (CDR revisi 2026-12-02) dan dengan kode. |

## B. CDR (setelah /speckit-plan)

| Pemeriksaan | Hasil | Catatan |
|---|---|---|
| Alur pesan dan metode tercermin di plan.md | Sesuai | Tabel pemetaan kelas/metode → berkas dan "Urutan panggilan" di plan.md mengikuti sequence-UC-11. |
| plan.md tidak menambah fungsi di luar spec.md | Sesuai | Tidak ada kode baru; plan hanya memetakan FR-001 – FR-008 ke kode yang ada. Satu catatan P-1 (komentar kode menyebut asal UC-02) bukan perilaku. |
| Teknologi dan plugin sesuai CLAUDE.md | Sesuai | Tidak ada dependensi atau plugin baru. |

**Keputusan:** **Lolos** · disetujui peneliti 2026-12-12
