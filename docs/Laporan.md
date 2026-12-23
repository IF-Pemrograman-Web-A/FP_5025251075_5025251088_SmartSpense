# LAPORAN PROYEK AKHIR

## SMARTSPENSE: APLIKASI WEB PENCATATAN DAN PENGELOLAAN KEUANGAN PRIBADI (FINANCIAL TRACKER)

**Mata Kuliah:** EF234301 — Pemrograman Web (Kelas A)  
**Topik:** T3 — Financial Tracker  
**Dosen Pengampu:**

- Moch. Nafkhan Alzamzami, S.T., M.T.
- Muhammad 'Arif Faizin, S.Kom., M.Kom.

**Disusun Oleh:**

1. Muhammad Naufal Syahputra — NRP 5025251075
2. I Komang Bagus Alvero Wisnawa — NRP 5025251088

**Departemen Teknik Informatika**  
**Fakultas Teknologi Elektro dan Informatika Cerdas**  
**Institut Teknologi Sepuluh Nopember (ITS)**  
**Surabaya — Desember 2026**

---

## BAB 1. PENDAHULUAN

### 1.1 Latar Belakang

Pengelolaan keuangan pribadi sering kali terkendala oleh tersebarnya dana di berbagai instrumen penyimpanan seperti uang tunai, rekening bank, dompet digital (_e-wallet_), tabungan, hingga investasi. Pencatatan manual yang tidak terpusat menyulitkan pengguna memantau total aset secara aktual, mengevaluasi pola pengeluaran berdasarkan kategori, maupun mengarsipkan bukti transaksi (foto struk) secara sistematis.

Sebagai solusi atas permasalahan tersebut, dikembangkan **SmartSpense**, aplikasi web _Financial Tracker_ berbasis arsitektur _Single Page Application_ (SPA) dan RESTful API. SmartSpense memungkinkan satu akun pengguna mengelola banyak dompet secara terpadu, mencatat pemasukan, pengeluaran, transfer antar-dompet, dan penyesuaian saldo, mengunggah dokumentasi foto struk, serta menganalisis kesehatan keuangan melalui grafik interaktif, 8 jenis laporan statistik, manajemen anggaran (_budget_), dan transaksi berulang otomatis (_recurring transactions_).

### 1.2 Tujuan

1. Membangun aplikasi pencatatan keuangan multi-dompet yang akurat, responsif, dan menjaga konsistensi saldo melalui transaksi basis data (_atomic transactions_) serta penguncian baris (_pessimistic locking_).
2. Menerapkan arsitektur web modern berbasis React + Tailwind CSS (Frontend) dan Laravel 10 + MySQL/TiDB (Backend) dengan autentikasi Bearer Token (Sanctum) yang menjamin isolasi penuh data antar-pengguna.
3. Memenuhi seluruh kriteria wajib (R1–R7) dan kriteria tambahan (A1–A3), mencakup kapabilitas _offline_ (PWA + Service Worker + IndexedDB), aksesibilitas ramah pengguna (_Lighthouse Accessibility ≥ 90_), pengujian otomatis di backend dan frontend (25 tests), serta otomatisasi CI/CD dan deployment HTTPS.

### 1.3 Informasi Akses & Repositori

- **URL Production (HTTPS — Render):** https://smartspense.vercel.app/
- **Base API URL (HTTPS):** `/api/v1`
- **Repositori GitHub:** `https://github.com/IF-Pemrograman-Web-A/FP_5025251075_5025251088_SmartSpense`
- **Video Demo (≤ 5 Menit):** `https://drive.google.com/file/d/1mdgWK59qPBBvWSRpL5ZKt_o-V-wcED0W/view?usp=sharing`
- **Akun Demo (Siap Pakai):**
  - Email: `demo@smartspense.test`
  - Password: `password123`

---

## BAB 2. ANALISIS KEBUTUHAN

### 2.1 Kebutuhan Fungsional

Seluruh fitur wajib topik **T3 (Financial Tracker)** beserta fitur pengembangan lanjutan telah diimplementasikan sebagai berikut:

