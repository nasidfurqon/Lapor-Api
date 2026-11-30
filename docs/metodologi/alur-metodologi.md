# Catatan Alur Metodologi Penelitian Lapor Api
## Integrasi ICONIX Process dan Spec-Driven Development (SDD)

> Catatan ini menguraikan alur metodologi yang disepakati per 24 November 2026 dan telah diterapkan pada naskah Revisi27 (converge, pengecekan diagram setelah design, pengujian per *use case* oleh peneliti, dan pengujian aplikasi utuh bersama calon pengguna). Diagram sumber: `Diagram_Bab_III_Lapor_Api_v5.drawio`. Alur mengikuti urutan ICONIX Process menurut Rosenberg dan Stephens (2007) dan dijalankan dengan GitHub Spec Kit serta agen AI Claude Code.
>
> **Belum ditetapkan:** peserta *Requirements Review* dan media pelaksanaannya. Dalam catatan ini, sementara ditulis sebagai "perwakilan Polres Sekadau".

---

## 1. Gambaran Umum

Penelitian ini membangun aplikasi *mobile* Lapor Api melalui empat tahap ICONIX Process: *Requirements*, *Analysis/Preliminary Design*, *Detailed Design*, dan *Implementation*. Setiap tahap diakhiri dengan *milestone* yang berfungsi sebagai titik pemeriksaan. Perintah GitHub Spec Kit digunakan sebagai alat untuk menghasilkan dan memelihara artefak pada setiap tahap, sehingga spesifikasi tetap menjadi acuan utama sejak perancangan sampai pengujian.

Alur ini berpegang pada enam prinsip:

1. **Satu *use case*, satu spesifikasi.** Setiap *use case* dituangkan ke dalam satu berkas spec.md berkode tetap. Berkas ini menjadi acuan tunggal (*single source of truth*) bagi analisis, perancangan, kode, dan kasus uji *use case* tersebut.
2. **Artefak bersama disusun sekali.** Katalog kebutuhan, *domain model*, daftar *use case*, aturan bisnis umum, prinsip proyek, dan pedoman agen dipakai bersama oleh seluruh *use case*.
3. **Pengguna terlibat sebelum spesifikasi diformat.** *Requirements Review* dilakukan bersama perwakilan Polres Sekadau terhadap materi yang mudah dipahami pengguna, sebelum perintah */speckit.specify* dijalankan.
4. **Perintah Spec Kit disesuaikan untuk ICONIX.** Perintah */speckit.specify* dan */speckit.clarify* dimodifikasi oleh peneliti agar sekaligus menghasilkan dan memperbarui *robustness diagram*. Selain itu, peneliti membuat satu *skill* proyek, */speckit.design*, untuk perancangan rinci.
5. **Temuan pada spesifikasi diperbaiki dengan */speckit.clarify*.** Spesifikasi tidak disusun ulang dengan */speckit.specify*. Perintah */speckit.specify* hanya dijalankan lagi untuk *use case* baru.
6. ***Spec-anchored loop*.** Setiap perubahan atau kerancuan perilaku selalu diperbaiki mulai dari spec.md, lalu diturunkan ke artefak di bawahnya.

---

## 2. Penyesuaian Perintah Spec Kit

GitHub Spec Kit bersifat *open-source* (lisensi MIT), dan perintah-perintahnya dipasang ke dalam proyek sebagai berkas instruksi berformat Markdown yang dibaca oleh agen AI. Karena itu, peneliti dapat menambahkan instruksi pada berkas perintah tanpa mengubah program Spec Kit. Penyesuaian dalam penelitian ini adalah sebagai berikut.

