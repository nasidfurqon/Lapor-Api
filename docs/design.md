# design.md — Panduan UI/UX Aplikasi Mobile Lapor Api

> **Sumber utama:** Figma "Duplikat Siaga Api (Copy)", page **Design System Mobile · v0.7** (node `4242:365`, 1 Desember 2026). Komponen berawalan `DS Mobile/*`; token memakai koleksi variabel **LA 2.0 · Primitif**, **LA 2.0 · Semantik**, **LA 2.0 · Ruang & Sudut**, text style **LA 2.0/\***, dan effect style **Elevation/\***, **Shadow/\***.
> **Menggantikan:** acuan lama page *Design System 2.0 · Lapor Api* (node `4121:347`). Gaya DS 2.0 yang tidak dipakai lagi: tombol LAPOR bergradasi dengan halo dan denyut, tombol Bahaya arang gelap, tombol kembali bulat bergaris, kartu tanpa bayangan, opasitas 40% untuk tombol nonaktif.
> **Alur dan isi layar** mengikuti spec tiap UC (`specs/00x-*/spec.md`) dan page *Storyboard Mobile · v0.7 (Wireframe)*. Dokumen ini hanya mengatur **tampilan**. Bila contoh di Figma berbeda dengan spec (jumlah foto, batas karakter, tombol tambahan), **spec yang berlaku**.
> **Riwayat:** dicatat 28 Nov 2026 · diselaraskan ke DS 2.0 30 Nov 2026 · **diganti ke DS Mobile v0.7 1 Des 2026**.

Agen dan pengembang **wajib memakai token di sini** (lewat `src/app/styles/tokens.css`), bukan nilai warna atau ukuran yang ditulis langsung.

---

## 1. Karakter visual

- **Hangat dan tegas.** Latar krem (`arang/50`), aksen merah-oranye bara. Kesan: tanggap darurat, tetapi tidak menakutkan.
- **Satu aksi utama per layar.** Tombol Primer di bawah isi, mudah dijangkau ibu jari.
- **Kerangka layar jelas.** Setiap layar diawali bilah atas putih selebar layar (judul, dan ikon kembali bila layar turunan).
- **Data lapangan memakai huruf mono:** koordinat, nomor laporan, penghitung karakter.
- **Status selalu berupa lencana berteks.** Warna tidak pernah menjadi satu-satunya penanda.
- **Bahasa Indonesia yang singkat dan sopan.**

## 1a. Logo

Tetap dari DS 2.0 ("Pohon A"). `LogoSymbol.svelte` dipakai untuk layar autentikasi, bilah atas beranda, splash, dan ikon aplikasi, tetapi **tidak lagi dipakai di tombol LAPOR** (diganti ikon api).

**Pemakaian Logo/Simbol Merah** (`LogoSymbol`, warna `brand/primer`; 2026-12-02):
- di tengah atas layar Masuk (S2), ukuran 64 (`--logo-autentikasi`), diikuti nama aplikasi "Lapor Api" (Bricolage, Display/L, `teks/utama`); di layar Daftar Akun (S1) simbol saja di bawah bilah atas;
- ikon aplikasi Android (simbol merah di latar putih; ikon adaptif dengan latar `#FFFFFF`) dan layar splash (simbol merah 28% di tengah latar `latar/kanvas`), dibuat dari path `LogoSymbol` yang sama;
- di bilah atas Utama Beranda Warga (S3) dan Daftar Tugas (P1), ukuran 28 di kiri judul (`AppBar` prop `logo`, `--logo-bilah`).

---

## 2. Token warna

### 2.1 Primitif (`LA 2.0 · Primitif`)