| No  | Modul                              | Ringkasan Fitur                                                                                                                                                                                                                                    |
| :-- | :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Autentikasi & Akun**             | Register (otomatis membuat `user_settings` & dompet default _Cash_), Login, Logout, Lupa & Reset Password, Edit Profil, Ubah Password, Hapus Akun permanen, serta isolasi penuh data per akun.                                                     |
| 2   | **Manajemen Dompet (Wallets)**     | CRUD dompet (7 tipe: `cash`, `bank`, `e_wallet`, `savings`, `payment`, `investment`, `other`), filter tab & pencarian, pengarsipan lunak (_archive_), riwayat transaksi per dompet, riwayat perubahan saldo kronologis, dan transfer antar-dompet. |
| 3   | **Manajemen Kategori**             | CRUD kategori kustom (`income`/`expense`) disertai 14 kategori bawaan sistem (5 pemasukan, 9 pengeluaran) yang terlindungi dari modifikasi pengguna, ditampilkan dengan ikon vektor Lucide (`AppIcon`).                                            |
| 4   | **Catatan Transaksi (Records)**    | CRUD transaksi (`income`, `expense`, `transfer`, `adjustment`) dengan pembaruan saldo otomatis, filter per dompet, jenis, rentang tanggal, pencarian keterangan, dan lampiran foto struk.                                                          |
| 5   | **Dashboard Ringkasan**            | Kartu angka Total Saldo, Total Pemasukan, Total Pengeluaran, Donut Chart pengeluaran per kategori, Bar Chart pemasukan vs pengeluaran bulanan, serta daftar transaksi terbaru.                                                                     |
| 6   | **Media / Foto Struk**             | Unggah foto struk (validasi JPG/PNG/WebP maks. 5 MB), relasi _many-to-many_ ke transaksi via `transaction_media`, galeri media dengan _lazy loading_, dan penghapusan file fisik + database.                                                       |
| 7   | **Statistik & Ekspor Laporan**     | 8 jenis laporan (`cash-flow`, `balance-trend`, `spending`, `income`, `category-breakdown`, `monthly`, `yearly`, `compare`), filter rentang tanggal, **Export CSV** (dengan sanitasi _CSV Formula Injection_), dan **Export PDF**.                  |
| 8   | **Budget & Notifikasi**            | CRUD anggaran per kategori (mingguan/bulanan/tahunan), progress bar penggunaan (hijau/kuning/merah), serta sistem notifikasi batas anggaran (`budget_warning`, `budget_exceeded`).                                                                 |
| 9   | **Transaksi Berulang (Recurring)** | CRUD template transaksi berulang (`daily`, `weekly`, `monthly`, `yearly`), tombol aktif/jeda (_toggle_), dan eksekusi otomatis terjadwal setiap jam melalui Laravel Scheduler (`php artisan recurring:run`).                                       |
| 10  | **Pengaturan (Settings)**          | Preferensi mata uang, zona waktu, format tanggal, dompet default (`default_wallet_id`), reset pengaturan ke default, serta tema tampilan (_Light_, _Dark_, _System_).                                                                              |

### 2.2 Pemenuhan Kriteria Wajib (R1–R7) dan Tambahan (A1–A3)

