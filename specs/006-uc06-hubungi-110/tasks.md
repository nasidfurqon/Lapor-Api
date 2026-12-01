---
description: "Daftar tugas implementasi UC-06 Menghubungi Call Center 110"
---

# Tasks: UC-06 · Menghubungi Call Center 110

**Input**: `specs/006-uc06-hubungi-110/`:
- plan.md (FIX, CDR-UC-06), spec.md (Clarifications 2026-12-01; T-03 diperbarui);
- research.md (R-01 – R-08), data-model.md, quickstart.md, contracts/call-110.md;
- sequence-UC-06.puml, class-UC-06.puml, design-notes.md (FIX).

**Prerequisites**: plan.md, spec.md

**Tests**: tidak ada tugas uji otomatis (constitution; pola UC-01 – UC-05). Gerbangnya adalah `npm run check`, `npm run lint`, `npm run build`, pemeriksaan `grep` di fase Polish, dan Black Box Testing oleh peneliti di perangkat Android mengikuti `quickstart.md`.

**Organization**: per *user story* spec.md, menurut prioritas: US1 (P1) → US2 (P1) → US3 (P2).

**Catatan proses**:
- `docs/02-review/CDR-UC-06.md` berkeputusan **Lolos**. Keputusan yang mengikat:
  - **D-1:** satu komponen bersama `Call110Button` di `features/call-110`.
  - **D-2 / P-1:** `PhoneDialer.open()` memakai plugin resmi `@capacitor/app-launcher` (`openUrl` → `completed`); constitution v1.2.0. Hanya `openUrl`, tanpa `canOpenUrl`, tanpa izin `CALL_PHONE`.
  - **D-5:** `fallbackVisible` hanya berubah `false → true`; teks hilang karena komponen dibuang saat layar ditinggalkan.
  - **D-6 / P-3:** `OutOfAreaPage.svelte` (UC-03) hanya diubah isinya; label "Telepon 110", pesan S5b, dan tombol Kembali ke Beranda tetap.
  - **P-2:** prop tampilan `variant`: `garis` di Beranda, `primer` (bawaan) di S5b.
  - **P-4:** `<queries>` untuk skema `tel` hanya ditambahkan bila uji perangkat membuktikan perlu.