| Skala | 0 / 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
|---|---|---|---|---|---|---|---|---|---|---|
| **bara** | 50 `#FFF6F1` | `#FFE8DC` | `#FFD0B8` | `#FFAA85` | `#FF7A45` | `#F2522A` | `#E5341A` | `#C2240F` | `#8F1C0E` | `#5A140B` |
| **arang** | 0 `#FFFFFF`, 50 `#FBF8F6` | `#F4EEEA` | `#E9E0DA` | `#D4C7BF` | `#A8978C` | `#7C6A5F` | `#5A4A41` | `#3B2C25` | — | `#22140F` |
| **kuning** | — | `#FFF1CC` | — | — | — | `#F2A900` | — | `#925C00` | — | — |
| **tosca** | — | `#DDF3F1` | — | — | — | `#14A39A` | — | `#0B6B66` | — | — |
| **hutan** | — | `#E3F3E8` | — | — | — | `#2E9B5F` | — | `#1B6B3F` | — | — |

Primitif hanya dipakai lewat token semantik.

### 2.2 Semantik (`LA 2.0 · Semantik`) — pakai yang ini di kode

| Token Figma | CSS | Nilai | Kegunaan |
|---|---|---|---|
| `latar/kanvas` | `--latar-kanvas` | arang/50 | latar layar |
| `latar/permukaan` | `--latar-permukaan` | arang/0 | bilah atas, kartu, kolom isian, dialog |
| `latar/lembut` | `--latar-lembut` | bara/50 | sorotan halus |
| `latar/gelap` | `--latar-gelap` | arang/900 | toast, lencana Pemadaman Berlangsung |
| `latar/nonaktif` | `--latar-nonaktif` | arang/100 | tombol dan kolom nonaktif |
| `teks/utama` | `--teks-utama` | arang/900 | judul, isi, label kolom |
| `teks/sekunder` | `--teks-sekunder` | arang/600 | keterangan |
| `teks/redup` | `--teks-redup` | arang/400 | placeholder, langkah yang belum terjadi (§10) |
| `teks/nonaktif` | `--teks-nonaktif` | arang/400 | teks tombol/kolom nonaktif |
| `teks/on-brand` | `--teks-on-brand` | arang/0 | teks di atas bara atau gelap |
| `brand/primer` | `--brand-primer` | bara/600 | tombol Primer, tombol LAPOR, garis fokus |
| `brand/primer-tekan` | `--brand-primer-tekan` | bara/700 | keadaan Tekan |
| `brand/lembut` | `--brand-lembut` | bara/100 | latar Sekunder, wadah ikon, cincin tekan LAPOR |
| `brand/teks` | `--brand-teks` | bara/700 | tombol Teks, nomor laporan |
| `garis/default` | `--garis-default` | arang/200 | batas kartu dan bilah atas |
| `garis/kuat` | `--garis-kuat` | arang/300 | batas kolom isian, tombol Garis, kartu Draf |
| `umpan/sukses-latar · -teks` | `--umpan-sukses-*` | hutan/100 · hutan/700 | Kotak Info Sukses, wadah ikon hasil sukses |
| `umpan/galat-latar · -teks` | `--umpan-galat-*` | bara/50 · bara/700 | Kotak Info Galat, kolom Galat, pesan galat |
| `umpan/info-latar · -teks` | `--umpan-info-*` | tosca/100 · tosca/700 | Kotak Info Info, peta mini, wadah ikon izin |
| `umpan/peringatan-latar · -teks` | `--umpan-peringatan-*` | kuning/100 · kuning/700 | Kotak Info Peringatan, hasil di luar wilayah |
| `prioritas/darurat-latar · -teks` | `--prioritas-darurat-*` | bara/600 · arang/0 | lencana Darurat (mulai UC-08) |
| `prioritas/biasa-latar · -teks` | `--prioritas-biasa-*` | arang/100 · arang/700 | lencana Tidak Darurat (mulai UC-08) |

Tambahan khusus kode: `--galat` (= bara/700, garis kolom Galat) dan `--sekunder-tekan` (= bara/200, Sekunder ditekan).

### 2.3 Warna status laporan (7 status + Draf)

