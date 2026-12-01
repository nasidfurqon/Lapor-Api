# Kontrak internal · Penyimpanan draf di perangkat (UC-04)

> Bukan API server. Kontrak antara `DraftStore` (`shared/lib`) dan penyimpanan perangkat, dipakai `DraftRepository` (`entities/draft`) serta Riwayat Laporan (UC-05). Sumber: `research.md` R-01 sampai R-04, R-14; `data-model.md`.

## Lokasi

| Data | Plugin | Lokasi | Bertahan setelah restart |
|---|---|---|---|
| Metadata semua draf | `@capacitor/preferences` | kunci `drafts` (Android `SharedPreferences` privat) | ya |
| Foto per draf | `@capacitor/filesystem` | `Directory.Data/drafts/<deviceReportId>.jpg` (base64) | ya |

## Bentuk metadata (`drafts`)

```json
[
  {
    "deviceReportId": "3f1c…-uuid",
    "ownerId": "1042",
    "takenAt": "2026-11-30T03:02:11.000Z",
    "latitude": 0.0284,
    "longitude": 110.9523,
    "accuracyM": 8,
    "description": "Asap tebal di kebun sawit",
    "photoPath": "drafts/3f1c…-uuid.jpg"
  }
]
```

## Operasi publik (dipakai lapisan di atas)

| Operasi | Lapisan | Janji |
|---|---|---|
| `DraftStore.save(data)` | shared/lib | foto lalu metadata; gagal → `DraftStorageError`; ID sama → diganti |
| `DraftStore.listByOwner(ownerId)` | shared/lib | hanya milik `ownerId`, terbaru di atas, butir tanpa foto dilewati, tidak melempar |
| `DraftStore.remove(deviceReportId)` | shared/lib | metadata lalu foto; galat foto diabaikan |
| `DraftRepository.listDrafts(ownerId)` | entities/draft (public API) | **fungsi baca daftar draf untuk UC-05**; balikan `ReportDraft[]` |

## Tidak disimpan

Token, nomor HP, kata sandi, nomor laporan (draf belum punya nomor). Tidak ada batas jumlah draf (clarify T-10). Draf tidak dihapus saat keluar akun atau sesi berakhir (FR-004a).

## Mode mock

`description` diawali `#penuh` → `save()` melempar `DraftStorageError` tanpa menulis apa pun (uji 2a, R-04). Hanya bila `VITE_API_MODE=mock`.
