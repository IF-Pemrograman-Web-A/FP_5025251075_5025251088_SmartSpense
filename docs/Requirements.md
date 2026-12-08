# PROJECT: SmartSpense

## 1. Project Overview

SmartSpense merupakan aplikasi pencatatan dan pengelolaan keuangan pribadi yang memungkinkan pengguna mengelola berbagai sumber keuangan (wallet), mencatat pemasukan dan pengeluaran, memantau perubahan saldo, serta menganalisis kondisi keuangan melalui visualisasi data.

### Tujuan Aplikasi

- Memudahkan pencatatan pemasukan dan pengeluaran.
- Mengelola beberapa wallet dalam satu akun.
- Memantau total aset dan saldo.
- Menganalisis pola pengeluaran dan pemasukan.
- Membantu pengguna mengontrol pengeluaran.
- Menyediakan riwayat transaksi dan dokumentasi keuangan.

---

# 2. Functional Requirements

### 2.1 Authentication & User Management

- Register.
- Login dan logout.
- Forgot password / reset password.
- Edit profil pengguna.
- Mengubah password.
- Mengatur preferensi aplikasi.
- Setiap pengguna hanya dapat mengakses data miliknya sendiri.

### 2.2 Wallet Management

CRUD (Create, Read, Update, Delete) wallet.

Setiap wallet memiliki:

- Nama wallet.
- Tipe wallet.
- Saldo awal.
- Saldo saat ini.
- Warna.
- Logo / emoji / gambar.
- Tanggal dibuat.

Tipe wallet:

- Cash / Tunai.
- Bank.
- E-Wallet.
- Tabungan.
- Pembayaran.
- Investasi.
- Lainnya.

### 2.3 Transaction Management

CRUD catatan transaksi.

Jenis transaksi:

- Income (pemasukan).
- Expense (pengeluaran).
- Transfer (perpindahan saldo antar-wallet).
- Adjustment (penyesuaian saldo).

Informasi transaksi:

- Nominal.
- Wallet.
- Kategori.
- Jenis transaksi.
- Keterangan.
- Tanggal transaksi.
- Foto struk / attachment.
- Created at dan updated at.

### 2.4 Category Management

CRUD kategori pemasukan dan pengeluaran.

Contoh kategori pemasukan:

- Gaji.
- Freelance.
- Bonus.
- Investasi.
- Hadiah.
- Lainnya.

Contoh kategori pengeluaran:

- Makanan.
- Transportasi.
- Pendidikan.
- Kesehatan.
- Hiburan.
- Belanja.
- Tagihan.
- Tempat tinggal.
- Lainnya.

Setiap kategori memiliki:

- Nama kategori.
- Jenis kategori (income/expense).
- Icon.
- Warna.
- Deskripsi (opsional).

Kategori dapat berupa:

- Default category dari sistem.
- Custom category yang dibuat pengguna.

### 2.5 Dashboard & Financial Summary

Menampilkan informasi keuangan secara ringkas:

- Total saldo.
- Total pemasukan.
- Total pengeluaran.
- Total saldo setiap wallet.
- Grafik pengeluaran berdasarkan kategori.
- Grafik pemasukan dan pengeluaran.
- Transaksi terbaru.
- Shortcut tambah transaksi.

### 2.6 Financial Statistics & Visualization

Visualisasi data berdasarkan transaksi:

- Balance Trend.
- Spending Analysis.
- Cash Flow.
- Income Analysis.
- Expense Analysis.
- Category Breakdown.
- Monthly / Yearly Report.

### 2.7 Filtering & Searching

Filter transaksi berdasarkan:

- Nama transaksi.
- Kategori.
- Wallet.
- Tanggal.
- Rentang tanggal.
- Nominal minimum dan maksimum.
- Jenis transaksi.

### 2.8 Media Management

- Upload foto struk.
- Upload gambar pendukung transaksi.
- Melihat seluruh media yang sudah di-upload.
- Filtering berdasarkan tanggal, kategori, dan wallet.
- Melihat detail transaksi dari media.
- Menghapus atau mengganti attachment.

### 2.9 Budget Management (Tambahan)

Fitur pengaturan anggaran:

- Membuat budget bulanan.
- Menentukan batas pengeluaran per kategori.
- Menampilkan total pengeluaran terhadap budget.
- Menampilkan persentase penggunaan budget.
- Memberikan peringatan ketika pengeluaran mendekati atau melewati batas.

### 2.10 Recurring Transactions (Tambahan)

Mencatat transaksi berulang secara otomatis atau terjadwal.

Contoh:

- Gaji bulanan.
- Uang kos.
- Tagihan internet.
- Langganan aplikasi.
- Cicilan.

Pengaturan:

