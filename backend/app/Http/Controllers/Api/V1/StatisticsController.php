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

    private function filters(Request $request): array
    {
        return $request->validate([
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
            'month' => ['sometimes', 'integer', 'between:1,12'],
            'year' => ['sometimes', 'integer', 'between:2000,2100'],
            'wallet_id' => ['sometimes', 'integer', 'min:1'],
            'category_id' => ['sometimes', 'integer', 'min:1'],
            'type' => ['sometimes', 'in:income,expense,transfer,adjustment'],
            'compare_previous' => ['sometimes', 'boolean'],
            'group_by' => ['sometimes', 'in:daily,weekly,monthly'],
        ]);
    }

    public function balanceTrend(Request $request)
    {
        $data = $this->statisticsService->getBalanceTrend(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Balance trend retrieved successfully.');
    }

    public function spending(Request $request)
    {
        $data = $this->statisticsService->getSpending(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Spending statistics retrieved successfully.');
    }

    public function income(Request $request)
    {
        $data = $this->statisticsService->getIncome(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Income statistics retrieved successfully.');
    }

    public function cashFlow(Request $request)
    {
        $data = $this->statisticsService->getCashFlow(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Cash flow retrieved successfully.');
    }

    public function categoryBreakdown(Request $request)
    {
        $data = $this->statisticsService->getCategoryBreakdown(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Category breakdown retrieved successfully.');
    }

    public function monthly(Request $request)
    {
        $data = $this->statisticsService->getMonthlyReport(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Monthly report retrieved successfully.');
    }

    public function yearly(Request $request)
    {
        $data = $this->statisticsService->getYearlyReport(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Yearly report retrieved successfully.');
    }

    public function compare(Request $request)
    {
        $data = $this->statisticsService->getComparison(
            (int) $request->user()->id,
            $this->filters($request)
        );

        return ApiResponse::success($data, 'Statistics comparison retrieved successfully.');
    }
}
