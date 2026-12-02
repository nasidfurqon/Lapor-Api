# Catatan Robustness · UC-01 Mendaftar akun warga

> **STATUS:** FIX (PDR-UC-01, &lt;tanggal&gt;) · **Diagram:** `robustness.puml` · **Sumber:** `spec.md` (dari `docs/01-requirements/draf-use-case/UC-01.md` v0.7 dan bagian Clarifications)
> Setelah PDR, tambahkan baris `STATUS: FIX (PDR-UC-01, tanggal)`.

## 1. Pemetaan langkah

| Langkah | Kalimat (ringkas) | Objek | Hubungan |
|---|---|---|---|
| 1 | Warga membuka layar Daftar Akun dari layar Masuk | Warga (actor), Layar Masuk, *Buka layar daftar akun*, Layar Daftar Akun | A → BM → C1 → BD |
| 2 | Warga mengisi nama, nomor HP, alamat, kata sandi | Warga (actor), Layar Daftar Akun | A → BD |
| 3 | Warga menekan Daftar | Layar Daftar Akun, *Periksa isian pendaftaran* | A → BD → C2 |
| 4 | Aplikasi memeriksa isian wajib dan sandi ≥ 8 karakter (spasi saja = kosong; spasi kata sandi dihitung) | *Periksa isian pendaftaran*, Warga (entity) | C2 → E1 |
| 5 | Aplikasi memeriksa jaringan lalu mengirim data pendaftaran ke API | *Periksa koneksi jaringan*, *Kirim data pendaftaran*, Warga (entity), API Lapor Api | C2 → CN → C3 → E1; C3 → API |
| 6 | API menyimpan akun warga | API Lapor Api | C3 → API (penyimpanan terjadi di API, tidak digambar lebih dalam) |
| 7 | Layar Masuk terbuka dan menampilkan "Akun berhasil dibuat. Silakan masuk." | *Buka layar masuk*, *Tampilkan akun berhasil dibuat*, Layar Masuk | C3 → C5 → BM; C5 → C4 → BM |
| 4a | Isian kosong atau sandi < 8: tandai isian dengan pesannya, data tidak dikirim | *4a Tandai isian yang salah*, Layar Daftar Akun | C2 → C4a → BD (CN dan C3 tidak dilalui) |
| 5a | Jaringan tidak tersedia (sebelum mengirim, atau gagal terhubung / batas waktu habis): pesan, isian tetap | *5a Tampilkan jaringan tidak tersedia*, Layar Daftar Akun | CN → C5a → BD; C3 → C5a |
| 6a | Nomor HP terdaftar (409): pesan pada isian nomor HP, kata sandi dikosongkan | *6a Tampilkan nomor HP sudah terdaftar*, *6a Kosongkan isian kata sandi*, Layar Daftar Akun | C3 → C6a → BD; C6a → C6a2 → BD |
| 6b | Validasi API (422): pesan API pada isian yang disebut, atau pesan umum; isian tetap | *6b Tampilkan galat validasi API*, Layar Daftar Akun | C3 → C6b → BD |
| 6c | Galat server/respons tak terduga: "Pendaftaran gagal, coba lagi"; isian tetap | *6c Tampilkan pendaftaran gagal*, Layar Daftar Akun | C3 → C6c → BD |

**Ringkasan:** 12 dari 12 langkah terpetakan (7 alur utama, 5 alur alternatif).

**Perubahan dari versi sebelum clarify:**
- Control baru `Periksa koneksi jaringan` (langkah 5, dari jawaban T-02).
- Control baru `6a Kosongkan isian kata sandi` (dari jawaban T-06).
- Control baru `6b Tampilkan galat validasi API` dan `6c Tampilkan pendaftaran gagal` (dari jawaban T-05).
- Pada langkah 7, urutannya dibalik: layar Masuk dibuka dulu, lalu pesan berhasil tampil di layar itu (dari jawaban T-03).
- Teks pesan dari jawaban T-01, T-02, T-03, dan T-05 ditambahkan ke `note` sebagai rincian.

**Catatan gambar:**
- S1 Daftar Akun dan S1b Daftar (galat) digambar sebagai **satu boundary** `Layar Daftar Akun` (aturan §2.3 butir 4 dan 12), karena S1b adalah keadaan galat dari layar yang sama.
- Pascakondisi "tidak ada OTP" tidak memerlukan objek. Ketiadaan OTP terlihat dari tidak adanya boundary atau control OTP.
- **Calon kelas pengelola (§2.3 butir 9):** *Periksa isian pendaftaran*, *Periksa koneksi jaringan*, dan *Kirim data pendaftaran* saling berkomunikasi dan memegang entity Warga. Ketiganya calon satu kelas pengelola pendaftaran. *Periksa koneksi jaringan* juga dapat dipakai ulang di UC-03/UC-04. Dipertimbangkan pada *detailed design*, bukan diputuskan di sini.

## 2. Usulan objek baru

Tidak ada. Entity `Warga` sudah ada di `docs/01-requirements/domain-model.puml`.

**Usulan atribut** untuk *updated domain model* (boleh setelah PDR menurut §1; perlu persetujuan peneliti):