| Label UI | Kode | Token latar / teks | CSS | Arti bagi pengguna |
|---|---|---|---|---|
| **Draf** | `draft` (lokal) | `status/draf-*` (putih · arang/600, garis putus-putus `garis/kuat`) | `--st-draft-*` | tersimpan di perangkat, belum terkirim |
| Diterima | `received` | `status/baru-*` (bara/100 · bara/700) | `--st-received-*` | menunggu verifikasi Admin Polsek |
| Terverifikasi | `verified` | `status/verifikasi-*` (kuning/100 · kuning/700) | `--st-verified-*` | laporan valid |
| Petugas Ditugaskan | `assigned` | `status/diteruskan-*` (tosca/100 · tosca/700) | `--st-assigned-*` | disposisi ke instansi + Petugas Polres ditugaskan |
| Pemadaman Berlangsung | `in_progress` | `status/ditangani-*` (arang/900 · putih) | `--st-in_progress-*` | petugas memadamkan api |
| Pemadaman Selesai | `resolved` | `status/selesai-*` (hutan/100 · hutan/700) | `--st-resolved-*` | menunggu konfirmasi warga |
| **Ditutup** | `closed` | `status/ditutup-*` (**hutan/700 · putih**, pejal) | `--st-closed-*` | dikonfirmasi warga atau otomatis 3 hari |
| Ditolak | `rejected` | `status/ditolak-*` (arang/100 · arang/600) | `--st-rejected-*` | tidak valid, disertai alasan |

---

## 3. Tipografi

Bundel lokal dengan `@fontsource/*`.

| Style | Huruf | Ukuran / tinggi baris | Dipakai untuk (mobile) |
|---|---|---|---|
| `Judul/H1` | Bricolage Grotesque Bold | 28 / 120% | judul layar Hasil, judul Masuk, teks "LAPOR" |
| `Judul/H2` | Bricolage Grotesque Bold | 20 / 125% | judul bilah atas, judul ajakan beranda |
| `Judul/H3` | Hanken Grotesk Bold | 16 / 130% | judul dialog dan status kosong |
| `Angka/Stat` | Bricolage Grotesque ExtraBold | 36 / 100% | hitungan di beranda petugas (UC-08) |
| `Isi/L` | Hanken Grotesk Regular | 16 / 150% | **nilai di kolom isian** |
| `Isi/M` | Hanken Grotesk Regular | 14 / 150% | isi, Kotak Info, dialog |
| `Isi/M Tebal` | Hanken Grotesk SemiBold | 14 / 145% | judul kartu, pesan lokasi galat |
| `Label/S` | Hanken Grotesk SemiBold | 12 / 135% | label kolom, lencana, keterangan kartu |
| `Overline` | Hanken Grotesk Bold 11, +8%, HURUF BESAR | | judul bagian ("RIWAYAT STATUS") |
| `Mono/S` | JetBrains Mono Medium | 12 / 140% | koordinat, nomor laporan, penghitung |
| `Tombol` | Hanken Grotesk SemiBold | 14 / 100% | label tombol |

`Display/XL` dan `Display/L` tidak dipakai di mobile.

---

## 4. Ruang, sudut, dan tata letak

| Token | Nilai | | Token | Nilai | Dipakai untuk |
|---|---|---|---|---|---|
| `ruang/1` | 4 | | `sudut/s` | 8 | chip kecil, lencana prioritas |
| `ruang/2` | 8 | | `sudut/m` | 12 | tombol, kolom isian, foto |
| `ruang/3` | 12 | | `sudut/l` | 16 | kartu, Kotak Info, kartu lokasi |
| `ruang/4` | 16 | | `sudut/xl` | 24 | dialog |
| `ruang/6` | 24 | | `sudut/penuh` | 999 | lencana status, tombol LAPOR, wadah ikon |
| `ruang/8` | 32 | | | | |
| `ruang/12` | 48 | | | | |

- Ukuran acuan layar **390 × 844**. Padding samping **20** (`--layar-padding`).
- Bilah atas **56**, menempel di atas, selebar layar.
- Jarak dalam kelompok 6–8; antarkelompok 16; antarbagian 24; antarkartu 12.
- **Target sentuh minimum 48 × 48** (`--tinggi-sentuh`).

---

## 5. Elevasi