| Perintah | Jenis | Fungsi dalam penelitian |
|---|---|---|
| */speckit.constitution* | Bawaan | Menetapkan prinsip proyek (sekali di awal) |
| */speckit.specify* | **Bawaan yang dimodifikasi** | Memformat teks *use case* yang telah disetujui menjadi spec.md, **lalu langsung menghasilkan *robustness diagram*** (robustness.puml) dan catatan robustness (robustness-notes.md) |
| */speckit.clarify* | **Bawaan yang dimodifikasi** | Memperjelas bagian spec.md yang rancu atau berubah, **lalu memperbarui *robustness diagram* dan catatannya** agar tetap selaras dengan spec.md |
| */speckit.design* | ***Skill* proyek buatan peneliti** | Menghasilkan *sequence diagram* dan *class diagram* rinci dari spec.md dan *robustness diagram* yang lolos PDR |
| */speckit.plan* | Bawaan | Menyusun plan.md dari teknologi dan diagram rinci sebagai batasan teknis |
| */speckit.tasks* | Bawaan | Memecah plan.md menjadi tasks.md |
| */speckit.implement* | Bawaan | Menulis kode berdasarkan tasks.md |
| */speckit.converge* | Bawaan | Setelah implement, mengecek kesesuaian kode dengan spec.md, plan.md, dan tasks.md; bagian yang belum sesuai dicatat di tasks.md untuk dikerjakan ulang dengan implement, lalu dicek ulang hingga sesuai |

### 2.1 Instruksi tambahan pada */speckit.specify*

Setelah spec.md selesai ditulis, agen diminta melakukan hal berikut:

1. Membuat berkas robustness.puml di folder fitur yang sama dengan spec.md, menggunakan notasi PlantUML (*actor*, *boundary*, *control*, *entity*).
2. Memetakan setiap langkah alur utama dan alur alternatif pada spec.md ke objek dan hubungannya, mengikuti aturan Rosenberg: *actor* hanya terhubung ke *boundary*, *boundary* ke *control*, dan *control* ke *entity* atau *control* lain.
3. Mengambil *entity* dari *domain model*. Objek baru yang belum ada tidak ditambahkan diam-diam, tetapi dituliskan sebagai **usulan objek baru** di robustness-notes.md untuk diputuskan peneliti (*object discovery*).
4. Tidak menebak langkah yang rancu. Langkah yang tidak dapat dipetakan dicatat sebagai **temuan** di robustness-notes.md agar diperjelas melalui */speckit.clarify*.

### 2.2 Instruksi tambahan pada */speckit.clarify*

Setelah jawaban peneliti dituliskan ke spec.md, agen diminta melakukan hal berikut:

1. Memperbarui robustness.puml agar sesuai dengan spec.md terbaru.
2. Memperbarui robustness-notes.md, yaitu menghapus temuan yang sudah terjawab dan menambahkan usulan objek baru bila ada.
3. Tidak mengubah robustness.puml yang sudah berstatus tetap (lolos PDR) tanpa menandai perubahan tersebut untuk ditinjau ulang oleh peneliti.

### 2.3 Pengelolaan modifikasi

- Berkas perintah yang dimodifikasi disimpan di repositori, dan versi Spec Kit yang digunakan dicatat. Tujuannya agar modifikasi tidak hilang ketika Spec Kit diperbarui, sekaligus menjadi bukti pelaksanaan yang dapat dilampirkan.
- *Robustness diagram* disimpan sebagai berkas tersendiri, bukan di dalam spec.md. Dengan begitu, spec.md tetap berisi kebutuhan, dan *robustness diagram* dapat dikunci sebagai artefak rancangan pada PDR.
- Penyesuaian ini tidak mengubah urutan ICONIX. Spec.md dan *robustness diagram* baru dihasilkan setelah teks *use case* disetujui pada *Requirements Review* (*milestone* pertama).

---

## 3. Uraian Setiap Tahap

### 3.1 Tahap Requirements (*pre-specify*)

Tahap ini menyiapkan seluruh bahan sebelum spesifikasi terstruktur dibuat. Kegiatannya dikerjakan oleh peneliti sebagai perancang spesifikasi (*spec architect*). Kegiatan diawali dengan wawancara bersama Kapolres Sekadau melalui panggilan WhatsApp untuk memahami proses penanganan karhutla yang berjalan saat ini dan kebutuhan aplikasi. Hasil wawancara dimodelkan dalam BPMN *as-is* (proses saat ini) dan BPMN *to-be* (proses dengan aplikasi). Peneliti juga menelaah kontrak API dari tim web sebagai acuan integrasi.

Dari hasil tersebut, peneliti menyusun:

- katalog kebutuhan fungsional (FR) dan nonfungsional (NFR) berkode tetap;
- *domain model* awal yang menyamakan arti konsep seperti Laporan, Kejadian, Pengguna, Disposisi, dan Riwayat Status;
- GUI *storyboard* yang menggambarkan tampilan dan alur penggunaan aplikasi;
- daftar *use case* beserta *use case diagram* makro;
- **draf teks *use case*** untuk setiap *use case*, berupa alur *sunny-day* (alur utama) dan alur *rainy-day* (alur alternatif dan kondisi gagal), ditulis dalam bahasa sehari-hari.

