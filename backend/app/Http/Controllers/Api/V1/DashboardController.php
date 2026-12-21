<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Dashboard\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(
        protected DashboardService $dashboardService
    ) {}

    /**
     * GET /dashboard/summary
     */
    public function summary(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);

        $data = $this->dashboardService->getSummary(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Dashboard summary retrieved successfully.'
        );
    }

    /**
     * GET /dashboard/wallets
     */
    public function wallets(Request $request)
    {
        $data = $this->dashboardService->getWallets(
            $request->user()->id
        );

        return ApiResponse::success(
            $data,
            'Dashboard wallets retrieved successfully.'
        );
    }

    /**
     * GET /dashboard/expense-breakdown
     */
    public function expenseBreakdown(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);

        $data = $this->dashboardService->getExpenseBreakdown(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Expense breakdown retrieved successfully.'
        );
    }

    /**
     * GET /dashboard/income-expense
     */
    public function incomeExpense(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
            'group_by' => ['sometimes', 'in:daily,monthly'],
        ]);

        $data = $this->dashboardService->getIncomeExpense(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Income expense data retrieved successfully.'
        );
    }

    /**
     * GET /dashboard/recent-transactions
     */
    public function recentTransactions(Request $request)
    {
        $validated = $request->validate([
            'limit' => ['sometimes', 'integer', 'min:1', 'max:20'],
        ]);

        $data = $this->dashboardService->getRecentTransactions(
            $request->user()->id,
            $validated['limit'] ?? 5
        );

        return ApiResponse::success(
            $data,
            'Recent transactions retrieved successfully.'
        );
    }

    /**
     * GET /dashboard/financial-overview
     */
    public function financialOverview(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);

        $data = $this->dashboardService->getFinancialOverview(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Financial overview retrieved successfully.'
        );
    }
}
