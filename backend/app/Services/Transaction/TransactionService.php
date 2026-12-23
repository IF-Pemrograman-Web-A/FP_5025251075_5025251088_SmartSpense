<?php

namespace App\Services\Transaction;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\Transfer;
use App\Models\Wallet;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionService
{
    public function getAll(int $userId, array $filters = [])
    {
        return Transaction::query()
            ->whereHas('wallet', fn (Builder $query) =>
                $query->where('user_id', $userId)
            )
            ->with([
                'wallet',
                'category',
                'media',
                'outgoingTransfer',
                'incomingTransfer',
            ])
            ->when(
                isset($filters['wallet_id']),
                fn ($query) => $query->where('wallet_id', $filters['wallet_id'])
            )
            ->when(
                isset($filters['category_id']),
                fn ($query) => $query->where('category_id', $filters['category_id'])
            )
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
            ->when(
                isset($filters['search']) && trim($filters['search']) !== '',
                function ($query) use ($filters) {
                    $term = '%' . trim($filters['search']) . '%';
                    $query->where(function ($sub) use ($term) {
                        $sub->where('description', 'like', $term)
                            ->orWhereHas('category', fn ($cq) => $cq->where('name', 'like', $term))
                            ->orWhereHas('wallet', fn ($wq) => $wq->where('name', 'like', $term));
                    });
                }
            )
            ->when(
                isset($filters['min_amount']),
                fn ($query) => $query->where('amount', '>=', $filters['min_amount'])
            )
            ->when(
                isset($filters['max_amount']),
                fn ($query) => $query->where('amount', '<=', $filters['max_amount'])
            )
            ->when(
                true,
                function ($query) use ($filters) {
                    return match ($filters['sort'] ?? 'newest') {
                        'oldest' => $query->orderBy('transaction_date')->orderBy('id'),
                        'largest' => $query->orderByDesc('amount')->orderByDesc('transaction_date'),
                        'smallest' => $query->orderBy('amount')->orderByDesc('transaction_date'),
                        default => $query->orderByDesc('transaction_date')->orderByDesc('id'),
                    };
                }
            )
            ->paginate($filters['per_page'] ?? 10);
    }

    public function getById(int $userId, int $transactionId): Transaction
    {
        return Transaction::query()
            ->whereKey($transactionId)
            ->whereHas('wallet', fn (Builder $query) =>
                $query->where('user_id', $userId)
            )
            ->with([
                'wallet',
                'category',
                'media',
                'outgoingTransfer',
                'incomingTransfer',
            ])
            ->firstOrFail();
    }

    public function create(int $userId, array $data): Transaction
    {
        return DB::transaction(function () use ($userId, $data) {
            $walletIds = [(int) $data['wallet_id']];

            if (($data['type'] ?? null) === 'transfer') {
                $walletIds[] = (int) $data['destination_wallet_id'];
            }

            $wallets = $this->lockWallets($userId, $walletIds);

            $source = $wallets[(int) $data['wallet_id']];

            $this->ensureActiveWallet($source);
            $this->validateCategory(
                $userId,
                $data['category_id'] ?? null,
                $data['type']
            );

            if ($data['type'] === 'transfer') {
                $destination = $wallets[(int) $data['destination_wallet_id']];
                $this->ensureActiveWallet($destination);

                $amount = (float) $data['amount'];

                $this->ensureSufficientBalance($source, $amount);

                $out = Transaction::create([
                    'wallet_id' => $source->id,
                    'category_id' => null,
                    'type' => 'transfer',
                    'amount' => $data['amount'],
                    'description' => $data['description'] ?? null,
                    'transaction_date' => $data['transaction_date'],
                ]);

                $in = Transaction::create([
                    'wallet_id' => $destination->id,
                    'category_id' => null,
                    'type' => 'transfer',
                    'amount' => $data['amount'],
                    'description' => $data['description'] ?? null,
                    'transaction_date' => $data['transaction_date'],
                ]);

                Transfer::create([
                    'transaction_out_id' => $out->id,
                    'transaction_in_id' => $in->id,
                    'source_wallet_id' => $source->id,
                    'destination_wallet_id' => $destination->id,
                    'amount' => $data['amount'],
                    'description' => $data['description'] ?? null,
                    'transfer_date' => $data['transaction_date'],
                ]);

                $source->current_balance = $this->money(
                    (float) $source->current_balance - $amount
                );

                $destination->current_balance = $this->money(
                    (float) $destination->current_balance + $amount
                );

                $source->save();
                $destination->save();

                return $out->load([
                    'category',
                    'outgoingTransfer',
                    'incomingTransfer',
                ]);
            }

            $this->applyBalanceChange($source, $data, 1);

            $transaction = Transaction::create([
                'wallet_id' => $source->id,
                'category_id' => $data['category_id'] ?? null,
                'type' => $data['type'],
                'amount' => $data['amount'],
                'adjustment_direction' => $data['adjustment_direction'] ?? null,
                'description' => $data['description'] ?? null,
                'transaction_date' => $data['transaction_date'],
            ]);

            if ($transaction->type === 'expense' && $transaction->category_id) {
                app(\App\Services\Budget\BudgetService::class)->checkAndNotify($userId, (int) $transaction->category_id);
            }

            return $transaction->load([
                'wallet',
                'category',
                'media',
                'outgoingTransfer',
                'incomingTransfer',
            ]);
        });
    }

    public function update(
        int $userId,
        int $transactionId,
        array $data
    ): Transaction {
        return DB::transaction(function () use ($userId, $transactionId, $data) {
            $transaction = Transaction::query()
                ->whereKey($transactionId)
                ->whereHas('wallet', fn (Builder $query) =>
                    $query->where('user_id', $userId)
                )
                ->lockForUpdate()
                ->firstOrFail();

            if (empty($data)) {
                throw ValidationException::withMessages([
                    'transaction' => ['At least one field must be provided.'],
                ]);
            }

            $transfer = Transfer::query()
                ->where(function ($query) use ($transaction) {
                    $query->where('transaction_out_id', $transaction->id)
                        ->orWhere('transaction_in_id', $transaction->id);
                })
                ->lockForUpdate()
                ->first();

            $newType = $data['type'] ?? $transaction->type;

            if ($transfer) {
                if ($newType !== 'transfer') {
                    throw ValidationException::withMessages([
                        'type' => [
                            'A transfer transaction cannot be changed to another transaction type. Delete it and create a new transaction instead.',
                        ],
                    ]);
                }

                return $this->updateTransfer(
                    $userId,
                    $transaction,
                    $transfer,
                    $data
                );
            }

            if ($newType === 'transfer') {
                throw ValidationException::withMessages([
                    'type' => [
                        'An existing transaction cannot be changed into a transfer. Delete it and create a new transfer instead.',
                    ],
                ]);
            }

            $walletId = (int) ($data['wallet_id'] ?? $transaction->wallet_id);
            $wallets = $this->lockWallets(
                $userId,
                [$transaction->wallet_id, $walletId]
            );

            $oldWallet = $wallets[$transaction->wallet_id];
            $newWallet = $wallets[$walletId];

            $this->ensureActiveWallet($newWallet);

            $merged = array_merge([
                'type' => $transaction->type,
                'amount' => $transaction->amount,
                'adjustment_direction' => $transaction->adjustment_direction,
                'category_id' => $transaction->category_id,
            ], $data);

            $this->validateCategory(
                $userId,
                $merged['category_id'] ?? null,
                $merged['type']
            );

            $this->applyBalanceChange($oldWallet, [
                'type' => $transaction->type,
                'amount' => $transaction->amount,
                'adjustment_direction' => $transaction->adjustment_direction,
            ], -1);

            $this->applyBalanceChange($newWallet, $merged, 1);

            $transaction->fill([
                'wallet_id' => $walletId,
                'category_id' => $merged['category_id'] ?? null,
                'type' => $merged['type'],
                'amount' => $merged['amount'],
                'adjustment_direction' => $merged['type'] === 'adjustment'
                    ? ($merged['adjustment_direction'] ?? null)
                    : null,
                'description' => $merged['description'] ?? $transaction->description,
                'transaction_date' => $merged['transaction_date']
                    ?? $transaction->transaction_date,
            ]);

            $transaction->save();

            if ($transaction->type === 'expense' && $transaction->category_id) {
                app(\App\Services\Budget\BudgetService::class)->checkAndNotify($userId, (int) $transaction->category_id);
            }

            return $transaction->fresh([
                'wallet',
                'category',
                'media',
                'outgoingTransfer',
                'incomingTransfer',
            ]);
        });
    }

    private function updateTransfer(
        int $userId,
        Transaction $transaction,
        Transfer $transfer,
        array $data
    ): Transaction {
        $sourceId = (int) ($data['wallet_id'] ?? $transfer->source_wallet_id);
        $destinationId = (int) (
            $data['destination_wallet_id'] ?? $transfer->destination_wallet_id
        );

        if ($sourceId === $destinationId) {
            throw ValidationException::withMessages([
                'destination_wallet_id' => [
                    'Source and destination wallets must be different.',
                ],
            ]);
        }

        $wallets = $this->lockWallets(
            $userId,
            [
                $transfer->source_wallet_id,
                $transfer->destination_wallet_id,
                $sourceId,
                $destinationId,
            ]
        );

        $oldSource = $wallets[$transfer->source_wallet_id];
        $oldDestination = $wallets[$transfer->destination_wallet_id];
        $newSource = $wallets[$sourceId];
        $newDestination = $wallets[$destinationId];

        $this->ensureActiveWallet($newSource);
        $this->ensureActiveWallet($newDestination);

        $amount = (float) ($data['amount'] ?? $transfer->amount);

        // Kembalikan efek transfer sebelumnya.
        $oldSource->current_balance = $this->money(
            (float) $oldSource->current_balance + (float) $transfer->amount
        );

        $oldDestination->current_balance = $this->money(
            (float) $oldDestination->current_balance - (float) $transfer->amount
        );

        $this->ensureSufficientBalance($newSource, $amount);

        // Terapkan transfer yang baru.
        $newSource->current_balance = $this->money(
            (float) $newSource->current_balance - $amount
        );

        $newDestination->current_balance = $this->money(
            (float) $newDestination->current_balance + $amount
        );

        foreach ([$oldSource, $oldDestination, $newSource, $newDestination] as $wallet) {
            $wallet->save();
        }

        $description = $data['description'] ?? $transfer->description;
        $date = $data['transaction_date'] ?? $transfer->transfer_date;

        $transfer->update([
            'source_wallet_id' => $sourceId,
            'destination_wallet_id' => $destinationId,
            'amount' => $amount,
            'description' => $description,
            'transfer_date' => $date,
        ]);

        $out = Transaction::findOrFail($transfer->transaction_out_id);
        $in = Transaction::findOrFail($transfer->transaction_in_id);

        $out->update([
            'wallet_id' => $sourceId,
            'amount' => $amount,
            'description' => $description,
            'transaction_date' => $date,
        ]);

        $in->update([
            'wallet_id' => $destinationId,
            'amount' => $amount,
            'description' => $description,
            'transaction_date' => $date,
        ]);

        return $out->fresh([
            'category',
            'outgoingTransfer',
            'incomingTransfer',
        ]);
    }

    public function delete(int $userId, int $transactionId): void
    {
        DB::transaction(function () use ($userId, $transactionId) {
            $transaction = Transaction::query()
                ->whereKey($transactionId)
                ->whereHas('wallet', fn (Builder $query) =>
                    $query->where('user_id', $userId)
                )
                ->lockForUpdate()
                ->firstOrFail();

            $transfer = Transfer::query()
                ->where(function ($query) use ($transaction) {
                    $query->where('transaction_out_id', $transaction->id)
                        ->orWhere('transaction_in_id', $transaction->id);
                })
                ->lockForUpdate()
                ->first();

            if ($transfer) {
                $wallets = $this->lockWallets(
                    $userId,
                    [
                        $transfer->source_wallet_id,
                        $transfer->destination_wallet_id,
                    ]
                );

                $source = $wallets[$transfer->source_wallet_id];
                $destination = $wallets[$transfer->destination_wallet_id];

                $source->current_balance = $this->money(
                    (float) $source->current_balance + (float) $transfer->amount
                );

                $destination->current_balance = $this->money(
                    (float) $destination->current_balance - (float) $transfer->amount
                );

                $source->save();
                $destination->save();

                Transaction::whereKey($transfer->transaction_out_id)->delete();
                Transaction::whereKey($transfer->transaction_in_id)->delete();

                $transfer->delete();

                return;
            }

            $wallets = $this->lockWallets($userId, [$transaction->wallet_id]);
            $wallet = $wallets[$transaction->wallet_id];

            $this->applyBalanceChange($wallet, [
                'type' => $transaction->type,
                'amount' => $transaction->amount,
                'adjustment_direction' => $transaction->adjustment_direction,
            ], -1);

            $transaction->delete();
        });
    }

    private function lockWallets(int $userId, array $walletIds): array
    {
        $ids = array_values(array_unique(array_map('intval', $walletIds)));
        sort($ids);

        $wallets = Wallet::query()
            ->where('user_id', $userId)
            ->whereIn('id', $ids)
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        if ($wallets->count() !== count($ids)) {
            throw ValidationException::withMessages([
                'wallet_id' => ['One or more wallets do not belong to the authenticated user.'],
            ]);
        }

        return $wallets->all();
    }

    private function ensureActiveWallet(Wallet $wallet): void
    {
        if ($wallet->is_archived) {
            throw ValidationException::withMessages([
                'wallet_id' => ['Archived wallets cannot be used for transactions.'],
            ]);
        }
    }

    private function ensureSufficientBalance(Wallet $wallet, float $amount): void
    {
        if ((float) $wallet->current_balance < $amount) {
            throw ValidationException::withMessages([
                'amount' => ['Insufficient wallet balance.'],
            ]);
        }
    }

    private function validateCategory(
        int $userId,
        ?int $categoryId,
        string $type
    ): void {
        if (in_array($type, ['transfer', 'adjustment'], true)) {
            if ($categoryId !== null) {
                throw ValidationException::withMessages([
                    'category_id' => ['Category must be null for transfer and adjustment transactions.'],
                ]);
            }

            return;
        }

        if (!$categoryId) {
            throw ValidationException::withMessages([
                'category_id' => ['Category is required for income and expense transactions.'],
            ]);
        }

        $category = Category::query()
            ->whereKey($categoryId)
            ->where(function (Builder $query) use ($userId) {
                $query->whereNull('user_id')
                    ->orWhere('user_id', $userId);
            })
            ->first();

        if (!$category) {
            throw ValidationException::withMessages([
                'category_id' => ['The selected category is not available.'],
            ]);
        }

        if ($category->type !== $type) {
            throw ValidationException::withMessages([
                'category_id' => ['Category type must match transaction type.'],
            ]);
        }
    }

    private function applyBalanceChange(
        Wallet $wallet,
        array $data,
        int $multiplier
    ): void {
        $amount = (float) $data['amount'];

        $change = match ($data['type']) {
            'income' => $amount,
            'expense' => -$amount,
            'adjustment' => ($data['adjustment_direction'] ?? null) === 'increase'
                ? $amount
                : -$amount,
            default => 0,
        };

        $newBalance = (float) $wallet->current_balance + ($change * $multiplier);

        if ($newBalance < -0.00001) {
            throw ValidationException::withMessages([
                'amount' => ['Insufficient wallet balance.'],
            ]);
        }

        $wallet->current_balance = $this->money(max(0, $newBalance));
        $wallet->save();
    }

    private function money(float $amount): string
    {
        return number_format($amount, 2, '.', '');
    }
}
