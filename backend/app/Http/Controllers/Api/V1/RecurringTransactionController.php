<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreRecurringTransactionRequest;
use App\Http\Requests\Api\V1\UpdateRecurringTransactionRequest;
use App\Http\Resources\Api\V1\RecurringTransactionResource;
use App\Services\RecurringTransaction\RecurringTransactionService;
use Illuminate\Http\Request;
use App\Support\ApiResponse;

class RecurringTransactionController extends Controller
{
    public function __construct(
        private RecurringTransactionService $service
    ) {}

    public function index(Request $request)
    {
        $filters = $request->only([
            'type',
            'frequency',
            'is_active',
            'per_page',
        ]);

        $paginator = $this->service->getAll(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success([
            'items' => RecurringTransactionResource::collection(
                $paginator->items()
            )->resolve(),
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ], 'Recurring transactions retrieved successfully.');
    }

    public function store(StoreRecurringTransactionRequest $request)
    {
        $recurring = $this->service->create(
            $request->user()->id,
            $request->validated()
        );

        return ApiResponse::success(
            (new RecurringTransactionResource($recurring))->resolve(),
            'Recurring transaction created successfully.',
            201
        );
    }

    public function show(Request $request, int $id)
    {
        $recurring = $this->service->getById(
            $request->user()->id,
            $id
        );

        return ApiResponse::success(
            (new RecurringTransactionResource($recurring))->resolve(),
            'Recurring transaction retrieved successfully.'
        );
    }

    public function update(
        UpdateRecurringTransactionRequest $request,
        int $id
    ) {
        $recurring = $this->service->update(
            $request->user()->id,
            $id,
            $request->validated()
        );

        return ApiResponse::success(
            (new RecurringTransactionResource($recurring))->resolve(),
            'Recurring transaction updated successfully.'
        );
    }

    public function destroy(Request $request, int $id)
    {
        $this->service->delete($request->user()->id, $id);

        return ApiResponse::success(
            null,
            'Recurring transaction deleted successfully.'
        );
    }

    public function toggle(Request $request, int $id)
    {
        $recurring = $this->service->toggle(
            $request->user()->id,
            $id
        );

        return ApiResponse::success(
            (new RecurringTransactionResource($recurring))->resolve(),
            'Recurring transaction status updated successfully.'
        );
    }

    public function runDue(Request $request)
    {
        $result = $this->service->executeDue((int) $request->user()->id);

        return ApiResponse::success(
            $result,
            $result['executed_count'] > 0
                ? "{$result['executed_count']} transaksi berulang berhasil dijalankan."
                : 'Tidak ada transaksi berulang yang jatuh tempo.'
        );
    }

    public function execute(Request $request, int $id)
    {
        $result = $this->service->executeDue((int) $request->user()->id, $id, true);

        if (!empty($result['errors'])) {
            return ApiResponse::error(
                $result['errors'][0]['message'] ?? 'Gagal menjalankan transaksi berulang.',
                422,
                $result['errors']
            );
        }

        return ApiResponse::success(
            $result,
            'Transaksi berulang berhasil dijalankan sekarang.'
        );
    }
}
