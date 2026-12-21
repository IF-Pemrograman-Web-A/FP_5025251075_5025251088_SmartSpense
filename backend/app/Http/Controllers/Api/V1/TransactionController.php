<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreTransactionRequest;
use App\Http\Requests\Api\V1\UpdateTransactionRequest;
use App\Http\Resources\Api\V1\TransactionResource;
use App\Services\Transaction\TransactionService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function __construct(
        protected TransactionService $transactionService
    ) {}

    /**
     * GET /transactions
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'wallet_id' => ['sometimes', 'integer', 'min:1'],
            'category_id' => ['sometimes', 'integer', 'min:1'],
            'type' => ['sometimes', 'in:income,expense,transfer,adjustment'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => [
                'sometimes',
                'date',
                'after_or_equal:start_date',
            ],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $transactions = $this->transactionService->getAll(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success([
            'items' => TransactionResource::collection(
                $transactions->getCollection()
            )->resolve(),
            'pagination' => [
                'current_page' => $transactions->currentPage(),
                'last_page' => $transactions->lastPage(),
                'per_page' => $transactions->perPage(),
                'total' => $transactions->total(),
            ],
        ], 'Transactions retrieved successfully');
    }

    /**
     * POST /transactions
     */
    public function store(StoreTransactionRequest $request)
    {
        $transaction = $this->transactionService->create(
            (int) $request->user()->id,
            $request->validated()
        );

        return ApiResponse::success(
            TransactionResource::make($transaction)->resolve(),
            'Transaction created successfully',
            201
        );
    }

    /**
     * GET /transactions/{id}
     */
    public function show(Request $request, int $id)
    {
        $transaction = $this->transactionService->getById(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            TransactionResource::make($transaction)->resolve(),
            'Transaction retrieved successfully'
        );
    }

    /**
     * PUT /transactions/{id}
     */
    public function update(UpdateTransactionRequest $request, int $id)
    {
        $transaction = $this->transactionService->update(
            (int) $request->user()->id,
            $id,
            $request->validated()
        );

        return ApiResponse::success(
            TransactionResource::make($transaction)->resolve(),
            'Transaction updated successfully'
        );
    }

    /**
     * DELETE /transactions/{id}
     */
    public function destroy(Request $request, int $id)
    {
        $this->transactionService->delete(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            null,
            'Transaction deleted successfully'
        );
    }
}
