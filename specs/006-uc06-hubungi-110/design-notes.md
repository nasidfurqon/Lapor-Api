# Catatan Desain · UC-06 Menghubungi Call Center 110

> **STATUS:** FIX (CDR-UC-06, 2026-12-01); keputusan D-1 – D-7 dan P-1, P-2 di `docs/02-review/CDR-UC-06.md` · **Berkas:** `sequence-UC-06.puml`, `class-UC-06.puml`, `docs/model/class-model.puml` (bagian UC-06)
> **Masukan:**
> - `spec.md` (Clarifications 2026-12-01, 4 jawaban; T-03 diperbarui atas arahan peneliti);
> - `robustness.puml` (FIX, PDR-UC-06);
> - `docs/01-requirements/domain-model.puml` (tidak dipakai: UC-06 tanpa entity);
> - `docs/aturan-diagram.md` §0.4, §3, §4;
> - `docs/design.md` (nama komponen saja);
> - rancangan dan kode UC-02, UC-03, UC-05 (untuk `CitizenHomePage` dan `OutOfAreaPage`).
>
> **Render:** `robustness.puml`, `sequence-UC-06.puml`, `class-UC-06.puml`, dan `docs/model/class-model.puml` lolos render PlantUML (`plantuml.jar` dari ekstensi VS Code jebbs 2.18.1). Butir PDR-UC-06 A-4 (robustness belum dirender) tertutup. Render perlu `-charset UTF-8` agar tanda `·` dan `—` di judul tidak rusak.

## 1. Daftar kelas

| Kelas | Stereotip | Asal | Konsep / layar | Keterangan |
|---|---|---|---|---|
| `CitizenHomePage` | boundary | robustness `Layar Beranda Warga`; **dipakai ulang dari UC-02/UC-05 tanpa metode baru** | S3 | Memuat `Call110Button` berlabel "Hubungi Call Center 110" (FR-001). |
| `OutOfAreaPage` | boundary | robustness `Layar Di Luar Wilayah`; **dipakai ulang dari UC-03 tanpa metode baru** | S5b | Memuat `Call110Button` berlabel "Telepon 110" (FR-002), menggantikan tautan `tel:110` biasa (UC-03 R-19). Lihat D-6. |
| `Call110Button` | boundary (baru) | robustness `Buka aplikasi telepon 110` dan `2a Tampilkan nomor 110` (keduanya terjadi di dalam tombol ini) | komponen tombol + teks 2a di S3 dan S5b | Objek tambahan §3.2 butir 9. Lihat D-1. |
| `PhoneDialer` | boundary (baru) | robustness `Aplikasi Telepon` | S10 (aplikasi telepon bawaan) | Antarmuka ke aplikasi telepon perangkat, seperti `DeviceCamera` dan `DeviceSettings` di UC-03. Lihat D-2. |

Tidak ada entity, control, atau kelas *utility* baru. `ApiClient` tidak terlibat karena UC-06 tidak memanggil API (FR-006).

## 2. Keputusan desain dan objek tambahan (§3.1, §3.2 butir 9)

