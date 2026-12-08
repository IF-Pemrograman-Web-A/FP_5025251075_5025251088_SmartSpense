# Rancanngan Aplikasi

## Arsitektur

```
             USER
               |
               v
        REACT FRONTEND
         (Vite + React)
               |
               v
           VALIDATION
               |
               v
           REST API
               |
               v
            BACKEND
               |
       +-------+-------+
       |       |       |
       v       v       v
  Controller Service Middleware
               |
               v
          Repository
               |
               v
             MODEL
               |
               v
            MYSQL
```

---

## Database Design (Entity)

## Core Entities

| No. | Tabel               | Fungsi                                   | Prioritas |
| --- | ------------------- | ---------------------------------------- | --------- |
| 1   | `users`             | Menyimpan akun pengguna                  |
| 2   | `wallets`           | Menyimpan dompet dan saldo               |
| 3   | `categories`        | Menyimpan kategori pemasukan/pengeluaran |
| 4   | `transactions`      | Menyimpan seluruh catatan transaksi      |
| 5   | `media`             | Menyimpan metadata foto struk            |
| 6   | `transaction_media` | Menghubungkan transaksi dengan media     |
| 7   | `transfers`         | Menyimpan detail transfer antar-wallet   |

## Table Details

### 1. users

| Kolom      | Tipe Data       | Key    | Keterangan                  |
| ---------- | --------------- | ------ | --------------------------- |
| id         | BIGINT UNSIGNED | PK     | ID pengguna                 |
| name       | VARCHAR(100)    |        | Nama pengguna               |
| email      | VARCHAR(150)    | UNIQUE | Email pengguna              |
| password   | VARCHAR(255)    |        | Password yang sudah di-hash |
| created_at | TIMESTAMP       |        | Waktu pembuatan             |
| updated_at | TIMESTAMP       |        | Waktu perubahan             |

### 2. wallets

| Kolom           | Tipe Data       | Key | Keterangan                                                |
| --------------- | --------------- | --- | --------------------------------------------------------- |
| id              | BIGINT UNSIGNED | PK  | ID wallet                                                 |
| user_id         | BIGINT UNSIGNED | FK  | Pemilik wallet                                            |
| name            | VARCHAR(100)    |     | Nama wallet                                               |
| type            | ENUM            |     | cash, bank, e_wallet, savings, payment, investment, other |
| initial_balance | DECIMAL(18,2)   |     | Saldo awal                                                |
| current_balance | DECIMAL(18,2)   |     | Saldo saat ini                                            |
| color           | VARCHAR(20)     |     | Warna wallet                                              |
| icon            | VARCHAR(100)    |     | Icon/emoji wallet                                         |
| is_archived     | BOOLEAN         |     | Status arsip                                              |
| created_at      | TIMESTAMP       |     | Waktu pembuatan                                           |
| updated_at      | TIMESTAMP       |     | Waktu perubahan                                           |

### 3. categories

| Kolom      | Tipe Data       | Key      | Keterangan              |
| ---------- | --------------- | -------- | ----------------------- |
| id         | BIGINT UNSIGNED | PK       | ID kategori             |
| user_id    | BIGINT UNSIGNED | FK, NULL | Pemilik kategori custom |
| name       | VARCHAR(100)    |          | Nama kategori           |
| type       | ENUM            |          | income atau expense     |
| icon       | VARCHAR(100)    |          | Icon kategori           |
| color      | VARCHAR(20)     |          | Warna kategori          |
| created_at | TIMESTAMP       |          | Waktu pembuatan         |
| updated_at | TIMESTAMP       |          | Waktu perubahan         |

### 4. transactions

| Kolom            | Tipe Data       | Key      | Keterangan                            |
| ---------------- | --------------- | -------- | ------------------------------------- |
| id               | BIGINT UNSIGNED | PK       | ID transaksi                          |
| user_id          | BIGINT UNSIGNED | FK       | Pemilik transaksi                     |
| wallet_id        | BIGINT UNSIGNED | FK       | Wallet terkait                        |
| category_id      | BIGINT UNSIGNED | FK, NULL | Kategori transaksi                    |
| type             | ENUM            |          | income, expense, transfer, adjustment |
| amount           | DECIMAL(18,2)   |          | Nominal transaksi                     |
| description      | TEXT            |          | Keterangan                            |
| transaction_date | DATETIME        |          | Tanggal transaksi                     |
| created_at       | TIMESTAMP       |          | Waktu pencatatan                      |
| updated_at       | TIMESTAMP       |          | Waktu perubahan                       |

### 5. media

| Kolom      | Tipe Data       | Key | Keterangan             |
| ---------- | --------------- | --- | ---------------------- |
| id         | BIGINT UNSIGNED | PK  | ID media               |
| user_id    | BIGINT UNSIGNED | FK  | Pemilik media          |
| file_name  | VARCHAR(255)    |     | Nama file              |
| file_path  | VARCHAR(500)    |     | Lokasi file            |
| mime_type  | VARCHAR(100)    |     | Tipe file              |
| file_size  | BIGINT UNSIGNED |     | Ukuran file dalam byte |
| created_at | TIMESTAMP       |     | Waktu upload           |

### 6. transaction_media

| Kolom          | Tipe Data       | Key | Keterangan   |
| -------------- | --------------- | --- | ------------ |
| id             | BIGINT UNSIGNED | PK  | ID relasi    |
| transaction_id | BIGINT UNSIGNED | FK  | ID transaksi |
| media_id       | BIGINT UNSIGNED | FK  | ID media     |

### 7. transfers

| Kolom                 | Tipe Data       | Key | Keterangan       |
| --------------------- | --------------- | --- | ---------------- |
| id                    | BIGINT UNSIGNED | PK  | ID transfer      |
| transaction_out_id    | BIGINT UNSIGNED | FK  | Transaksi keluar |
| transaction_in_id     | BIGINT UNSIGNED | FK  | Transaksi masuk  |
| source_wallet_id      | BIGINT UNSIGNED | FK  | Wallet asal      |
| destination_wallet_id | BIGINT UNSIGNED | FK  | Wallet tujuan    |
| amount                | DECIMAL(18,2)   |     | Nominal transfer |
| description           | TEXT            |     | Keterangan       |
| transfer_date         | DATETIME        |     | Tanggal transfer |