- Nominal.
- Wallet.
- Kategori.
- Jenis transaksi.
- Frekuensi (harian, mingguan, bulanan, tahunan).
- Tanggal mulai.
- Tanggal berakhir (opsional).

---

# 3. User Flow

## 3.1 Authentication Flow

1. User membuka aplikasi.
2. User melakukan register atau login.
3. Setelah berhasil login, sistem memeriksa apakah user sudah memiliki wallet.
4. Jika belum memiliki wallet, user diarahkan ke halaman onboarding.
5. User diminta membuat wallet pertama berupa Cash / Tunai.
6. User memasukkan nominal saldo awal.
7. User dapat melanjutkan ke dashboard.

Catatan:

- Cash menjadi default wallet pertama.
- User tetap dapat membuat wallet tambahan.
- User dapat melewati pengaturan tambahan, tetapi tidak boleh melewati pembuatan wallet pertama jika wallet merupakan syarat transaksi.

## 3.2 Main Navigation

Navigasi utama:

1. Dashboard
2. Wallets
3. Records
4. Statistics
5. Media
6. Settings

---

# 4. Detail Fitur dan Halaman

## 4.1 Dashboard

Dashboard menjadi halaman utama setelah user berhasil login.

### 4.1.1 Total Balance

Menampilkan total saldo seluruh wallet milik pengguna.

### 4.1.2 Wallet Overview

Menampilkan daftar wallet:

- Nama wallet.
- Logo.
- Tipe wallet.
- Saldo saat ini.

User dapat melihat ringkasan wallet dan masuk ke detail wallet.

### 4.1.3 Expense Breakdown

Grafik lingkaran (Pie / Donut Chart) yang menampilkan pengeluaran berdasarkan kategori.

Informasi:

- Nama kategori.
- Total pengeluaran.
- Persentase pengeluaran.
- Warna kategori.

### 4.1.4 Recent Records

Menampilkan transaksi terbaru.

Filter periode:

- Last 7 Days.
- Last 14 Days.
- Last 30 Days.
- This Month.
- Last Month.
- This Year.
- Custom Date Range.

### 4.1.5 Income & Expense Chart

Grafik perbandingan pemasukan dan pengeluaran.

Visualisasi:

- Bar Chart atau Line Chart.
- Total pemasukan.
- Total pengeluaran.
- Selisih pemasukan dan pengeluaran.

### 4.1.6 Quick Add Transaction

Shortcut untuk menambahkan transaksi secara langsung.

### 4.1.7 Financial Overview (Tambahan)

Menampilkan:

- Net Cash Flow.
- Total Income.
- Total Expense.
- Savings Rate.
- Perbandingan kondisi keuangan dengan periode sebelumnya.

---

## 4.2 Wallets

Halaman untuk mengelola seluruh wallet pengguna.

### 4.2.1 Wallet Categories / Tabs

Default tabs:

- All.
- Cash.
- Bank.
- E-Wallet.
- Savings.
- Payment.
- Investment.
- Others.

Setiap tab menampilkan wallet berdasarkan tipe masing-masing.

Perilaku:

- Tab All menampilkan seluruh wallet.
- Tab Cash menampilkan wallet bertipe tunai.
- Tab Bank menampilkan wallet bertipe bank.
- Begitu juga dengan tipe lainnya.

Semua tipe memiliki struktur input yang sama ketika membuat wallet.

Namun, default tipe wallet pada form mengikuti tab yang sedang aktif.

Contoh:

- User berada di tab Cash → default tipe wallet adalah Cash.
- User berada di tab Bank → default tipe wallet adalah Bank.
- User berada di tab E-Wallet → default tipe wallet adalah E-Wallet.
- User berada di tab All → default tipe wallet adalah Cash.

Setiap tab memiliki shortcut Add Wallet.

### 4.2.2 Wallet List

Menampilkan seluruh wallet berdasarkan tab yang dipilih.

Informasi:

- Nama wallet.
- Logo.
- Tipe wallet.
- Saldo saat ini.
- Warna wallet.

### 4.2.3 Search Wallet

Melakukan pencarian wallet berdasarkan nama.

### 4.2.4 Create Wallet

User dapat membuat wallet secara manual.

Input:

- Nama wallet.
- Nominal saldo awal.
- Tipe wallet.
- Warna.
- Logo / Emoji / Gambar.

### 4.2.5 Wallet Detail

Ketika wallet diklik, sistem menampilkan:

**Wallet Information**

- Logo.
- Nama wallet.
- Tipe wallet.
- Saldo saat ini.
- Saldo awal.

**Wallet Actions**

- Edit wallet.
- Delete wallet.
- Tambah transaksi.

**Wallet Records**

Menampilkan seluruh transaksi yang berhubungan dengan wallet tersebut.

