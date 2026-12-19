<?php

namespace App\Services\Wallet;

use App\Models\Wallet;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class WalletService
{
    /**
     * Mengunci row user agar perubahan default wallet
     * milik user yang sama berjalan secara berurutan.
     */
    private function lockUser(int $userId): void
    {
        DB::table('users')
            ->where('id', $userId)
            ->lockForUpdate()
            ->first();
    }

    /**
     * Mengambil seluruh wallet milik user.
     */
    public function getAll(int $userId, array $filters = [])
    {
        return Wallet::query()
            ->where('user_id', $userId)
            ->when(
                !($filters['include_archived'] ?? false),
                fn (Builder $query) => $query->where('is_archived', false)
            )
            ->when(
                isset($filters['type']),
                fn (Builder $query) => $query->where('type', $filters['type'])
            )
            ->latest()
            ->paginate($filters['per_page'] ?? 10);
    }

    /**
     * Membuat wallet baru.
     */
    public function create(int $userId, array $data): Wallet
    {
        return DB::transaction(function () use ($userId, $data) {
            $this->lockUser($userId);

            $hasDefault = Wallet::where('user_id', $userId)
                ->where('is_default', true)
                ->where('is_archived', false)
                ->exists();

            // Wallet pertama otomatis menjadi default.
            $isDefault = !$hasDefault
                || (
                    isset($data['is_default'])
                    && filter_var($data['is_default'], FILTER_VALIDATE_BOOLEAN)
                );

            // Jika wallet baru menjadi default, lepaskan default sebelumnya.
            if ($isDefault) {
                Wallet::where('user_id', $userId)
                    ->where('is_default', true)
                    ->update(['is_default' => false]);
            }

            $initialBalance = $data['initial_balance'] ?? 0;

            $wallet = Wallet::create([
                'user_id' => $userId,
                'name' => $data['name'],
                'type' => $data['type'],
                'initial_balance' => $initialBalance,
                'current_balance' => $initialBalance,
                'color' => $data['color'] ?? null,
                'icon' => $data['icon'] ?? null,
                'image_path' => $data['image_path'] ?? null,
                'is_default' => $isDefault,
            ]);

            $wallet->refresh();

            return $wallet;

        });
    }

    /**
     * Mengambil detail wallet berdasarkan ID.
     * Wallet harus dimiliki oleh user yang sedang login.
     */
    public function getById(int $userId, int $walletId): Wallet
    {
        return Wallet::where('user_id', $userId)
            ->whereKey($walletId)
            ->firstOrFail();
    }

    /**
     * Memperbarui wallet.
     */
    public function update(int $userId, int $walletId, array $data): Wallet
    {
        return DB::transaction(function () use ($userId, $walletId, $data) {
            $this->lockUser($userId);

            $wallet = Wallet::where('user_id', $userId)
                ->whereKey($walletId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($wallet->is_archived) {
                throw ValidationException::withMessages([
                    'wallet' => ['Archived wallets cannot be updated.'],
                ]);
            }

            if (array_key_exists('is_default', $data)) {
                $requestedDefault = filter_var(
                    $data['is_default'],
                    FILTER_VALIDATE_BOOLEAN
                );

                // Default wallet tidak boleh dilepas tanpa pengganti.
                if ($wallet->is_default && !$requestedDefault) {
                    throw ValidationException::withMessages([
                        'is_default' => [
                            'Choose another default wallet before changing this wallet.',
                        ],
                    ]);
                }

                // Menjadikan wallet ini sebagai default.
                if ($requestedDefault) {
                    Wallet::where('user_id', $userId)
                        ->where('id', '!=', $walletId)
                        ->where('is_archived', false)
                        ->update(['is_default' => false]);
                }

                $data['is_default'] = $requestedDefault;
            }

            $wallet->fill($data);
            $wallet->save();

            return $wallet->fresh();
        });
    }

    /**
     * Mengarsipkan wallet.
     *
     * Tidak menghapus record maupun transaksi wallet.
     */
    public function archive(int $userId, int $walletId): Wallet
    {
        return DB::transaction(function () use ($userId, $walletId) {
            $this->lockUser($userId);

            $wallet = Wallet::where('user_id', $userId)
                ->whereKey($walletId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($wallet->is_archived) {
                throw ValidationException::withMessages([
                    'wallet' => ['Wallet is already archived.'],
                ]);
            }

            // Jika wallet yang diarsipkan adalah default,
            // pilih wallet aktif lain sebagai penggantinya.
            if ($wallet->is_default) {
                $replacement = Wallet::where('user_id', $userId)
                    ->where('id', '!=', $walletId)
                    ->where('is_archived', false)
                    ->orderBy('created_at')
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->first();

                if (!$replacement) {
                    throw ValidationException::withMessages([
                        'wallet' => [
                            'Create another active wallet before archiving the default wallet.',
                        ],
                    ]);
                }

                $replacement->update([
                    'is_default' => true,
                ]);
            }

            $wallet->update([
                'is_archived' => true,
                'is_default' => false,
            ]);

            return $wallet->fresh();
        });
    }

    /**
     * Mengambil riwayat transaksi wallet.
     */
    public function getTransactions(
        int $userId,
        int $walletId,
        array $filters = []
    ) {
        $wallet = $this->getById($userId, $walletId);

        return $wallet->transactions()
            ->with([
                'category',
                'outgoingTransfer',
                'incomingTransfer',
            ])
            ->when(
                isset($filters['type']),
                fn ($query) => $query->where('type', $filters['type'])
            )
            ->when(
                isset($filters['start_date']),
                fn ($query) => $query->whereDate(
                    'transaction_date',
                    '>=',
                    $filters['start_date']
                )
            )
            ->when(
                isset($filters['end_date']),
                fn ($query) => $query->whereDate(
                    'transaction_date',
                    '<=',
                    $filters['end_date']
                )
            )
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate($filters['per_page'] ?? 10);
    }

    /**
     * Mengambil riwayat perubahan saldo wallet.
     *
     * Saldo dihitung dari initial_balance dan seluruh
     * transaksi yang relevan secara kronologis.
     */
    public function getBalanceHistory(
        int $userId,
        int $walletId,
        array $filters = []
    ): array {
        $wallet = $this->getById($userId, $walletId);

        $transactions = $wallet->transactions()
            ->with([
                'outgoingTransfer',
                'incomingTransfer',
            ])
            ->when(
                isset($filters['end_date']),
                fn ($query) => $query->whereDate(
                    'transaction_date',
                    '<=',
                    $filters['end_date']
                )
            )
            ->orderBy('transaction_date')
            ->orderBy('id')
            ->get();

        $balance = (float) $wallet->initial_balance;
        $history = [];

        foreach ($transactions as $transaction) {
            $amount = (float) $transaction->amount;

            $change = match ($transaction->type) {
                'income' => $amount,

                'expense' => -$amount,

                'adjustment' => $transaction->adjustment_direction === 'increase'
                    ? $amount
                    : -$amount,

                'transfer' => $transaction->outgoingTransfer
                    ? -$amount
                    : (
                        $transaction->incomingTransfer
                            ? $amount
                            : 0
                    ),

                default => 0,
            };

            $balance += $change;

            // Transaksi sebelum start_date tetap dihitung
            // untuk mendapatkan saldo awal periode yang benar.
            if (
                isset($filters['start_date']) &&
                $transaction->transaction_date->toDateString()
                    < $filters['start_date']
            ) {
                continue;
            }

            $history[] = [
                'transaction_id' => $transaction->id,
                'transaction_date' => $transaction->transaction_date,
                'type' => $transaction->type,
                'description' => $transaction->description,
                'amount' => $transaction->amount,
                'balance_change' => number_format(
                    $change,
                    2,
                    '.',
                    ''
                ),
                'balance_after' => number_format(
                    $balance,
                    2,
                    '.',
                    ''
                ),
            ];
        }

        return [
            'initial_balance' => $wallet->initial_balance,
            'current_balance' => $wallet->current_balance,
            'calculated_balance' => number_format(
                $balance,
                2,
                '.',
                ''
            ),
            'history' => $history,
        ];
    }
}