| Kode | Keputusan | Alasan | Status |
|---|---|---|---|
| D-1 | **Satu komponen bersama `Call110Button`** berisi tombol 110 dan teks 2a, dipakai `CitizenHomePage` dan `OutOfAreaPage`. Label diberikan lewat konstruktor (prop): "Hubungi Call Center 110" atau "Telepon 110". | Robustness-notes §1 mencatat kedua control sebagai calon satu komponen bersama yang dipakai dua layar. Teks 2a harus tampil "tepat di bawah tombol" (clarify T-02), jadi paling wajar berada di komponen yang sama. Instruksi `docs/05-instruksi-speckit/UC-06.md` menyebut fitur `features/call-110`. | Usulan |
| D-2 | **`PhoneDialer.open(phoneNumber): Promise<boolean>`** membuka aplikasi telepon dengan nomor terisi lewat tautan `tel:` memakai plugin resmi **`@capacitor/app-launcher`** (`openUrl`). Balikan `completed` dipakai langsung: `true` bila aplikasi telepon terbuka, `false` bila tidak dapat dibuka (2a). Tidak memanggil, tidak meminta izin `CALL_PHONE`, tidak memeriksa SIM/sinyal. | Pemetaan langsung boundary `Aplikasi Telepon` + cabang 2a. Tautan `tel:` biasa di WebView Android tidak melaporkan kegagalan ke JavaScript, jadi 2a tidak dapat dideteksi tanpa plugin (P-1). | **Diputuskan peneliti 2026-12-01** ("tambahkan plugin"); constitution diubah ke v1.2.0 (Plugin Capacitor: peluncur aplikasi). Pemasangan plugin dicatat di plan dan dikerjakan di implement. |
| D-3 | **Tidak ada kelas control.** Control robustness `Buka aplikasi telepon 110` menjadi pesan `Call110Button → PhoneDialer : open(PHONE_NUMBER)`; `2a Tampilkan nomor 110` menjadi pesan-diri `showFallback()`. | §3.2 butir 4: control umumnya menjadi pesan, dan hanya sesekali menjadi kelas. Logikanya hanya satu percabangan, jadi kelas *service* tidak memberi nilai. | Usulan |
| D-4 | Nomor tetap disimpan sebagai `Call110Button.PHONE_NUMBER = "110"` (statis, hanya-baca). | Satu sumber nomor untuk kedua layar; menjamin isian tepat `110` (US1-3, US1-5). | Usulan |
| D-5 | `fallbackVisible` dipegang komponen. `showFallback()` hanya menyalakannya, sehingga menekan lagi tidak menggandakan teks (US3-5). Saat layar ditinggalkan, komponen dibuang bersama layarnya sehingga teks hilang (US3-6); tidak ada pesan khusus untuk ini. Bila `open()` berhasil setelah sebelumnya gagal, teks tidak dihapus karena spec tidak mengaturnya (teks bertahan sampai layar ditinggalkan). | Mengikuti clarify T-02 apa adanya; tidak menambah perilaku. | Usulan |
| D-6 | `OutOfAreaPage` (kelas UC-03, CDR FIX) **tidak berubah metodenya**. Yang berubah hanya isinya: tautan `<a href="tel:110">` diganti `Call110Button("Telepon 110")`. Hubungan komposisi ditulis di bagian UC-06 `class-model.puml`; diagram UC-03 tidak disentuh. | Label, pesan S5b, dan alur utama UC-03 tetap sama (UC-03 FR-014), jadi spec, sequence, class, dan BBT UC-03 tidak perlu diulang. Perubahan hanya pada kode `OutOfAreaPage.svelte` saat implement UC-06. | Dicatat untuk CDR |
| D-7 | Kembali dari aplikasi telepon (FR-007) tidak memunculkan pesan apa pun: layar asal tidak pernah ditinggalkan oleh Lapor Api, dan tombol tetap dapat ditekan. | Tidak ada perilaku baru, jadi tidak ada metode. | Usulan |

## 3. Operasi baru

| Kelas | Anggota | Pesan asal di sequence |
|---|---|---|
| `Call110Button` | `+ Call110Button(label: string)` | `CH -> CB : Call110Button("Hubungi Call Center 110")`, `OA -> CB : Call110Button("Telepon 110")` (prasyarat) |
| `Call110Button` | `- showFallback(): void` | `CB -> CB : showFallback()` (2a) |
| `PhoneDialer` | `+ open(phoneNumber: string): Promise<boolean>` | `CB -> PD : open(PHONE_NUMBER)` (2), balikan `PD --> CB : opened: boolean` |

Atribut baru: `Call110Button.PHONE_NUMBER: string = "110"` (statis), `Call110Button.label: string`, `Call110Button.fallbackVisible: boolean`.

Pesan `A -> CB : tekan tombol 110` dan `PD -> A : aplikasi telepon tampil berisi "110"` adalah interaksi aktor, bukan metode (sama dengan pola UC-05 `A -> CH : tekan tab "Laporan"`).

## 4. Tabel cek: spec → sequence → robustness → class

| Langkah spec.md | Pesan di sequence | Objek di robustness | Metode di class |
|---|---|---|---|
| Prasyarat (FR-001, FR-002, FR-008a) | `CH -> CB : Call110Button("Hubungi Call Center 110")` / `OA -> CB : Call110Button("Telepon 110")` (blok `alt` S3/S5b) | `Layar Beranda Warga`, `Layar Di Luar Wilayah` | `Call110Button(label)`; `CitizenHomePage.open()`, `OutOfAreaPage.open()` (sudah ada) |
| 1. Warga menekan tombol Hubungi 110 (FR-005) | `A -> CB : tekan tombol 110` | `Warga → Layar Beranda Warga / Layar Di Luar Wilayah` | — (interaksi aktor) |
| 2. Aplikasi membuka aplikasi telepon dengan 110 terisi (FR-003, FR-004, FR-006, FR-007) | `CB -> PD : open(PHONE_NUMBER)`, `PD --> CB : opened`, `alt opened = true`: `PD -> A` | `Buka aplikasi telepon 110` → `Aplikasi Telepon` → `Warga` | `PhoneDialer.open(phoneNumber): Promise<boolean>`; `Call110Button.PHONE_NUMBER` |
| 2a. Perangkat tidak dapat menelepon: nomor 110 ditampilkan (FR-008) | `else 2a … (opened = false)`: `CB -> CB : showFallback()` | `2a Tampilkan nomor 110` → `Layar Beranda Warga / Layar Di Luar Wilayah` | `Call110Button.showFallback()`; `fallbackVisible` |
| Pascakondisi: aplikasi telepon terbuka dengan nomor 110 | `PD -> A : aplikasi telepon tampil berisi "110"` | `Aplikasi Telepon → Warga` | `PhoneDialer.open()` = `true` |

