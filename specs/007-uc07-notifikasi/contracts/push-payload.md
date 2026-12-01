# Kontrak · Muatan notifikasi push (UC-07)

> Usulan aplikasi mobile untuk pesan push yang dikirim API lewat layanan push (P-08; diasumsikan Firebase Cloud Messaging, research R-01). **Belum final.**

## Bentuk pesan (FCM HTTP v1)

```json
{
  "message": {
    "token": "<token perangkat dari POST /devices>",
    "notification": { "title": "<judul>", "body": "<isi>" },
    "data": {
      "id": "n-31",
      "jenis": "status_berubah",
      "incident_id": "K-12",
      "report_no": "LA-0102",
      "recipient_id": "u-7",
      "waktu": "2026-11-17T10:02:00+07:00"
    },
    "android": { "priority": "high" }
  }
}
```

| Bagian | Aturan | Dasar |
|---|---|---|
| `notification.title` / `body` | sama persis dengan `judul` / `isi` item `GET /notifications` | T-01 (teks di perangkat = teks di daftar) |
| `data.*` | semua nilai string; arti field sama dengan `get-notifications.md`; `report_no` = `""` untuk Petugas | R-07 |
| tombol aksi | **tidak boleh** ada (tanpa `click_action` kategori aksi) | FR-008, BR-18, FR-24 |
| `android.priority` | `high` agar tetap sampai saat perangkat *Doze* (anjuran dokumentasi plugin) | NFR jaringan lemah |
| penerima | sesuai spec: 1a (T-10), 1b, 1c (T-09) | NFR-02 |

## Di aplikasi

- Tampil di perangkat oleh sistem operasi/plugin (layar belakang dan depan, R-02); hanya bila izin diberikan.
- Ketukan → `pushNotificationActionPerformed` → `DeviceNotifications` mengubah `data` menjadi `NotificationData` → `PushNotificationService.handleTap()`.
- `data` tidak valid (field wajib kosong, `jenis` tidak dikenal) → aplikasi dibuka seperti biasa tanpa berpindah layar.
