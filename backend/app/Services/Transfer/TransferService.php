<?php

namespace App\Services\Transfer;

use App\Models\Transfer;
use App\Services\Transaction\TransactionService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransferService
{
    protected TransactionService $transactionService;

    public function __construct(TransactionService $transactionService)
    {
        $this->transactionService = $transactionService;
    }

    /**
     * Get all transfers belonging to authenticated user.
     */
    public function getAll(int $userId, array $filters = [])
    {
        $query = Transfer::query()
            ->whereHas('sourceWallet', function (Builder $query) use ($userId) {
                $query->where('user_id', $userId);
            })
            ->with([
                'sourceWallet',
                'destinationWallet',
                'outgoingTransaction',
                'incomingTransaction',
            ]);

        if (!empty($filters['source_wallet_id'])) {
            $query->where('source_wallet_id', $filters['source_wallet_id']);
        }

        if (!empty($filters['destination_wallet_id'])) {
            $query->where('destination_wallet_id', $filters['destination_wallet_id']);
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('transfer_date', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('transfer_date', '<=', $filters['end_date']);
        }

        return $query
            ->latest('transfer_date')
            ->paginate($filters['per_page'] ?? 15);
    }

    /**
     * Get transfer detail.
     */
    public function getById(int $userId, int $id): Transfer
    {
        return $this->findUserTransfer($userId, $id);
    }

    /**
     * Create a transfer.
     */
    public function create(int $userId, array $data): Transfer
    {
        $payload = [
            'wallet_id' => $data['source_wallet_id'],
            'destination_wallet_id' => $data['destination_wallet_id'],
            'type' => 'transfer',
            'amount' => $data['amount'],
            'description' => $data['description'] ?? null,
            'transaction_date' => $data['transfer_date'],
        ];

        return DB::transaction(function () use ($userId, $payload) {
            $transaction = $this->transactionService->create($userId, $payload);

            return Transfer::with([
                'sourceWallet',
                'destinationWallet',
                'outgoingTransaction',
                'incomingTransaction',
            ])->where('transaction_out_id', $transaction->id)->firstOrFail();
        });
    }

    /**
     * Update an existing transfer.
     */
    public function update(int $userId, int $id, array $data): Transfer
    {
        return DB::transaction(function () use ($userId, $id, $data) {
            $transfer = $this->findUserTransfer($userId, $id);

            $merged = [
                'source_wallet_id' => $data['source_wallet_id']
                    ?? $transfer->source_wallet_id,
                'destination_wallet_id' => $data['destination_wallet_id']
                    ?? $transfer->destination_wallet_id,
                'amount' => $data['amount'] ?? $transfer->amount,
                'description' => array_key_exists('description', $data)
                    ? $data['description']
                    : $transfer->description,
                'transfer_date' => $data['transfer_date']
                    ?? $transfer->transfer_date,
            ];

            if (
                $merged['source_wallet_id'] === $merged['destination_wallet_id']
                || (int) $merged['source_wallet_id'] === (int) $merged['destination_wallet_id']
            ) {
                throw ValidationException::withMessages([
                    'destination_wallet_id' => [
                        'Source and destination wallets must be different.',
                    ],
                ]);
            }

            $this->transactionService->update(
                $userId,
                $transfer->transaction_out_id,
                [
                    'wallet_id' => $merged['source_wallet_id'],
                    'destination_wallet_id' => $merged['destination_wallet_id'],
                    'amount' => $merged['amount'],
                    'description' => $merged['description'],
                    'transaction_date' => $merged['transfer_date'],
                ]
            );

            return $this->findUserTransfer($userId, $id);
        });
    }

    /**
     * Delete a transfer.
     */
    public function delete(int $userId, int $id): void
    {
        $transfer = $this->findUserTransfer($userId, $id);

        $this->transactionService->delete(
            $userId,
            $transfer->transaction_out_id
        );
    }

    /**
     * Find transfer owned by authenticated user.
     */
    private function findUserTransfer(int $userId, int $id): Transfer
    {
        return Transfer::query()
            ->whereHas('sourceWallet', function (Builder $query) use ($userId) {
                $query->where('user_id', $userId);
            })
            ->with([
                'sourceWallet',
                'destinationWallet',
                'outgoingTransaction',
                'incomingTransaction',
            ])
            ->findOrFail($id);
    }
}