| Effect style | CSS | Nilai | Dipakai untuk |
|---|---|---|---|
| `Elevation/1` | `--elevasi-1` | `0 1 2 /6%` + `0 4 12 /6%` | kartu laporan, kartu Draf |
| `Elevation/Float` | `--elevasi-float` | `0 18 32 /45%` | toast |
| `Shadow/Sheet` | `--bayangan-lembar` | `0 −24 48 −12 /65%` | dialog |
| `Shadow/Panic` | `--bayangan-lapor` | `0 34 60 −14` merah 65% | tombol LAPOR |
| `Shadow/Navbar` | — | | navigasi bawah (mulai UC-05) |

Kolom isian, Kotak Info, kartu lokasi: tanpa bayangan, cukup garis 1 px.

---

## 6. Ikon

- Ikon garis 24 px (goresan 1,8, ujung membulat), warna `currentColor`. Di dalam tombol atau keterangan kartu 18; di tombol LAPOR 40; di wadah hasil 48; di peta mini dan status kosong 32.
- Set ikon `Icon.svelte`: beranda, laporan, peta, instansi, riwayat, notifikasi, akun, cari, pengaturan, lokasi, kamera, telepon, cek, silang, panah, kembali, api, ekspor, kirim, tambah, filter.
- Ikon tambahan yang dibutuhkan UC berikutnya (digambar ulang di `Icon.svelte` saat dipakai): mata/mata-coret (sandi), segitiga peringatan (Darurat), navigasi (rute), lingkar cek (selesai).

---

## 7. Komponen

Nama Figma → nama di kode (`src/shared/ui/`).

### 7.1 Bilah Atas (`DS Mobile/Bilah Atas` → `AppBar`)
- Selebar layar, tinggi 56, latar `latar/permukaan`, garis bawah 1 px `garis/default`, padding samping 16, menempel di atas saat digulir.
- **Utama:** judul H2 saja (Beranda: "Lapor Api"). Ikon notifikasi di kanan baru ditambah saat UC-07.
- **Kembali:** ikon `kembali` 24 di area sentuh 48 (tanpa lingkaran), lalu judul H2.

### 7.2 Tombol (`DS Mobile/Tombol` → `Button`)

Tinggi 48, padding samping 24, sudut 12, label `Tombol`. Prop: `variant`, `disabled`, `loading`, `full` (bawaan lebar penuh).

| Gaya | Default | Tekan | Kapan dipakai |
|---|---|---|---|
| **Primer** | `brand/primer`, teks putih, tanpa bayangan | `brand/primer-tekan` | satu aksi utama: Masuk, Daftar, Kirim Laporan, Lanjutkan |
| **Sekunder** | `brand/lembut`, teks `brand/teks` | bara/200 | aksi kedua yang tetap penting |
| **Garis** | permukaan, garis `garis/kuat`, teks utama | `latar/kanvas` | Draf, Keluar, Ulangi, Coba Lagi di formulir |
| **Teks** | tanpa latar, teks `brand/teks` | `brand/lembut` | Tidak (dialog), Kembali ke Beranda (hasil), Kirim ulang (kartu Draf), Coba Lagi (kartu lokasi) |
| **Bahaya** | permukaan, garis 1,5 px `brand/primer`, teks `brand/teks` | `umpan/galat-latar` | Ya pada dialog Batalkan laporan dan Keluar dari akun |

- **Nonaktif:** latar `latar/nonaktif`, teks `teks/nonaktif` (tombol Teks tetap tanpa latar). Tidak memakai opasitas.
- **Memuat:** pemutar 16 px di kiri label, tombol tidak bisa ditekan. Label diisi pemanggil; bila spec menentukan teks (mis. "Mengirim…" di kartu Draf), pakai teks spec, bila tidak ada pakai "Memproses…".
- Fokus keyboard: garis luar 2 px `brand/primer`.

### 7.3 Kolom Isian dan Area Teks (`DS Mobile/Kolom Isian`, `DS Mobile/Area Teks` → `TextField`)
- Label `Label/S` warna `teks/utama` di atas kolom (jarak 6). Label selalu terlihat.
- Kolom: tinggi 48, padding samping 16, latar permukaan, garis 1 px `garis/kuat`, sudut 12, nilai `Isi/L`.
- **Fokus:** garis 2 px `brand/primer` (tanpa cincin).
- **Galat:** garis 2 px bara/700, latar `umpan/galat-latar`, pesan `Label/S` `umpan/galat-teks` di bawah kolom, tanpa ikon. Teks pesan mengikuti spec.
- **Nonaktif** (ada di Figma, dibuat di kode saat dibutuhkan UC): latar `latar/nonaktif`, teks `teks/nonaktif`.
- **Area Teks** (`multiline`): tinggi minimum 112, padding 12/16. Penghitung `Mono/S` `teks/sekunder` rata kanan di bawahnya, mis. `58/300`.