Informasi:

- Nama transaksi.
- Kategori.
- Tanggal.
- Jenis transaksi.
- Nominal.
- Saldo setelah transaksi.

Filter:

- Search transaksi.
- Rentang tanggal.
- Kategori.
- Jenis transaksi.
- Nominal.

### 4.2.6 Wallet Balance History (Tambahan)

Menampilkan perubahan saldo wallet dari waktu ke waktu.

Contoh:

- Saldo awal: Rp1.000.000.
- Pemasukan: +Rp500.000.
- Pengeluaran: -Rp200.000.
- Transfer masuk: +Rp100.000.
- Saldo akhir: Rp1.400.000.

Dapat ditampilkan dalam bentuk grafik.

### 4.2.7 Transfer Between Wallets (Tambahan)

Fitur untuk memindahkan saldo antar-wallet.

Input:

- Wallet asal.
- Wallet tujuan.
- Nominal.
- Tanggal.
- Keterangan.

Contoh:
Memindahkan Rp100.000 dari Cash ke DANA.

Perilaku:

- Saldo wallet asal berkurang.
- Saldo wallet tujuan bertambah.
- Total saldo seluruh wallet tidak berubah.

Transfer tidak boleh dihitung sebagai pemasukan atau pengeluaran karena hanya memindahkan uang milik pengguna.

---

## 4.3 Records / Transactions

Halaman untuk mengelola seluruh catatan pemasukan dan pengeluaran.

### 4.3.1 Transaction List

Menampilkan seluruh transaksi berdasarkan tanggal terbaru.

Informasi:

- Icon kategori.
- Nama kategori.
- Nama wallet.
- Keterangan.
- Tanggal transaksi.
- Nominal transaksi.
- Jenis transaksi (+/-).
- Saldo setelah transaksi.

Transaksi dapat dikelompokkan berdasarkan tanggal.

Contoh:

**Today — 7 December 2026**

- Makan siang | Cash | -Rp25.000
- Gaji freelance | BCA | +Rp500.000

**Yesterday — 6 December 2026**

- Transportasi | DANA | -Rp15.000

### 4.3.2 Daily Overview

Secara default menampilkan transaksi hari ini.

Informasi:

- Total pemasukan hari tersebut.
- Total pengeluaran hari tersebut.
- Selisih pemasukan dan pengeluaran.
- Jumlah transaksi.
- Perubahan saldo.

User dapat mengubah tanggal atau rentang tanggal melalui filter.

### 4.3.3 Transaction Search & Filter

Filter berdasarkan:

- Nama transaksi.
- Kategori.
- Tanggal.
- Wallet.
- Nominal minimum.
- Nominal maksimum.
- Jenis transaksi (Income / Expense / Transfer).

Sorting:

- Terbaru.
- Terlama.
- Nominal terbesar.
- Nominal terkecil.

### 4.3.4 Add Transaction

Form untuk menambahkan transaksi.

Input:

- Transaction Type (Income / Expense).
- Nominal.
- Wallet.
- Kategori.
- Tanggal.
- Keterangan.
- Attachment (opsional).

Validasi:

- Nominal harus lebih besar dari nol.
- Wallet wajib dipilih.
- Kategori harus sesuai jenis transaksi.
- Tanggal harus valid.

### 4.3.5 Edit Transaction

User dapat mengubah informasi transaksi.

Ketika transaksi diubah, sistem harus memperbarui perhitungan saldo wallet terkait.

### 4.3.6 Delete Transaction

User dapat menghapus transaksi.

Ketika transaksi dihapus, saldo wallet harus dihitung ulang atau disesuaikan secara konsisten.

### 4.3.7 Transaction Detail

Menampilkan detail transaksi:

- Jenis transaksi.
- Nominal.
- Wallet.
- Kategori.
- Keterangan.
- Tanggal.
- Foto struk.
- Created at.
- Updated at.

### 4.3.8 Transaction Attachment

User dapat menambahkan satu atau beberapa foto/file pendukung transaksi.

---

## 4.4 Statistics

Halaman untuk menganalisis kondisi keuangan pengguna berdasarkan seluruh catatan transaksi.

### 4.4.1 Global Filters

Filter yang berlaku untuk visualisasi statistik:

- Periode tanggal.
- Bulan.
- Tahun.
- Wallet.
- Kategori.
- Jenis transaksi.

Tambahan:

- Compare with Previous Period.

### 4.4.2 Balance Trend

Menampilkan perubahan total saldo pengguna dari waktu ke waktu.

Visualisasi:

- Line Chart.
- Saldo awal periode.
- Saldo akhir periode.
- Saldo tertinggi.
- Saldo terendah.

### 4.4.3 Spending Analysis

Menganalisis pengeluaran pengguna.

