# design.md — Panduan UI/UX Aplikasi Mobile Lapor Api

> **Sumber utama:** Figma "Duplikat Siaga Api (Copy)", page **Design System 2.0 · Lapor Api** (node `4121:347`, versi 2.0 · 12 Nov 2026): bagian 01 Logo, 02 Warna, 03 Tipografi, 04 Ikon, 05 Komponen, serta contoh penerapan Android *Pelapor · Beranda* dan *Pelapor · Status Laporan*. Token: koleksi variabel **LA 2.0 · Primitif**, **LA 2.0 · Semantik (Terang)**, **LA 2.0 · Ruang & Sudut**, dan text style **LA 2.0/\***.
> **Sumber pendukung:** page Design System 2.0 · Lapor Api.
> **Alur dan isi layar** mengikuti page **Storyboard Mobile · v0.7 (Wireframe)** dan requirement v0.7. Dokumen ini hanya mengatur *tampilan*, bukan perilaku.
> **Dicatat:** 28 November 2026. **Diselaraskan ke Design System 2.0:** 30 November 2026. Token "Siaga Colors", "Primitives", dan "Semantic" (palet navy–merah) adalah gaya lama dan **tidak dipakai**.

Cara pakai: letakkan berkas ini di akar repositori (`docs/design.md`) dan rujuk dari `CLAUDE.md`. Agen dan pengembang **wajib memakai token di sini**, bukan nilai warna atau ukuran yang ditulis langsung.

---

## 1. Karakter visual

- **Hangat dan tegas.** Latar krem keabuan (`arang`), aksen oranye-merah bara (`bara`). Kesan yang dituju: tanggap darurat, tetapi tidak menakutkan.
- **Satu aksi utama per layar.** Tombol primer berwarna bara dan selalu berada di bawah layar, mudah dijangkau ibu jari.
- **Data lapangan memakai huruf mono:** koordinat, waktu, akurasi GPS, dan nomor laporan (`LA-2061`). Tujuannya agar mudah dibaca dan dibandingkan.
- **Status selalu berupa lencana berwarna dengan teks.** Warna tidak pernah menjadi satu-satunya penanda.
- **Bahasa Indonesia yang singkat dan sopan.** Kalimat aktif, tanpa istilah teknis.

---

## 1a. Logo (DS 2.0 · 01 Logo)

- **Bentuk:** "Pohon A", yaitu cemara berbentuk huruf A, api sebagai ruang negatif, dan tetes air di dalam api.
- **Master:** Lockup warna (simbol merah + teks "Lapor Api"), Lockup putih, Simbol merah, Simbol putih, dan Ikon aplikasi (simbol putih di kotak bergradasi api, sudut membulat).
- **Ukuran minimum** simbol 24 px. **Ruang aman** = tinggi tetes air di setiap sisi.
- **Versi putih** hanya di atas gradasi api atau foto gelap. Jangan di atas oranye muda.
- **Implementasi:** `LogoSymbol.svelte` (path dari master Figma, warna `currentColor`). Ikon aplikasi Android diekspor dari master *Logo/Ikon Aplikasi*.

---

## 2. Token warna

### 2.1 Primitif (`LA 2.0 · Primitif`)

| Skala | 0 / 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
|---|---|---|---|---|---|---|---|---|---|---|
| **bara** (merah-oranye) | 50 `#FFF6F1` | `#FFE8DC` | `#FFD0B8` | `#FFAA85` | `#FF7A45` | `#F2522A` | `#E5341A` | `#C2240F` | `#8F1C0E` | `#5A140B` |
| **arang** (netral hangat) | 0 `#FFFFFF`, 50 `#FBF8F6` | `#F4EEEA` | `#E9E0DA` | `#D4C7BF` | `#A8978C` | `#7C6A5F` | `#5A4A41` | `#3B2C25` | — | `#22140F` |
| **kuning** | — | `#FFF1CC` | — | — | — | `#F2A900` | — | `#925C00` | — | — |
| **tosca** | — | `#DDF3F1` | — | — | — | `#14A39A` | — | `#0B6B66` | — | — |
| **hutan** (hijau) | — | `#E3F3E8` | — | — | — | `#2E9B5F` | — | `#1B6B3F` | — | — |

