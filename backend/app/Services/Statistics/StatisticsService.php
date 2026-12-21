<?php

namespace App\Services\Statistics;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\Wallet;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\ValidationException;

class StatisticsService
{
    /**
     * Balance trend.
     *
     * Saldo dihitung dari initial_balance dan seluruh perubahan
     * transaksi sebelum maupun selama periode yang diminta.
     */
    public function getBalanceTrend(int $userId, array $filters = []): array
    {
        $this->validateOwnership($userId, $filters);

        [$start, $end] = $this->resolveDateRange($filters);

        $wallets = Wallet::query()
            ->where('user_id', $userId)
            ->when(
                isset($filters['wallet_id']),
                fn (Builder $query) => $query->whereKey($filters['wallet_id'])
            )
            ->get();

        $openingBalance = (float) $wallets->sum('initial_balance');

        $transactions = $this->transactionQuery($userId, $filters)
            ->where('transaction_date', '<', $start->copy()->startOfDay())
            ->with(['outgoingTransfer', 'incomingTransfer'])
            ->orderBy('transaction_date')
            ->orderBy('id')
            ->get();

        foreach ($transactions as $transaction) {
            $openingBalance += $this->balanceChange($transaction);
        }

        $periodTransactions = $this->transactionQuery($userId, $filters)
            ->whereBetween('transaction_date', [
                $start->copy()->startOfDay(),
                $end->copy()->endOfDay(),
            ])
            ->with(['outgoingTransfer', 'incomingTransfer'])
            ->orderBy('transaction_date')
            ->orderBy('id')
            ->get();

        $dailyChanges = [];

        foreach ($periodTransactions as $transaction) {
            $date = Carbon::parse($transaction->transaction_date)->toDateString();

            $dailyChanges[$date] = ($dailyChanges[$date] ?? 0)
                + $this->balanceChange($transaction);
        }

        $balance = $openingBalance;
        $trend = [];

        foreach (CarbonPeriod::create(
            $start->copy()->startOfDay(),
            $end->copy()->startOfDay()
        ) as $date) {
            $key = $date->toDateString();

            $balance += $dailyChanges[$key] ?? 0;

            $trend[] = [
                'date' => $key,
                'balance' => round($balance, 2),
            ];
        }

        $values = array_column($trend, 'balance');

        return [
            'period' => [
                'start_date' => $start->toDateString(),
                'end_date' => $end->toDateString(),
            ],
            'opening_balance' => round($openingBalance, 2),
            'closing_balance' => round($balance, 2),
            'highest_balance' => $values ? round(max($values), 2) : round($openingBalance, 2),
            'lowest_balance' => $values ? round(min($values), 2) : round($openingBalance, 2),
            'trend' => $trend,
        ];
    }

    /**
     * Spending analysis.
     */
    public function getSpending(int $userId, array $filters = []): array
    {
        $filters['type'] = 'expense';

        $this->validateOwnership($userId, $filters);

        $transactions = $this->transactionQuery($userId, $filters);

        $total = (float) (clone $transactions)->sum('amount');

        $categories = $this->getCategoryTotals($userId, $filters);

        $categories = $this->addPercentages($categories, $total);

        return [
            'total_expense' => $total,
            'transaction_count' => (clone $transactions)->count(),
            'largest_category' => $categories[0] ?? null,
            'categories' => $categories,
            'chart' => [
                'type' => 'donut',
                'data' => $categories,
            ],
        ];
    }

