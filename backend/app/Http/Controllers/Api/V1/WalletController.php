<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreWalletRequest;
use App\Http\Requests\Api\V1\UpdateWalletRequest;
use App\Http\Resources\Api\V1\WalletResource;
use App\Services\Wallet\WalletService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class WalletController extends Controller
{
    public function __construct(
        protected WalletService $walletService
    ) {}

    /**
     * GET /wallets
     */
    public function index(Request $request)
    {
      if ($request->query->has('include_archived')) {
    $value = filter_var(
        $request->query('include_archived'),
        FILTER_VALIDATE_BOOLEAN,
        FILTER_NULL_ON_FAILURE
    );

    $request->merge([
        'include_archived' => $value,
    ]);
}
        $filters = $request->validate([
            'include_archived' => ['sometimes', 'boolean'],
            'type' => [
                'sometimes',
                'in:cash,bank,e_wallet,savings,payment,investment,other',
            ],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $wallets = $this->walletService->getAll(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success([
            'items' => WalletResource::collection(
                $wallets->getCollection()
            )->resolve(),
            'pagination' => [
                'current_page' => $wallets->currentPage(),
                'last_page' => $wallets->lastPage(),
                'per_page' => $wallets->perPage(),
                'total' => $wallets->total(),
            ],
        ], 'Wallets retrieved successfully');
    }

    /**
     * POST /wallets
     */
    public function store(StoreWalletRequest $request)
    {
        $wallet = $this->walletService->create(
            (int) $request->user()->id,
            $request->validated()
        );

        return ApiResponse::success(
            WalletResource::make($wallet)->resolve(),
            'Wallet created successfully',
            201
        );
    }

    /**
     * GET /wallets/{id}
     */
    public function show(Request $request, int $id)
    {
        $wallet = $this->walletService->getById(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            WalletResource::make($wallet)->resolve(),
            'Wallet retrieved successfully'
        );
    }

    /**
     * PUT /wallets/{id}
     */
    public function update(UpdateWalletRequest $request, int $id)
    {
        $wallet = $this->walletService->update(
            (int) $request->user()->id,
            $id,
            $request->validated()
        );

        return ApiResponse::success(
            WalletResource::make($wallet)->resolve(),
            'Wallet updated successfully'
        );
    }

    /**
     * DELETE /wallets/{id}
     *
     * Mengarsipkan wallet, bukan menghapusnya.
     */
    public function destroy(Request $request, int $id)
    {
        $wallet = $this->walletService->archive(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            WalletResource::make($wallet)->resolve(),
            'Wallet archived successfully'
        );
    }

    /**
     * GET /wallets/{id}/transactions
     */
    public function transactions(Request $request, int $id)
    {
        $filters = $request->validate([
            'type' => ['sometimes', 'in:income,expense,transfer,adjustment'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => [
                'sometimes',
                'date',
                'after_or_equal:start_date',
            ],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $transactions = $this->walletService->getTransactions(
            (int) $request->user()->id,
            $id,
            $filters
        );

        $items = $transactions->getCollection()->map(
            function ($transaction) {
                $transfer = $transaction->outgoingTransfer
                    ?? $transaction->incomingTransfer;

                return [
                    'id' => $transaction->id,
                    'wallet_id' => $transaction->wallet_id,
                    'category_id' => $transaction->category_id,
                    'type' => $transaction->type,
                    'amount' => $transaction->amount,
                    'adjustment_direction' => $transaction->adjustment_direction,
                    'description' => $transaction->description,
                    'transaction_date' => $transaction->transaction_date,

                    'category' => $transaction->category
                        ? [
                            'id' => $transaction->category->id,
                            'name' => $transaction->category->name,
                            'type' => $transaction->category->type,
                        ]
                        : null,

                    'transfer' => $transfer
                        ? [
                            'id' => $transfer->id,
                            'source_wallet_id' => $transfer->source_wallet_id,
                            'destination_wallet_id' => $transfer->destination_wallet_id,
                            'amount' => $transfer->amount,
                            'description' => $transfer->description,
                            'transfer_date' => $transfer->transfer_date,
                        ]
                        : null,
                ];
            }
        );

        return ApiResponse::success([
            'items' => $items,
            'pagination' => [
                'current_page' => $transactions->currentPage(),
                'last_page' => $transactions->lastPage(),
                'per_page' => $transactions->perPage(),
                'total' => $transactions->total(),
            ],
        ], 'Wallet transactions retrieved successfully');
    }

    /**
     * GET /wallets/{id}/balance-history
     */
    public function balanceHistory(Request $request, int $id)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => [
                'sometimes',
                'date',
                'after_or_equal:start_date',
            ],
        ]);

        $history = $this->walletService->getBalanceHistory(
            (int) $request->user()->id,
            $id,
            $filters
        );

        return ApiResponse::success(
            $history,
            'Wallet balance history retrieved successfully'
        );
    }
}