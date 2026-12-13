# Catatan Robustness · UC-06 Menghubungi Call Center 110

> **STATUS:** FIX (PDR-UC-06, 2026-12-01) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-06.md` v0.7; rujukan UC-03 FR-014 untuk layar Di Luar Wilayah; Clarifications 2026-12-01, 4 jawaban)
> Acuan desain: Figma page **Design System Mobile · v0.7** (tombol "Hubungi Call Center 110" di Beranda Warga).
> Bahan PDR: `docs/02-review/PDR-UC-06.md` (Lolos, disetujui peneliti 2026-12-01). Tidak ada perubahan `domain-model.puml`.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| 1 | Warga menekan tombol 110: "Hubungi Call Center 110" di Beranda Warga atau "Telepon 110" di Di Luar Wilayah; tombol tampil di semua perangkat | Warga, Layar Beranda Warga, Layar Di Luar Wilayah, *Buka aplikasi telepon 110* | A → BB → C2; A → BW → C2 |
| 2 | Aplikasi telepon bawaan terbuka dengan 110 terisi, tanpa izin, tanpa konfirmasi, tanpa panggilan otomatis, tanpa memeriksa SIM/sinyal (S10 = gambar aplikasi telepon ini) | *Buka aplikasi telepon 110*, Aplikasi Telepon, Warga | C2 → BT → A |
| 2a | Aplikasi telepon tidak dapat dibuka (mis. tablet Wi-Fi): teks nomor 110 di bawah tombol pada layar asal, tanpa dialog, hilang saat layar ditinggalkan, tidak berganda | *Buka aplikasi telepon 110*, *2a Tampilkan nomor 110*, Layar Beranda Warga, Layar Di Luar Wilayah | C2 → C2a → BB; C2a → BW |

**Ringkasan:** 3 dari 3 langkah terpetakan: 2 alur utama dan 1 alternatif. Pascakondisi ("Aplikasi telepon terbuka dengan nomor 110") tercermin pada panah `C2 → BT → A`.

**Perubahan dari clarify 2026-12-01:**
- **T-01:** label tombol ditulis di `note` (Beranda "Hubungi Call Center 110", Di Luar Wilayah tetap "Telepon 110"). Objek tidak berubah.
- **T-03 (diperbarui atas arahan peneliti):** 2a hanya berlaku bila aplikasi telepon tidak dapat dibuka; SIM dan sinyal tidak diperiksa, karena cakupan UC-06 hanya membuka aplikasi telepon dengan 110 terisi. Control `Periksa kemampuan menelepon` yang sempat ditambahkan dihapus lagi: 2a bercabang langsung dari kegagalan `Buka aplikasi telepon 110` (`C2 → C2a`).
- **T-02:** panah `C2a → BB/BW` kini final, tidak lagi sementara. Teks 2a tampil di layar asal, jadi tidak ada boundary dialog baru.
- **T-04:** S10 adalah aplikasi telepon bawaan, yang sudah digambar sebagai boundary `Aplikasi Telepon`. Lapor Api tidak punya layar S10.

**Catatan gambar:**
- **Boundary layar:**
  - Dipakai ulang: `Layar Beranda Warga` (S3, UC-03/UC-05) dan `Layar Di Luar Wilayah` (S5b, UC-03 8a; juga dicapai lewat UC-04 6a). Nama sama persis dengan robustness UC-03.
  - UC-06 tidak memiliki layar sendiri.
- **Boundary sistem luar `Aplikasi Telepon`:** aplikasi telepon bawaan perangkat (S10) adalah antarmuka sistem dengan dunia luar (§2.3 butir 11), sejalan dengan `Kamera Perangkat` dan `Pengaturan Perangkat` di UC-03. `API Lapor Api` **tidak** digambar karena UC-06 tidak memanggil API.
- **Control:** langkah 1 adalah tindakan aktor (A → boundary). `Buka aplikasi telepon 110` mewakili langkah 2; `2a Tampilkan nomor 110` mewakili 2a, dipicu bila aplikasi telepon gagal dibuka.
- **Entity:** tidak ada. UC-06 tidak membaca maupun mengubah konsep *domain model* (§2.3 butir 6). Nomor 110 adalah nilai tetap, bukan konsep domain.
- **Use case lain:** UC-03 8a dan UC-04 6a hanya cara Warga sampai ke `Layar Di Luar Wilayah` (prasyarat), jadi tidak ditarik sebagai control "Lanjut ke … UC-xx".
- **Calon kelas pengelola (§2.3 butir 9):** dua control saling terhubung (`C2 → C2a`) dan dipakai oleh dua layar. Ini calon satu komponen/fungsi bersama "panggil 110" yang diputuskan di *detailed design*.
- **Dampak ke kode UC-03 (bukan perubahan spec UC-03):** tombol "Telepon 110" di `OutOfAreaPage` saat ini hanya tautan `tel:110` (UC-03 research R-19). Karena 2a (aplikasi telepon gagal dibuka) berlaku juga di layar Di Luar Wilayah, tombol itu harus memakai komponen bersama UC-06 saat implement. Label, pesan, dan perilaku alur utama UC-03 tetap sama, sehingga spec, robustness, dan BBT UC-03 tidak perlu dibuka ulang.

## 2. Usulan objek baru

Tidak ada usulan objek baru. UC-06 tidak memerlukan konsep atau atribut baru di `domain-model.puml`.

**Butir untuk storyboard dan Figma:**
- Beranda Warga (S3): tombol "Hubungi Call Center 110" kini menjadi perilaku spec (UC-06). Ini menutup butir tombol 110 di `docs/design.md` §12 butir 3.
- Keadaan 2a di S3 dan S5b: teks "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." dengan 110 besar, tepat di bawah tombol. Keadaan ini belum ada di Figma.
- S10 Panggilan 110: tandai di storyboard sebagai gambar aplikasi telepon bawaan, bukan layar Lapor Api.

## 3. Temuan

**Sudah terjawab** lewat `/speckit-clarify` 2026-12-01 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-01 | Label tombol | Beranda Warga "Hubungi Call Center 110"; Di Luar Wilayah tetap "Telepon 110" (UC-03 tidak berubah) |
| T-04 | Arti S10 Panggilan 110 | Gambar aplikasi telepon bawaan dengan 110 terisi; Lapor Api tidak punya layar S10 dan tidak ada layar perantara |
| T-03 | Arti "tidak dapat menelepon" | Hanya bila aplikasi telepon tidak dapat dibuka (mis. tablet Wi-Fi); SIM/sinyal tidak diperiksa (diperbarui atas arahan peneliti). Tombol tetap tampil di semua perangkat |
| T-02 | Tampilan 2a | Teks di bawah tombol pada layar asal + 110 besar; tanpa dialog dan tanpa tombol tutup; tetap tampil sampai layar ditinggalkan |

**Masih terbuka:** tidak ada.

**Butir untuk tim web:** tidak ada. UC-06 tidak memakai API.

**Catatan untuk *detailed design*** (bukan temuan perilaku): cara mengetahui bahwa aplikasi telepon gagal dibuka diputuskan di design/plan. Karena SIM dan sinyal tidak diperiksa, tidak dibutuhkan plugin baru, sesuai instruksi `docs/05-instruksi-speckit/UC-06.md` ("Tidak ada plugin") dan constitution.

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`), termasuk prasyarat, alternatif 2a, rincian clarify, dan pascakondisi.
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`): 1 actor, 3 boundary, 2 control, 0 entity. Aturan hubungan §2.2 dicek per panah dengan skrip (**9 panah**, 0 pelanggaran):
  - actor → boundary (`A → BB/BW`);
  - boundary → actor/control (`BB/BW → C2`, `BT → A`);
  - control → boundary/control (`C2 → BT`, `C2 → C2a`, `C2a → BB/BW`);
  - tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.

  Semua objek terhubung.
- [x] Setiap langkah alur utama dan alternatif terpetakan (3/3).
- [x] Nama boundary sesuai storyboard (S3 Beranda Warga, S5b Di Luar Wilayah; sama dengan robustness UC-03; S10 = `Aplikasi Telepon`). Tidak ada entity, jadi tidak ada nama entity yang perlu dicocokkan dengan *domain model*.
- [x] Tidak ada perilaku di luar spec.md. Tidak ada temuan terbuka.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan ini (Java ada, `plantuml.jar` tidak). Cek render sebelum PDR.

## PERLU TINJAU ULANG · rujukan nomor langkah UC-03 (penyuntingan UC-03 2026-12-13) · DIPUTUSKAN 2026-12-13

> Bukan sesi clarify: UC-03 hanya menggeser nomor langkah, alurnya tetap (lihat tabel di `specs/003-uc03-kirim-laporan/spec.md`, "Penyuntingan 2026-12-13").

Rujukan ke UC-03 di `spec.md` dan di `robustness.puml` diganti ke nomor baru: langkah 1–9 → 3–11, 2a → 4a, 2b → 4b, 3a → 5a, 4a → 6a, 6a → 8a, 7a → 9a, 8a/8b/8c → 10a/10b/10c.

Objek, pesan, dan hubungan tidak berubah. Bagian Clarifications dan catatan lama di berkas ini tetap memakai nomor lama.

**Keputusan peneliti (2026-12-13):** disetujui bersama penyuntingan UC-03 ("Catatan penyuntingan", langsung di `main`).