### 7.4 Lencana Status (`DS Mobile/Lencana Status` → `StatusBadge`)
Pil tinggi 26, padding samping 12, titik 6 px + label `Label/S`, warna §2.3. Menerima nilai kode atau `'draft'`. Label hanya ditulis di komponen ini.

### 7.4a Lencana Prioritas (`DS Mobile/Lencana Prioritas`)
Tinggi 24, sudut 8, teks `Overline`. Darurat: latar `prioritas/darurat-latar` + segitiga; Tidak Darurat: `prioritas/biasa-*`. Hanya sisi petugas; dibuat saat UC-08.

### 7.5 Slot Foto (`DS Mobile/Slot Foto`)
- **Terisi:** foto 104 × 104, sudut 12, `object-fit: cover`. Dipakai di formulir laporan (satu foto per laporan, sesuai spec UC-03).
- **Kosong:** garis putus-putus `garis/kuat`, ikon kamera + "Tambah foto". Belum dipakai: UC-03 membuka kamera langsung dari tombol LAPOR.
- Pratinjau Foto (S3b) menampilkan foto lebar penuh, sudut 16, latar gelap di belakang foto.

### 7.6 Kartu Laporan (`DS Mobile/Kartu Laporan`)
- Latar permukaan, garis 1 px `garis/default`, sudut 16, padding 16, `--elevasi-1`. Seluruh kartu bisa diketuk (kecuali varian Draf).
- **Warga:** lencana status, nomor `Mono/S` di kanan, judul `Isi/M Tebal`, keterangan waktu dengan ikon riwayat.
- **Petugas:** lencana Prioritas + lencana status, judul, jarak dan waktu ditugaskan.
- **Draf (UC-04):** garis **putus-putus** `garis/kuat`, lencana Draf, foto mini 64, keterangan (bila ada) `Isi/M Tebal`, waktu lapor `Label/S` dengan ikon riwayat, tombol Teks "Kirim ulang" (keadaan Memuat saat mengirim). Tanpa hapus atau ubah (FR-005a).

### 7.6a Kartu Lokasi (`DS Mobile/Kartu Lokasi`)
- Kartu bergaris `garis/default`, sudut 16. Bagian atas peta mini 120. **Terkunci:** peta OpenStreetMap statis (`LocationMap`, zoom 16, 3×3 ubin) dengan penanda lokasi 32 `brand/primer` di koordinat, lingkaran akurasi bara transparan, dan atribusi "© OpenStreetMap". **Mencari:** latar `umpan/info-latar` dengan ikon lokasi 32. Bila ubin gagal dimuat (luring), latar dan penanda tetap tampil. Catatan: koordinat dipakai untuk mengambil ubin dari server OSM.
- Bawah (padding 12): **Terkunci** = koordinat `Mono/S` + "Akurasi ±N m" `Label/S` sekunder; **Mencari** = "Mencari lokasi…" `Mono/S`; **Galat** = peta mini abu (`latar/nonaktif`, ikon redup), pesan `umpan/galat-teks`, tombol Teks "Coba Lagi".
- Tidak ada penggeseran titik (tidak ada di spec UC-03).

### 7.7 Kotak Info (`DS Mobile/Kotak Info` → `InfoBox`)
- Latar `umpan/<jenis>-latar`, garis kiri 4 px dan teks `umpan/<jenis>-teks`, sudut 16, padding 12/16, `Isi/M`.
- Jenis: **Info**, **Peringatan**, **Galat**, **Sukses**. Galat/Peringatan diumumkan `role="alert"`, Info/Sukses `role="status"`.
- Pemakaian UC-01–04: galat umum Masuk/Daftar (Galat), "Akun berhasil dibuat" (Sukses), foto belum ada dan gagal kirim/simpan draf (Galat), izin ditolak (Peringatan), jaringan belum tersedia di Daftar Draf (Peringatan).

