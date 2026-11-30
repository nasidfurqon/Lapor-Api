# Research · UC-03 Mengirim laporan karhutla

> Fase 0 `/speckit-plan`. Setiap butir: **Keputusan**, **Alasan**, **Alternatif**. Batasan dari peneliti (pesan `/speckit-plan`) dan `sequence-UC-03.puml` / `class-UC-03.puml` (DRAF, menunggu CDR) menjadi masukan tetap.
> Kode R-xx dipakai di plan.md, data-model.md, dan tasks.md.

## R-01 API plugin kamera (`@capacitor/camera` 8.2)

- **Keputusan:** `DeviceCamera.takePhoto()` memanggil `Camera.takePhoto({ quality: 100, correctOrientation: false, saveToGallery: false, includeMetadata: true })` (API baru sejak 8.1). Berkas asli diambil dari `webPath` lewat `fetch(webPath).then(r => r.blob())`. `takenAt` = `metadata.creationDate` bila ada, selain itu `new Date()` saat promise selesai.
- **Alasan:** `getPhoto` sudah *deprecated* di 8.x. `takePhoto` hanya membuka kamera, tanpa galeri (FR-05). `quality: 100` dan `correctOrientation: false` membuat plugin tidak meng-*encode* ulang, sehingga EXIF asli (termasuk GPS bila kamera merekamnya) tetap utuh untuk R-04. `creationDate` paling dekat dengan "waktu foto diambil" (clarify T-05).
- **Alternatif:** `getPhoto` (usang). `targetWidth`/`targetHeight` di plugin untuk memperkecil foto ditolak, karena perilaku EXIF setelah *resize* native tidak terdokumentasi.

## R-02 Membedakan kamera dibatalkan (2b)

- **Keputusan:** penolakan (`reject`) dari `Camera.takePhoto()` → `takePhoto()` mengembalikan `null` (2b, kembali ke Beranda Warga).
- **Alasan:** plugin menolak dengan pesan pembatalan saat pengguna menutup kamera. Galat kamera lain tidak diatur spec; memperlakukannya seperti pembatalan adalah perilaku teraman tanpa pesan baru (lihat P-5).
- **Alternatif:** mencocokkan teks pesan pembatalan dan menampilkan pesan galat untuk penolakan lain. Ditolak karena menambah pesan di luar spec.

## R-03 Izin kamera dan lokasi (2a, NFR-07)

- **Keputusan:** `DevicePermissions` memakai `Camera.checkPermissions()`/`requestPermissions({ permissions: ['camera'] })` dan `Geolocation.checkPermissions()`/`requestPermissions({ permissions: ['location'] })`. Permintaan dilakukan berurutan: kamera, lalu lokasi. Pemetaan `PermissionState` Capacitor → `PermissionState` aplikasi:

  | Kamera / lokasi (Capacitor) | `checkCameraAndLocation()` | `requestCameraAndLocation()` |
  |---|---|---|
  | keduanya `granted` | `granted` | `granted` |
  | salah satu `denied` | `permanentlyDenied` | `denied` |
  | lainnya (`prompt`, `prompt-with-rationale`) | `prompt` | `denied` |

  Di Android, Capacitor mengembalikan `denied` hanya bila izin pernah diminta dan sistem tidak akan menampilkan dialog lagi ("jangan tanya lagi"), sehingga `denied` saat *check* = ditolak permanen. Lokasi kasar saja (`coarseLocation` tanpa `location`) dianggap belum diizinkan.
- **Alasan:** clarify Q4: diperiksa saat LAPOR, diminta berurutan, salah satu ditolak menghentikan laporan, dan ditolak permanen langsung menampilkan pesan penolakan.
- **Alternatif:** meminta izin lokasi saat layar Isi Laporan terbuka (ditolak di clarify Q4, opsi B).
- **Android:** `AndroidManifest.xml` ditambah `CAMERA`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, dan `<uses-feature android:name="android.hardware.location.gps" android:required="false" />`. Tidak ada `ACCESS_BACKGROUND_LOCATION` (NFR-04).
- **Web (pengembangan):** bila `checkPermissions` tidak didukung peramban, dianggap `granted`. 2a hanya diuji di Android.