### 2.2 Semantik (`LA 2.0 · Semantik (Terang)`) — **pakai yang ini di kode**

| Token | Nilai | Kegunaan |
|---|---|---|
| `latar/kanvas` | arang/50 `#FBF8F6` | latar layar |
| `latar/permukaan` | arang/0 `#FFFFFF` | kartu, kolom isian, dialog |
| `latar/lembut` | bara/50 `#FFF6F1` | sorotan halus |
| `latar/gelap` | arang/900 `#22140F` | lencana "ditangani", *toast* gelap |
| `teks/utama` | arang/900 `#22140F` | judul dan isi |
| `teks/sekunder` | arang/600 `#5A4A41` | keterangan, label |
| `teks/redup` | arang/400 `#A8978C` | *placeholder*, teks nonaktif (lihat §10) |
| `teks/on-brand` | arang/0 `#FFFFFF` | teks di atas bara |
| `brand/primer` | bara/600 `#E5341A` | tombol primer, ikon aktif |
| `brand/primer-tekan` | bara/700 `#C2240F` | keadaan ditekan |
| `brand/aksen` | bara/400 `#FF7A45` | aksen ilustrasi |
| `brand/lembut` | bara/100 `#FFE8DC` | wadah ikon, latar tab aktif |
| `brand/teks` | bara/700 `#C2240F` | tautan teks, nomor laporan |
| `garis/default` | arang/200 `#E9E0DA` | batas kartu, pemisah |
| `garis/kuat` | arang/300 `#D4C7BF` | batas kolom isian |
| `keparahan/rendah · sedang · tinggi · kritis` | hutan/500 · kuning/500 · bara/500 · bara/800 | lencana keparahan (§7.4a) |

**Aturan DS 2.0:** bara adalah warna merek dan aksi; arang hangat menggantikan navy untuk teks dan permukaan gelap; **kuning, tosca, dan hutan hanya untuk status**. Komponen tidak memakai hex langsung.

**Gradasi api:** `#FF7A45 → #E81A12` (160°). Dipakai untuk tombol LAPOR, ikon aplikasi, dan latar lockup putih.

### 2.3 Warna status laporan (disesuaikan ke 7 status v0.7)

Lencana di Figma masih punya 6 varian lama. Pemetaan ke status baru:

| Status (label UI) | Nilai kode | Varian Figma lama | Latar | Teks dan titik |
|---|---|---|---|---|
| Diterima | `received` | Baru | `status/baru-latar` bara/100 | `status/baru-teks` bara/700 |
| Terverifikasi | `verified` | Diverifikasi | `status/verifikasi-latar` kuning/100 | `status/verifikasi-teks` kuning/700 |
| Petugas Ditugaskan | `assigned` | Diteruskan | `status/diteruskan-latar` tosca/100 | `status/diteruskan-teks` tosca/700 |
| Pemadaman Berlangsung | `in_progress` | Ditangani | `status/ditangani-latar` arang/900 | `status/ditangani-teks` arang/0 |
| Pemadaman Selesai | `resolved` | Selesai | `status/selesai-latar` hutan/100 | `status/selesai-teks` hutan/700 |
| **Ditutup** | `closed` | *(belum ada — usulan)* | `latar/permukaan` + garis `hutan/700` 1 px | hutan/700 |
| Ditolak | `rejected` | Ditolak | `status/ditolak-latar` arang/100 | `status/ditolak-teks` arang/600 |
| Draf (lokal) | — | *(belum ada — usulan)* | `latar/permukaan` + garis `garis/kuat` putus-putus | `teks/sekunder` |

**Lencana prioritas (usulan, belum ada di Figma).** Darurat: latar `brand/primer`, teks putih. Tidak Darurat: latar arang/100, teks arang/600. Bentuknya sama dengan lencana status, tetapi tanpa titik.

---

## 3. Tipografi

Tiga keluarga huruf (Google Fonts, lisensi OFL). **Bundel lokal** dengan `@fontsource/*`, karena aplikasi harus tetap rapi saat jaringan buruk.