- **R1 (CRUD via REST API + Database):** 68 endpoint RESTful API (`/api/v1`) dengan format response seragam (`success`, `message`, `data`) terhubung ke database relasional MySQL / TiDB Cloud.
- **R2 (Modular & `.env` Aman):** Pemisahan layer `Controller`, `Request`, `Resource`, `Service`, `Model`, dan `Command` di backend; pemisahan `pages`, `components`, `context`, `services`, dan `utils` di frontend; berkas `.env` dikecualikan melalui `.gitignore` dan `.dockerignore`.
- **R3 (Responsive):** Desain adaptif Tailwind CSS dengan sidebar di layar desktop/tablet serta bottom navigation bar di perangkat mobile.
- **R4 (Media Support):** Validasi tipe MIME (`jpg/jpeg/png/webp`) dan ukuran maksimal 5 MB di sisi klien dan server, penyimpanan terstruktur via `php artisan storage:link`.
- **R5 (Framework-based):** React 19 + Vite + Tailwind CSS + Recharts + Lucide Icons (Frontend) dan Laravel 10 + Sanctum (Backend).
- **R6 (Interactivity):** Navigasi SPA tanpa reload, indikator loading, notifikasi `Toast`, dan modal konfirmasi hapus (`ConfirmModal`).
- **R7 (Deployability):** Dideploy ke **Render** (HTTPS) menggunakan _multi-stage Docker_ dengan database **TiDB Cloud**, dilengkapi otomatisasi **GitHub Actions CI/CD** dan data contoh (_seeded_).
- **A1 (Offline Capability / PWA):** Web App Manifest (`display: standalone`, ikon PNG `192×192` & `512×512`), Service Worker (`sw.js`) yang mem-precache aset bundle dengan strategi _Network-First with Cache Fallback_, serta antrean transaksi offline di **IndexedDB** dengan _concurrency lock_ agar sinkronisasi otomatis tidak duplikat.
- **A2 (Accessibility-friendly):** Semantic HTML, atribut `<label>`, `aria-label`, `aria-hidden="true"` pada ikon dekoratif (`AppIcon`), teks `alt` pada gambar, kontras warna terjaga (Light & Dark mode), navigasi keyboard (`Escape` pada modal), target skor Lighthouse Accessibility ≥ 90.
- **A3 (Testability):** Total **25 automated tests** (13 PHPUnit Feature Tests backend + 12 Vitest unit/component tests frontend), koleksi Postman 68 endpoint (`docs/SmartSpense.postman_collection.json`), eksekusi test otomatis di GitHub Actions CI, serta panduan pengujian lengkap di `README.md`.

---

## BAB 3. PERANCANGAN SISTEM DAN BASIS DATA

### 3.1 Arsitektur Aplikasi

SmartSpense menggunakan arsitektur **Single-Origin SPA + RESTful API**:

1. **Frontend (React SPA):** Menangani antarmuka, validasi sisi klien, manajemen sesi autentikasi (`AuthContext`), pemetaan ikon (`AppIcon`), caching PWA (_Service Worker_), antrean offline (_IndexedDB_), dan komunikasi HTTP melalui Axios dengan _Bearer Token Interceptor_ ke base path `/api/v1`.
2. **Backend (Laravel 10 REST API):** Melayani rute `/api/v1/*` dengan middleware `auth:sanctum`, validasi _FormRequest_, logika bisnis terisolasi di layer _Service_ (`DB::transaction` + `lockForUpdate()`), serialisasi _API Resource_, dan _fallback routing_ (`routes/web.php`) untuk melayani berkas hasil build React (`public/index.html`) pada seluruh path non-API di lingkungan production.
3. **Database (MySQL lokal / TiDB Cloud production):** Menyimpan seluruh entitas relasional dengan _foreign key constraints_, indeks pencarian, dan _soft deletes_.

### 3.2 Perancangan Basis Data (CDM / ERD)

Basis data SmartSpense terdiri dari **11 tabel inti aplikasi** (serta 4 tabel infrastruktur bawaan Laravel/Sanctum) yang dibangun melalui 15 file migrasi:

