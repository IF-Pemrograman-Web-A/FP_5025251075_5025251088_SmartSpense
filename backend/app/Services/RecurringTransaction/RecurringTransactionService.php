<?php

namespace App\Services\RecurringTransaction;

use App\Models\Category;
use App\Models\RecurringTransaction;
use App\Models\Wallet;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RecurringTransactionService
{
    public function getAll(int $userId, array $filters = []): LengthAwarePaginator
    {
        return RecurringTransaction::query()
            ->where('user_id', $userId)
            ->with(['wallet', 'category'])
            ->when(
                isset($filters['type']),
                fn ($query) => $query->where('type', $filters['type'])
            )
            ->when(
                isset($filters['frequency']),
                fn ($query) => $query->where('frequency', $filters['frequency'])
            )
            ->when(
                isset($filters['is_active']),
                fn ($query) => $query->where('is_active', $filters['is_active'])
            )
            ->latest()
            ->paginate($filters['per_page'] ?? 10);
    }

    public function create(int $userId, array $data): RecurringTransaction
    {
        $this->validateWallet($userId, $data['wallet_id']);
        $this->validateCategory($userId, $data['category_id'], $data['type']);

        return DB::transaction(function () use ($userId, $data) {
            $recurring = RecurringTransaction::create([
                'user_id' => $userId,
                'wallet_id' => $data['wallet_id'],
                'category_id' => $data['category_id'],
                'type' => $data['type'],
                'amount' => $data['amount'],
                'description' => $data['description'] ?? null,
                'frequency' => $data['frequency'],
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'] ?? null,
                'next_execution_date' => $data['start_date'],
                'is_active' => true,
            ]);

            return $recurring->load(['wallet', 'category']);
        });
    }

    public function getById(int $userId, int $id): RecurringTransaction
    {
        return RecurringTransaction::query()
            ->where('user_id', $userId)
            ->with(['wallet', 'category'])
            ->findOrFail($id);
    }

    public function update(int $userId, int $id, array $data): RecurringTransaction
    {
        return DB::transaction(function () use ($userId, $id, $data) {
            $recurring = RecurringTransaction::query()
                ->where('user_id', $userId)
                ->lockForUpdate()
                ->findOrFail($id);

            if (empty($data)) {
                throw ValidationException::withMessages([
                    'data' => ['At least one field must be provided.'],
                ]);
            }

            $merged = array_merge($recurring->toArray(), $data);

            if (isset($data['wallet_id'])) {
                $this->validateWallet($userId, $data['wallet_id']);
            }

            if (isset($data['category_id']) || isset($data['type'])) {
                $this->validateCategory(
                    $userId,
                    $merged['category_id'],
                    $merged['type']
                );
            }

            if (
                !empty($merged['end_date']) &&
                $merged['end_date'] < $merged['start_date']
            ) {
                throw ValidationException::withMessages([
                    'end_date' => ['End date must be on or after start date.'],
                ]);
            }

            $recurring->fill($data);
            $recurring->save();

            return $recurring->load(['wallet', 'category']);
        });
    }

    public function delete(int $userId, int $id): void
    {
        $recurring = RecurringTransaction::query()
            ->where('user_id', $userId)
            ->findOrFail($id);

        $recurring->delete();
    }

    public function toggle(int $userId, int $id): RecurringTransaction
    {
        return DB::transaction(function () use ($userId, $id) {
            $recurring = RecurringTransaction::query()
                ->where('user_id', $userId)
                ->lockForUpdate()
                ->findOrFail($id);

            $recurring->is_active = !$recurring->is_active;
            $recurring->save();

            return $recurring->load(['wallet', 'category']);
        });
    }

    /**
     * Jalankan transaksi berulang yang jatuh tempo untuk user (atau satu item spesifik).
     */
    public function executeDue(int $userId, ?int $recurringId = null, bool $forceOne = false): array
    {
        $txService = app(\App\Services\Transaction\TransactionService::class);
        $query = RecurringTransaction::query()
            ->where('user_id', $userId)
            ->when($recurringId !== null, fn ($q) => $q->whereKey($recurringId))
            ->when(!$forceOne, fn ($q) => $q->where('is_active', true)->whereDate('next_execution_date', '<=', today()));

        $ids = $query->pluck('id');
        $executed = [];
        $errors = [];

        foreach ($ids as $id) {
            try {
                DB::transaction(function () use ($userId, $id, $forceOne, $txService, &$executed) {
                    $r = RecurringTransaction::query()
                        ->where('user_id', $userId)
                        ->lockForUpdate()
                        ->findOrFail($id);

                    $ranAny = false;
                    while ($r->is_active && ($forceOne && !$ranAny || $r->next_execution_date->lte(today()))) {
                        if (!$forceOne && $r->end_date && $r->next_execution_date->gt($r->end_date)) {
                            $r->is_active = false;
                            break;
                        }

                        $execDate = ($forceOne && $r->next_execution_date->gt(today()))
                            ? today()->toDateString()
                            : $r->next_execution_date->toDateString();

                        $tx = $txService->create($r->user_id, [
                            'wallet_id' => $r->wallet_id,
                            'category_id' => $r->category_id,
                            'type' => $r->type,
                            'amount' => $r->amount,
                            'description' => $r->description ?: 'Transaksi berulang',
                            'transaction_date' => $execDate . ' 12:00:00',
                        ]);

                        $executed[] = [
                            'recurring_id' => $r->id,
                            'transaction_id' => $tx->id,
                            'date' => $execDate,
                            'amount' => $r->amount,
                            'type' => $r->type,
                        ];

                        $d = $r->next_execution_date->copy();
                        $r->next_execution_date = match ($r->frequency) {
                            'daily' => $d->addDay(),
                            'weekly' => $d->addWeek(),
                            'monthly' => $d->addMonthNoOverflow(),
                            'yearly' => $d->addYearNoOverflow(),
                        };
                        $r->last_executed_at = now();

                        if ($r->end_date && $r->next_execution_date->gt($r->end_date)) {
                            $r->is_active = false;
                        }

                        $ranAny = true;
                        if ($forceOne) {
                            break;
                        }
                    }

                    $r->save();
                });
            } catch (\Throwable $e) {
                $errors[] = [
                    'recurring_id' => $id,
                    'message' => $e->getMessage(),
                ];
            }
        }

        return [
            'executed_count' => count($executed),
            'executed' => $executed,
            'errors' => $errors,
        ];
    }

    private function validateWallet(int $userId, int $walletId): void
    {
        $wallet = Wallet::query()
            ->where('user_id', $userId)
            ->whereKey($walletId)
            ->first();

        if (!$wallet || $wallet->is_archived) {
            throw ValidationException::withMessages([
                'wallet_id' => ['The selected wallet is invalid or archived.'],
            ]);
        }
    }

    private function validateCategory(
        int $userId,
        int $categoryId,
        string $type
    ): void {
        $category = Category::query()
            ->whereKey($categoryId)
            ->where(function ($query) use ($userId) {
                $query->whereNull('user_id')
                    ->orWhere('user_id', $userId);
            })
            ->first();

        if (!$category || $category->type !== $type) {
            throw ValidationException::withMessages([
                'category_id' => [
                    'The selected category is invalid or does not match the transaction type.',
                ],
            ]);
        }
    }
}