- Nama kelas, metode, dan atribut di kode **harus sama persis** dengan `class-UC-06.puml`. Urutan panggilan **harus sama** dengan `sequence-UC-06.puml` (plan.md "Urutan panggilan"). Setiap metode/anggota diberi komentar pesan asalnya, mis. `/** CB -> PD : open(PHONE_NUMBER) */`, seperti kode UC-03 – UC-05.
- Teks antarmuka berbahasa Indonesia di `config/messages.ts`; nama kode berbahasa Inggris. Tidak menulis warna atau ukuran langsung (token `src/app/styles/tokens.css`). Nomor 110 tidak ditulis ke log.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: dapat dikerjakan paralel (berkas berbeda, tanpa ketergantungan pada tugas yang belum selesai)
- **[Story]**: cerita pengguna spec.md (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: memasang plugin peluncur aplikasi (research R-02).

- [X] T001 Pasang plugin `@capacitor/app-launcher@^8` dengan `npm install @capacitor/app-launcher@^8`, lalu pastikan `package.json` (dependencies) memuatnya pada jalur mayor 8 sejajar `@capacitor/core` ^8.6.2. Jangan memasang plugin lain.
- [X] T002 Jalankan `npm run build` lalu `npx cap sync android`; pastikan plugin AppLauncher terdaftar di proyek `android/` (mis. `android/capacitor.settings.gradle`) dan **tidak** ada izin `CALL_PHONE` baru di `android/app/src/main/AndroidManifest.xml`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: `PhoneDialer` dan kerangka `Call110Button` yang dipakai semua cerita.

**⚠️ CRITICAL**: US1 – US3 tidak dapat dikerjakan sebelum fase ini selesai.

- [X] T003 Buat `src/shared/lib/phone-dialer.ts`: kelas `PhoneDialer` «boundary» (class-UC-06; robustness "Aplikasi Telepon"; S10) dengan metode `open(phoneNumber: string): Promise<boolean>` (komentar `/** CB -> PD : open(PHONE_NUMBER); PD --> CB : opened */`). Isi: `const { completed } = await AppLauncher.openUrl({ url: \`tel:${phoneNumber}\` }); return completed;` dalam `try`; `catch` → `return false` (research R-03). Tanpa `canOpenUrl`, tanpa pemeriksaan SIM/sinyal (FR-008a), tanpa `console.log` nomor. Ekspor juga instans `export const phoneDialer = new PhoneDialer();` (pola `device-settings.ts`). Komentar kepala berkas merujuk constitution v1.2.0 dan design D-2.
- [X] T004 Ubah `src/shared/lib/index.ts`: tambahkan `export { PhoneDialer, phoneDialer } from './phone-dialer';` (ekspor bernama, tanpa `export *`).
- [X] T005 Buat `src/features/call-110/ui/Call110Button.svelte` (kelas `Call110Button` «boundary», class-UC-06; design D-1):
  - `<script module lang="ts">`: `export const PHONE_NUMBER = '110';` (komentar `+ {static} {readOnly} PHONE_NUMBER`).
  - `<script lang="ts">`: prop `label: string` (konstruktor `Call110Button(label)`; komentar `CH -> CB` / `OA -> CB`) dan prop tampilan `variant?: 'primer' | 'garis'` bawaan `'primer'` (P-2).
  - Tombol memakai `Button` dan `Icon name="telepon"` dari `#shared/ui`, label `{label}`; `onclick` → `async` memanggil `phoneDialer.open(PHONE_NUMBER)` dari `#shared/lib` **langsung**, tanpa dialog atau permintaan izin (FR-005). Hasil `true` → tidak ada tindakan lain (FR-007). Cabang `false` dibiarkan untuk T012.
  - Komentar kepala berkas memuat langkah spec (1, 2, 2a) dan rujukan sequence.
- [X] T006 Buat `src/features/call-110/index.ts`: `export { default as Call110Button, PHONE_NUMBER } from './ui/Call110Button.svelte';` (public API, tanpa `export *`; contracts/call-110.md §1).

**Checkpoint**: `npm run check` lolos; `Call110Button` dapat diimpor lewat `#features/call-110`.

---

## Phase 3: User Story 1 - Menghubungi 110 dari Beranda Warga (Priority: P1) 🎯 MVP

**Goal**: tombol "Hubungi Call Center 110" di Beranda Warga membuka aplikasi telepon berisi `110`, tanpa panggilan otomatis (FR-001, FR-003 – FR-007).

**Independent Test**: quickstart No 1 – 5 di HP Android fisik ber-SIM.

- [X] T007 [P] [US1] Ubah `src/pages/beranda-warga/config/messages.ts`: tambahkan `/** UC-06 FR-001 (clarify T-01): label tombol 110 di Beranda. */ export const CALL_110_LABEL = 'Hubungi Call Center 110';`.
- [X] T008 [US1] Ubah `src/pages/beranda-warga/ui/CitizenHomePage.svelte`: impor `Call110Button` dari `#features/call-110` dan `CALL_110_LABEL` dari `../config/messages`; pasang `<Call110Button label={CALL_110_LABEL} variant="garis" />` di dalam `<section class="aksi-lain">` (bersama Draf dan Keluar; P-2). Ganti kalimat komentar kepala "tombol 110 UC-06 belum dibuat" dengan "UC-06: tombol Hubungi Call Center 110 → `Call110Button` (CH -> CB : Call110Button(label))". Jangan mengubah props, LAPOR, Laporan Terakhir, atau navigasi bawah.

**Checkpoint**: US1 berfungsi mandiri (quickstart No 1 – 5).

---

## Phase 4: User Story 2 - Menghubungi 110 dari layar Di Luar Wilayah (Priority: P1)

**Goal**: tombol "Telepon 110" di S5b memakai `Call110Button` sehingga perilakunya sama dengan US1 (FR-002, FR-003; design D-6).

**Independent Test**: quickstart No 6 – 7 (UC-03 8a dan UC-04 6a); regresi TC-03-25 BBT-UC-03 (P-3).

- [X] T009 [US2] Ubah `src/pages/lapor-hasil/ui/OutOfAreaPage.svelte`: ganti `<a class="telepon" href="tel:110">{CALL_110_LABEL}</a>` dengan `<Call110Button label={CALL_110_LABEL} />` (varian bawaan `primer`; impor dari `#features/call-110`), lalu hapus aturan CSS `.telepon`, `.telepon:active`, dan `.telepon:focus-visible` yang tidak terpakai. `OUT_OF_AREA_MESSAGE`, `CALL_110_LABEL` ("Telepon 110"), tombol Kembali ke Beranda, dan prop `onHome` **tidak berubah**. Perbarui komentar kepala: "Telepon 110: `Call110Button` UC-06 (OA -> CB : Call110Button("Telepon 110"); design D-6), menggantikan tautan tel:110 R-19".

**Checkpoint**: US1 dan US2 berfungsi; layar S5b tampil sama seperti sebelumnya.

---

## Phase 5: User Story 3 - Perangkat tidak dapat menelepon (Priority: P2)

**Goal**: bila aplikasi telepon tidak dapat dibuka, nomor 110 tampil sebagai teks di bawah tombol pada layar asal (FR-008, FR-008a; clarify T-02, T-03).

**Independent Test**: tidak diuji di BBT (hanya HP; spec Clarifications 2026-12-01); diperiksa lewat `/speckit-converge`.

- [X] T010 [P] [US3] Buat `src/features/call-110/config/messages.ts`: `/** UC-06 2a (clarify T-02). */ export const CALL_FALLBACK_MESSAGE = 'Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain.';`
- [X] T011 [US3] Di `src/features/call-110/ui/Call110Button.svelte` tambahkan `let fallbackVisible = $state(false);` (atribut `- fallbackVisible: boolean`) dan fungsi privat `showFallback(): void` yang **hanya** mengisi `fallbackVisible = true` (komentar `/** CB -> CB : showFallback() — 2a */`; data-model.md: "Tidak pernah kembali `false` selama layar tampil").
- [X] T012 [US3] Di `src/features/call-110/ui/Call110Button.svelte` lengkapi `onclick`: `if (!(await phoneDialer.open(PHONE_NUMBER))) showFallback();`. Render di bawah tombol, hanya bila `fallbackVisible`, satu blok `role="status"` berisi `CALL_FALLBACK_MESSAGE` (token `--isi-m-ukuran`, `--isi-m-tinggi`, `--teks-sekunder`) dan nomor `{PHONE_NUMBER}` besar (token `--h1-ukuran`, `--h1-tinggi`, `--h1-tebal`, `--teks-utama`), jarak dengan token `--ruang-*` (research R-07). **Tanpa** dialog, toast, atau tombol tutup; blok tidak berganda saat tombol ditekan lagi; tombol tetap tampil dan aktif (FR-008a).

**Checkpoint**: semua cerita berfungsi mandiri.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T013 Jalankan `npm run check` dan `npm run lint`; perbaiki sampai lolos tanpa galat.
- [X] T014 Pemeriksaan `grep` (hasil yang diharapkan di kurung):
  - `grep -rn 'href="tel:' src/` (kosong);
  - `grep -rn "CALL_PHONE" src/ android/app/src/main/AndroidManifest.xml` (kosong);
  - `grep -rn "export \*" src/features/call-110 src/shared/lib/index.ts` (kosong);
  - `grep -rn "canOpenUrl" src/` (kosong);
  - `grep -rn "#pages\|#widgets\|#features" src/features/call-110 src/shared/lib/phone-dialer.ts` (kosong; tidak ada impor ke atas/samping);
  - `grep -rn "console\." src/features/call-110 src/shared/lib/phone-dialer.ts` (kosong).
- [X] T015 Cocokkan nama dengan `class-UC-06.puml`: `Call110Button`, `PHONE_NUMBER`, `label`, `fallbackVisible`, `showFallback`, `PhoneDialer`, `open` ada dengan ejaan sama persis (`grep -rn` per nama); urutan panggilan sesuai plan.md "Urutan panggilan".
- [X] T016 Jalankan `npm run build` lalu `npx cap sync android`; bila uji perangkat quickstart No 1 gagal membuka aplikasi telepon di Android 11+ karena visibilitas paket, tambahkan `<queries><intent><action android:name="android.intent.action.VIEW" /><data android:scheme="tel" /></intent></queries>` ke `android/app/src/main/AndroidManifest.xml` (P-4) dan catat di plan.md P-4. Bila tidak perlu, jangan ubah manifest.
- [X] T017 Jalankan validasi `quickstart.md` No 1 – 8 di HP Android ber-SIM dengan mode pesawat mati dan menyala (arahan peneliti 2026-12-01; tablet dan HP tanpa SIM tidak dipakai; US3 tidak diuji di BBT), serta regresi TC-03-25 BBT-UC-03 (P-3); catat hasilnya untuk `docs/04-testing/BBT-UC-06.md` (diisi peneliti).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: tanpa ketergantungan.
- **Foundational (Phase 2)**: setelah Setup (T003 butuh plugin dari T001). Memblokir semua cerita.
- **US1 (Phase 3)** dan **US2 (Phase 4)**: setelah Foundational; saling bebas.
- **US3 (Phase 5)**: setelah Foundational; mengubah berkas yang sama dengan T005 (`Call110Button.svelte`), jadi dikerjakan setelah T005. Hasilnya otomatis berlaku di S3 dan S5b, sehingga uji US3 penuh butuh US1 dan US2.
- **Polish (Phase 6)**: setelah semua cerita.

### Within Each User Story

- T007 → T008 (label dipakai halaman).
- T010 → T012; T011 → T012 (berkas sama).

### Parallel Opportunities

- T003 dan T005 tidak paralel (T005 mengimpor `phoneDialer` dari T003/T004).
- Setelah Phase 2: T007 [US1], T009 [US2], dan T010 [US3] berbeda berkas dan dapat dikerjakan paralel.

---

## Parallel Example: setelah Phase 2

```bash
Task: "T007 [US1] CALL_110_LABEL di src/pages/beranda-warga/config/messages.ts"
Task: "T009 [US2] Call110Button di src/pages/lapor-hasil/ui/OutOfAreaPage.svelte"
Task: "T010 [US3] CALL_FALLBACK_MESSAGE di src/features/call-110/config/messages.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 Setup → Phase 2 Foundational.
2. Phase 3 US1 → uji quickstart No 1 – 5 di HP ber-SIM.
3. **Berhenti dan validasi**: tombol Beranda membuka aplikasi telepon berisi 110 tanpa memanggil.

### Incremental Delivery

1. Setup + Foundational → komponen siap.
2. US1 → Beranda (MVP).
3. US2 → S5b memakai komponen yang sama; regresi TC-03-25.
4. US3 → teks 2a di kedua layar; diperiksa lewat converge (tidak diuji di BBT).
5. Polish → `check`, `lint`, `grep`, build, sync, BBT.

---

## Notes

- **Catatan implement (2026-12-01):**
  - T001/T002/T016: `npm install` ditolak karena cek versi Node untuk `@sveltejs/kit` 3.2.0 yang sudah terpasang (Node 22.13 < 22.17), dan `npx cap` tidak menemukan executable. Karena proyek memakai `bun.lock`, plugin dipasang dengan `bun add @capacitor/app-launcher@^8` (terpasang 8.0.1) dan sinkronisasi dengan `bunx cap sync android`. Hasilnya sama dengan perintah di tugas.
  - Sumber Android plugin 8.0.1 diperiksa: `openUrl` mencoba `startActivity(ACTION_VIEW)` dan mengembalikan `completed: false` bila gagal; manifest plugin kosong. `./gradlew assembleDebug` berhasil; manifest gabungan tanpa `CALL_PHONE`.
  - T013: `npm run check` lolos (0 galat). `npm run lint` gagal di 391 berkas yang **tidak diubah** UC-06 karena akhir baris CRLF dari checkout Windows (`core.autocrlf=true`) vs prettier LF — masalah lama. Semua berkas yang diubah UC-06 lolos `prettier --check`, dan `eslint` bersih.
  - T014: satu-satunya kemunculan `CALL_PHONE` di `src/` adalah komentar di `phone-dialer.ts` yang menyatakan izin itu tidak dipakai.
  - T016 / P-4: `<queries>` tidak ditambahkan; plugin tidak memakai `canOpenUrl`. Perlu tidaknya dipastikan saat uji perangkat (T017, quickstart No 1).
  - T017: lulus menurut peneliti 2026-12-01; dicatat di `docs/04-testing/BBT-UC-06.md`.

- 17 tugas; tidak ada tugas uji otomatis (constitution).
- Komit kecil per fase dengan pesan jelas; setelah BBT lolos, tag `BBT-UC-06` (CLAUDE.md §6.10).
- `/speckit-converge` hanya menambah tugas baru di akhir berkas ini bila ada kekurangan.
