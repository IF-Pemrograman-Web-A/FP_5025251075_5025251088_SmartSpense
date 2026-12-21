<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreBudgetRequest;
use App\Http\Requests\Api\V1\UpdateBudgetRequest;
use App\Http\Resources\Api\V1\BudgetResource;
use App\Services\Budget\BudgetService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    public function __construct(
        protected BudgetService $budgetService
    ) {}

    public function index(Request $request)
    {
        $filters = $request->validate([
            'category_id' => ['sometimes', 'integer', 'min:1'],
            'period' => ['sometimes', 'in:weekly,monthly,yearly'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $budgets = $this->budgetService->getAll(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success([
            'items' => BudgetResource::collection(
                $budgets->getCollection()
            )->resolve(),
            'pagination' => [
                'current_page' => $budgets->currentPage(),
                'last_page' => $budgets->lastPage(),
                'per_page' => $budgets->perPage(),
                'total' => $budgets->total(),
            ],
        ], 'Budgets retrieved successfully');
    }

    public function store(StoreBudgetRequest $request)
    {
        $budget = $this->budgetService->create(
            (int) $request->user()->id,
            $request->validated()
        );

        return ApiResponse::success(
            BudgetResource::make($budget)->resolve(),
            'Budget created successfully',
            201
        );
    }

    public function show(Request $request, int $id)
    {
        $budget = $this->budgetService->getById(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            BudgetResource::make($budget)->resolve(),
            'Budget retrieved successfully'
        );
    }

    public function update(UpdateBudgetRequest $request, int $id)
    {
        $budget = $this->budgetService->update(
            (int) $request->user()->id,
            $id,
            $request->validated()
        );

        return ApiResponse::success(
            BudgetResource::make($budget)->resolve(),
            'Budget updated successfully'
        );
    }

    public function destroy(Request $request, int $id)
    {
        $this->budgetService->delete(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            null,
            'Budget deleted successfully'
        );
    }

    public function progress(Request $request, int $id)
    {
        $progress = $this->budgetService->getProgress(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            $progress,
            'Budget progress retrieved successfully'
        );
    }

    public function summary(Request $request)
    {
        $summary = $this->budgetService->getSummary(
            (int) $request->user()->id
        );

        return ApiResponse::success(
            $summary,
            'Budget summary retrieved successfully'
        );
    }
}