| Style | Huruf | Ukuran / tinggi baris / jarak huruf | Dipakai untuk |
|---|---|---|---|
| `Display/XL` | Bricolage Grotesque ExtraBold | 56 / 104% / −2,5% | judul besar web; di Android diturunkan ke 36 untuk judul ajakan beranda ("Ada kebakaran?") |
| `Display/L` | Bricolage Grotesque ExtraBold | 40 / 108% / −2% | angka atau judul tampilan besar |
| `Angka/Stat` | Bricolage Grotesque ExtraBold | 36 / 100% / −2% | angka ringkasan (kartu statistik) |
| `Judul/H1` | Bricolage Grotesque Bold | 28 / 120% / −1% | judul layar utama ("Halo, Yohanes", "Masuk") |
| `Judul/H2` | Bricolage Grotesque Bold | 20 / 125% / −0,5% | judul app bar dan detail ("Isi Laporan", "LA-2061"), judul hasil |
| `Judul/H3` | Hanken Grotesk Bold | 16 / 130% | judul kartu, ikon kembali |
| `Isi/L` | Hanken Grotesk Regular | 16 / 150% | paragraf panjang (jarang) |
| `Isi/M` | Hanken Grotesk Regular | 14 / 150% | isi utama, nilai kolom isian |
| `Isi/M Tebal` | Hanken Grotesk SemiBold | 14 / 145% | tautan teks, pesan sukses |
| `Label/S` | Hanken Grotesk SemiBold | 12 / 135% | label kolom isian, teks lencana |
| `Overline` | Hanken Grotesk Bold | 11 / 130% / +8%, HURUF BESAR | judul bagian ("RIWAYAT STATUS", "LAPORAN TERAKHIR") |
| `Tombol` | Hanken Grotesk SemiBold | 14 / 100% | teks tombol |
| `Mono/S` | JetBrains Mono Medium | 12 / 140% | koordinat, waktu, akurasi, nomor laporan, jam status bar |

Teks "LAPOR" di tombol beranda: Bricolage ExtraBold 28, jarak huruf +8% (Figma *Pelapor · Beranda*).

Aturan pemakaian:

- Satu H1 per layar.
- Gunakan Overline untuk memisahkan kelompok informasi, bukan garis tebal.
- Angka dan kode selalu memakai Mono/S.

---

## 4. Ruang, sudut, dan tata letak

| Token | Nilai | | Token | Nilai |
|---|---|---|---|---|
| `ruang/1` | 4 | | `sudut/s` | 8 |
| `ruang/2` | 8 | | `sudut/m` | 12 |
| `ruang/3` | 12 | | `sudut/l` | 16 |
| `ruang/4` | 16 | | `sudut/xl` | 24 |
| `ruang/6` | 24 | | `sudut/penuh` | 999 |
| `ruang/8` | 32 | | | |
| `ruang/12` | 48 | | | |

Kerangka layar (acuan 360 × 760 dp):

- Bilah status 32 dp dengan padding samping 20.
- Isi layar memakai padding samping **20**. Padding atas 12 dan bawah 20 untuk area tombol.
- Jarak antarelemen dalam satu kelompok 6–8; antarkelompok 16; antarbagian 24.
- Tombol primer menempel di bawah isi, di atas navigasi bawah jika ada.
- Sudut: tombol dan foto `sudut/m` (12); kartu 14–16 (`sudut/l`); lencana dan *chip* `sudut/penuh`.
- Area sentuh minimal 44 × 44 dp, termasuk ikon kembali dan item navigasi.

---

## 5. Elevasi dan efek

| Nama | Nilai | Dipakai untuk |
|---|---|---|
| Bayangan tombol primer | `0 6px 16px rgba(229,52,26,0.28)` | tombol Primer |
| Cahaya tombol LAPOR | `0 12px 32px rgba(232,51,26,0.35)` | lingkaran LAPOR di beranda |
| Halo tombol LAPOR | lingkaran 280 `#FFE8DC` dan 240 `#FEE2D6` di belakang tombol | beranda warga |
| Cincin fokus | `0 0 0 3px #FFD0B8` (bara/200) | kolom isian keadaan Fokus, fokus keyboard |
| Kartu | tanpa bayangan; batas 1 px `garis/default` | kartu laporan, kotak info |

Hindari bayangan abu-abu tebal. Kedalaman cukup ditunjukkan dengan batas dan latar permukaan.

---

## 6. Ikon

