# SmartSpense — Personal Financial Tracker

**Final Project EF234301 — Pemrograman Web (Kelas A)**  
Departemen Teknik Informatika, Institut Teknologi Sepuluh Nopember (ITS)  
**Topik:** T3 — Financial Tracker

## Tim Pengembang

| Nama | NRP | Peran Utama |
| :--- | :--- | :--- |
| Muhammad Naufal Syahputra | 5025251075 | Database Design (CDM, 15 Migrations, Seeders, Models), Core Backend API (Auth, Wallets, Categories, Transactions, Transfers, Statistics, Budgets, Recurring + Scheduler), Extra UI (`Extra.jsx`, `Reset.jsx`, `AppIcon.jsx`), 13 PHPUnit Tests, Postman Collection, Docker + CI/CD + Deployment (Render & TiDB Cloud) |
| I Komang Bagus Alvero Wisnawa | 5025251088 | Core Frontend SPA (React + Tailwind + Recharts + PWA/Service Worker/IndexedDB), Backend API (Dashboard, Media + Pivot `transaction_media`, Settings, Notifications), 12 Vitest Automated Tests, `schema.sql`/`seed.sql`, Documentation & Final Report |

---

## Tautan Pengumpulan

- **Production URL (HTTPS — Render):** `[ISI_URL_PRODUCTION_RENDER]`
- **Base API URL (HTTPS):** `[ISI_URL_PRODUCTION_RENDER]/api/v1`
- **Video Demo (≤ 5 menit):** `[ISI_LINK_VIDEO_DEMO]`
- **Laporan Proyek Akhir (PDF):** [`docs/Laporan_SmartSpense.pdf`](docs/Laporan_SmartSpense.pdf)
- **Database Dump:** [`docs/schema.sql`](docs/schema.sql) & [`docs/seed.sql`](docs/seed.sql)
- **Koleksi Postman (68 Endpoints):** [`docs/SmartSpense.postman_collection.json`](docs/SmartSpense.postman_collection.json)

### Akun Demo (Siap Pakai di Production)
- **Email:** `demo@smartspense.test`
- **Password:** `password123`

---

## Deskripsi & Fitur Utama

**SmartSpense** adalah aplikasi pencatatan dan pengelolaan keuangan pribadi berbasis **React + Tailwind CSS** dan **Laravel 10 + MySQL/TiDB Cloud** yang memungkinkan satu akun mengelola banyak dompet secara terpadu dengan isolasi data ketat per pengguna.

- **Autentikasi & Akun:** Register (otomatis membuat `user_settings` & dompet default *Cash*), Login, Logout, Lupa/Reset Password, Edit Profil, Ubah Password, dan Hapus Akun permanen.
- **Multi-Dompet & Transfer:** CRUD 7 tipe dompet (`cash`, `bank`, `e_wallet`, `savings`, `payment`, `investment`, `other`), arsip dompet, riwayat perubahan saldo kronologis, dan transfer antar-dompet yang menjaga total aset tetap konsisten.
- **Catatan Transaksi & Kategori:** CRUD transaksi (`income`, `expense`, `transfer`, `adjustment`) dengan `DB::transaction` + `lockForUpdate()`, 14 kategori sistem bawaan yang terlindungi + kategori kustom berikon Lucide (`AppIcon`), filter dompet/jenis/rentang tanggal, serta pencarian.
- **Dashboard & Statistik:** Kartu Total Saldo, Pemasukan, dan Pengeluaran, Donut & Bar Chart interaktif (Recharts), 8 jenis laporan statistik, **Export CSV** (dengan sanitasi *CSV Formula Injection*) & **Export PDF**.
- **Media / Foto Struk:** Upload foto struk tervalidasi (JPG/PNG/WebP maks. 5 MB) terhubung ke transaksi via tabel pivot `transaction_media` dan ditampilkan pada galeri media.
- **Budget, Notifikasi, & Recurring:** Manajemen anggaran per kategori dengan progress bar dinamis, notifikasi peringatan batas anggaran, serta transaksi berulang otomatis terjadwal (`php artisan recurring:run` via `schedule:work`).
- **Pengaturan & Tema:** Preferensi mata uang, zona waktu, format tanggal, dompet default (`default_wallet_id`), reset ke default, serta tema *Light / Dark / System*.

---

## Pemenuhan Kriteria Wajib & Tambahan