### 7.8 Navigasi Bawah (`DS Mobile/Navigasi Bawah`)
Tinggi 64, `Shadow/Navbar`. Warga 4 tab (Beranda, Laporan, Notifikasi, Akun); Petugas 3 tab (Tugas, Notifikasi, Akun). Tab aktif: ikon dalam pil `brand/lembut`, ikon dan label `brand/teks`. **Dibuat saat UC-05; tab Akun ditambah UC-02 FR-012 (clarify 2026-12-02).**

### 7.9 Tombol LAPOR (`DS Mobile/Tombol LAPOR`)
- Lingkaran **184**, latar `brand/primer` pejal, bayangan `--bayangan-lapor`, di tengah dengan jarak atas-bawah 24.
- Isi: ikon api 40 putih, "LAPOR" (`Judul/H1` putih), "Kebakaran" (`Label/S` putih).
- **Tekan:** latar `brand/primer-tekan` + cincin 8 px `brand/lembut`.
- Satu sentuhan (bukan tekan-tahan). Tanpa halo atau gradasi.
- **Denyut:** dua gelombang `--lapor-denyut-warna` melebar dari tombol (skala 1 → 1,45, memudar) setiap 2,4 s, bergantian setengah siklus. Saat "kurangi animasi" aktif, gelombang hanya berpendar tanpa membesar.

### 7.10 Layar Hasil (pola Hasil → `ResultLayout`)
- Rata tengah dengan jarak atas 48: wadah ikon (lingkaran, padding 24, ikon 48), judul `Judul/H1`, isi `Isi/M` sekunder, nomor `Mono/S` `brand/teks`, lencana status.
- Nada wadah ikon: **sukses** (`umpan/sukses-*`, ikon cek) untuk Laporan terkirim; **info** (`umpan/info-*`) untuk Laporan Ganda dan Disimpan sebagai Draf; **peringatan** (`umpan/peringatan-*`, ikon lokasi) untuk Di Luar Wilayah.
- Tombol di bawah: Primer, lalu Teks ("Kembali ke Beranda").

### 7.11 Linimasa Status (`DS Mobile/Linimasa Status`)
Rel kiri: titik 16 + garis 2. **Selesai** = titik dan garis `status/selesai-teks`; **Aktif** = titik `brand/primer` dengan cincin `brand/lembut`; **Menunggu** = titik bergaris `garis/kuat`, teks redup. Urutan dari atas ke bawah sesuai waktu (terlama di atas). Dibuat saat UC-05.

### 7.12 Dialog (`DS Mobile/Dialog`)
- Kanvas diredupkan `--latar-redup` (arang/900 50%). Kotak: permukaan, sudut 24, padding 24, jarak 12, `--bayangan-lembar`.
- Judul `Judul/H3`, isi `Isi/M` sekunder (bila ada).
- Tombol **sebaris, rata kanan**: aksi batal gaya Teks di kiri, aksi utama di kanan (Primer; Bahaya bila menghapus atau mengakhiri sesuatu).
- UC-03 "Batalkan laporan?" dan UC-04 "Keluar dari akun?": **Tidak** (Teks) · **Ya** (Bahaya). Label Ya/Tidak ditetapkan spec.

