# Implementation Plan: UC-06 · Menghubungi Call Center 110

**Status**: FIX (CDR-UC-06, 2026-12-01) | **Branch**: `nasidfurqon/call-110` (folder fitur `specs/006-uc06-hubungi-110`) | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**:
- `spec.md` (Clarifications 2026-12-01, 4 jawaban; T-03 diperbarui atas arahan peneliti);
- `robustness.puml` (FIX, PDR-UC-06);
- `sequence-UC-06.puml` dan `class-UC-06.puml` (FIX, CDR-UC-06; batasan teknis), `design-notes.md` (D-1 – D-7, P-1 diputuskan);
- constitution v1.2.0 (plugin peluncur aplikasi);
- batasan peneliti pada perintah `/speckit-plan`.

## Summary

Warga menekan tombol 110 di Beranda Warga ("Hubungi Call Center 110") atau di layar Di Luar Wilayah ("Telepon 110"). Aplikasi membuka aplikasi telepon bawaan dengan nomor `110` terisi, tanpa memanggil, tanpa izin, tanpa API, dan tanpa memeriksa SIM/sinyal. Bila aplikasi telepon tidak dapat dibuka (mis. tablet Wi-Fi), nomor 110 tampil sebagai teks di bawah tombol (2a).

**Pendekatan teknis:**
- Satu komponen bersama `Call110Button` di slice baru `features/call-110`, dipakai `pages/beranda-warga` dan `pages/lapor-hasil` (design D-1).
- `PhoneDialer` di `shared/lib/phone-dialer.ts` memanggil plugin resmi `@capacitor/app-launcher` (`openUrl` → `completed`) untuk membuka aplikasi telepon dan mengetahui bila gagal (design D-2, research R-01). Batasan instruksi awal "Tidak ada plugin" digantikan keputusan peneliti 2026-12-01 dan constitution v1.2.0.
- Tautan `<a href="tel:110">` di `OutOfAreaPage` (UC-03 R-19) diganti `Call110Button` agar 2a juga berlaku di S5b (design D-6).

## Technical Context

**Language/Version**: TypeScript 5 (strict), Svelte 5 (runes), SvelteKit 2: sama dengan UC-01 – UC-05.
**Primary Dependencies**: `@sveltejs/adapter-static` (SPA, `ssr = false`), `@capacitor/core` ^8.6.2, `@capacitor/android`; **baru:** `@capacitor/app-launcher@^8` (research R-02).
**Storage**: tidak ada (UC-06 tidak menyimpan data).
**Testing**: `npm run check` (svelte-check), `npm run lint` (prettier + eslint); uji penerimaan BBT di perangkat fisik mengikuti `quickstart.md` (research R-08).
**Target Platform**: APK Android (Capacitor 8); peramban hanya untuk pengembangan (R-03).
**Project Type**: aplikasi mobile (SPA SvelteKit dalam Capacitor), arsitektur FSD.
**Performance Goals**: aplikasi telepon terbuka dalam 1 ketukan (SC-004).
**Constraints**: tanpa panggilan otomatis dan tanpa izin `CALL_PHONE` (FR-004, FR-005, constitution v1.2.0); tanpa API (FR-006); tanpa pemeriksaan SIM/sinyal (FR-008a); token CSS saja; teks Indonesia.
**Scale/Scope**: 2 layar yang dipakai ulang (S3, S5b), 1 komponen baru, 1 pembungkus perangkat baru, 1 plugin.

## Constitution Check

*GATE: dicek sebelum Fase 0 dan diulang setelah Fase 1.*

