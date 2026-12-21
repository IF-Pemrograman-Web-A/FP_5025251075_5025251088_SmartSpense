<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Statistics\StatisticsService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class StatisticsController extends Controller
{
    public function __construct(
        protected StatisticsService $statisticsService
    ) {}

    /**
     * GET /statistics/overview
     */
    public function overview(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);

        $data = $this->statisticsService->getOverview(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Statistics overview retrieved successfully.'
        );
    }

    /**
     * GET /statistics/income-expense
     */
    public function incomeExpense(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
            'group_by' => ['sometimes', 'in:daily,weekly,monthly'],
        ]);

        $data = $this->statisticsService->getIncomeExpense(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Income expense statistics retrieved successfully.'
        );
    }

    /**
     * GET /statistics/categories
     */
    public function categories(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
            'type' => ['sometimes', 'in:income,expense'],
        ]);

        $data = $this->statisticsService->getCategories(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Category statistics retrieved successfully.'
        );
    }

    /**
     * GET /statistics/wallets
     */
    public function wallets(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);

        $data = $this->statisticsService->getWallets(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Wallet statistics retrieved successfully.'
        );
    }

    /**
     * GET /statistics/comparison
     */
    public function comparison(Request $request)
    {
        $filters = $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
        ]);

        $data = $this->statisticsService->getComparison(
            $request->user()->id,
            $filters
        );

        return ApiResponse::success(
            $data,
            'Statistics comparison retrieved successfully.'
        );
    }
}