### 7.13 Status Kosong (`DS Mobile/Status Kosong`) dan Kerangka (`DS Mobile/Kerangka Kartu`)
- Status Kosong: kartu bergaris, padding 32/24, wadah ikon `brand/lembut` (ikon 32), pesan `Isi/M` sekunder rata tengah, tombol Sekunder bila spec menyediakan aksi. UC-04 Daftar Draf: "Tidak ada draf laporan." tanpa tombol.
- Kerangka Kartu: balok `latar/nonaktif` sudut 6 saat daftar dimuat dari server (mulai UC-05). Sejak 2026-12-02 setiap balok berkilau (shimmer: pita terang `--kerangka-kilau` bergerak kiri→kanan, `--kerangka-kilau-durasi` 1,4 s); "kurangi animasi" → diam.
- **Tarik-untuk-segarkan** (`PullToRefresh`, 2026-12-02): semua halaman data (Beranda, Riwayat Laporan, Detail Laporan, Daftar Draf, Notifikasi, Daftar Tugas, Detail Kejadian, Akun). Aktif hanya di posisi paling atas, ambang `--tarik-ambang` 64. Indikator lingkaran permukaan 40 (`--tarik-indikator`) di bawah bilah atas, pemutar `brand/primer`, turun dan memudar-masuk mengikuti tarikan, berputar selama memuat; isi halaman tidak bergeser.
- **Tombol memuat:** setiap tombol yang memanggil API memakai keadaan Memuat `Button` (pemutar + label, nonaktif): Masuk, Daftar, Kirim Laporan, Kirim ulang, ubah status, Nyatakan Selesai.

### 7.14 Toast (`DS Mobile/Toast`)
Latar `latar/gelap`, teks `Isi/M Tebal` putih, ikon berwarna (hutan/500 sukses, bara/400 galat, kuning/500 info), sudut 12, `--elevasi-float`, tampil 4 detik di atas navigasi bawah. **Belum dipakai UC-01–04** (spec memakai Kotak Info dan layar hasil).

### 7.15 Chip Filter (`DS Mobile/Chip Filter`)
Tinggi 36, sudut penuh. Aktif: `latar/gelap` + teks putih; Default: permukaan + garis `garis/kuat`. Dibuat saat UC-05/UC-08.

---

## 8. Pola layar

| Pola | Layar | Susunan |
|---|---|---|
| **Beranda** | S3 Beranda Warga | Bilah Atas Utama → judul ajakan H2 + kalimat penjelas → **baris lokasi** (UC-03 FR-019/FR-020: ikon lokasi + Mono/S "lat, lng · ±N m" 5 desimal, rata tengah; lencana `brand/lembut`/`brand/teks` "Di luar wilayah Sekadau"; atau Label/S sekunder "Mencari lokasi…" / "Izin lokasi belum diberikan." / "Lokasi tidak ditemukan. Aktifkan GPS."; Kotak Info Peringatan bila LAPOR tanpa lokasi) → Tombol LAPOR (berdenyut; menunggu pemeriksaan lokasi). Dialog penjelasan izin lokasi (§7.12) dan **Popup Di Luar Wilayah** S3d (teks 8a + Hubungi 110 + Tutup) → tombol Garis Hubungi 110 (Keluar dipindah ke halaman Akun, UC-02 FR-014) → bagian Laporan Terakhir (UC-05) → bagian **Draf Laporan** (UC-04 FR-005b): judul Overline + tautan Teks "Lihat Semua", maks. 3 Kartu Laporan varian Draf (seluruh kartu dapat diketuk, tombol Teks Kirim ulang), kosong: "Tidak ada draf laporan." Isi Sekunder, pesan 5a/6b sebagai Kotak Info di bagian itu → navigasi bawah |
| **Akun** | S12 Akun (usulan; UC-02 FR-012–FR-014) | Bilah Atas Utama "Akun" → kartu profil bergaris (baris Label/S sekunder + Isi/M Tebal: Nama, Nomor HP Mono, Peran; Alamat untuk Warga; Instansi / Polsek untuk Petugas Instansi) → tombol Garis Keluar (selalu tampil) → navigasi bawah tab Akun aktif. Memuat: Kerangka Kartu. Gagal: Kotak Info Galat + tombol Garis Coba Lagi. Dialog S3c "Keluar dari akun?" |
| **Formulir** | Masuk, Daftar, Isi Laporan | (Bilah Atas atau H1) → kelompok kolom → Kotak Info bila ada → tombol Primer → tombol Teks |
| **Hasil** | Terkirim, Di Luar Wilayah, Laporan Ganda, Disimpan sebagai Draf | §7.10 |
| **Daftar** | Daftar Draf, (Laporan Saya, Tugas, Notifikasi) | Bilah Atas → (chip filter) → Kotak Info bila ada → kartu → Status Kosong bila tidak ada data |
| **Detail** | Detail Laporan, Detail Tugas (UC-05, UC-08) | Bilah Atas Kembali → lencana + nomor → judul H2 → Kotak Info → kartu lokasi / linimasa → tombol aksi bila berwenang |
| **Izin** | S3a Izin Kamera dan Lokasi | Bilah Atas → wadah ikon `umpan/info` (kamera + lokasi) → penjelasan → tombol Primer; bila ditolak Kotak Info Peringatan + Primer + Garis |