Visualisasi:

- Pie / Donut Chart.
- Bar Chart.
- Persentase pengeluaran per kategori.
- Total pengeluaran.
- Kategori dengan pengeluaran terbesar.

### 4.4.4 Income Analysis

Menganalisis pemasukan pengguna.

Informasi:

- Total pemasukan.
- Sumber pemasukan.
- Persentase setiap kategori.
- Perbandingan pemasukan antarbulan.

### 4.4.5 Cash Flow

Menampilkan arus keuangan pengguna.

Rumus:

Net Cash Flow = Total Income - Total Expense

Visualisasi:

- Total pemasukan.
- Total pengeluaran.
- Net Cash Flow.
- Perbandingan antarperiode.

### 4.4.6 Budget Analysis

Menampilkan perbandingan anggaran dengan pengeluaran aktual.

Informasi:

- Total budget.
- Total pengeluaran.
- Sisa budget.
- Persentase penggunaan budget.
- Kategori yang melewati batas anggaran.

### 4.4.7 Financial Report

Menampilkan ringkasan keuangan dalam bentuk laporan.

Informasi:

- Total saldo.
- Total pemasukan.
- Total pengeluaran.
- Net Cash Flow.
- Pengeluaran terbesar.
- Pemasukan terbesar.
- Kategori pengeluaran terbesar.
- Perbandingan dengan periode sebelumnya.

Tambahan:

- Export PDF.
- Export CSV / Excel.

---

## 4.5 Media

Halaman untuk mengelola seluruh attachment atau dokumentasi transaksi.

### 4.5.1 Media Gallery

Menampilkan seluruh foto/file yang sudah di-upload.

Tampilan:

- Grid Gallery.
- Thumbnail.
- Nama file.
- Tanggal upload.
- Transaksi terkait.

### 4.5.2 Media Filtering

Filter berdasarkan:

- Tanggal.
- Kategori.
- Wallet.
- Jenis transaksi.

### 4.5.3 Media Detail

Ketika media diklik:

- Menampilkan gambar/file.
- Nama file.
- Tanggal upload.
- Transaksi terkait.
- Nominal transaksi.
- Kategori.
- Wallet.

### 4.5.4 Media Management

User dapat:

- Melihat media.
- Menghapus media.
- Mengganti attachment.
- Membuka detail transaksi terkait.

---

## 4.6 Budget Management (Tambahan)

Halaman khusus untuk mengatur anggaran.

### 4.6.1 Create Budget

Input:

- Nama budget.
- Kategori.
- Nominal budget.
- Periode (mingguan / bulanan / tahunan).
- Tanggal mulai.
- Tanggal berakhir.

### 4.6.2 Budget Overview

Menampilkan:

- Total budget.
- Total pengeluaran.
- Sisa budget.
- Persentase penggunaan.

### 4.6.3 Budget Progress

Contoh:
Budget Makanan: Rp1.000.000
Pengeluaran: Rp750.000
Sisa: Rp250.000
Progress: 75%.

### 4.6.4 Budget Notification

Peringatan ketika:

- Pengeluaran mencapai 50%.
- Pengeluaran mencapai 80%.
- Pengeluaran mencapai 100%.
- Pengeluaran melewati budget.

---

## 4.7 Settings

Pengaturan aplikasi dan akun.

### 4.7.1 Account Settings

- Edit nama.
- Edit email.
- Ganti password.
- Logout.
- Delete account.

### 4.7.2 Preferences

- Currency (default IDR).
- Date format.
- Timezone.
- First day of week.
- Default wallet.
- Default transaction date.

### 4.7.3 Appearance

- Light Mode.
- Dark Mode.
- System Theme.

---

# 5. Non-Functional Requirements

### 5.1 Security

- Password menggunakan hashing.
- Authentication dan authorization.
- Validasi kepemilikan setiap resource.
- Validasi upload file.
- Proteksi terhadap SQL Injection.
- Proteksi terhadap XSS dan CSRF sesuai mekanisme autentikasi.
- Pembatasan ukuran dan tipe file.

### 5.2 Performance

- Pagination untuk transaction list.
- Database indexing.
- Optimasi query statistik.
- Lazy loading untuk media gallery.
- Caching untuk data dashboard jika diperlukan.

### 5.3 User Experience

- Responsive design.
- Mobile-friendly.
- Loading state.
- Empty state.
- Error state.
- Confirmation sebelum delete.
- Success notification.
- Form validation.
- Consistent design system.

### 5.4 Data Integrity

- Foreign key constraints.
- Database transactions.
- Validasi nominal.
- Konsistensi saldo.
- Pencegahan transfer ke wallet yang sama.
- Soft delete atau mekanisme pengarsipan sesuai kebutuhan.

---