- **Gaya (DS 2.0):** ikon garis 24 px, goresan 1,8, ujung membulat. Satu gaya untuk web dan Android. Di dalam tombol, lencana, atau pil boleh diperkecil ke 16–18; di navigasi bawah 20.
- **Set ikon (20):** beranda, laporan, peta, instansi, riwayat, notifikasi, akun, cari, pengaturan, lokasi, kamera, telepon, cek, silang, panah, api, ekspor, kirim, tambah, filter. Ditambah `kembali` (panah dibalik) untuk app bar.
- **Ikon api** hanya untuk hal yang berkaitan dengan laporan kebakaran.
- **Implementasi:** `Icon.svelte` di `shared/ui` dengan path SVG statis yang digambar ulang mengikuti bentuk ikon Figma. Tidak memakai pustaka ikon tambahan dan tidak memakai emoji.
- **Warna:** ikon mengikuti warna teks di sebelahnya (`currentColor`). Ikon aktif memakai `brand/primer`.

---

## 7. Komponen

### 7.1 App bar
Tombol kembali berbentuk lingkaran 44 (latar permukaan, garis 1 px `garis/default`, ikon `kembali` 18) diikuti judul H2. Pada layar detail, di bawah judul boleh ada nomor laporan Mono/S `brand/teks` (contoh DS 2.0 *Status Laporan*). Tanpa latar, menyatu dengan kanvas. Beranda tidak memakai app bar, tetapi menampilkan Overline tanggal dan H1 sapaan.

### 7.2 Tombol (`Tombol`, 5 gaya)

| Gaya | Tampilan | Kapan dipakai |
|---|---|---|
| **Primer** | latar `brand/primer`, teks putih, bayangan tombol, tinggi ±44, padding 12/20/12/16, ikon di kiri dengan jarak 8 | satu aksi utama: Daftar, Masuk, Kirim Laporan, Lihat status, Nyatakan selesai, Tiba di lokasi |
| **Sekunder** | latar `brand/lembut`, teks `brand/teks` | aksi kedua yang tetap penting |
| **Garis** | latar permukaan, garis 1 px `garis/kuat`, teks utama | Kembali, Buka peta, Muat ulang |
| **Teks** | tanpa latar, teks `brand/teks` (Isi/M Tebal) | "Sudah punya akun? Masuk", "Kembali ke beranda" |
| **Bahaya** | latar `latar/gelap` (arang/900), teks putih | menolak atau aksi merusak; sengaja arang agar tidak tertukar dengan aksi utama oranye. Tidak dipakai warga |

Keadaan tombol: ditekan memakai `brand/primer-tekan`; nonaktif memakai opasitas 40% tanpa bayangan; saat memuat, spinner menggantikan ikon dan teks tetap terlihat.

### 7.3 Kolom isian (`Kolom Isian`: Default, Fokus)
- Label Label/S warna sekunder, lalu kotak isian dengan jarak 6.
- Kotak isian: latar permukaan, garis 1 px `garis/kuat`, sudut 12, padding 12/14, nilai Isi/M.
- **Fokus:** garis 2 px `brand/primer` ditambah cincin bara/200.
- **Galat (usulan):** garis 2 px bara/700 dan pesan Label/S bara/700 di bawah kotak, diawali ikon peringatan. Pesan menjelaskan cara memperbaiki, misalnya "Kata sandi minimal 8 karakter".
- Penghitung karakter Mono/S rata kanan (misalnya `112 / 300`).

### 7.4 Lencana status (`Lencana/Status`)
Bentuk pil (`sudut/penuh`), tinggi 24, padding 4/10/4/8, jarak 6. Isinya titik 6 px berwarna teks, lalu label Label/S. Warna mengikuti §2.3, dan label selalu memakai nama status lengkap.

### 7.4a Lencana keparahan (`Lencana/Keparahan`)
Empat bar naik di kiri label Label/S: Rendah (1 bar, `keparahan/rendah`), Sedang (2, `keparahan/sedang`), Tinggi (3, `keparahan/tinggi`), Kritis (4, `keparahan/kritis`, label ikut berwarna). Bar lain berwarna `garis/default`. **Jumlah bar** menunjukkan tingkat, jadi tetap terbaca tanpa membedakan warna.
**Belum dipakai di aplikasi mobile:** tingkat keparahan belum ada di spec (lihat §12a, temuan DS-2).