| No  | Nama Tabel               | Kolom Kunci & Relasi Utama                                                                                                    | Fungsi                                                                      |
| :-- | :----------------------- | :---------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| 1   | `users`                  | `id` (PK), `email` (UQ), `password` (hashed)                                                                                  | Menyimpan akun pengguna.                                                    |
| 2   | `user_settings`          | `id` (PK), `user_id` (FK, UQ), `default_wallet_id` (FK, NULL)                                                                 | Preferensi mata uang, zona waktu, format tanggal, tema, dan dompet default. |
| 3   | `wallets`                | `id` (PK), `user_id` (FK), `type`, `initial_balance`, `current_balance`, `is_default`, `is_archived`                          | Daftar dompet milik pengguna beserta saldo terkini.                         |
| 4   | `categories`             | `id` (PK), `user_id` (FK, NULL), `name`, `type`                                                                               | Kategori bawaan sistem (`user_id = NULL`) dan kategori kustom pengguna.     |
| 5   | `transactions`           | `id` (PK), `wallet_id` (FK), `category_id` (FK, NULL), `type`, `amount`, `adjustment_direction`                               | Seluruh catatan transaksi (`income`, `expense`, `transfer`, `adjustment`).  |
| 6   | `transfers`              | `id` (PK), `transaction_out_id` (FK, UQ), `transaction_in_id` (FK, UQ), `source_wallet_id` (FK), `destination_wallet_id` (FK) | Menghubungkan pasangan transaksi keluar & masuk saat transfer antar-dompet. |
| 7   | `media`                  | `id` (PK), `user_id` (FK), `file_name`, `file_path`, `mime_type`, `file_size`                                                 | Metadata berkas foto struk yang diunggah pengguna.                          |
| 8   | `transaction_media`      | `id` (PK), `transaction_id` (FK), `media_id` (FK)                                                                             | Tabel pivot relasi _many-to-many_ antara transaksi dan foto struk.          |
| 9   | `budgets`                | `id` (PK), `user_id` (FK), `category_id` (FK), `amount`, `period`, `alert_thresholds`                                         | Batas anggaran pengeluaran per kategori dan periode.                        |
| 10  | `recurring_transactions` | `id` (PK), `user_id` (FK), `wallet_id` (FK), `category_id` (FK), `frequency`, `next_execution_date`, `is_active`              | Template penjadwalan transaksi berulang otomatis.                           |
| 11  | `notifications`          | `id` (PK), `user_id` (FK), `budget_id` (FK, NULL), `type`, `is_read`                                                          | Notifikasi peringatan batas anggaran dan pesan sistem.                      |

_(Dump struktur tabel dan data awal tersedia pada `docs/schema.sql` dan `docs/seed.sql`.)_

### 3.3 Ringkasan Endpoint REST API (68 Endpoints — `/api/v1`)

- **Health & Auth (10 endpoint):** `GET /health` (mengembalikan `status`, `environment`, dan hash `commit`), `POST /register`, `/login`, `/logout`, `/forgot-password`, `/reset-password`, `GET/DELETE /user`, `PUT /user/profile`, `PUT /user/password`.
- **Wallets (7 endpoint):** CRUD `/wallets`, `GET /wallets/{id}/transactions`, `GET /wallets/{id}/balance-history`.
- **Categories (5 endpoint):** CRUD `/categories`.
- **Transactions (5 endpoint):** CRUD `/transactions` (mendukung filter `wallet_id`, `category_id`, `type`, `start_date`, `end_date`).
- **Transfers (5 endpoint):** CRUD `/transfers`.
- **Dashboard (4 endpoint):** `GET /dashboard/summary`, `/expense-breakdown`, `/income-expense`, `/recent-transactions`.
- **Statistics (8 endpoint):** `GET /statistics/balance-trend`, `/spending`, `/income`, `/cash-flow`, `/category-breakdown`, `/monthly`, `/yearly`, `/compare`.
- **Media (3 endpoint):** `GET /media`, `POST /media`, `DELETE /media/{id}`.
- **Budgets (7 endpoint):** CRUD `/budgets`, `GET /budgets/summary`, `GET /budgets/{id}/progress`.
- **Recurring Transactions (6 endpoint):** CRUD `/recurring-transactions`, `PATCH /recurring-transactions/{id}/toggle`.
- **Settings (3 endpoint):** `GET /settings`, `PUT /settings`, `POST /settings/reset`.
- **Notifications (5 endpoint):** `GET /notifications`, `GET /notifications/{id}`, `PATCH /notifications/{id}/read`, `PATCH /notifications/read-all`, `DELETE /notifications/{id}`.

---

## BAB 4. IMPLEMENTASI SISTEM

### 4.1 Implementasi Backend, Integritas Data, & Keamanan

