# Rancanngan Aplikasi

## Arsitektur

```
             USER
               |
               v
         REACT FRONTEND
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

![Database](CDM.png)

## Core Entities

| No. | Tabel                    | Fungsi                        |
| --- | ------------------------ | ----------------------------- |
| 1   | `users`                  | Akun pengguna                 |
| 2   | `user_settings`          | Preferensi aplikasi           |
| 3   | `wallets`                | Dompet dan saldo              |
| 4   | `categories`             | Kategori income dan expense   |
| 5   | `transactions`           | Catatan seluruh transaksi     |
| 6   | `transfers`              | Detail perpindahan saldo      |
| 7   | `media`                  | Metadata file attachment      |
| 8   | `transaction_media`      | Relasi transaksi dengan media |
| 9   | `budgets`                | Anggaran pengguna             |
| 10  | `recurring_transactions` | Template transaksi berulang   |
| 11  | `notifications`          | Notifikasi budget dan sistem  |

## Table Details

### 1. users

| Kolom             | Tipe Data       | Key  | Keterangan             |
| ----------------- | --------------- | ---- | ---------------------- |
| id                | BIGINT UNSIGNED | PK   | ID pengguna            |
| name              | VARCHAR(100)    |      | Nama pengguna          |
| email             | VARCHAR(150)    | UQ   | Email pengguna         |
| password          | VARCHAR(255)    |      | Password hash          |
| email_verified_at | TIMESTAMP       | NULL | Waktu verifikasi email |
| created_at        | TIMESTAMP       |      | Waktu pembuatan        |
| updated_at        | TIMESTAMP       |      | Waktu perubahan        |

### 2. user_settings

| Kolom                    | Tipe Data        | Key    | Keterangan                  |
| ------------------------ | ---------------- | ------ | --------------------------- |
| id                       | BIGINT UNSIGNED  | PK     | ID settings                 |
| user_id                  | BIGINT UNSIGNED  | FK, UQ | Pemilik settings            |
| currency                 | VARCHAR(10)      |        | Default IDR                 |
| timezone                 | VARCHAR(50)      |        | Default Asia/Jakarta        |
| date_format              | VARCHAR(20)      |        | Format tanggal              |
| first_day_of_week        | TINYINT UNSIGNED |        | Hari pertama dalam seminggu |
| default_transaction_date | ENUM             |        | today atau last_used        |
| theme                    | ENUM             |        | light, dark, system         |
| created_at               | TIMESTAMP        |        | Waktu pembuatan             |
| updated_at               | TIMESTAMP        |        | Waktu perubahan             |

### 3. wallets

| Kolom           | Tipe Data       | Key  | Keterangan                                                |
| --------------- | --------------- | ---- | --------------------------------------------------------- |
| id              | BIGINT UNSIGNED | PK   | ID wallet                                                 |
| user_id         | BIGINT UNSIGNED | FK   | Pemilik wallet                                            |
| name            | VARCHAR(100)    |      | Nama wallet                                               |
| type            | ENUM            |      | cash, bank, e_wallet, savings, payment, investment, other |
| initial_balance | DECIMAL(18,2)   |      | Saldo awal                                                |
| current_balance | DECIMAL(18,2)   |      | Saldo terkini                                             |
| color           | VARCHAR(20)     | NULL | Warna wallet                                              |
| icon            | VARCHAR(100)    | NULL | Nama icon atau emoji                                      |
| image_path      | VARCHAR(500)    | NULL | Lokasi gambar logo                                        |
| is_default      | BOOLEAN         |      | Status sebagai default                                    |
| is_archived     | BOOLEAN         |      | Status arsip                                              |
| created_at      | TIMESTAMP       |      | Waktu pembuatan                                           |
| updated_at      | TIMESTAMP       |      | Waktu perubahan                                           |
| deleted_at      | TIMESTAMP       | NULL | Soft delete                                               |

### 4. categories

| Kolom       | Tipe Data       | Key      | Keterangan              |
| ----------- | --------------- | -------- | ----------------------- |
| id          | BIGINT UNSIGNED | PK       | ID kategori             |
| user_id     | BIGINT UNSIGNED | FK, NULL | Pemilik kategori custom |
| name        | VARCHAR(100)    |          | Nama kategori           |
| type        | ENUM            |          | income atau expense     |
| icon        | VARCHAR(100)    | NULL     | Icon kategori           |
| color       | VARCHAR(20)     | NULL     | Warna kategori          |
| description | TEXT            | NULL     | Deskripsi kategori      |
| created_at  | TIMESTAMP       |          | Waktu pembuatan         |
| updated_at  | TIMESTAMP       |          | Waktu perubahan         |
| deleted_at  | TIMESTAMP       | NULL     | Soft delete             |

### 5. transactions

| Kolom                | Tipe Data       | Key      | Keterangan                            |
| -------------------- | --------------- | -------- | ------------------------------------- |
| id                   | BIGINT UNSIGNED | PK       | ID transaksi                          |
| wallet_id            | BIGINT UNSIGNED | FK       | Wallet terkait                        |
| category_id          | BIGINT UNSIGNED | FK, NULL | Kategori transaksi                    |
| type                 | ENUM            |          | income, expense, transfer, adjustment |
| amount               | DECIMAL(18,2)   |          | Nominal transaksi                     |
| adjustment_direction | ENUM            |          | increase atau decrease                |
| description          | TEXT            | NULL     | Keterangan transaksi                  |
| transaction_date     | DATETIME        |          | Tanggal transaksi                     |
| created_at           | TIMESTAMP       |          | Waktu pencatatan                      |
| updated_at           | TIMESTAMP       |          | Waktu perubahan                       |
| deleted_at           | TIMESTAMP       | NULL     | Soft delete                           |

### 6. transfers

| Kolom                 | Tipe Data       | Key    | Keterangan       |
| --------------------- | --------------- | ------ | ---------------- |
| id                    | BIGINT UNSIGNED | PK     | ID transfer      |
| transaction_out_id    | BIGINT UNSIGNED | FK, UQ | Transaksi keluar |
| transaction_in_id     | BIGINT UNSIGNED | FK, UQ | Transaksi masuk  |
| source_wallet_id      | BIGINT UNSIGNED | FK     | Wallet asal      |
| destination_wallet_id | BIGINT UNSIGNED | FK     | Wallet tujuan    |
| amount                | DECIMAL(18,2)   |        | Nominal transfer |
| description           | TEXT            | NULL   | Keterangan       |
| transfer_date         | DATETIME        |        | Tanggal transfer |
| created_at            | TIMESTAMP       |        | Waktu pembuatan  |
| updated_at            | TIMESTAMP       |        | Waktu perubahan  |

### 7. media

| Kolom      | Tipe Data       | Key | Keterangan      |
| ---------- | --------------- | --- | --------------- |
| id         | BIGINT UNSIGNED | PK  | ID media        |
| user_id    | BIGINT UNSIGNED | FK  | Pemilik media   |
| file_name  | VARCHAR(255)    |     | Nama file       |
| file_path  | VARCHAR(500)    |     | Lokasi file     |
| mime_type  | VARCHAR(100)    |     | Format file     |
| file_size  | BIGINT UNSIGNED |     | Ukuran file     |
| created_at | TIMESTAMP       |     | Waktu upload    |
| updated_at | TIMESTAMP       |     | Waktu perubahan |

### 7. transaction_media

| Kolom          | Tipe Data       | Key | Keterangan   |
| -------------- | --------------- | --- | ------------ |
| id             | BIGINT UNSIGNED | PK  | ID relasi    |
| transaction_id | BIGINT UNSIGNED | FK  | ID transaksi |
| media_id       | BIGINT UNSIGNED | FK  | ID media     |

### 7. budgets

| Kolom            | Tipe Data       | Key  | Keterangan              |
| ---------------- | --------------- | ---- | ----------------------- |
| id               | BIGINT UNSIGNED | PK   | ID budget               |
| user_id          | BIGINT UNSIGNED | FK   | Pemilik budget          |
| category_id      | BIGINT UNSIGNED | FK   | Kategori expense        |
| name             | VARCHAR(100)    |      | Nama budget             |
| amount           | DECIMAL(18,2)   |      | Batas anggaran          |
| period           | ENUM            |      | weekly, monthly, yearly |
| start_date       | DATE            |      | Tanggal mulai           |
| end_date         | DATE            | NULL | Tanggal berakhir        |
| alert_thresholds | JSON            |      | Ambang notifikasi       |
| created_at       | TIMESTAMP       |      | Waktu pembuatan         |
| updated_at       | TIMESTAMP       |      | Waktu perubahan         |
| deleted_at       | TIMESTAMP       | NULL | Soft delete             |

### 8. recurring_transactions

| Kolom               | Tipe Data       | Key  | Keterangan                     |
| ------------------- | --------------- | ---- | ------------------------------ |
| id                  | BIGINT UNSIGNED | PK   | ID recurring                   |
| user_id             | BIGINT UNSIGNED | FK   | Pemilik                        |
| wallet_id           | BIGINT UNSIGNED | FK   | Wallet                         |
| category_id         | BIGINT UNSIGNED | FK   | Kategori                       |
| type                | ENUM            |      | income atau expense            |
| amount              | DECIMAL(18,2)   |      | Nominal                        |
| description         | TEXT            | NULL | Keterangan                     |
| frequency           | ENUM            |      | daily, weekly, monthly, yearly |
| start_date          | DATE            |      | Tanggal mulai                  |
| end_date            | DATE            | NULL | Tanggal berakhir               |
| next_execution_date | DATE            |      | Jadwal berikutnya              |
| last_executed_at    | TIMESTAMP       | NULL | Eksekusi terakhir              |
| is_active           | BOOLEAN         |      | Status aktif                   |
| created_at          | TIMESTAMP       |      | Waktu pembuatan                |
| updated_at          | TIMESTAMP       |      | Waktu perubahan                |

### 9. notifications

| Kolom      | Tipe Data       | Key      | Keterangan                              |
| ---------- | --------------- | -------- | --------------------------------------- |
| id         | BIGINT UNSIGNED | PK       | ID notifikasi                           |
| user_id    | BIGINT UNSIGNED | FK       | Pemilik notifikasi                      |
| budget_id  | BIGINT UNSIGNED | FK, NULL | Budget terkait                          |
| title      | VARCHAR(150)    |          | Judul                                   |
| message    | TEXT            |          | Isi notifikasi                          |
| type       | ENUM            |          | budget_warning, budget_exceeded, system |
| is_read    | BOOLEAN         |          | Status dibaca                           |
| created_at | TIMESTAMP       |          | Waktu pembuatan                         |