Pada tahap yang sama, peneliti menyiapkan alat bantu SDD:

- menyiapkan proyek Spec Kit;
- menetapkan prinsip proyek melalui */speckit.constitution*;
- menyusun pedoman agen dalam berkas CLAUDE.md;
- memodifikasi berkas perintah */speckit.specify* dan */speckit.clarify* (lihat Bagian 2);
- membuat *skill* proyek */speckit.design*.

**Keluaran:** BPMN *as-is* dan *to-be*, katalog FR/NFR, *domain model* awal, GUI *storyboard*, daftar dan diagram *use case*, draf teks *use case*, serta proyek Spec Kit yang sudah dilengkapi *constitution*, CLAUDE.md, perintah yang dimodifikasi, dan *skill* */speckit.design*.

### 3.2 Milestone 1 — Requirements Review

*Requirements Review* memastikan bahwa kebutuhan yang dirumuskan peneliti sesuai dengan harapan pengguna sebelum masuk ke perancangan. Sesuai Rosenberg dan Stephens (2007), peninjauan ini dilakukan secara kolaboratif bersama pihak pengguna, yaitu perwakilan Polres Sekadau. Materi yang ditinjau adalah draf teks *use case*, *domain model* awal, dan GUI *storyboard*, yang disajikan dalam bentuk yang mudah dipahami, bukan berkas spec.md yang bersifat teknis.

Hal yang diperiksa:

- setiap kebutuhan fungsional sudah terpenuhi oleh minimal satu *use case*;
- istilah pada teks *use case* sesuai dengan *domain model*;
- alur utama dan alur alternatif lengkap serta sesuai dengan *storyboard*;
- perilaku yang digambarkan sesuai dengan proses yang diharapkan pengguna.

Jika belum lolos, peneliti memperbaiki draf teks *use case* atau artefak kebutuhan yang terkait, lalu peninjauan diulang. *Use case* dapat ditinjau per kelompok, tepat sebelum dirancang. Hasil peninjauan dicatat sebagai bukti persetujuan, misalnya notulen atau catatan panggilan beserta daftar perbaikannya.

**Keluaran:** draf teks *use case* dan artefak kebutuhan yang telah disetujui, serta catatan *milestone* pertama.

### 3.3 Tahap Analysis/Preliminary Design (per *use case*)

Tahap ini mengubah teks *use case* yang telah disetujui menjadi spesifikasi terstruktur dan rancangan objek awal, dan dijalankan untuk setiap *use case*.

**Menghasilkan spec.md dan *robustness diagram*.** Agen AI menjalankan */speckit.specify* yang telah dimodifikasi. Perintah ini terlebih dahulu memformat teks *use case* yang disetujui menjadi berkas spec.md. Isinya meliputi kode *use case*, tujuan, aktor, pemicu, prasyarat, alur utama, alur alternatif, pascakondisi, aturan bisnis, rujukan kebutuhan, dan kriteria penerimaan. Pada perintah yang sama, agen langsung menghasilkan *robustness diagram* (robustness.puml) yang memuat objek *boundary* (titik interaksi), *control* (pengatur perilaku), dan *entity* (data domain), beserta robustness-notes.md yang berisi usulan objek baru dan temuan kerancuan.

**Memeriksa kesetiaan spesifikasi.** Peneliti memeriksa apakah spec.md setia pada teks yang telah disetujui pada *milestone* pertama, yaitu memastikan agen tidak menambah atau mengubah perilaku.

***Object discovery* dan perbaikan.** Usulan objek baru di robustness-notes.md dinilai bersama oleh peneliti dan agen melalui *object discovery*. Objek yang disetujui ditambahkan ke *domain model* sehingga menghasilkan *updated domain model*. Jika ada temuan kerancuan, atau ada langkah *use case* yang belum menjelaskan respons sistem, spec.md diperjelas melalui */speckit.clarify* yang telah dimodifikasi. Perintah ini sekaligus memperbarui *robustness diagram* dan catatannya, sehingga spec.md dan *robustness diagram* selalu selaras.

**Keluaran:** spec.md, *robustness diagram*, catatan robustness, dan *updated domain model*.

