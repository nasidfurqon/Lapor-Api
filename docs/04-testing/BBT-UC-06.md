# Black Box Testing · UC-06 Menghubungi Call Center 110

> Kasus uji disusun agen pada 2026-12-01 dari skenario penerimaan `specs/006-uc06-hubungi-110/spec.md` (satu baris = satu skenario US-x.n) dan `quickstart.md` No 1 – 8. Pengujian hanya di HP Android ber-SIM dengan mode pesawat mati dan menyala (spec Clarifications, arahan peneliti 2026-12-01).
> **Hasil:** peneliti menyatakan **lulus** pada 2026-12-01 ("oke lulus"). Kolom *Status* diisi agen berdasarkan pernyataan itu. Kolom identitas uji dan *Bukti* (tangkapan layar aplikasi telepon dan riwayat panggilan) dilengkapi peneliti.

- **Penguji:** peneliti · **Tanggal:** 2026-12-01 · **Perangkat / Android:** · **Build / komit:**
- **Lingkungan API:** mock (untuk memunculkan layar Di Luar Wilayah; UC-06 sendiri tidak memanggil API) · **Kondisi jaringan:** mode pesawat mati dan menyala
- **Panduan menjalankan:** `specs/006-uc06-hubungi-110/quickstart.md`

| Kode | Kriteria penerimaan (spec.md) | Teknik | Kondisi awal | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual | Bukti | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-06-01 | US1-1 (langkah 1–2; FR-16; pascakondisi) | EP | Beranda Warga, mode pesawat mati | tekan "Hubungi Call Center 110" | — | aplikasi telepon bawaan terbuka dengan nomor `110` terisi | sesuai |  | Lulus |
| TC-06-02 | US1-2 (tanpa panggilan otomatis) | EP | aplikasi telepon terbuka dari tombol | tunggu 30 detik tanpa menekan panggil | 30 detik | tidak ada panggilan keluar; riwayat panggilan tanpa entri baru ke 110 | sesuai |  | Lulus |
| TC-06-03 | US1-3 (kondisi batas isi nomor) | BVA | aplikasi telepon terbuka dari tombol | periksa isian nomor | — | tepat `110`, tanpa awalan `+62`/`0` dan tanpa tambahan | sesuai |  | Lulus |
| TC-06-04 | US1-4 (NFR-07; penekanan pertama) | BVA | aplikasi baru dipasang, Warga masuk | tekan tombol pertama kali | — | aplikasi telepon langsung terbuka tanpa dialog izin maupun konfirmasi | sesuai |  | Lulus |
| TC-06-05 | US1-5 (penekanan berulang) | BVA | sudah membuka aplikasi telepon lalu kembali tanpa menelepon | tekan tombol lagi | — | aplikasi telepon terbuka lagi berisi tepat `110` (bukan `110110`) | sesuai |  | Lulus |
| TC-06-06 | US1-6 (tanpa API; mode pesawat) | EP | Beranda Warga, mode pesawat **menyala** | tekan "Hubungi Call Center 110" | mode pesawat | aplikasi telepon tetap terbuka berisi `110`; tanpa pesan galat | sesuai |  | Lulus |
| TC-06-07 | US2-1 (FR-10, FR-16; UC-03 8a) | EP | layar Di Luar Wilayah tampil setelah kirim laporan luar Sekadau | tekan "Telepon 110" | `-0.03, 109.33` | aplikasi telepon terbuka berisi `110` | sesuai |  | Lulus |
| TC-06-08 | US2-2 (UC-04 6a → UC-03 8a) | EP | layar Di Luar Wilayah tampil setelah Kirim ulang draf luar Sekadau | tekan "Telepon 110" | draf luar Sekadau | aplikasi telepon terbuka berisi `110` | sesuai |  | Lulus |
| TC-06-09 | US2-3 (tanpa panggilan otomatis) | EP | aplikasi telepon terbuka dari layar Di Luar Wilayah | tunggu 30 detik tanpa menekan panggil | 30 detik | tidak ada panggilan keluar; riwayat panggilan tanpa entri baru | sesuai |  | Lulus |
| TC-06-10 | US2-4 (kembali dari aplikasi telepon) | EP | aplikasi telepon dibuka dari Di Luar Wilayah | kembali ke Lapor Api tanpa menelepon | — | layar Di Luar Wilayah masih tampil dengan "Telepon 110" dan "Kembali ke Beranda" | sesuai |  | Lulus |
| TC-06-11 | US2-1 dengan mode pesawat (quickstart No 8) | EP | layar Di Luar Wilayah tampil, mode pesawat **menyala** | tekan "Telepon 110" | mode pesawat | aplikasi telepon tetap terbuka berisi `110` | sesuai |  | Lulus |
| TC-06-12 | US3-1 – US3-6 (2a) | — | perangkat tanpa aplikasi telepon | — | — | teks "Perangkat ini tidak dapat menelepon. Hubungi Call Center 110 dari telepon lain." + 110 besar di bawah tombol | — | — | Tidak diuji (kondisi tidak terjadi di HP; diperiksa di `/speckit-converge`: converged 2026-12-01) |

## Rekap

| Jumlah kasus | Lulus | Gagal | Tidak diuji |
|---|---|---|---|
| 12 | 11 | 0 | 1 (2a, sesuai arahan pengujian) |

**Regresi UC-03 (P-3):** tombol "Telepon 110" di layar Di Luar Wilayah kini memakai `Call110Button`. Perilaku TC-03-25 BBT-UC-03 ("aplikasi panggilan perangkat terbuka dengan nomor 110") tercakup oleh TC-06-07, TC-06-08, dan TC-06-11 yang lulus.

**Keputusan:** **Lulus** · tag `BBT-UC-06`.
