# Research · UC-09 Memperbarui status penanganan

> Fase 0 `/speckit-plan` (2026-12-02). Tidak ada `NEEDS CLARIFICATION` dari spec; butir di bawah adalah keputusan teknis dari `design-notes.md` §5 (P-1 – P-4) dan batasan peneliti pada perintah plan.

## R-01 · Balikan `PATCH /incidents/{id}/status` (design D-5, P-1)

- **Decision:** balikan 200 berbentuk sama dengan `GET /incidents/{id}` (`contracts/patch-incident-status.md`), diurai oleh fungsi modul yang sama dengan `getIncidentDetail()` menjadi `IncidentDetailData`. Mock mengikuti bentuk ini.
- **Rationale:** sequence `API --> IDS : IncidentDetailData` → `Incident.fromDetail()` → `presentDetail()` memperbarui lencana, linimasa, dan tombol dalam satu jawaban (FR-005) tanpa permintaan kedua yang bisa gagal sesudah status tersimpan (keadaan yang tidak diatur spec).
- **Alternatives considered:** (a) PATCH → 204, lalu `getIncidentDetail()` — menambah keadaan "tersimpan tetapi gagal dimuat" di luar spec; (b) menyusun `Incident` dari detail lama + status baru — bergantung pada entri riwayat dari balikan yang belum disepakati. **Diteruskan ke tim web**; bila kontrak final berbeda, sequence direvisi sebelum CDR.

## R-02 · Letak kode dalam FSD (batasan peneliti; design D-1, D-4)

- **Decision:**
  - `features/update-incident-status` (baru) berisi bagian tindakan pengguna yang dapat dirangkai: `StatusChangeDialog` (model `open/close` + UI), komponen tombol `StatusActionButton`, dan teks UC-09 (`config/messages.ts`).
  - Orkestrasi tetap di `IncidentDetailService` (`pages/kejadian-detail/model`), sesuai class-UC-09 (D-1); keadaan tampilan baru di `incidentDetailPage` (`pages/kejadian-detail/model`).
  - `Incident.nextOfficerStatus()` di `entities/incident`; `ApiClient.patchIncidentStatus()` di `shared/api/client.ts`; mock di `shared/api/mock/assignments.ts`.
  - Instans dirangkai di `app/providers/assignment.ts` (konstruktor `IncidentDetailService` menerima `statusChangeDialog`).
- **Rationale:** `pages/kejadian-detail` mengimpor `features/update-incident-status` (ke bawah). Dialog tidak mengimpor layanan halaman: Ya memanggil `onConfirm` yang diberikan halaman (pola `LogoutDialog` UC-04), sehingga pesan `SCD -> IDS : confirmStatusChange()` terwujud tanpa impor ke atas.
- **Alternatives considered:** memindahkan logika ke model fitur (mis. `UpdateIncidentStatusService`) — menambah kelas yang tidak ada di class-UC-09 dan memecah `incident` yang sudah dipegang `IncidentDetailService`.

## R-03 · Jalur tombol → layanan (pesan `ID -> IDS : requestStatusChange()`)

- **Decision:** `IncidentDetailPage.svelte` menerima prop baru `onRequestStatusChange` dan `onConfirmStatusChange`; rute `/tugas/kejadian` mengisinya dengan `incidentDetailService.requestStatusChange()` / `confirmStatusChange()` (pola `onOpenMap`). Halaman merender `StatusActionButton` dan `StatusChangeDialog` sendiri. Slot `statusActions` UC-08 (R-09 UC-08) **dihapus** karena tidak lagi diperlukan.
- **Rationale:** rute tetap hanya merangkai; tombol hanya dirender bila `incidentDetailView.statusAction` tidak `null` (diisi `showStatusAction()` dari `presentDetail()`), sehingga P2i/P2t tidak pernah menampilkannya (FR-002, FR-24).
- **Alternatives considered:** mengisi slot `statusActions` dari rute — rute akan memegang logika tampil/tidaknya tombol.