### 3.4 Milestone 2 — Preliminary Design Review (PDR)

PDR berfungsi sebagai pintu pengunci antara analisis dan perancangan rinci. Peneliti memeriksa:

- kesesuaian teks spec.md dengan *robustness diagram*;
- kelengkapan objek pada alur utama dan alternatif;
- konsistensi nama objek dengan *updated domain model*;
- tidak ada lagi temuan yang belum terjawab di robustness-notes.md.

*Robustness diagram* dan *updated domain model* yang lolos dinyatakan tetap (*fixed*), dan hanya dapat berubah melalui pembaruan spec.md. Ada dua kemungkinan penyebab tidak lolos:

- **Diagram belum sesuai** (misalnya salah notasi atau pemetaan objek) sementara spec.md sudah benar. Dalam hal ini, peneliti dan agen memperbaiki *robustness diagram* secara langsung berdasarkan catatan PDR, **tanpa** menjalankan ulang */speckit.specify* maupun */speckit.clarify*, lalu PDR diulang.
- **spec.md belum jelas.** Dalam hal ini, spec.md diperjelas melalui */speckit.clarify*, yang sekaligus memperbarui *robustness diagram*.

**Keluaran:** *robustness diagram* dan *updated domain model* berstatus tetap, serta catatan *milestone* kedua.

### 3.5 Tahap Detailed Design

Tahap ini terdiri atas dua sub-aktivitas yang dijalankan berurutan.

**Generasi diagram rinci.** Peneliti menjalankan *skill* proyek */speckit.design*. Agen AI membaca spec.md dan *robustness diagram* yang telah dikunci, lalu menghasilkan dua diagram. Yang pertama adalah *sequence diagram*, yang menggambarkan alur pesan antarobjek untuk setiap skenario. Yang kedua adalah *class diagram* rinci, yang memuat atribut, tipe data, dan metode. Metode pada *class diagram* diturunkan dari pesan pada *sequence diagram*, sehingga setiap perilaku memiliki kelas yang bertanggung jawab atasnya (*behavior allocation*). 

**Pengecekan diagram rinci.** Sebelum rencana teknis disusun, peneliti mengecek bahwa setiap langkah alur utama dan alternatif pada spec.md tergambar di *sequence diagram*, objeknya sesuai *robustness diagram* yang dikunci pada PDR, setiap metode *class diagram* berasal dari pesan *sequence diagram*, dan tidak ada perilaku di luar spec.md. Jika diagram belum sesuai, diagram diperbaiki atau */speckit.design* dijalankan ulang. Jika penyebabnya spec.md yang belum jelas, spesifikasi diperjelas melalui */speckit.clarify* (robustness ikut diperbarui untuk ditinjau ulang), lalu design dijalankan ulang.

**Penyusunan rencana teknis.** Peneliti menentukan teknologi yang digunakan, yaitu SvelteKit, Capacitor, dan REST API. Agen AI kemudian menjalankan */speckit.plan* dengan masukan teknologi tersebut, disertai *sequence diagram* dan *class diagram* sebagai batasan teknis (*input constraints*), untuk menghasilkan rencana teknis dalam berkas plan.md.

**Keluaran:** *sequence diagram*, *class diagram* rinci, dan plan.md.

### 3.6 Milestone 3 — Critical Design Review (CDR)

CDR memastikan rancangan rinci dan rencana teknis sudah selaras sebelum diuraikan menjadi tugas koding. Karena kesesuaian diagram dengan spec.md sudah dicek setelah design, CDR berfokus pada pemeriksaan silang antarartefak (*cross-artifact checking*):

- setiap alur pesan pada *sequence diagram* dan setiap metode pada *class diagram* tercermin dalam plan.md;
- rencana teknis tidak menambah fungsi di luar spec.md.

Jika plan.md belum selaras dengan diagram, rencana teknis diperbaiki melalui */speckit.plan*. Jika ditemukan perilaku yang belum tertulis di spec.md, spesifikasi diperjelas melalui */speckit.clarify*, yang sekaligus memperbarui *robustness diagram* dengan penandaan untuk ditinjau ulang. Setelah itu, */speckit.design*, pengecekan diagram, dan */speckit.plan* dijalankan kembali sebelum CDR diulang.

**Keluaran:** rancangan dan plan.md yang telah disetujui, serta catatan *milestone* ketiga.

