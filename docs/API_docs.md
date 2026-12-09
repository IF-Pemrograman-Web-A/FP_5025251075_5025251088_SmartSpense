# Daftar Endpoint REST API

---

## 1. Authentification

| Method | Endpoint           | Fungsi                 | Auth     |
| ------ | ------------------ | ---------------------- | -------- |
| POST   | `/register`        | Registrasi akun        | Public   |
| POST   | `/login`           | Login                  | Public   |
| POST   | `/logout`          | Logout                 | Required |
| GET    | `/user`            | Melihat profil         | Required |
| PUT    | `/user/profile`    | Mengubah profil        | Required |
| PUT    | `/user/password`   | Mengubah password      | Required |
| POST   | `/forgot-password` | Meminta reset password | Public   |
| POST   | `/reset-password`  | Reset password         | Public   |
| DELETE | `/user`            | Menghapus akun         | Required |

## 2. Wallets

| Method | Endpoint                        | Fungsi                   |
| ------ | ------------------------------- | ------------------------ |
| GET    | `/wallets`                      | Mengambil semua wallet   |
| POST   | `/wallets`                      | Membuat wallet           |
| GET    | `/wallets/{id}`                 | Detail wallet            |
| PUT    | `/wallets/{id}`                 | Mengubah wallet          |
| DELETE | `/wallets/{id}`                 | Mengarsipkan wallet      |
| GET    | `/wallets/{id}/transactions`    | Riwayat transaksi wallet |
| GET    | `/wallets/{id}/balance-history` | Riwayat perubahan saldo  |

## 3. Categories

| Method | Endpoint           | Fungsi             |
| ------ | ------------------ | ------------------ |
| GET    | `/categories`      | Mengambil kategori |
| POST   | `/categories`      | Membuat kategori   |
| GET    | `/categories/{id}` | Detail kategori    |
| PUT    | `/categories/{id}` | Mengubah kategori  |
| DELETE | `/categories/{id}` | Menghapus kategori |

## 4. Transactions

| Method | Endpoint             | Fungsi                      |
| ------ | -------------------- | --------------------------- |
| GET    | `/transactions`      | Mengambil seluruh transaksi |
| POST   | `/transactions`      | Membuat transaksi           |
| GET    | `/transactions/{id}` | Detail transaksi            |
| PUT    | `/transactions/{id}` | Mengubah transaksi          |
| DELETE | `/transactions/{id}` | Menghapus transaksi         |

## 5. Transfers

| Method | Endpoint          | Fungsi               |
| ------ | ----------------- | -------------------- |
| GET    | `/transfers`      | Daftar transfer      |
| POST   | `/transfers`      | Membuat transfer     |
| GET    | `/transfers/{id}` | Detail transfer      |
| PUT    | `/transfers/{id}` | Mengubah transfer    |
| DELETE | `/transfers/{id}` | Membatalkan transfer |

## 6. Dashboard

| Method | Endpoint                         | Fungsi                         |
| ------ | -------------------------------- | ------------------------------ |
| GET    | `/dashboard/summary`             | Ringkasan keuangan             |
| GET    | `/dashboard/wallets`             | Ringkasan wallet               |
| GET    | `/dashboard/expense-breakdown`   | Pengeluaran per kategori       |
| GET    | `/dashboard/income-expense`      | Grafik income dan expense      |
| GET    | `/dashboard/recent-transactions` | Transaksi terbaru              |
| GET    | `/dashboard/financial-overview`  | Net cash flow dan savings rate |

## 7. Statistics

| Method | Endpoint                         | Fungsi                 |
| ------ | -------------------------------- | ---------------------- |
| GET    | `/statistics/balance-trend`      | Grafik perubahan saldo |
| GET    | `/statistics/spending`           | Analisis pengeluaran   |
| GET    | `/statistics/income`             | Analisis pemasukan     |
| GET    | `/statistics/cash-flow`          | Arus kas               |
| GET    | `/statistics/category-breakdown` | Distribusi kategori    |
| GET    | `/statistics/monthly`            | Laporan bulanan        |
| GET    | `/statistics/yearly`             | Laporan tahunan        |
| GET    | `/statistics/compare`            | Perbandingan periode   |

## 8. Media

| Method | Endpoint                  | Fungsi                    |
| ------ | ------------------------- | ------------------------- |
| GET    | `/media`                  | Mengambil semua media     |
| POST   | `/media`                  | Upload media              |
| GET    | `/media/{id}`             | Detail media              |
| PUT    | `/media/{id}`             | Mengganti file            |
| DELETE | `/media/{id}`             | Menghapus media           |
| GET    | `/media/{id}/transaction` | Melihat transaksi terkait |

### 9. budgets

| Method | Endpoint                 | Fungsi                   |
| ------ | ------------------------ | ------------------------ |
| GET    | `/budgets`               | Mengambil semua budget   |
| POST   | `/budgets`               | Membuat budget           |
| GET    | `/budgets/{id}`          | Detail budget            |
| PUT    | `/budgets/{id}`          | Mengubah budget          |
| DELETE | `/budgets/{id}`          | Menghapus budget         |
| GET    | `/budgets/{id}/progress` | Progress budget          |
| GET    | `/budgets/summary`       | Ringkasan seluruh budget |

### 10. recurring_transactions

| Method | Endpoint                              | Fungsi                   |
| ------ | ------------------------------------- | ------------------------ |
| GET    | `/recurring-transactions`             | Daftar recurring         |
| POST   | `/recurring-transactions`             | Membuat recurring        |
| GET    | `/recurring-transactions/{id}`        | Detail recurring         |
| PUT    | `/recurring-transactions/{id}`        | Mengubah recurring       |
| DELETE | `/recurring-transactions/{id}`        | Menghapus recurring      |
| PATCH  | `/recurring-transactions/{id}/toggle` | Mengaktifkan/nonaktifkan |

### 11. settings

| Method | Endpoint    | Fungsi               |
| ------ | ----------- | -------------------- |
| GET    | `/settings` | Mengambil preferensi |
| PUT    | `/settings` | Mengubah preferensi  |

### 12. notifications

| Method | Endpoint                   | Fungsi              |
| ------ | -------------------------- | ------------------- |
| GET    | `/notifications`           | Daftar notifikasi   |
| GET    | `/notifications/{id}`      | Detail notifikasi   |
| PATCH  | `/notifications/{id}/read` | Tandai sudah dibaca |
| PATCH  | `/notifications/read-all`  | Tandai semua dibaca |
| DELETE | `/notifications/{id}`      | Hapus notifikasi    |