## R-04 · Aturan tampil tombol (batasan peneliti: peran + ditugaskan + status)

- **Decision:** `presentDetail(incident)`: `showDetail()` → `session.currentRole()`; bila `policeOfficer` → `incident.nextOfficerStatus()` → `showStatusAction(next)`. "Ditugaskan" = API hanya mengirim detail kejadian kepada Petugas Polres yang ditugaskan (UC-08 NFR-02); penugasan yang dicabut ditangani 403 (design D-7).
- **Rationale:** aplikasi tidak menduplikasi validasi transisi atau kewenangan (constitution: logika status di API); `nextOfficerStatus()` hanya memetakan tampilan BR-05 (`assigned → in_progress`, `in_progress → resolved`, lainnya `null`).
- **Alternatives considered:** menambah penanda `assignedToMe` di `IncidentDetailData` — belum ada di kontrak; dicatat sebagai butir tim web bila P-09 (beberapa Petugas Polres) diputuskan lain.

## R-05 · Ketukan ganda (FR-008a, US6-6; design D-8)

- **Decision:** atribut privat `submitting` di `IncidentDetailService` (`confirmStatusChange()` keluar bila `true`; direset di `finally`) + `Button loading` (pemutar, sentuhan nonaktif) lewat `incidentDetailView.submitting` yang diisi `showSubmitting()` dan dikosongkan setiap metode hasil.
- **Rationale:** dua lapis; komponen `Button` sudah punya keadaan Memuat (design.md §7.2).

## R-06 · Pemetaan galat (design D-9; constitution tabel kode HTTP)

- **Decision:** `ApiError(409)` → `reloadDetail()`; `ApiError(403)` → `showNotAuthorized()`; `ApiError(401)` → keluar tanpa pesan (handler UC-02 sudah membuka layar Masuk); `NetworkError`, `OutOfAreaError` tak mungkin di sini, dan `ApiError` lain (404, 422, 5xx, respons tak terduga) → `showSendFailed()`.
- **Rationale:** constitution meminta 403 "sembunyikan tindakan", 409 "muat status terbaru", 422 "tampilkan galat" — `showSendFailed()` adalah Kotak Info Galat dan status tetap (clarify T-06). 422 untuk PATCH masih ditanyakan ke tim web (design P-2).

## R-07 · `reloadDetail()` pada 409 (design D-10)

- **Decision:** `getIncidentDetail()` tanpa `showLoading()`; berhasil → `Incident.fromDetail()` → `presentDetail()` → `showStatusChanged()`; 401 → keluar; galat lain → `showLoadFailed()` (4d UC-08; Coba Lagi → `openDetail()`).
- **Rationale:** detail lama tetap tampil sampai diganti; peringatan dipasang sesudah detail baru agar tidak terhapus.

## R-08 · Mock API (batasan peneliti; design P-4)

- **Decision:** `mockPatchIncidentStatus(id, body, token, signal)` di `shared/api/mock/assignments.ts`, dirutekan di `mock/index.ts` sebelum rute `GET /incidents/`. Status hasil disimpan di peta memori `statusOverride` sehingga `GET /assignments` dan `GET /incidents/{id}` ikut berubah (riwayat ditambah entri baru). Skenario lewat `localStorage["mock-ubah-status"]`: `normal` (bawaan) | `409` | `409-gagal` | `403` | `gagal` (500) | `batas-waktu` (tidak menjawab sampai batas waktu klien) | `lambat` (5 detik lalu 200) | `401`. Mock memvalidasi seperti API: hanya Petugas Polres, transisi `assigned → in_progress` / `in_progress → resolved`, selain itu 409.
- **Rationale:** semua skenario BBT US1–US7 dapat dipicu di peramban dan perangkat; pola skenario `localStorage["mock-tugas"]` UC-08. Data hanya di memori, tanpa log (NFR, constitution VI).

## Verifikasi perangkat

Tidak ada plugin baru; tidak perlu verifikasi perangkat sebelum implementasi. Dialog dan Kotak Info diuji di BBT.