### 3.7 Tahap Implementation

Rencana teknis yang lolos CDR diuraikan menjadi daftar tugas oleh agen AI melalui */speckit.tasks*. Hasilnya adalah berkas tasks.md yang tersusun menurut ketergantungan antarkomponen. Tugas-tugas tersebut dikerjakan oleh agen AI melalui */speckit.implement* untuk menghasilkan kode SvelteKit.

**Pengecekan kesesuaian kode.** Setelah implement selesai, agen AI menjalankan */speckit.converge* untuk mengecek apakah kode sudah sesuai dengan spec.md, plan.md, dan tasks.md. Converge tidak memperbaiki kode sendiri; bagian yang belum sesuai dicatat di tasks.md, lalu dikerjakan ulang dengan */speckit.implement* dan dicek kembali sampai kode dinyatakan sesuai. Setelah itu, peneliti membungkus aplikasi menjadi APK Android menggunakan Capacitor yang terhubung dengan layanan REST API milik tim web.

**Keluaran:** tasks.md, kode program, APK Android, dan riwayat perubahan.

### 3.8 Pengujian Fungsional per *Use Case* (*Black Box Testing*)

Pengujian dijalankan untuk setiap *use case* segera setelah implementasinya lolos *converge*, masih di dalam siklus *use case*, bukan sekali di akhir pengembangan. Pengujian per *use case* ini dilakukan **oleh peneliti** menggunakan *Black Box Testing* dengan data simulasi. Kasus uji diturunkan dari kriteria penerimaan pada spec.md *use case* yang sedang diuji. Teknik yang digunakan:

- *equivalence partitioning* untuk validasi masukan;
- *boundary value analysis* untuk batas 50 meter;
- *decision table testing* untuk gabungan jarak dan keterbukaan tiket;
- *state transition testing* untuk perubahan status dan kewenangan pengguna.

Kasus uji yang gagal ditangani melalui *spec-anchored loop* dan diuji ulang. Setelah *use case* lolos, pengembangan berlanjut ke *use case* berikutnya.

**Keluaran:** catatan dan hasil pengujian per *use case*.

### 3.8a Pengujian Aplikasi Utuh bersama Calon Pengguna

Setelah seluruh *use case* selesai, aplikasi diuji secara utuh menggunakan *Black Box Testing* oleh **peneliti bersama calon pengguna** yang mewakili masyarakat dan petugas lapangan. Calon pengguna menjalankan skenario sesuai perannya. Temuan ditangani melalui *spec-anchored loop*; *use case* yang terdampak diuji ulang oleh peneliti, lalu pengujian aplikasi utuh diulang.

**Keluaran:** catatan dan hasil pengujian aplikasi utuh.

### 3.9 Analisis Hasil dan Penarikan Kesimpulan

Hasil penelitian dianalisis mengikuti tiga rumusan masalah:

- RM1: penerapan integrasi ICONIX–SDD pada setiap *use case*, dibuktikan melalui spec.md, diagram, plan.md, berkas perintah yang dimodifikasi, dan catatan ketiga *milestone*;
- RM2: fungsi aplikasi yang berhasil diwujudkan beserta integrasinya dengan layanan API;
- RM3: kesesuaian fungsi berdasarkan hasil *Black Box Testing*.

Kesimpulan hanya didasarkan pada bukti yang benar-benar diperoleh selama pelaksanaan.

---

## 4. Spec-Anchored Loop

*Spec-anchored loop* adalah mekanisme untuk menjaga keselarasan antara spesifikasi dan kode, yang berlaku sejak tahap analisis sampai pengujian. Setiap kali ditemukan kerancuan, perilaku yang belum tertulis, atau perubahan aturan bisnis, perbaikan selalu diawali dengan memperbarui spec.md melalui */speckit.clarify*. Perintah ini sekaligus memperbarui *robustness diagram* dan catatannya. Perubahan kemudian diturunkan secara berurutan ke *updated domain model*, *sequence diagram* dan *class diagram* (melalui */speckit.design*), plan.md (melalui */speckit.plan*), lalu kode.

Untuk menentukan apakah suatu perubahan perlu memperbarui spesifikasi, peneliti mengajukan satu pertanyaan: **apakah perubahan ini mengubah kriteria penerimaan atau hasil yang diharapkan pada kasus uji?**