## R-04 Memperkecil foto tanpa menghapus EXIF lokasi (NFR-05, T-10)

- **Keputusan:** `PhotoCompressor.compress(photo)` di `shared/lib/photo-compressor.ts`:
  1. Baca `photo.blob` (JPEG asli dari R-01) sebagai *data URL*.
  2. `piexif.load()` mengambil blok EXIF asli. Bila tidak ada atau galat, lanjut tanpa EXIF.
  3. `createImageBitmap(blob, { imageOrientation: 'from-image' })`, lalu gambar ke `canvas` dengan sisi terpanjang **maks. 1600 px** (tidak diperbesar), `canvas.toDataURL('image/jpeg', 0.8)`.
  4. Ubah `0th[Orientation]` menjadi `1` (piksel sudah tegak), hapus `thumbnail` dan `1st`, lalu `piexif.insert(piexif.dump(exif), jpegDataUrl)`. IFD `GPS` disalin utuh.
  5. Kembalikan `Blob` `image/jpeg`.
- **Alasan:** kompresi lewat `canvas` membuang semua metadata, jadi EXIF harus disalin ulang (peringatan peneliti). `piexifjs` murni JS, tanpa dependensi, dan bekerja dengan *data URL* JPEG. 1600 px / 0,8 biasanya menghasilkan ±300–600 KB, cukup untuk jaringan lemah. Angka ini **usulan** untuk T-10 / P-06 dan disepakati dengan tim web (P-3).
- **Alternatif:** (a) kompresi native lewat `targetWidth` plugin: EXIF tidak terjamin (R-01). (b) `browser-image-compression`: lebih berat, dan EXIF tetap harus disalin manual. (c) Menulis koordinat perangkat ke EXIF bila foto tidak punya GPS: ditolak, karena menambah data yang tidak diminta spec dan merusak tujuan API membandingkan EXIF dengan koordinat perangkat.
- **Dependensi baru:** `piexifjs@^1.0.6` dan tipe `@types/piexifjs` (dev). Bukan framework UI.
- **Catatan:** bila aplikasi kamera tidak merekam GPS di EXIF, foto terkirim tanpa EXIF lokasi. Ini perilaku perangkat, bukan penghapusan oleh aplikasi; dicatat untuk tim web (P-4).

## R-05 Geolokasi (langkah 3, 3a, NFR-04)

- **Keputusan:** `LocationProvider.getCurrentLocation(timeoutMs)` memanggil `Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 })` **sekali**. Kegagalan apa pun (batas waktu, layanan lokasi mati, izin dicabut) → `LocationUnavailableError`. Tidak memakai `watchPosition`. Tidak ada izin latar belakang.
- **Alasan:** clarify Q3: 30 detik, layanan mati = 3a, akurasi apa adanya. `maximumAge: 0` mencegah posisi lama dari *cache*.
- **Alternatif:** `watchPosition` untuk akurasi lebih baik. Ditolak karena NFR-04 dan tidak diminta spec.

## R-06 Bentuk balikan `LocationProvider` (konflik lapisan)

- **Keputusan:** `getCurrentLocation()` di `shared/lib` mengembalikan data polos `LocationReading { latitude, longitude, accuracyM }`. `ReportService.locate()` lalu memanggil `new GeoLocation(latitude, longitude, accuracyM)`.
- **Alasan:** `GeoLocation` adalah entity (`entities/report`), dan `shared` tidak boleh mengimpor `entities`. Di sequence saat ini `LOC -> G : new GeoLocation(…)` dikirim dari `LocationProvider`.
- **Dampak ke diagram (P-1):** pesan konstruktor pindah ke `RS -> G : new GeoLocation(…)`; balikan `LOC --> RS : LocationReading`; tambah `interface LocationReading <<utility>>`. Diselaraskan saat CDR.

## R-07 Tipe parameter `PhotoCompressor.compress()` (konflik lapisan)