| Prinsip / batasan | Status | Bukti |
|---|---|---|
| I. Satu UC, satu spesifikasi | Lolos | `specs/006-uc06-hubungi-110/spec.md` |
| II. Spec dulu, tanpa perilaku tambahan | Lolos | Semua perilaku dari spec (4 clarify). `variant` hanya tampilan (R-06) |
| III. ICONIX: robustness FIX, sequence/class sebelum kode, metode dari pesan | Lolos | PDR-UC-06 lolos. 3/3 anggota baru punya pesan asal (design-notes §3). Sequence/class menunggu CDR |
| IV. Peran dan kewenangan | Lolos | Aktor Warga saja; tidak ada aksi status |
| V. Andal di jaringan lemah | Lolos | Tidak bergantung jaringan/API (FR-006); galat plugin → 2a, bukan aplikasi tertutup (R-03) |
| VI. Privasi dan keamanan | Lolos | Tanpa izin telepon; tanpa log nomor; tanpa data pribadi |
| VII. Antarmuka konsisten | Lolos | `shared/ui/Button` + `Icon`; teks di `config/messages.ts`; token CSS (R-06, R-07) |
| Stack: tanpa framework UI / state baru | Lolos | Tidak ada |
| Backend: logika di API; kode HTTP | Tidak berlaku | UC-06 tidak memanggil API |
| Plugin Capacitor | Lolos | `@capacitor/app-launcher` = "peluncur aplikasi" yang diizinkan constitution v1.2.0, hanya `openUrl` untuk `tel:` (R-01, R-02) |
| FSD: impor ke bawah, `index.ts` tanpa `export *`, `@x` antar-entity, rute hanya merangkai, API lewat `shared/api` | Lolos | Lihat "Pernyataan aturan lapisan FSD" |
| Mock API selama kontrak belum final | Tidak berlaku | Tanpa API |

**Setelah Fase 1 (dicek ulang):** tetap lolos. Perubahan `OutOfAreaPage.svelte` (kelas UC-03 FIX) hanya isi komponen, tanpa metode baru; dicatat untuk CDR (design D-6).

## Project Structure

### Documentation (this feature)

```text
specs/006-uc06-hubungi-110/
├── spec.md                 # /speckit-specify + /speckit-clarify
├── robustness.puml         # FIX (PDR-UC-06)
├── robustness-notes.md
├── sequence-UC-06.puml     # FIX (CDR-UC-06)
├── class-UC-06.puml        # FIX (CDR-UC-06)
├── design-notes.md
├── plan.md                 # berkas ini
├── research.md             # Fase 0
├── data-model.md           # Fase 1
├── quickstart.md           # Fase 1
├── contracts/call-110.md   # Fase 1
├── checklists/requirements.md
└── tasks.md                # /speckit-tasks (belum dibuat)
```

### Source Code (repository root)

```text
src/
├── app/routes/                                   # TIDAK BERUBAH (rute hanya merangkai halaman)
├── pages/
│   ├── beranda-warga/
│   │   ├── config/messages.ts                    # UBAH: + CALL_110_LABEL "Hubungi Call Center 110"
│   │   └── ui/CitizenHomePage.svelte             # UBAH: + <Call110Button variant="garis">
│   └── lapor-hasil/
│       └── ui/OutOfAreaPage.svelte               # UBAH: <a href="tel:110"> → <Call110Button>
├── features/
│   └── call-110/                                 # BARU
│       ├── index.ts                              # public API: Call110Button, PHONE_NUMBER
│       ├── config/messages.ts                    # CALL_FALLBACK_MESSAGE
│       └── ui/Call110Button.svelte               # Call110Button «boundary»
└── shared/
    └── lib/
        ├── phone-dialer.ts                       # BARU: PhoneDialer «boundary»
        └── index.ts                              # UBAH: ekspor PhoneDialer, phoneDialer

package.json                                      # UBAH: + @capacitor/app-launcher ^8
android/                                          # UBAH lewat `npx cap sync android` (registrasi plugin)
```

**Structure Decision:** satu slice `features/call-110` (batasan peneliti) dan satu pembungkus perangkat di `shared/lib` (pola `DeviceSettings`, `DeviceCamera`).

### Berkas per slice dan isinya