1. **Autentikasi & Isolasi Kepemilikan:** Seluruh endpoint privat dilindungi middleware `auth:sanctum`. Password di-hash otomatis dan disembunyikan dari respons JSON. Setiap query pada layer _Service_ selalu memfilter kepemilikan `user_id` (atau `whereHas('wallet', ...)`), sehingga akses langsung ke ID milik akun lain ditolak dengan status `404 Not Found`.
2. **Integritas Saldo & Pencegahan _Race Condition_:** Mutasi saldo pada `WalletService`, `TransactionService`, dan `TransferService` dieksekusi di dalam `DB::transaction()` disertai `lockForUpdate()`. Transfer antar-dompet membentuk pasangan transaksi keluar-masuk secara atomik tanpa mengubah total aset gabungan serta menolak transfer ke dompet sama maupun saat saldo tidak mencukupi.
3. **Otomatisasi Transaksi Berulang:** Artisan command `recurring:run` (`App\Console\Commands\RunRecurring`) dijadwalkan setiap jam melalui `App\Console\Kernel` dengan `withoutOverlapping()`. Sistem mengeksekusi jadwal yang jatuh tempo (`next_execution_date <= today()`), memajukan jadwal berikutnya dengan `addMonthNoOverflow()`/`addYearNoOverflow()`, serta menonaktifkan jadwal yang melewati `end_date`.
4. **Penanganan Error Terstruktur:** `App\Exceptions\Handler` mengonversi seluruh error pada `/api/*` menjadi format JSON terstruktur melalui `ApiResponse::error()`.

### 4.2 Implementasi Frontend, PWA, & Antarmuka