- **Keputusan:** di kode, `compress(photo: CapturedImage): Promise<Blob>`. `Photo` (entity) memenuhi `CapturedImage` secara struktural (`blob`, `takenAt`), dan `class Photo implements CapturedImage`.
- **Alasan:** `shared/lib` tidak boleh mengimpor `Photo` dari `entities`. Pola sama dengan `CitizenRegistrationData` (UC-01) dan `LoginRequestData` (UC-02).
- **Dampak ke diagram (P-1):** ubah tipe parameter di class diagram menjadi `CapturedImage`, tambah `Photo ..|> CapturedImage`. Nama metode dan pesan sequence tetap.

## R-08 `ReportPages` dan pemanggilan halaman dari control (pola P-1 UC-02)

- **Keputusan:** `features/submit-report/model/report-pages.ts` mendefinisikan `interface ReportPages` dengan field bertipe interface struktural yang berisi metode yang sama dengan class diagram (`PermissionPageView { showExplanation(); showDenied() }`, `PhotoPreviewPageView { show(photo) }`, `ReportFormPageView { open(report); showLocating(); … }`, `ReportResultPageView { open(report) }`, `OutOfAreaPageView { open() }`, `citizenHomePage: PageNavigation`). Instans `reportService` dibuat di `src/app/providers/report.ts` dengan objek dari `#pages/lapor`, `#pages/lapor-hasil`, `#pages/beranda-warga`.
- **Alasan:** `features` tidak boleh mengimpor `pages`. Ini catatan D-10 di design-notes.
- **Alternatif:** *event bus* global. Ditolak karena memutus keterlacakan pesan sequence → metode.

## R-09 Wujud boundary yang dipanggil control (`show*`, `open`)

- **Keputusan:** setiap halaman yang dipanggil control punya **model tampilan** di `pages/<slice>/model/*.svelte.ts`: objek modul (mis. `reportFormPage`) yang berisi metode class diagram dan mengubah keadaan `$state` (rune Svelte 5). Komponen `*.svelte` hanya membaca keadaan itu dan meneruskan tindakan pengguna ke prop callback dari rute. `open(...)` menyimpan data ke keadaan lalu `goto(rute)`.
- **Alasan:** di UC-02, `LoginPage` memanggil `show*` miliknya sendiri dari balikan `login()`. Di UC-03, sequence menunjukkan control yang memanggil halaman (`RS -> RF : showLocating()` dan seterusnya), jadi metode itu harus dapat dipanggil dari luar komponen. Svelte 5 mendukung `$state` di modul `.svelte.ts`.
- **Alternatif:** *store* Svelte 4 (`writable`). Ditolak; proyek memakai runes.

## R-10 Rute dan slice halaman

- **Keputusan** (batasan peneliti):

  | Slice | Kelas | Rute (grup `(warga)`) |
  |---|---|---|
  | `pages/beranda-warga` | `CitizenHomePage` | `/beranda` → `src/app/routes/(warga)/beranda/+page.svelte` |
  | `pages/lapor` | `PermissionPage` | `/lapor/izin` |
  | | `PhotoPreviewPage` | `/lapor/pratinjau` |
  | | `ReportFormPage` + `CancelReportDialog` | `/lapor` |
  | `pages/lapor-hasil` | `ReportSentPage` | `/lapor/terkirim` |
  | | `OutOfAreaPage` | `/lapor/di-luar-wilayah` |
  | | `DuplicateReportPage` | `/lapor/ganda` |

- **Pindah slice (P-2):** `pages/beranda` (UC-02) diganti nama menjadi `pages/beranda-warga`, dan `routes/beranda` dipindah ke `routes/(warga)/beranda`. URL `/beranda` tidak berubah, jadi `navigation.ts` UC-02 tetap. Impor di `app/providers/auth.ts` disesuaikan.
- **Alasan:** grup rute `(warga)` tidak mengubah URL.

## R-11 Tombol kembali dan 4a

- **Keputusan:** `ReportFormPage.svelte` memakai `beforeNavigate`. Bila `navigation.type` adalah `popstate` (tombol kembali Android atau peramban) atau `link`, navigasi dibatalkan dan `cancelReportDialog.open()` dipanggil. Navigasi `goto` dari control (hasil kirim, pembatalan) tidak dicegat. `AppBar` diberi `onBack` yang juga memanggil `cancelReportDialog.open()`.
- **Alasan:** clarify Q2 (4a). Tombol kembali Android di WebView Capacitor memicu `history.back()` → `popstate`.
- **Alternatif:** `@capacitor/app` `backButton`. Ditolak karena tidak mencakup tombol kembali `AppBar`, dan `beforeNavigate` sudah cukup.