| Lapisan / slice | Berkas | Baru/Ubah | Isi |
|---|---|---|---|
| shared / lib | `phone-dialer.ts` | Baru | `class PhoneDialer { open(phoneNumber) }` → `AppLauncher.openUrl({ url: 'tel:' + phoneNumber })`, balikan `completed`; `catch` → `false`. Ekspor `phoneDialer`. |
| shared / lib | `index.ts` | Ubah | `export { PhoneDialer, phoneDialer } from './phone-dialer';` |
| features / call-110 | `ui/Call110Button.svelte` | Baru | `<script module>`: `export const PHONE_NUMBER = '110'`. Prop `label`, `variant`. `$state` `fallbackVisible`. Klik → `phoneDialer.open(PHONE_NUMBER)`; `false` → `showFallback()`. Teks 2a di bawah tombol bila `fallbackVisible`. |
| features / call-110 | `config/messages.ts` | Baru | `CALL_FALLBACK_MESSAGE` |
| features / call-110 | `index.ts` | Baru | `export { default as Call110Button, PHONE_NUMBER } from './ui/Call110Button.svelte';` |
| pages / beranda-warga | `config/messages.ts` | Ubah | `CALL_110_LABEL = 'Hubungi Call Center 110'` |
| pages / beranda-warga | `ui/CitizenHomePage.svelte` | Ubah | `<Call110Button label={CALL_110_LABEL} variant="garis" />` di bagian `aksi-lain`; komentar "tombol 110 UC-06 belum dibuat" diperbarui |
| pages / lapor-hasil | `ui/OutOfAreaPage.svelte` | Ubah | Tautan `.telepon` dan gayanya dihapus; diganti `<Call110Button label={CALL_110_LABEL} />` (primer). Pesan S5b dan tombol Kembali ke Beranda tetap |
| (root) | `package.json`, `android/` | Ubah | Pasang plugin, `npx cap sync android` |

## Tabel pemetaan kelas/metode → slice/segmen/berkas

| Kelas «stereotip» (class-UC-06) | Anggota | Lapisan / slice / segmen | Berkas | Wujud di kode | Pesan sequence |
|---|---|---|---|---|---|
| `Call110Button` «boundary» | (kelas) | features / call-110 / ui | `ui/Call110Button.svelte` | komponen Svelte | — |
| `Call110Button` | `+ {static} {readOnly} PHONE_NUMBER: string = "110"` | features / call-110 / ui | `ui/Call110Button.svelte` (`<script module>`), diekspor `index.ts` | `export const PHONE_NUMBER = '110'` | `CB -> PD : open(PHONE_NUMBER)` |
| `Call110Button` | `- label: string` | features / call-110 / ui | `ui/Call110Button.svelte` | prop `label` | — |
| `Call110Button` | `- fallbackVisible: boolean` | features / call-110 / ui | `ui/Call110Button.svelte` | `let fallbackVisible = $state(false)` | — |
| `Call110Button` | `+ Call110Button(label: string)` | features / call-110 / ui | `ui/Call110Button.svelte` | pemasangan komponen dengan prop `label` | `CH -> CB : Call110Button("Hubungi Call Center 110")`, `OA -> CB : Call110Button("Telepon 110")` |
| `Call110Button` | `- showFallback(): void` | features / call-110 / ui | `ui/Call110Button.svelte` | fungsi `showFallback()` | `CB -> CB : showFallback()` (2a) |
| `PhoneDialer` «boundary» | (kelas) | shared / lib | `phone-dialer.ts` | `export class PhoneDialer`; instans `phoneDialer` | — |
| `PhoneDialer` | `+ open(phoneNumber: string): Promise<boolean>` | shared / lib | `phone-dialer.ts` | metode `open()` → `AppLauncher.openUrl` | `CB -> PD : open(PHONE_NUMBER)`, `PD --> CB : opened` |
| `CitizenHomePage` «boundary» | `+ open(): void` (UC-02, tidak berubah) | pages / beranda-warga / ui | `ui/CitizenHomePage.svelte` | memuat `Call110Button` | `CH -> CB : Call110Button(...)` |
| `OutOfAreaPage` «boundary» | `+ open(): void` (UC-03, tidak berubah) | pages / lapor-hasil / ui, model | `ui/OutOfAreaPage.svelte`, `model/out-of-area-page.ts` | memuat `Call110Button` | `OA -> CB : Call110Button(...)` |