### 7.5 Foto laporan (`SB/Foto Laporan`)
- **Pratinjau besar:** lebar penuh, tinggi 180, sudut 12. Tombol "Ambil ulang" berupa pil putih kecil di pojok kanan bawah.
- **Thumbnail di daftar:** 90 × 56, sudut 12.

### 7.6 Kartu laporan (daftar riwayat atau tugas)
- Latar permukaan, garis `garis/default`, sudut 14, padding 12.
- Isi kartu, dari kiri: thumbnail, nomor laporan (Mono/S, `brand/teks`), lokasi dan waktu (Isi/M sekunder), lalu lencana status.
- Seluruh kartu bisa diketuk.

### 7.7 Kotak info dan alasan
- Latar arang/100 (netral) atau `latar/lembut` (penting), sudut 12, padding 12–14.
- Judul memakai Overline ("ALASAN PENOLAKAN"), diikuti isi Isi/M Tebal dan catatan Isi/M sekunder.
- Dipakai untuk alasan penolakan, info laporan ganda, batas waktu konfirmasi 3 hari, dan penugasan ditarik.

### 7.8 Navigasi bawah (`Navigasi/Tab Bawah`)
- **Warga:** 4 tab (Beranda, Riwayat, Notifikasi, Akun). **Petugas:** 3 tab (Tugas, Notifikasi, Akun).
- Setiap tab 76 × 50: ikon 20 dan label Label/S dengan jarak 4.
- **Tab aktif:** ikon dalam pil `brand/lembut`, ikon dan label `brand/primer`.
- **Tab tidak aktif:** `teks/redup`.

### 7.9 Tombol LAPOR (khusus beranda warga)
- Di atasnya: judul ajakan "Ada kebakaran?" (Bricolage ExtraBold 36, rata tengah) dan kalimat penjelas Isi/M sekunder.
- Tombol berupa lingkaran berdiameter 196 dengan **gradasi api** dan cahaya tombol LAPOR, dikelilingi dua lingkaran halo (280 dan 240, §5).
- Isinya **simbol logo putih** 56 di atas teks "LAPOR" (Bricolage ExtraBold 28, +8%, putih).
- Tanpa kartu pembungkus; halo langsung di atas kanvas.
- **Efek denyut:** dua halo membesar-mengecil pelan (skala 1,04), dan dua gelombang bara transparan melebar dari tombol sampai 1,5× lalu memudar. Siklusnya 2,4 detik, dengan gelombang kedua berselang setengah siklus. Bila perangkat memakai pengaturan "kurangi animasi" (`prefers-reduced-motion`), efek dimatikan.

### 7.10 Layar hasil (sukses atau gagal)
- Isi rata tengah: wadah ikon 56 berbentuk lingkaran `brand/lembut` berisi ikon cek atau lokasi, judul H2, isi Isi/M sekunder, lalu lencana status jika ada.
- Tombol Primer dan tombol Garis atau Teks menempel di bawah.

### 7.11 Riwayat status (*timeline*)
- Diawali Overline "RIWAYAT STATUS", lalu baris-baris status dari yang terbaru di atas.
- Setiap baris: waktu (Mono/S, sekunder, **sertakan tanggal**), titik berwarna status, dan nama status (Isi/M).

### 7.12 Dialog
- Kanvas diredupkan dengan arang/900 opasitas 50%.
- Kotak dialog: latar permukaan, sudut 16–24, padding 20.
- Isinya judul H3 dan isi Isi/M, lalu tombol Primer di atas tombol Garis atau Teks.
- Dipakai untuk izin kamera dan lokasi serta konfirmasi "Nyatakan pemadaman selesai".

---

## 8. Pola layar

| Pola | Contoh layar | Susunan |
|---|---|---|
| Formulir | Daftar, Masuk, Isi Laporan | judul H1 atau app bar → kelompok kolom → ruang kosong → tombol Primer → tautan Teks |
| Beranda | Beranda warga, Tugas petugas | Overline tanggal → H1 sapaan → aksi utama (LAPOR) atau daftar tugas → kartu terakhir → pintasan 110 → navigasi bawah |
| Daftar | Riwayat, Notifikasi, Draf | H1 → baris *chip* penyaring (bisa digulir) → kartu → navigasi bawah |
| Detail | Detail laporan, Detail kejadian | app bar dengan nomor laporan → foto → lencana → kotak info → lokasi (Mono) → riwayat status → tombol aksi bila berwenang |
| Hasil | Terkirim, Di luar wilayah, Laporan ganda, Draf tersimpan | pola §7.10 |
| Kosong (usulan) | Riwayat atau Tugas tanpa data | ikon dalam wadah lembut, satu kalimat, tombol menuju aksi pertama |

