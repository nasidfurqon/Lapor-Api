# Quickstart · UC-11 Keluar dari aplikasi

1. `bun install` (sekali), lalu `bun run dev` dalam mode mock, atau `bun run build && bunx cap sync android` untuk APK.
2. Masuk dengan akun mock:
   - Warga `081200000101`, Petugas Polres `081200000102`, Petugas Instansi `081200000103`, personel Polsek `081200000104`.
3. Ketuk tab **Akun**: periksa nama, nomor HP, peran, dan alamat (Warga) atau instansi/Polsek (Petugas Instansi).
4. Tekan **Keluar** → dialog "Keluar dari akun?" → **Tidak**: tetap di halaman Akun.
5. Tekan **Keluar** → **Ya**: layar Masuk tanpa pesan. Tutup dan buka lagi aplikasi: layar Masuk.
6. Mode pesawat → buka tab Akun: "Profil tidak dapat dimuat. Periksa jaringan lalu tekan Coba Lagi." + Coba Lagi; Keluar tetap berfungsi.
7. Warga dengan draf: keluar lalu masuk lagi dengan akun yang sama → draf masih ada.
8. Beranda Warga tidak punya tombol Keluar.
9. Sesi berakhir: atur mock agar `GET /api/auth/me` menjawab 401 → layar Masuk dengan "Sesi Anda telah berakhir. Silakan masuk kembali."