Hubungan class diagram → kode:
- `CitizenHomePage *-- Call110Button`, `OutOfAreaPage *-- Call110Button` → `import { Call110Button } from '#features/call-110'` di kedua halaman.
- `Call110Button ..> PhoneDialer` → `import { phoneDialer } from '#shared/lib'` di `Call110Button.svelte`.

### Urutan panggilan (sama dengan `sequence-UC-06.puml`)

1. **Prasyarat:** halaman memasang `Call110Button` dengan label masing-masing; `fallbackVisible = false`.
2. **Langkah 1:** Warga mengetuk tombol (`onclick`), langsung ke langkah 2 tanpa dialog/izin.
3. **Langkah 2:** `const opened = await phoneDialer.open(PHONE_NUMBER)`.
4. **`opened = true`:** tidak ada tindakan lain (aplikasi telepon tampil; FR-007).
5. **2a `opened = false`:** `showFallback()` → `fallbackVisible = true` (idempoten).

## Komponen dipakai ulang

| Komponen | Asal | Dipakai untuk |
|---|---|---|
| `shared/ui/Button` | UC-01 (design.md §7.2) | tombol 110 (`primer` di S5b, `garis` di S3) |
| `shared/ui/Icon` (`telepon`) | UC-01 (design.md §6) | ikon pada tombol 110 |
| `pages/lapor-hasil/ui/ResultLayout` | UC-03 | tata letak S5b, tidak berubah |
| `CALL_110_LABEL` (`pages/lapor-hasil/config/messages.ts`) | UC-03 | label "Telepon 110" |
| Token `--isi-m-*`, `--h1-*`, `--teks-sekunder`, `--teks-utama`, `--ruang-*` | `src/app/styles/tokens.css` | teks 2a dan nomor besar (R-07) |

## Pernyataan aturan lapisan FSD

Tidak ada impor yang melanggar aturan lapisan:
- `pages/beranda-warga` dan `pages/lapor-hasil` → `#features/call-110` (pages → features: ke bawah).
- `features/call-110` → `#shared/lib`, `#shared/ui` (features → shared: ke bawah).
- `shared/lib/phone-dialer.ts` → `@capacitor/app-launcher` (pustaka luar; shared tidak mengimpor lapisan lain).
- Tidak ada impor ke samping (features ↔ features, pages ↔ pages) dan tidak ada impor ke atas.
- Semua impor antar-slice lewat public API `index.ts`; `features/call-110/index.ts` dan `shared/lib/index.ts` memakai ekspor bernama, tanpa `export *`.
- Tidak ada rujukan antar-entity (UC-06 tanpa entity), jadi `@x` tidak diperlukan.
- `src/app/routes` tidak berubah dan tetap hanya merangkai halaman.
- Tidak ada panggilan API, sehingga `shared/api` tidak tersentuh.

## Temuan plan dan keputusan peneliti

| Kode | Butir | Status |
|---|---|---|
| P-1 | Plugin `@capacitor/app-launcher` menggantikan batasan "Tidak ada plugin" pada instruksi UC-06 | **Diputuskan peneliti 2026-12-01**; constitution v1.2.0 |
| P-2 | Varian tombol: `garis` di Beranda, `primer` di S5b; prop `variant` hanya tampilan (R-06) | **Disetujui peneliti (CDR-UC-06, 2026-12-01)** |
| P-3 | `OutOfAreaPage.svelte` (UC-03 FIX) diubah isinya; spec/diagram/BBT UC-03 tidak berubah, tetapi TC-03-25 BBT-UC-03 sebaiknya diulang sebagai uji regresi setelah implement | **Disetujui peneliti (CDR-UC-06, 2026-12-01)** |
| P-4 | Bila uji perangkat menunjukkan `openUrl` butuh `<queries>` untuk skema `tel` di Android 11+, deklarasi ditambahkan di `AndroidManifest.xml` (R-02) | **Disetujui peneliti (CDR-UC-06, 2026-12-01)**; dikerjakan saat implement bila perlu |

## Complexity Tracking

Tidak ada pelanggaran constitution yang perlu dibenarkan.