---

## 9. Penulisan teks (*microcopy*)

- **Sapaan dan nada:** sapa dengan nama ("Halo, Yohanes"). Gunakan "Anda", bukan "kamu".
- **Tombol:** berupa kata kerja dan objek: "Kirim Laporan", "Lihat status laporan", "Nyatakan pemadaman selesai".
- **Pesan galat:** sebutkan masalah dan cara memperbaikinya dalam satu kalimat: "Lokasi GPS belum didapat. Aktifkan GPS lalu coba lagi."
- **Label status:** selalu memakai nama lengkap dari §2.3. Jangan menyingkat di detail; singkatan hanya boleh di *chip* penyaring.
- **Format data:**
  - koordinat lima desimal, misalnya `0.12840, 110.78230 · akurasi ± 8 m`;
  - waktu `17 Nov 2026 · 10.02 WIB` (titik sebagai pemisah jam);
  - nomor laporan `LA-xxxx`.
- **Privasi:** jangan menampilkan posisi petugas. Cukup tulis "posisi petugas tidak ditampilkan" bila relevan.

---

## 10. Aksesibilitas (hasil cek kontras WCAG)

| Pasangan | Rasio | Catatan |
|---|---|---|
| teks/utama di atas kanvas | 16,9 : 1 | lolos |
| teks/sekunder di atas kanvas | 8,0 : 1 | lolos |
| arang/500 di atas kanvas | 4,9 : 1 | lolos AA |
| **teks/redup (arang/400) di atas kanvas** | **2,7 : 1** | **tidak lolos.** Hanya untuk *placeholder* atau teks nonaktif, jangan untuk informasi penting. Tab tidak aktif sebaiknya memakai arang/500 |
| **putih di atas brand/primer (#E5341A)** | **4,3 : 1** | **sedikit di bawah AA (4,5) untuk teks 14 px.** Pilihan: teks tombol 16 px Bold, atau latar tombol bara/700 (≈ 5,7 : 1). Perlu diputuskan |
| teks lencana di atas latarnya (bara, kuning, tosca, hutan, arang) | 5,0–7,3 : 1 | lolos |
| brand/teks (bara/700) di atas kanvas | 5,6 : 1 | lolos, aman untuk tautan |

Hal lain:

- Area sentuh minimal 44 dp.
- Dukung pembesaran teks sistem: hindari tinggi tetap pada kotak berisi teks.
- Setiap ikon tanpa label diberi `aria-label`.

---

## 11. Implementasi di SvelteKit + Capacitor

Simpan token sebagai CSS custom properties di `src/app/styles/tokens.css` dan impor di `+layout.svelte`. Nama variabel CSS mengikuti nama token Figma, agar mudah dilacak. **Berkas itu adalah daftar token lengkap**; cuplikan di bawah hanya intinya. Token tambahan DS 2.0 (gradasi api, halo LAPOR, Display/XL, Angka/Stat, Overline, ikon, tab) ada di bagian akhir berkas tersebut.

```css
:root {
  /* warna semantik */
  --latar-kanvas:#FBF8F6; --latar-permukaan:#FFFFFF; --latar-lembut:#FFF6F1; --latar-gelap:#22140F;
  --teks-utama:#22140F; --teks-sekunder:#5A4A41; --teks-redup:#A8978C; --teks-on-brand:#FFFFFF;
  --brand-primer:#E5341A; --brand-primer-tekan:#C2240F; --brand-aksen:#FF7A45; --brand-lembut:#FFE8DC; --brand-teks:#C2240F;
  --garis-default:#E9E0DA; --garis-kuat:#D4C7BF;
  /* status (latar / teks) */
  --st-received-bg:#FFE8DC;   --st-received-fg:#C2240F;
  --st-verified-bg:#FFF1CC;   --st-verified-fg:#925C00;
  --st-assigned-bg:#DDF3F1;   --st-assigned-fg:#0B6B66;
  --st-in_progress-bg:#22140F;--st-in_progress-fg:#FFFFFF;
  --st-resolved-bg:#E3F3E8;   --st-resolved-fg:#1B6B3F;
  --st-closed-bg:#FFFFFF;     --st-closed-fg:#1B6B3F;   /* + border 1px var(--st-closed-fg) */
  --st-rejected-bg:#F4EEEA;   --st-rejected-fg:#5A4A41;
  /* ruang & sudut */
  --ruang-1:4px; --ruang-2:8px; --ruang-3:12px; --ruang-4:16px; --ruang-6:24px; --ruang-8:32px; --ruang-12:48px;
  --sudut-s:8px; --sudut-m:12px; --sudut-l:16px; --sudut-xl:24px; --sudut-penuh:999px;
  --layar-padding:20px;
  /* huruf */
  --huruf-judul:'Bricolage Grotesque', system-ui, sans-serif;
  --huruf-isi:'Hanken Grotesk', system-ui, sans-serif;
  --huruf-mono:'JetBrains Mono', ui-monospace, monospace;
  /* efek */
  --bayangan-primer:0 6px 16px rgba(229,52,26,.28);
  --cahaya-lapor:0 12px 32px rgba(232,51,26,.35);
  --cincin-fokus:0 0 0 3px #FFD0B8;
}
```

- **Status:** buat satu komponen `StatusBadge.svelte` yang menerima nilai kode (`received` … `rejected`) dan memetakannya ke label Indonesia dan warna di §2.3. Jangan menulis label status di banyak tempat.
- **Safe area Android:** padding atas mengikuti `env(safe-area-inset-top)`, ditambah 12.
- **Tema gelap:** di luar cakupan. Hanya mode terang.

---

## 12. Celah yang perlu ditambahkan di Figma

1. Varian lencana **Ditutup**, **Draf**, dan lencana **Prioritas** (Darurat / Tidak Darurat).
2. Keadaan **Galat** dan **Nonaktif** pada Kolom Isian; keadaan **Nonaktif** dan **Memuat** pada Tombol.
3. Label lencana lama masih memakai nama status lama ("Laporan Diterima", "Penanganan Selesai", "Petugas Ditugaskan"). Perlu diganti ke label §2.3.
4. Layar petugas (Tugas, Detail kejadian) dan UC-10 belum memiliki versi bergaya. Acuannya wireframe di page *Storyboard Mobile · v0.7*.
5. Keputusan kontras tombol primer (§10).
6. DS 2.0 hanya punya 6 lencana status dengan nama lama (Baru, Diverifikasi, Diteruskan, Ditangani, Selesai, Ditolak). Aplikasi tetap memakai 7 status dan label §2.3.

### 12a. Temuan dari Design System 2.0 yang menyentuh perilaku (perlu `/speckit-clarify`, belum dibuat)

Contoh layar DS 2.0 memuat elemen yang **belum ada di spec**. Sesuai constitution (Prinsip II), elemen ini tidak dibuat sampai spec diperbarui:

| Kode | Elemen di Figma | Layar | Catatan |
|---|---|---|---|
| DS-1 | Kartu nomor darurat **Pemadam 113** di samping Polisi 110 | Beranda | spec hanya menyebut hubungi 110 |
| DS-2 | **Tingkat keparahan** (Rendah–Kritis) pada laporan | Status Laporan | atribut belum ada di spec maupun kontrak API |
| DS-3 | Sapaan nama ("Selamat pagi, …"), tombol lonceng notifikasi, pil "GPS aktif · koordinat" | Beranda | sapaan dan pil GPS perlu data sesi/lokasi saat beranda dibuka; notifikasi milik UC lain |
| DS-4 | Kartu **laporan terakhir** dan **navigasi tab bawah** | Beranda | milik UC pantau status/riwayat; dibuat saat UC tersebut dikerjakan |
| DS-5 | Linimasa dengan keterangan per langkah ("Diteruskan ke instansi: BPBD, …") | Status Laporan | isi keterangan bergantung kontrak API |
| DS-6 | Teks Figma "langsung terkirim ke Polres Sekadau" | Beranda | dilunakkan menjadi "akan dikirim", karena alur UC-03 masih melewati izin, foto, dan formulir |