| Kelas | Atribut | Langkah sumber | Catatan |
|---|---|---|---|
| Warga | nama, nomor HP, alamat | 2, BR-12 | Nomor HP dipakai untuk masuk (BR-12) |
| Warga | kata sandi | 2, BR-12 | Hanya dikirim ke API, tidak disimpan di perangkat (NFR-06). Perlu diputuskan apakah dicantumkan di *domain model* atau hanya di data pendaftaran |

## 3. Temuan

Tidak ada temuan terbuka. Temuan T-01 sampai T-06 sudah terjawab lewat `/speckit-clarify` pada 2026-11-30 (lihat `spec.md` bagian Clarifications):

| Kode | Pokok | Jawaban |
|---|---|---|
| T-01 | Teks pesan 4a | "Isian ini wajib diisi"; kata sandi pendek "Kata sandi minimal 8 karakter" |
| T-02 | Kapan 5a dikenali dan teksnya | Sebelum mengirim, dan dari gagal terhubung / batas waktu habis saat mengirim; "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi." |
| T-03 | Layar dan teks pesan berhasil | Di layar Masuk: "Akun berhasil dibuat. Silakan masuk." |
| T-04 | Isian berisi spasi | Spasi saja = kosong (nama, HP, alamat); spasi kata sandi dihitung, tidak dipangkas |
| T-05 | Respons 422 dan galat server | 6b dan 6c |
| T-06 | Isian setelah 409 | Tetap, kecuali kata sandi dikosongkan |

**Butir untuk tim web (bukan temuan perilaku):**
- Bentuk balikan 422 harus dapat menyebut isian yang salah agar 6b bisa menampilkan pesan pada isian itu. Ini dicatat untuk kontrak API di `docs/03-api/`.

## 4. Daftar cek robustness (§2.6)

- [x] Teks *use case* ditempel di diagram sebagai `note` (`UCT`), termasuk rincian hasil clarify.
- [x] Hanya empat simbol (`actor`, `boundary`, `control`, `entity`). Aturan hubungan §2.2 tidak dilanggar: actor → boundary; boundary → control; control → boundary/control/entity; tidak ada boundary–boundary, boundary–entity, entity–entity, atau actor–control/entity.
- [x] Setiap langkah alur utama dan alternatif terpetakan (12/12).
- [x] Nama boundary sesuai storyboard (Layar Masuk = S2, Layar Daftar Akun = S1/S1b); boundary sistem luar `API Lapor Api`; nama entity `Warga` sesuai *domain model*.
- [x] Tidak ada perilaku di luar spec.md.

> Diagram belum dirender karena PlantUML tidak terpasang di lingkungan ini. Cek render sebelum PDR.

## 5. PERLU TINJAU ULANG · Rincian 6b setelah converge (2026-11-30)

> `robustness.puml` berstatus **FIX (PDR-UC-01)**, jadi tidak ditimpa. Usulan di bawah menunggu keputusan peneliti.

- **Sumber:** jawaban peneliti atas catatan converge. Bila API menjawab 422 tanpa isian yang dikenal **dan** tanpa pesan, aplikasi menampilkan pesan umum "Pendaftaran gagal, coba lagi". Tercatat di spec.md (Clarifications, 6b, FR-007a, US3-5).
- **Dampak ke objek dan hubungan:** **tidak ada.** Tetap memakai control `6b Tampilkan galat validasi API` dengan hubungan `C3 → C6b → Layar Daftar Akun`. Tidak ada usulan objek baru dan tidak ada temuan baru.
- **Usulan perubahan teks `note` (baris 6b):** dari
  `6b. API menolak karena validasi (422): pesan dari API pada isian yang disebut API, atau pesan umum di layar. Isian tetap.`
  menjadi
  `6b. API menolak karena validasi (422): pesan dari API pada isian yang disebut API, atau pesan umum di layar; tanpa isian dan tanpa pesan → "Pendaftaran gagal, coba lagi". Isian tetap.`

## 6. PERLU TINJAU ULANG · tombol "Sudah punya akun? Masuk" (clarify 2026-12-02, setelah CDR)

> `robustness.puml` berstatus FIX dan **tidak diubah**. Clarify 2026-12-02 menambah FR-012 (US5). Usulan untuk diputuskan peneliti:

| Objek | Jenis | Hubungan |
|---|---|---|
| `Kembali ke layar masuk` | control baru | `Layar Daftar Akun → Kembali ke layar masuk → Layar Masuk` (tanpa panah ke API maupun entity) |

**Dampak hilir:** `sequence-UC-01.puml` (pesan `A -> RP : tekan "Masuk"`, `RP -> LP : open()`), `class-UC-01.puml` (tanpa metode baru, `LoginPage.open()` dipakai ulang dari UC-02). Kode **sudah dibuat atas permintaan peneliti (2026-12-02)**: `src/pages/daftar/ui/RegisterPage.svelte` (prop `onOpenLogin`) dan `src/app/routes/daftar/+page.svelte` (`open` dari `#pages/masuk`). Diagram menyusul setelah keputusan peneliti.
