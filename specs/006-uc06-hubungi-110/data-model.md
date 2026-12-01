# Data Model · UC-06 Menghubungi Call Center 110

UC-06 **tidak memiliki entity**: tidak ada data domain yang dibaca, disimpan, atau dikirim ke API (spec Key Entities; robustness tanpa entity). Yang ada hanya nilai tetap dan keadaan tampilan.

## Nilai tetap

| Nama | Letak | Nilai | Dipakai oleh |
|---|---|---|---|
| `PHONE_NUMBER` | `Call110Button` (`<script module>`) | `"110"` | `PhoneDialer.open(PHONE_NUMBER)` (langkah 2), teks 2a |

## Keadaan tampilan `Call110Button`

| Atribut | Tipe | Awal | Berubah oleh | Aturan |
|---|---|---|---|---|
| `label` | `string` | dari halaman | — (prop) | "Hubungi Call Center 110" di S3; "Telepon 110" di S5b (FR-001, FR-002) |
| `fallbackVisible` | `boolean` | `false` | `showFallback()` → `true` | Tidak pernah kembali `false` selama layar tampil; hilang karena komponen dibuang saat layar ditinggalkan (FR-008, US3-5, US3-6) |

**Transisi:**

```text
fallbackVisible=false ──tekan, open()=false──▶ fallbackVisible=true ──tekan lagi──▶ tetap true (satu teks)
        │                                            │
        └──tekan, open()=true──▶ tetap false          └──layar ditinggalkan──▶ komponen dibuang
```

## Teks antarmuka

| Letak | Konstanta | Teks |
|---|---|---|
| `pages/beranda-warga/config/messages.ts` | `CALL_110_LABEL` (baru) | "Hubungi Call Center 110" |
| `pages/lapor-hasil/config/messages.ts` | `CALL_110_LABEL` (sudah ada) | "Telepon 110" |
| `features/call-110/config/messages.ts` | `CALL_FALLBACK_MESSAGE` | "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." |
| `features/call-110/config/messages.ts` | — | nomor besar memakai `PHONE_NUMBER` ("110") |