## R-12 Layar hasil dan riwayat navigasi

- **Keputusan:** `ReportSentPage.open`, `OutOfAreaPage.open`, dan `DuplicateReportPage.open` memakai `goto(rute, { replaceState: true })`, sehingga tombol kembali dari layar hasil tidak membuka lagi formulir yang sudah terkirim atau dibuang. `Kembali ke Beranda` memakai `CitizenHomePage.open()`.
- **Alasan:** setelah 8a isian dibuang (clarify Q5), dan setelah 9/8b laporan sudah tersimpan. Formulir yang terbuka lagi akan memicu kiriman kedua.
- **Catatan:** perilaku tombol kembali dari layar hasil tidak diatur spec. Dicatat sebagai P-6.

## R-13 Kontrak `POST /reports` (multipart)

- **Keputusan:** `contracts/post-reports.md`. `ApiClient.postReport(data)` mengirim `FormData`: `foto` (`report.jpg`, `image/jpeg`), `lat`, `lng`, `akurasi`, `waktu` (ISO 8601 dengan zona waktu), `keterangan`, `device_report_id`. Pemetaan respons:
  - `201` → `ReportResult(report_no, status, is_duplicate, main_report_no ?? report_no)`; isi tidak lengkap → `ApiError(status)` (8c, respons tak terduga);
  - `422` dengan `code: "out_of_area"` → `OutOfAreaError` (8a);
  - `422` lain dan status lain → `ApiError` (8c);
  - `401` → *handler* UC-02, lalu `ApiError(401)` (\*a);
  - gagal terhubung / batas waktu → `NetworkError` (7a).
- **`client.ts`:** `request()` menerima `FormData`; untuk `FormData`, header `Content-Type` tidak diisi (*boundary* diisi peramban). Token dipasang seperti UC-02.
- **Batas waktu:** 15 detik untuk permintaan JSON (UC-01 R-07) terlalu pendek untuk unggah foto di jaringan lemah. Diusulkan **60 detik** khusus `POST /reports` (`REPORT_UPLOAD_TIMEOUT_MS`). Melewati batas → 7a (aman karena `device_report_id` sama, FR-13).
- **Alasan:** `docs/03-api/kebutuhan-api-mobile.md` butir 3; design D-2, D-3. Nama isian mengikuti gaya `no_hp`/`kata_sandi` UC-02.

## R-14 Mock `POST /reports`

- **Keputusan:** `shared/api/mock/report.ts`. Aturan:
  - lokasi di luar kotak batas Kabupaten Sekadau (perkiraan lat −0,60…0,45, lng 110,55…111,45) → 422 `out_of_area`;
  - ≤ 50 m (Haversine) dari laporan utama mock yang tersimpan di memori → 201 `is_duplicate: true` dengan `main_report_no` dan `status` kejadian itu;
  - `device_report_id` sama dengan kiriman sebelumnya → 201 dengan nomor yang sama, tanpa menyimpan ulang (FR-13, untuk UC-04);
  - kata kunci di awal keterangan untuk uji galat: `#401`, `#422` (validasi), `#500`, `#lambat` (tidak menjawab sampai batas waktu), `#verified` (kejadian baru berstatus `verified`, untuk menguji US4-4 pada kiriman ganda berikutnya);
  - lainnya → 201 laporan baru, nomor `LA-` + 4 digit berurutan, status `received`.
- **Alasan:** BBT US3, US4, US7, US8 perlu kondisi API yang dapat diatur. Kata kunci hanya berlaku di mode `mock`. Kotak batas hanya pendekatan untuk mock; pemeriksaan sebenarnya ada di API (NFR-02).

## R-15 Nomor unik perangkat (T-08, D-9)

- **Keputusan:** `Report(photo)` mengisi `deviceReportId = crypto.randomUUID()`.
- **Alasan:** batasan peneliti (UUID saat laporan dibuat) dan design D-9. `crypto.randomUUID()` tersedia di WebView Android modern dalam konteks aman (Capacitor memakai `https://localhost`).