---

## 9. Penulisan teks (microcopy)

- Gunakan "Anda". Tombol berupa kata kerja: "Kirim Laporan", "Lanjutkan", "Coba Lagi".
- Pesan galat: masalah + cara memperbaiki, mis. "Lokasi tidak ditemukan. Aktifkan GPS lalu tekan Coba Lagi."
- Label status selalu nama lengkap §2.3.
- Format: koordinat enam desimal di formulir (`-0.031200, 110.987600`) dan "Akurasi ±N m"; waktu `17 Nov 2026 · 10.02 WIB`; nomor laporan `LA-xxxx`.
- **Teks yang sudah ditetapkan spec tidak diubah** demi gaya.

---

## 10. Aksesibilitas

| Kode | Aturan | Status |
|---|---|---|
| A-01 | Putih di atas `brand/primer` = 4,34 : 1, sedikit di bawah AA (4,5) untuk teks 14 px. Usulan: latar Primer bara/700 (5,91 : 1). | **Terbuka** |
| A-02 | `teks/redup` = 2,66 : 1. Hanya placeholder dan langkah linimasa yang belum terjadi. | Berlaku |
| A-03 | Target sentuh minimum 48 × 48, jarak antartarget minimal 8. | Berlaku |
| A-04 | Status tidak dibedakan dengan warna saja; lencana selalu berteks. | Berlaku |
| A-05 | Dukung pembesaran teks sistem; hindari tinggi tetap pada kotak berisi teks. | Berlaku |
| A-06 | Label tombol berupa kata kerja; pengecualian label yang ditetapkan spec (Ya/Tidak pada dialog Batal dan Keluar). | Berlaku |
| A-07 | Admin hanya di web. Petugas Instansi dan personel Polsek: layar tugas hanya-baca. | Berlaku |
| A-08 | Kirim ulang draf hanya manual per draf (FR-005a). | Berlaku |
| A-09 | Ikon tanpa teks diberi `aria-label`; animasi pemutar mati bila `prefers-reduced-motion`. | Berlaku |

---

## 11. Implementasi di SvelteKit + Capacitor

- Semua token di `src/app/styles/tokens.css` (satu-satunya berkas berisi nilai mentah), diimpor di `+layout.svelte`. Blok "Design System Mobile · v0.7" di akhir berkas berisi token umpan balik, nonaktif, prioritas, elevasi, dan ukuran komponen.
- Komponen bersama di `src/shared/ui`: `AppBar`, `Button`, `TextField`, `StatusBadge`, `InfoBox`, `Icon`, `LogoSymbol`. Komponen lain dari Figma (Navigasi Bawah, Linimasa, Chip, Toast, Lencana Prioritas, Kerangka) dibuat ketika UC pertama yang memakainya dikerjakan.
- Safe area: padding atas `env(safe-area-inset-top)` + 12; Bilah Atas menempel di atasnya.
- Hanya mode terang.

---

## 12. Celah yang masih terbuka

1. Keputusan kontras tombol Primer (A-01).
2. Layar Detail Laporan, Laporan Saya, Notifikasi, Tugas, dan Detail Tugas baru ada sebagai pola di Figma; layar per UC dibuat saat UC-05 s.d. UC-10.
3. Elemen v0.7 yang menyentuh perilaku dan **belum ada di spec** (perlu `/speckit-clarify` sebelum dibuat): sapaan nama di beranda, lonceng notifikasi di beranda, tombol "Hubungi Call Center 110" di beranda (UC-06), kartu "Laporan Terakhir" di beranda (UC-05).