| Kode | Kriteria | Implementasi pada SmartSpense |
| :--- | :--- | :--- |
| **R1** | Implement CRUD | 68 endpoint RESTful API (`/api/v1`) terhubung ke database relasional MySQL / TiDB Cloud (11 tabel inti). |
| **R2** | Modular & `.env` Aman | Pemisahan layer `Controller`/`Request`/`Resource`/`Service`/`Model`/`Command` di backend dan `pages`/`components`/`context`/`services`/`utils` di frontend; `.env` diabaikan melalui `.gitignore` & `.dockerignore`. |
| **R3** | Responsive | Tata letak adaptif Tailwind CSS (sidebar di desktop/tablet, bottom navigation bar di mobile). |
| **R4** | Media Support | Upload & galeri foto struk dengan validasi MIME (`jpg/jpeg/png/webp`) dan ukuran ≤ 5 MB di sisi klien & server. |
| **R5** | Framework-based | React 19 + Vite + Tailwind CSS + Recharts (Frontend) dan PHP Laravel 10 + Sanctum (Backend). |
| **R6** | Interactivity | SPA tanpa reload, loading state, notifikasi `Toast`, dan modal konfirmasi hapus (`ConfirmModal`). |
| **R7** | Deployability | Online di **Render (HTTPS)** dengan database **TiDB Cloud** menggunakan Multi-Stage Docker + **GitHub Actions CI/CD**, lengkap dengan data contoh (*seeded*). |
| **A1** | Offline-capability | PWA (`manifest.json` installable berikon PNG `192×192` & `512×512`, Service Worker `sw.js` precaching + fallback SPA) + antrean transaksi offline di **IndexedDB** dengan *concurrency lock*. |
| **A2** | Accessibility-friendly | Semantic HTML, `<label>`/`aria-label`, `aria-hidden="true"` pada ikon, `alt` gambar, navigasi keyboard (`Escape` modal), mode Light/Dark, target Lighthouse Accessibility ≥ 90. |
| **A3** | Testability | **25 automated tests** (13 PHPUnit Feature Tests backend + 12 Vitest unit/component tests frontend), koleksi Postman 68 endpoint, eksekusi CI otomatis di GitHub Actions, dan panduan pengujian lengkap. |

---

## Tech Stack, Deployment, & CI/CD

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons, Vitest + React Testing Library.
- **Backend:** PHP 8.2/8.3, Laravel 10, Laravel Sanctum (Bearer Token Auth), PHPUnit.
- **Database:** MySQL 8.0 (lokal & CI) / **TiDB Cloud** (production).
- **Deployment & CI/CD:** Multi-Stage `Dockerfile` (`node:22` → `php:8.3-apache`) di-host pada **Render** (same-origin HTTPS) dengan otomatisasi **GitHub Actions** (`.github/workflows/ci.yml`):
  - Setiap push/PR ke `development` & `main` otomatis menjalankan job `backend` (PHPUnit + MySQL 8.0), `frontend` (lint, Vitest, Vite build), dan `docker` (verifikasi build image).
  - Setiap push ke `main` otomatis memicu Render Deploy Hook dan memverifikasi commit hash terbaru melalui endpoint `GET /api/v1/health`.

```text
FP_5025251075_5025251088_SmartSpense/
├── .github/workflows/ci.yml  # GitHub Actions CI/CD (Backend, Frontend, Docker, Auto-Deploy Render)
├── Dockerfile                # Multi-stage build (React dist -> Laravel public)
├── start.sh                  # Container startup (Apache port, migrate, seed, storage:link, schedule:work)
├── backend/                  # Laravel 10 REST API (68 endpoints, 15 migrations, 3 seeders, 13 PHPUnit tests)
├── frontend/                 # React + Vite + Tailwind CSS SPA + PWA (Manifest, SW, IndexedDB) + 12 Vitest tests
└── docs/                     # CDM.png, Database_design.md, API_docs.md, schema.sql, seed.sql, Postman, Laporan PDF
```

## Keterangan Pemakaian AI

Ruang lingkup bantuan AI:

Perancangan antarmuka React + Tailwind CSS + Recharts, konfigurasi PWA (manifest.json, sw.js), dan antrean sinkronisasi transaksi offline berbasis IndexedDB.

Code review keamanan, validasi isolasi kepemilikan data antar-akun, perbaikan bug validasi kategori (TransactionService), serta sinkronisasi kontrak API V1 (data.items) antara frontend dan backend.

Implementasi modul API Dashboard, Media (relasi pivot transaction_media), Settings, dan Notifications, perluasan 12 automated test Vitest, serta penyusunan draf dokumentasi README.md dan Laporan Proyek Akhir.

Ringkasan prompt utama yang digunakan:

"Bantu cek file backend Laravel (routes, Controller, Service, Request, Resource) untuk keamanan, isolasi akun, dan kecocokan format JSON dengan frontend React."

"Buatkan kode lengkap modul backend Dashboard, Media (relasi many-to-many transaction_media), User Settings, dan Notifications sesuai arsitektur Service-Controller Laravel 10."

"Tambahkan automated unit test Vitest hingga ≥ 10 test, perbaiki tampilan grafik Dashboard"