## R-16 Menghitung keterangan (D-4)

- **Keputusan:** `Report.descriptionLength()` = `Array.from(description).length` (per *code point*), tanpa `trim()`. Batas 300 dibandingkan dengan nilai ini. Isian `<textarea>` tanpa `maxlength`, agar ketikan ke-301 tidak dipotong (clarify Q5).
- **Alasan:** spasi dihitung dan tidak dipangkas (clarify). Emoji dihitung satu. API harus menghitung dengan cara yang sama (butir tim web, P-4).

## R-17 Titik sambung UC-04 (7a)

- **Keputusan:** `SubmitOutcomeKind.offline` dikembalikan `ReportSubmissionService.submit()`. Di `ReportService.submit()`, cabang `offline` memanggil `this.onOffline(report)`: kait opsional `(report: Report) => void` yang belum diisi di UC-03. Sampai UC-04 ada, aplikasi **tidak melakukan apa pun**: Warga tetap di layar Isi Laporan dengan isian utuh dan tanpa pesan.
- **Alasan:** batasan peneliti ("cukup sediakan titik sambung, belum menyimpan draf") dan design D-7. Menampilkan pesan sementara berarti menambah perilaku di luar spec.
- **Dampak ke diagram (P-1):** kait `onOffline` belum ada di class diagram. Usulan: tambah `+ setOfflineHandler(handler: (report: Report) => void): void` pada `ReportService`, dengan pesan baru di sequence UC-04 saat UC-04 dirancang. Untuk UC-03, kait disimpan sebagai field privat `- offlineHandler` tanpa metode publik. Diputuskan saat CDR.
- **BBT:** US7 ditunda ke BBT UC-04 (P-7).

## R-18 Membuka pengaturan izin aplikasi (`DeviceSettings`)

- **Keputusan:** plugin Capacitor lokal kecil `AppSettings` di proyek Android (`android/app/src/main/java/.../AppSettingsPlugin.java`, satu metode `openAppPermissionSettings` yang memulai `Settings.ACTION_APPLICATION_DETAILS_SETTINGS`), didaftarkan di `MainActivity`, lalu dibungkus `DeviceSettings` di `shared/lib/device-settings.ts` lewat `registerPlugin('AppSettings')`. Di web: tanpa tindakan.
- **Alasan:** `@capacitor/camera`/`@capacitor/geolocation` tidak menyediakan cara membuka pengaturan aplikasi. Plugin lokal tidak menambah dependensi pihak ketiga.
- **Alternatif:** `capacitor-native-settings` (pihak ketiga, dukungan Capacitor 8 belum dipastikan). Batasan peneliti hanya menyebut dua plugin, jadi ini temuan **P-8**.

## R-19 Tombol Telepon 110 (D-6)

- **Keputusan:** di `OutOfAreaPage`, tombol Telepon 110 adalah tautan `<a href="tel:110">` bergaya `Button`. Membuka aplikasi telepon dengan nomor 110 (US3-3).
- **Alasan:** FR-014 mewajibkan tombol di layar ini. `tel:` tidak butuh izin `CALL_PHONE` karena hanya membuka pemanggil, sama dengan rencana UC-06 di katalog ("Tautan `tel:110`"). UC-06 nanti dapat memindahkannya ke komponen bersama tanpa mengubah perilaku.

## R-20 Label status

- **Keputusan:** `IncidentStatus` (enum) di `shared/api/types.ts`. Label Indonesia dan warna dari `docs/design.md` §2.3 lewat komponen baru `shared/ui/StatusBadge` (design.md §11: "buat satu komponen `StatusBadge.svelte`"). Token `--st-*` sudah ada di `tokens.css`; bila belum, ditambahkan dari design.md §11.
- **Alasan:** S5 dan S5c menampilkan status; design.md melarang menulis label status di banyak tempat.

## R-21 Privasi

- **Keputusan:** tanpa `console.*` di `shared/lib` (kamera, lokasi, kompresi), `shared/api`, `features/submit-report`, `entities/report`, `pages/lapor*`. Koordinat dan foto tidak disimpan di luar memori. `Report` hanya ada di memori `ReportService` (draf disk milik UC-04).
- **Alasan:** constitution VI, NFR-04.