- Jika **ya**, spec.md diperbarui terlebih dahulu melalui */speckit.clarify*.
- Jika **tidak**, misalnya perbaikan *bug* yang membuat kode kembali sesuai spesifikasi, cukup kode yang diperbaiki.

Perubahan perilaku yang dirasakan langsung oleh pengguna, misalnya aturan status atau alur darurat, dikonfirmasi ulang secara singkat kepada perwakilan Polres Sekadau. Perubahan yang hanya memperjelas detail teknis cukup diputuskan oleh peneliti.

---

## 5. Ringkasan Alur

| Tahap / Milestone | Pelaku utama | Perintah | Keluaran |
|---|---|---|---|
| Requirements (*pre-specify*) | Peneliti | */speckit.constitution*; modifikasi *specify* dan *clarify*; pembuatan *skill* */speckit.design* | BPMN, katalog FR/NFR, *domain model* awal, *storyboard*, daftar dan diagram *use case*, draf teks *use case*, CLAUDE.md |
| **Milestone 1 — Requirements Review** | Peneliti bersama perwakilan Polres Sekadau | — | Teks *use case* dan artefak kebutuhan yang disetujui |
| Analysis/Preliminary Design | Agen AI; peneliti dan agen (*object discovery*) | */speckit.specify* (dimodifikasi), */speckit.clarify* (dimodifikasi) | spec.md, *robustness diagram*, catatan robustness, *updated domain model* |
| **Milestone 2 — PDR** | Peneliti | — | *Robustness diagram* dan *updated domain model* berstatus tetap |
| Detailed Design | Agen AI; peneliti (pengecekan diagram dan penentuan teknologi) | */speckit.design*, */speckit.plan* | *Sequence diagram*, *class diagram* rinci, plan.md |
| **Milestone 3 — CDR** | Peneliti | */speckit.clarify* bila ada perilaku yang belum tertulis | Rancangan dan plan.md yang selaras |
| Implementation | Agen AI; peneliti (pembuatan APK) | */speckit.tasks*, */speckit.implement*, */speckit.converge* | tasks.md, kode, APK Android |
| Pengujian fungsional per *use case* | Peneliti | — | Hasil *Black Box Testing* *use case* tersebut |
| Pengujian aplikasi utuh (setelah semua *use case* selesai) | Peneliti dan calon pengguna | — | Hasil *Black Box Testing* aplikasi utuh |
| Analisis hasil | Peneliti | — | Jawaban RM 1–3 |

**Ringkasan perintah:**

- Bawaan Spec Kit: */speckit.constitution*, */speckit.plan*, */speckit.tasks*, */speckit.implement*, */speckit.converge*.
- Bawaan yang dimodifikasi peneliti: */speckit.specify* dan */speckit.clarify*, agar sekaligus menghasilkan dan memperbarui *robustness diagram*.
- *Skill* proyek buatan peneliti: */speckit.design*.

---

## 6. Hal yang Perlu Dipastikan

1. **Peserta dan media *Requirements Review*:** siapa saja perwakilan Polres Sekadau yang terlibat (misalnya Kapolres atau personel yang ditunjuk, serta perwakilan petugas lapangan), apakah tim web ikut serta, dan melalui media apa (misalnya panggilan WhatsApp).
2. **Lokasi berkas perintah Spec Kit:** setelah menjalankan `specify init`, periksa di mana berkas perintah *specify* dan *clarify* terpasang (biasanya di folder `.claude/`), lalu tambahkan instruksi dari Bagian 2.1 dan 2.2.
3. **Versi dan bentuk perintah:** gunakan bentuk perintah (titik atau tanda hubung) yang benar-benar muncul pada versi Spec Kit yang dipasang, lalu catat versinya.
4. **Bukti pelaksanaan:** berkas perintah yang dimodifikasi dan berkas SKILL.md */speckit.design* disimpan di repositori dan dapat dilampirkan pada skripsi.
5. **Dampak ke naskah:**
   - Bab II 2.2.6.4 perlu menyebut bahwa perintah Spec Kit berupa berkas instruksi yang dapat disesuaikan.
   - Bab II 2.2.5.2 perlu menyebut peserta *Requirements Review*.
   - Bab III 3.2.2–3.3.8 dan Tabel 3.3 perlu disesuaikan dengan alur ini.