## 5. Temuan

**Untuk `/speckit-clarify`:** tidak ada. Semua langkah dan alternatif dapat digambarkan dari spec.md.

**Untuk `/speckit-plan` (keputusan teknis, bukan perilaku):**
- **P-1 · Cara mendeteksi "aplikasi telepon tidak dapat dibuka" (D-2).** **Diputuskan peneliti 2026-12-01: memakai plugin resmi `@capacitor/app-launcher`** (versi yang cocok dengan Capacitor 8 di proyek). Constitution sudah diubah ke v1.2.0 agar plugin ini diizinkan, dengan batasan: hanya membuka aplikasi telepon lewat `tel:` dan membaca hasilnya, tanpa panggilan otomatis dan tanpa izin `CALL_PHONE`. Plan mencatat pemasangan plugin, `npx cap sync`, dan pemetaan `PhoneDialer.open()` → `AppLauncher.openUrl({ url: 'tel:110' })`. Pilihan heuristik `visibilitychange` dan plugin native lokal ditolak. Instruksi `docs/05-instruksi-speckit/UC-06.md` ("Tidak ada plugin") kini tidak berlaku untuk UC-06.
- **P-2 · Gaya tombol di Beranda.** Varian `Button` (`docs/design.md` §7) untuk "Hubungi Call Center 110" mengikuti Figma Design System Mobile v0.7; ditetapkan di plan.

## 6. Dampak ke UC lain

| UC | Artefak | Dampak | Tindakan |
|---|---|---|---|
| UC-03 | kode `src/pages/lapor-hasil/ui/OutOfAreaPage.svelte` | Tautan `tel:110` diganti `Call110Button("Telepon 110")` agar 2a juga berlaku di S5b | Dikerjakan di implement UC-06 |
| UC-03 | spec, robustness, sequence, class, BBT | Tidak berubah (label, pesan, dan alur utama sama) | — |
| UC-02/UC-05 | kode `CitizenHomePage.svelte` | Ditambah `Call110Button("Hubungi Call Center 110")`; komentar "tombol 110 UC-06 belum dibuat" dihapus | Dikerjakan di implement UC-06 |

## 7. Daftar cek

**Sequence (§3.4)**
- [x] Semua langkah spec.md ada sebagai pembatas `== … ==` (prasyarat, 1, 2); 2a di dalam langkah 2.
- [x] Semua alur alternatif ada di blok `alt` (2a: `else 2a aplikasi telepon tidak dapat dibuka`).
- [x] Setiap pesan dapat dipetakan ke control robustness (`open()` ↔ `Buka aplikasi telepon 110`; `showFallback()` ↔ `2a Tampilkan nomor 110`).
- [x] Tidak ada perilaku atau objek di luar spec dan robustness, kecuali objek pembantu `Call110Button` yang dijelaskan di D-1 (§3.2 butir 9).
- [x] Teks *use case* ditempel sebagai `note left of A`.

**Class (§4.4)**
- [x] Setiap metode punya pesan asal di sequence (§3).
- [x] Atribut bertipe (`string`, `boolean`); tidak ada enum status yang terlibat.
- [x] Stereotip lengkap (`<<boundary>>`); tidak ada kelas ganda di model bersama (`CitizenHomePage` dan `OutOfAreaPage` hanya dirujuk, tidak dideklarasikan ulang di bagian UC-06).
- [x] Hubungan entity sesuai *domain model*: tidak berlaku (tanpa entity).
- [ ] Nama kelas dan metode dapat ditemukan di kode: dicek saat CDR dan converge.

## PERLU TINJAU ULANG · rujukan nomor langkah UC-03 (penyuntingan UC-03 2026-12-13) · DIPUTUSKAN 2026-12-13

> Bukan sesi clarify: UC-03 hanya menggeser nomor langkah, alurnya tetap (lihat tabel di `specs/003-uc03-kirim-laporan/spec.md`, "Penyuntingan 2026-12-13").

Rujukan ke UC-03 di `spec.md` dan di `sequence-UC-06.puml` diganti ke nomor baru: langkah 1–9 → 3–11, 2a → 4a, 2b → 4b, 3a → 5a, 4a → 6a, 6a → 8a, 7a → 9a, 8a/8b/8c → 10a/10b/10c.

Objek, pesan, dan hubungan tidak berubah. Bagian Clarifications dan catatan lama di berkas ini tetap memakai nomor lama.

**Keputusan peneliti (2026-12-13):** disetujui bersama penyuntingan UC-03 ("Catatan penyuntingan", langsung di `main`).
