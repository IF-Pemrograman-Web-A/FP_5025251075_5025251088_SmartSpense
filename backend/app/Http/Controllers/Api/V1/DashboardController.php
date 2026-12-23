<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\TransactionResource;
use App\Services\Dashboard\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(
        protected DashboardService $dashboardService
    ) {}

    public function summary(Request $request)
    {
        $filters = $this->validateFilters($request);

        $data = $this->dashboardService->getSummary(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success($data, 'Dashboard summary retrieved successfully');
    }

    public function expenseBreakdown(Request $request)
    {
        $filters = $this->validateFilters($request);

        $data = $this->dashboardService->getExpenseBreakdown(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success($data, 'Expense breakdown retrieved successfully');
    }

    public function incomeExpense(Request $request)
    {
        $filters = $this->validateFilters($request);

        $data = $this->dashboardService->getIncomeExpense(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success($data, 'Income vs expense retrieved successfully');
    }

    public function wallets(Request $request)
    {
        $data = $this->dashboardService->getWallets(
            (int) $request->user()->id
        );

        return ApiResponse::success($data, 'Dashboard wallets retrieved successfully');
    }

    public function financialOverview(Request $request)
    {
        $filters = $this->validateFilters($request);

        $data = $this->dashboardService->getFinancialOverview(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success($data, 'Financial overview retrieved successfully');
    }

    public function recentTransactions(Request $request)
    {
        $validated = $request->validate([
            'limit' => ['sometimes', 'integer', 'min:1', 'max:50'],
            'wallet_id' => ['sometimes', 'integer', 'min:1'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);

        $transactions = $this->dashboardService->getRecentTransactions(
            (int) $request->user()->id,
            (int) ($validated['limit'] ?? 5),
            $validated
        );

        return ApiResponse::success(
            TransactionResource::collection($transactions)->resolve(),
            'Recent transactions retrieved successfully'
        );
    }

    private function validateFilters(Request $request): array
    {
        return $request->validate([
            'wallet_id' => ['sometimes', 'integer', 'min:1'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);
    }
}