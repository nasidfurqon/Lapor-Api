# Kontrak antarmuka · UC-06

UC-06 tidak memakai REST API. Kontrak di bawah adalah antarmuka internal antar-slice dan antarmuka ke plugin.

## 1. Public API `features/call-110` (`src/features/call-110/index.ts`)

```ts
export { default as Call110Button, PHONE_NUMBER } from './ui/Call110Button.svelte';
```

Prop `Call110Button`:

| Prop | Tipe | Wajib | Arti |
|---|---|---|---|
| `label` | `string` | ya | label tombol (konstruktor `Call110Button(label)` di class diagram) |
| `variant` | `'primer' \| 'garis'` | tidak (bawaan `'primer'`) | tampilan saja (research R-06) |

Tidak ada *callback* keluar: seluruh langkah 2 dan 2a terjadi di dalam komponen (sequence-UC-06).

## 2. `PhoneDialer` (`src/shared/lib/phone-dialer.ts`, diekspor lewat `#shared/lib`)

```ts
export class PhoneDialer {
  open(phoneNumber: string): Promise<boolean>;
}
export const phoneDialer: PhoneDialer;
```

| Masukan | Hasil | Arti |
|---|---|---|
| `open('110')`, ada aplikasi telepon | `true` | aplikasi telepon tampil berisi "110"; tidak ada panggilan (FR-003, FR-004) |
| `open('110')`, aplikasi telepon tidak dapat dibuka | `false` | pemicu 2a (FR-008) |
| plugin melempar galat | `false` | diperlakukan sebagai 2a; aplikasi tidak tertutup (research R-03) |

Larangan: tidak memeriksa SIM/sinyal (FR-008a), tidak meminta izin, tidak memanggil API (FR-006), tidak menulis nomor ke log.

## 3. Plugin `@capacitor/app-launcher`

| Panggilan | Dipakai | Catatan |
|---|---|---|
| `AppLauncher.openUrl({ url: 'tel:110' })` → `{ completed: boolean }` | ya | satu-satunya panggilan plugin (constitution v1.2.0) |
| `AppLauncher.canOpenUrl(...)` | tidak | tidak diperlukan; menghindari kebutuhan `<queries>` |
