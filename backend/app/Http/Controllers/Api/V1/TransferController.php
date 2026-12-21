<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreTransferRequest;
use App\Http\Requests\Api\V1\UpdateTransferRequest;
use App\Http\Resources\Api\V1\TransferResource;
use App\Services\Transfer\TransferService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class TransferController extends Controller
{
    public function __construct(
        protected TransferService $transferService
    ) {}

    /**
     * GET /transfers
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'source_wallet_id' => ['sometimes', 'integer', 'min:1'],
            'destination_wallet_id' => ['sometimes', 'integer', 'min:1'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => [
                'sometimes',
                'date',
                'after_or_equal:start_date',
            ],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $transfers = $this->transferService->getAll(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success([
            'items' => TransferResource::collection(
                $transfers->getCollection()
            )->resolve(),
            'pagination' => [
                'current_page' => $transfers->currentPage(),
                'last_page' => $transfers->lastPage(),
                'per_page' => $transfers->perPage(),
                'total' => $transfers->total(),
            ],
        ], 'Transfers retrieved successfully');
    }

    /**
     * POST /transfers
     */
    public function store(StoreTransferRequest $request)
    {
        $transfer = $this->transferService->create(
            (int) $request->user()->id,
            $request->validated()
        );

        return ApiResponse::success(
            TransferResource::make($transfer)->resolve(),
            'Transfer created successfully',
            201
        );
    }

    /**
     * GET /transfers/{id}
     */
    public function show(Request $request, int $id)
    {
        $transfer = $this->transferService->getById(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            TransferResource::make($transfer)->resolve(),
            'Transfer retrieved successfully'
        );
    }

    /**
     * PUT /transfers/{id}
     */
    public function update(UpdateTransferRequest $request, int $id)
    {
        $transfer = $this->transferService->update(
            (int) $request->user()->id,
            $id,
            $request->validated()
        );

        return ApiResponse::success(
            TransferResource::make($transfer)->resolve(),
            'Transfer updated successfully'
        );
    }

    /**
     * DELETE /transfers/{id}
     */
    public function destroy(Request $request, int $id)
    {
        $this->transferService->delete(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            null,
            'Transfer deleted successfully'
        );
    }
}