    /**
     * Income analysis.
     */
    public function getIncome(int $userId, array $filters = []): array
    {
        $filters['type'] = 'income';

        $this->validateOwnership($userId, $filters);

        $transactions = $this->transactionQuery($userId, $filters);

        $total = (float) (clone $transactions)->sum('amount');

        $categories = $this->addPercentages(
            $this->getCategoryTotals($userId, $filters),
            $total
        );

        $monthlyTrend = $this->transactionQuery($userId, $filters)
            ->selectRaw("DATE_FORMAT(transaction_date, '%Y-%m') as period")
            ->selectRaw('SUM(amount) as total_income')
            ->groupBy('period')
            ->orderBy('period')
            ->get()
            ->map(fn ($item) => [
                'period' => $item->period,
                'total_income' => (float) $item->total_income,
            ])
            ->all();

        return [
            'total_income' => $total,
            'transaction_count' => (clone $transactions)->count(),
            'sources' => $categories,
            'monthly_trend' => $monthlyTrend,
        ];
    }

    /**
     * Cash flow.
     */
    public function getCashFlow(int $userId, array $filters = []): array
    {
        $this->validateOwnership($userId, $filters);

        $groupBy = $filters['group_by'] ?? 'daily';

        $dateExpression = match ($groupBy) {
            'weekly' => "YEARWEEK(transaction_date, 1)",
            'monthly' => "DATE_FORMAT(transaction_date, '%Y-%m')",
            default => "DATE_FORMAT(transaction_date, '%Y-%m-%d')",
        };

        $transactions = $this->transactionQuery($userId, $filters)
            ->whereIn('type', ['income', 'expense']);

        $income = (float) (clone $transactions)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (float) (clone $transactions)
            ->where('type', 'expense')
            ->sum('amount');

        $trend = (clone $transactions)
            ->selectRaw("{$dateExpression} as period")
            ->selectRaw("
                SUM(CASE WHEN type = 'income'
                    THEN amount ELSE 0 END) as total_income
            ")
            ->selectRaw("
                SUM(CASE WHEN type = 'expense'
                    THEN amount ELSE 0 END) as total_expense
            ")
            ->groupBy('period')
            ->orderBy('period')
            ->get()
            ->map(fn ($item) => [
                'period' => (string) $item->period,
                'income' => (float) $item->total_income,
                'expense' => (float) $item->total_expense,
                'net_cash_flow' => (float) $item->total_income
                    - (float) $item->total_expense,
            ])
            ->all();

        return [
            'total_income' => $income,
            'total_expense' => $expense,
            'net_cash_flow' => $income - $expense,
            'trend' => $trend,
        ];
    }

    /**
     * Income and expense distribution by category.
     */
    public function getCategoryBreakdown(
        int $userId,
        array $filters = []
    ): array {
        $this->validateOwnership($userId, $filters);

        $transactions = $this->transactionQuery($userId, $filters)
            ->whereIn('transactions.type', ['income', 'expense']);

        $rows = $transactions
            ->leftJoin('categories', function ($join) {
                $join->on('transactions.category_id', '=', 'categories.id')
                    ->whereNull('categories.deleted_at');
            })
            ->select([
                'transactions.category_id',
                'transactions.type',
                'categories.name as category_name',
                'categories.icon as category_icon',
                'categories.color as category_color',
            ])
            ->selectRaw('SUM(transactions.amount) as total_amount')
            ->selectRaw('COUNT(transactions.id) as transaction_count')
            ->groupBy(
                'transactions.category_id',
                'transactions.type',
                'categories.name',
                'categories.icon',
                'categories.color'
            )
            ->orderBy('transactions.type')
            ->orderByDesc('total_amount')
            ->get();

        $totals = [
            'income' => (float) $rows
                ->where('type', 'income')
                ->sum('total_amount'),
            'expense' => (float) $rows
                ->where('type', 'expense')
                ->sum('total_amount'),
        ];

        $categories = $rows->map(function ($item) use ($totals) {
            $total = (float) $item->total_amount;
            $typeTotal = $totals[$item->type] ?? 0;

            return [
                'category_id' => $item->category_id,
                'category_name' => $item->category_name ?? 'Tanpa Kategori',
                'category_icon' => $item->category_icon,
                'category_color' => $item->category_color,
                'type' => $item->type,
                'total_amount' => $total,
                'percentage' => $typeTotal > 0
                    ? round(($total / $typeTotal) * 100, 2)
                    : 0,
                'transaction_count' => (int) $item->transaction_count,
            ];
        })->values()->all();

        return [
            'total_income' => $totals['income'],
            'total_expense' => $totals['expense'],
            'categories' => $categories,
        ];
    }

    /**
     * Monthly financial report.
     */
    public function getMonthlyReport(int $userId, array $filters = []): array
    {
        $filters['month'] = $filters['month'] ?? now()->month;
        $filters['year'] = $filters['year'] ?? now()->year;

        $start = Carbon::create(
            $filters['year'],
            $filters['month'],
            1
        )->startOfMonth();

        $end = $start->copy()->endOfMonth();

        $reportFilters = array_merge($filters, [
            'start_date' => $start->toDateString(),
            'end_date' => $end->toDateString(),
        ]);

        $this->validateOwnership($userId, $reportFilters);

        $transactions = $this->transactionQuery($userId, $reportFilters);

        $income = (float) (clone $transactions)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (float) (clone $transactions)
            ->where('type', 'expense')
            ->sum('amount');

        $daily = (clone $transactions)
            ->whereIn('type', ['income', 'expense'])
            ->selectRaw('DATE(transaction_date) as date')
            ->selectRaw("
                SUM(CASE WHEN type = 'income'
                    THEN amount ELSE 0 END) as income
            ")
            ->selectRaw("
                SUM(CASE WHEN type = 'expense'
                    THEN amount ELSE 0 END) as expense
            ")
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($item) => [
                'date' => $item->date,
                'income' => (float) $item->income,
                'expense' => (float) $item->expense,
                'net_cash_flow' => (float) $item->income
                    - (float) $item->expense,
            ])
            ->all();

        return [
            'month' => (int) $filters['month'],
            'year' => (int) $filters['year'],
            'total_income' => $income,
            'total_expense' => $expense,
            'net_cash_flow' => $income - $expense,
            'daily_breakdown' => $daily,
            'largest_expense_category' => $this->getLargestCategory(
                $userId,
                $reportFilters,
                'expense'
            ),
            'largest_income_category' => $this->getLargestCategory(
                $userId,
                $reportFilters,
                'income'
            ),
        ];
    }

    /**
     * Yearly financial report.
     */
    public function getYearlyReport(int $userId, array $filters = []): array
    {
        $year = (int) ($filters['year'] ?? now()->year);

        $start = Carbon::create($year, 1, 1)->startOfYear();
        $end = $start->copy()->endOfYear();

        $reportFilters = array_merge($filters, [
            'start_date' => $start->toDateString(),
            'end_date' => $end->toDateString(),
        ]);

        unset($reportFilters['month']);

        $this->validateOwnership($userId, $reportFilters);

        $transactions = $this->transactionQuery($userId, $reportFilters);

        $income = (float) (clone $transactions)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (float) (clone $transactions)
            ->where('type', 'expense')
            ->sum('amount');

        $monthly = (clone $transactions)
            ->whereIn('type', ['income', 'expense'])
            ->selectRaw("DATE_FORMAT(transaction_date, '%Y-%m') as period")
            ->selectRaw("
                SUM(CASE WHEN type = 'income'
                    THEN amount ELSE 0 END) as income
            ")
            ->selectRaw("
                SUM(CASE WHEN type = 'expense'
                    THEN amount ELSE 0 END) as expense
            ")
            ->groupBy('period')
            ->orderBy('period')
            ->get()
            ->map(fn ($item) => [
                'period' => $item->period,
                'income' => (float) $item->income,
                'expense' => (float) $item->expense,
                'net_cash_flow' => (float) $item->income
                    - (float) $item->expense,
            ])
            ->all();

        return [
            'year' => $year,
            'total_income' => $income,
            'total_expense' => $expense,
            'net_cash_flow' => $income - $expense,
            'monthly_breakdown' => $monthly,
            'largest_expense_category' => $this->getLargestCategory(
                $userId,
                $reportFilters,
                'expense'
            ),
            'largest_income_category' => $this->getLargestCategory(
                $userId,
                $reportFilters,
                'income'
            ),
        ];
    }

    /**
     * Compare current period with previous period of equal duration.
     */
    public function getComparison(int $userId, array $filters = []): array
    {
        $this->validateOwnership($userId, $filters);

        [$start, $end] = $this->resolveDateRange($filters);

        $days = $start->diffInDays($end) + 1;

        $previousEnd = $start->copy()->subDay();
        $previousStart = $previousEnd->copy()->subDays($days - 1);

        $current = $this->calculatePeriod(
            $userId,
            $start,
            $end,
            $filters
        );

        $previous = $this->calculatePeriod(
            $userId,
            $previousStart,
            $previousEnd,
            $filters
        );

        return [
            'current_period' => [
                'start_date' => $start->toDateString(),
                'end_date' => $end->toDateString(),
                ...$current,
            ],
            'previous_period' => [
                'start_date' => $previousStart->toDateString(),
                'end_date' => $previousEnd->toDateString(),
                ...$previous,
            ],
            'changes' => [
                'income' => $this->percentageChange(
                    $current['total_income'],
                    $previous['total_income']
                ),
                'expense' => $this->percentageChange(
                    $current['total_expense'],
                    $previous['total_expense']
                ),
                'net_cash_flow' => $this->percentageChange(
                    $current['net_cash_flow'],
                    $previous['net_cash_flow']
                ),
            ],
        ];
    }

    /**
     * Calculate income, expense, and net cash flow for a period.
     */
    private function calculatePeriod(
        int $userId,
        Carbon $start,
        Carbon $end,
        array $filters
    ): array {
        $periodFilters = array_merge($filters, [
            'start_date' => $start->toDateString(),
            'end_date' => $end->toDateString(),
        ]);

        $transactions = $this->transactionQuery($userId, $periodFilters);

        $income = (float) (clone $transactions)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (float) (clone $transactions)
            ->where('type', 'expense')
            ->sum('amount');

        return [
            'total_income' => $income,
            'total_expense' => $expense,
            'net_cash_flow' => $income - $expense,
        ];
    }

    /**
     * Aggregate transactions by category.
     */
    private function getCategoryTotals(
        int $userId,
        array $filters
    ): array {
        return $this->transactionQuery($userId, $filters)
            ->leftJoin('categories', function ($join) {
                $join->on('transactions.category_id', '=', 'categories.id')
                    ->whereNull('categories.deleted_at');
            })
            ->select([
                'transactions.category_id',
                'categories.name as category_name',
                'categories.icon as category_icon',
                'categories.color as category_color',
            ])
            ->selectRaw('SUM(transactions.amount) as total_amount')
            ->selectRaw('COUNT(transactions.id) as transaction_count')
            ->groupBy(
                'transactions.category_id',
                'categories.name',
                'categories.icon',
                'categories.color'
            )
            ->orderByDesc('total_amount')
            ->get()
            ->map(fn ($item) => [
                'category_id' => $item->category_id,
                'category_name' => $item->category_name ?? 'Tanpa Kategori',
                'category_icon' => $item->category_icon,
                'category_color' => $item->category_color,
                'total_amount' => (float) $item->total_amount,
                'transaction_count' => (int) $item->transaction_count,
            ])
            ->all();
    }

    /**
     * Add percentage to category aggregates.
     */
    private function addPercentages(array $categories, float $total): array
    {
        return array_map(function ($category) use ($total) {
            $category['percentage'] = $total > 0
                ? round(($category['total_amount'] / $total) * 100, 2)
                : 0;

            return $category;
        }, $categories);
    }

    /**
     * Get the category with the largest transaction total.
     */
    private function getLargestCategory(
        int $userId,
        array $filters,
        string $type
    ): ?array {
        $filters['type'] = $type;

        return $this->getCategoryTotals($userId, $filters)[0] ?? null;
    }

    /**
     * Apply balance movement for a transaction.
     */
    private function balanceChange(Transaction $transaction): float
    {
        $amount = (float) $transaction->amount;

        return match ($transaction->type) {
            'income' => $amount,
            'expense' => -$amount,
            'adjustment' => $transaction->adjustment_direction === 'increase'
                ? $amount
                : -$amount,
            'transfer' => $transaction->outgoingTransfer
                ? -$amount
                : ($transaction->incomingTransfer ? $amount : 0),
            default => 0,
        };
    }

    /**
     * Validate that wallet and category belong to the authenticated user.
     */
    private function validateOwnership(int $userId, array $filters): void
    {
        if (isset($filters['wallet_id'])) {
            $walletExists = Wallet::query()
                ->whereKey($filters['wallet_id'])
                ->where('user_id', $userId)
                ->exists();

            if (PHPwalletExists) {
                throw ValidationException::withMessages([
                    'wallet_id' => ['The selected wallet is invalid.'],
                ]);
            }
        }

        if (isset($filters['category_id'])) {
            $categoryExists = Category::query()
                ->whereKey($filters['category_id'])
                ->where(function (Builder $query) use ($userId) {
                    $query->whereNull('user_id')
                        ->orWhere('user_id', $userId);
                })
                ->exists();

            if (PHPcategoryExists) {
                throw ValidationException::withMessages([
                    'category_id' => ['The selected category is invalid.'],
                ]);
            }
        }
    }

    /**
     * Resolve date range from explicit dates, month, and year.
     */
    private function resolveDateRange(array $filters): array
    {
        if (isset($filters['start_date']) || isset($filters['end_date'])) {
            $start = Carbon::parse(
                $filters['start_date']
                    ?? Carbon::parse($filters['end_date'])->startOfMonth()
            )->startOfDay();

            $end = Carbon::parse(
                $filters['end_date']
                    ?? Carbon::parse($filters['start_date'])->endOfMonth()
            )->endOfDay();

            return [$start, $end];
        }

        if (isset($filters['month'])) {
            $year = $filters['year'] ?? now()->year;

            $start = Carbon::create($year, $filters['month'], 1)->startOfMonth();

            return [$start, $start->copy()->endOfMonth()];
        }

        if (isset($filters['year'])) {
            $start = Carbon::create($filters['year'], 1, 1)->startOfYear();

            return [$start, $start->copy()->endOfYear()];
        }

        return [
            now()->startOfMonth()->startOfDay(),
            now()->endOfDay(),
        ];
    }

    /**
     * Percentage difference between current and previous values.
     */
    private function percentageChange(float $current, float $previous): ?float
    {
        if ($previous == 0.0) {
            return $current == 0.0 ? 0.0 : null;
        }

        return round((($current - $previous) / abs($previous)) * 100, 2);
    }

    /**
     * Base transaction query restricted to the authenticated user's wallets.
     */
    private function transactionQuery(
        int $userId,
        array $filters = []
    ): Builder {
        [$start, $end] = $this->resolveDateRange($filters);

        return Transaction::query()
            ->whereHas('wallet', function (Builder $query) use ($userId) {
                $query->where('user_id', $userId);
            })
            ->when(
                isset($filters['wallet_id']),
                fn (Builder $query) => $query->where(
                    'transactions.wallet_id',
                    $filters['wallet_id']
                )
            )
            ->when(
                isset($filters['category_id']),
                fn (Builder $query) => $query->where(
                    'transactions.category_id',
                    $filters['category_id']
                )
            )
            ->when(
                isset($filters['type']),
                fn (Builder $query) => $query->where(
                    'transactions.type',
                    $filters['type']
                )
            )
            ->whereBetween('transactions.transaction_date', [
                $start->copy()->startOfDay(),
                $end->copy()->endOfDay(),
            ]);
    }
}
