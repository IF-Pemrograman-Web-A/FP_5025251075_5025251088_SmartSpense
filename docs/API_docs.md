# Daftar Endpoint REST API

---

## 1. Authentification

| Method | Endpoint        | Fungsi                      |
| ------ | --------------- | --------------------------- |
| POST   | `/api/register` | Registrasi akun             |
| POST   | `/api/login`    | Login                       |
| POST   | `/api/logout`   | Logout                      |
| GET    | `/api/user`     | Mendapatkan profil pengguna |

## 2. Wallets

| Method | Endpoint                         | Fungsi                        |
| ------ | -------------------------------- | ----------------------------- |
| GET    | `/api/wallets`                   | Mengambil seluruh wallet      |
| POST   | `/api/wallets`                   | Membuat wallet                |
| GET    | `/api/wallets/{id}`              | Detail wallet                 |
| PUT    | `/api/wallets/{id}`              | Mengubah wallet               |
| DELETE | `/api/wallets/{id}`              | Mengarsipkan/menghapus wallet |
| GET    | `/api/wallets/{id}/transactions` | Riwayat transaksi wallet      |

## 3. Categories

| Method | Endpoint               | Fungsi                   |
| ------ | ---------------------- | ------------------------ |
| GET    | `/api/categories`      | Mengambil semua kategori |
| POST   | `/api/categories`      | Membuat kategori         |
| GET    | `/api/categories/{id}` | Detail kategori          |
| PUT    | `/api/categories/{id}` | Mengubah kategori        |
| DELETE | `/api/categories/{id}` | Menghapus kategori       |

## 4. Transactions

| Method | Endpoint                 | Fungsi                    |
| ------ | ------------------------ | ------------------------- |
| GET    | `/api/transactions`      | Mengambil semua transaksi |
| POST   | `/api/transactions`      | Membuat transaksi         |
| GET    | `/api/transactions/{id}` | Detail transaksi          |
| PUT    | `/api/transactions/{id}` | Mengubah transaksi        |
| DELETE | `/api/transactions/{id}` | Menghapus transaksi       |

## 5. Transfers

| Method | Endpoint              | Fungsi             |
| ------ | --------------------- | ------------------ |
| GET    | `/api/transfers`      | Riwayat transfer   |
| POST   | `/api/transfers`      | Melakukan transfer |
| GET    | `/api/transfers/{id}` | Detail transfer    |

## 6. Dashboard

| Method | Endpoint                             | Fungsi                       |
| ------ | ------------------------------------ | ---------------------------- |
| GET    | `/api/dashboard/summary`             | Total saldo, income, expense |
| GET    | `/api/dashboard/wallets`             | Ringkasan wallet             |
| GET    | `/api/dashboard/recent-transactions` | Transaksi terbaru            |

## 7. Statistics

| Method | Endpoint                        | Fungsi                   |
| ------ | ------------------------------- | ------------------------ |
| GET    | `/api/statistics/spending`      | Pengeluaran per kategori |
| GET    | `/api/statistics/cash-flow`     | Arus kas                 |
| GET    | `/api/statistics/balance-trend` | Perubahan saldo          |
| GET    | `/api/statistics/monthly`       | Statistik bulanan        |

## 8. Media

| Method | Endpoint          | Fungsi                |
| ------ | ----------------- | --------------------- |
| GET    | `/api/media`      | Mengambil semua media |
| POST   | `/api/media`      | Upload media          |
| GET    | `/api/media/{id}` | Detail media          |
| PUT    | `/api/media/{id}` | Mengganti media       |
| DELETE | `/api/media/{id}` | Menghapus media       |