1. **Antarmuka Interaktif & Aksesibel:** Dibangun dengan React Router, Tailwind CSS, Recharts, dan komponen `AppIcon` (memetakan 18 nama ikon kategori/dompet ke ikon vektor Lucide dengan `aria-hidden="true"`). Mendukung tema _Light/Dark/System_ yang tersinkron ke database, serta ekspor laporan CSV (dilengkapi sanitasi karakter awal `=`, `+`, `@`, `-` guna mencegah _CSV Formula Injection_) dan ekspor PDF.
2. **Kapabilitas Offline (PWA + IndexedDB):** Menyertakan `manifest.json` (`display: standalone`, ikon PNG `192×192` & `512×512`) dan Service Worker `sw.js` (`smartspense-v2`) yang secara dinamis mem-precache `/index.html`, `/manifest.json`, dan seluruh berkas hasil build `/assets/*` dengan strategi _Network-First with Cache Fallback_ (jatuh ke `/index.html` untuk navigasi SPA saat offline). Saat luring, transaksi baru disimpan ke **IndexedDB** (`smartspense_offline` → store `pending_transactions`), lalu disinkronkan otomatis ketika koneksi pulih dengan pengaman _concurrency lock_ (`syncing`) agar tidak terjadi pengiriman transaksi ganda.
3. **Dokumentasi Tampilan Aplikasi (Production HTTPS):**
   - **[SISIPKAN SS #13 — Interaktivitas Toast & ConfirmModal]**

---

## BAB 5. DEPLOYMENT & CI/CD (PRODUCTION HTTPS)

Aplikasi SmartSpense dideploy menggunakan arsitektur **Single-Container Multi-Stage Docker** pada **Render** dengan basis data cloud **TiDB Cloud** (MySQL-compatible), serta dilengkapi otomatisasi **GitHub Actions CI/CD** (`.github/workflows/ci.yml`):

### 5.1 Arsitektur Container & Startup (`Dockerfile` & `start.sh`)

- **Stage 1 — Build Frontend (`node:22`):** Menjalankan `npm ci` dan `npm run build` dengan `VITE_API_URL=/api/v1`, lalu menyalin hasil build `dist/` ke direktori `public/` Laravel agar Frontend dan Backend berjalan pada satu origin HTTPS (_same-origin_, bebas masalah CORS).
- **Stage 2 — Runtime Backend (`php:8.3-apache`):** Menginstal ekstensi `pdo_mysql`, mengaktifkan `mod_rewrite`, menginstal dependensi Composer produksi (`--no-dev --optimize-autoloader`), dan melayani seluruh rute non-API ke `public/index.html` melalui `Route::fallback` di `routes/web.php`.
- **Otomatisasi Startup (`start.sh` & `TrustProxies`):** Menyesuaikan port Apache (`PORT:-80`),menjalankan`phpartisanmigrate--force`,men-seeddatademojika`SEEDDEMO=true`,menjalankan`storage:link`dan`config:cache`,sertamengaktifkan`phpartisanschedule:work`dilatarbelakanguntuktransaksiberulang.Middleware`TrustProxies`(`proxies = '*'`) memastikan deteksi protokol HTTPS di balik _reverse proxy_ Render bekerja akurat.

### 5.2 Pipeline Otomatisasi CI/CD (GitHub Actions)

Setiap `push` atau `pull_request` pada branch `development` dan `main` memicu 4 tahapan terotomatisasi pada `.github/workflows/ci.yml`:

1. **Job `backend`:** Menjalankan container layanan `mysql:8.0` (`smartspense_test`), PHP 8.3, instalasi Composer, lalu mengeksekusi seluruh 13 Feature Tests (`php artisan test`).
2. **Job `frontend`:** Menjalankan Node 22, `npm ci`, linting (`npm run lint`), 12 Vitest tests (`npm test`), dan verifikasi production build (`npm run build`).
3. **Job `docker`:** Memverifikasi integritas build multi-stage Docker (`docker build -t smartspense .`).
4. **Job `deploy` (khusus push ke `main`):** Setelah ketiga job sebelumnya lulus, pipeline memicu **Render Deploy Hook** (`RENDER_DEPLOY_HOOK_URL` dengan parameter `&ref=GITHUBSHA`),kemudianmelakukan*healthcheckpolling*ke`{PRODUCTION_URL}/api/v1/health` hingga field `commit` pada respons API cocok dengan `$GITHUB_SHA` yang baru dideploy.

---

## BAB 6. HASIL PENGUJIAN

### 6.1 Pengujian Fungsional (Black-Box & Isolasi Keamanan)

| No  | Skenario Pengujian                        | Hasil yang Diharapkan                                                                                               | Status |
| :-- | :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------ | :----- |
| 1   | Register akun baru & Login                | Token Sanctum diterima, dompet default `Cash` dan `user_settings` terbuat otomatis, masuk ke Dashboard.             | Lulus  |
| 2   | CRUD Dompet & Transfer antar-dompet       | Saldo dompet asal berkurang, tujuan bertambah, total saldo gabungan tetap, transfer ke dompet sama ditolak (`422`). | Lulus  |
| 3   | CRUD Kategori & proteksi kategori sistem  | Kategori kustom dapat diubah/dihapus; kategori bawaan sistem terlindungi.                                           | Lulus  |
| 4   | CRUD Transaksi & Filter                   | Saldo dompet langsung terupdate pada tambah/edit/hapus; filter dompet, jenis, dan tanggal menyaring data akurat.    | Lulus  |
| 5   | Upload Foto Struk (Valid & Invalid)       | File JPG/PNG/WebP ≤ 5 MB tersimpan & tampil di Media Gallery; file PDF atau > 5 MB ditolak (`422`).                 | Lulus  |
| 6   | Isolasi Data Antar Akun                   | Login akun B tidak menampilkan data akun A; akses langsung ID dompet akun A mengembalikan `404 Not Found`.          | Lulus  |
| 7   | Statistik, Budget, Recurring, & Settings  | 8 laporan statistik + Export CSV/PDF berjalan; progress budget akurat; toggle recurring & perubahan tema tersimpan. | Lulus  |
| 8   | Mode Offline PWA & Sinkronisasi IndexedDB | Halaman tetap terbuka saat offline; transaksi baru masuk ke IndexedDB dan otomatis tersinkron saat kembali online.  | Lulus  |

### 6.2 Pengujian Otomatis (Total 25 Automated Tests)

Pengujian otomatis diterapkan pada Backend dan Frontend (jauh melampaui syarat minimal ≥ 10 test pada kriteria **A3**):

1. **Backend Feature Tests — PHPUnit (`backend/tests/Feature/ApiTest.php`, 13 Tests):** Dijalankan pada database uji terisolasi `smartspense_test` menggunakan `RefreshDatabase` dan `Sanctum::actingAs`, menguji health check, register token, penolakan password salah (`422`), penolakan tanpa token (`401`), CRUD dompet, pengurangan & pengembalian saldo transaksi, penolakan nominal nol (`422`), transfer antar-dompet, isolasi akun (`404`), 8 endpoint statistik, eksekusi `recurring:run`, dan penolakan upload PDF (`422`).  
   **Hasil:** `13 passed (100%)`.

2. **Frontend Unit & Component Tests — Vitest (`frontend/src/__tests__/frontend.test.jsx`, 12 Tests):** Menguji pemformatan Rupiah, format tanggal Indonesia, validasi tipe & ukuran file struk (≤ 5 MB), perilaku render/aksi/tombol `Escape` pada `ConfirmModal`, serta notifikasi `Toast`.  
   **Hasil:** `12 passed (100%)`.

### 6.3 Pengujian API (Postman — 68 Endpoints)

Seluruh 68 endpoint REST API telah didokumentasikan dalam koleksi Postman [`docs/SmartSpense.postman_collection.json`](docs/SmartSpense.postman_collection.json) dengan skrip otomatis penyimpanan Bearer Token pada `POST /login` dan `POST /register`. Pengujian dijalankan langsung ke Production URL HTTPS untuk memverifikasi respons JSON dan kode status HTTP tiap modul.

## BAB 7. PEMBAGIAN TUGAS TIM

| Anggota (NRP)                                  | Kontribusi Utama                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Muhammad Naufal Syahputra (5025251075)**     | Perancangan basis data (CDM, 15 migrasi, seeder, model Eloquent), API foundation & Sanctum Auth, CRUD Backend (Wallets, Categories, Transactions, Transfers, Statistics, Budgets, Recurring Transactions + Scheduler `RunRecurring`), halaman frontend tambahan (`Extra.jsx`, `Reset.jsx`, `AppIcon.jsx`), 13 PHPUnit Feature Tests (`ApiTest.php`), koleksi Postman 68 endpoint, konfigurasi Docker (`Dockerfile`, `start.sh`), GitHub Actions CI/CD, dan Deployment Production di Render + TiDB Cloud. |
| **I Komang Bagus Alvero Wisnawa (5025251088)** | Pengembangan Frontend inti React + Tailwind CSS (Auth, Onboarding, Dashboard + Recharts, Wallets, Categories, Records, Media Gallery, PWA Manifest, Service Worker, IndexedDB offline sync), sinkronisasi integrasi API V1, modul Backend Dashboard, Media (pivot `transaction_media`), User Settings, & Notifications, 12 automated test Vitest, ekspor `schema.sql`/`seed.sql`, serta penyusunan dokumentasi (`README.md`) dan Laporan Proyek Akhir.                                                   |

---

## BAB 8. PENUTUP

### 8.1 Kesimpulan

Aplikasi web SmartSpense berhasil dirancang, diimplementasikan, diuji secara otomatis (25 automated tests + 68 endpoint Postman), dan dideploy secara publik melalui HTTPS pada Render + TiDB Cloud dengan pipeline GitHub Actions CI/CD. Aplikasi memenuhi seluruh fitur wajib topik **T3 (Financial Tracker)**, seluruh kriteria wajib (**R1–R7**), serta kriteria tambahan (**A1–A3**).

### 8.2 Saran Pengembangan

Pengembangan selanjutnya dapat mencakup fitur pemindaian OCR otomatis pada foto struk untuk pengisian nominal secara instan, dukungan konversi nilai tukar multi-mata uang secara _real-time_, serta notifikasi _push_ berbasis Web Push API saat batas anggaran mendekati atau melampaui ambang batas.
