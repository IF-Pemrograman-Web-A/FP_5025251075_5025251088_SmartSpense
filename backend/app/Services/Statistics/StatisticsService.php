<?php

namespace App\Services\Statistics;

use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;

class StatisticsService
{
    /**
     * Ringkasan statistik keuangan.
     */
    public function getOverview(int $userId, array $filters = []): array
    {
        $transactions = $this->transactionQuery($userId, $filters);

        $income = (float) (clone $transactions)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (float) (clone $transactions)
            ->where('type', 'expense')
            ->sum('amount');

        $netIncome = $income - $expense;

        return [
            'total_income' => $income,
            'total_expense' => $expense,
            'net_income' => $netIncome,
            'savings_rate' => $income > 0
                ? round(($netIncome / $income) * 100, 2)
                : 0,
            'total_transactions' => (clone $transactions)
                ->whereIn('type', ['income', 'expense'])
                ->count(),
        ];
    }

    /**
     * Tren pemasukan dan pengeluaran.
     */
    public function getIncomeExpense(
        int $userId,
        array $filters = []
    ): array {
        $groupBy = $filters['group_by'] ?? 'daily';

        $dateExpression = match ($groupBy) {
            'weekly' => "YEARWEEK(transactions.transaction_date, 1)",
            'monthly' => "DATE_FORMAT(transactions.transaction_date, '%Y-%m')",
            default => "DATE_FORMAT(transactions.transaction_date, '%Y-%m-%d')",
        };

        return $this->transactionQuery($userId, $filters)
            ->whereIn('transactions.type', ['income', 'expense'])
            ->selectRaw("{$dateExpression} as period")
            ->selectRaw("
                SUM(CASE WHEN transactions.type = 'income'
                    THEN transactions.amount ELSE 0 END) as total_income
            ")
            ->selectRaw("
                SUM(CASE WHEN transactions.type = 'expense'
                    THEN transactions.amount ELSE 0 END) as total_expense
            ")
            ->groupBy('period')
            ->orderBy('period')
            ->get()
            ->map(fn ($item) => [
                'period' => (string) $item->period,
                'income' => (float) $item->total_income,
                'expense' => (float) $item->total_expense,
            ])
            ->all();
    }

    /**
     * Statistik transaksi berdasarkan kategori.
     */
    public function getCategories(
        int $userId,
        array $filters = []
    ): array {
        $query = $this->transactionQuery($userId, $filters)
            ->whereIn('transactions.type', ['income', 'expense']);

        if (!empty($filters['type'])) {
            $query->where('transactions.type', $filters['type']);
        }

        return $query
            ->leftJoin(
                'categories',
                'transactions.category_id',
                '=',
                'categories.id'
            )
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
            ->orderByDesc('total_amount')
            ->get()
            ->map(fn ($item) => [
                'category_id' => $item->category_id,
                'category_name' => $item->category_name ?? 'Uncategorized',
                'category_icon' => $item->category_icon,
                'category_color' => $item->category_color,
                'type' => $item->type,
                'total_amount' => (float) $item->total_amount,
                'transaction_count' => (int) $item->transaction_count,
            ])
            ->all();
    }

    /**
     * Statistik transaksi berdasarkan wallet.
     */
    public function getWallets(
        int $userId,
        array $filters = []
    ): array {
        return $this->transactionQuery($userId, $filters)
            ->join('wallets', 'transactions.wallet_id', '=', 'wallets.id')
            ->whereIn('transactions.type', ['income', 'expense'])
            ->select([
                'wallets.id as wallet_id',
                'wallets.name as wallet_name',
                'wallets.type as wallet_type',
            ])
            ->selectRaw("
                SUM(CASE WHEN transactions.type = 'income'
                    THEN transactions.amount ELSE 0 END) as total_income
            ")
            ->selectRaw("
                SUM(CASE WHEN transactions.type = 'expense'
                    THEN transactions.amount ELSE 0 END) as total_expense
            ")
            ->selectRaw('COUNT(transactions.id) as transaction_count')
            ->groupBy(
                'wallets.id',
                'wallets.name',
                'wallets.type'
            )
            ->orderBy('wallets.name')
            ->get()
            ->map(fn ($item) => [
                'wallet_id' => $item->wallet_id,
                'wallet_name' => $item->wallet_name,
                'wallet_type' => $item->wallet_type,
                'total_income' => (float) $item->total_income,
                'total_expense' => (float) $item->total_expense,
                'net_income' => (float) $item->total_income
                    - (float) $item->total_expense,
                'transaction_count' => (int) $item->transaction_count,
            ])
            ->all();
    }

    /**
     * Perbandingan periode sekarang dan sebelumnya.
     */
    public function getComparison(
        int $userId,
        array $filters = []
    ): array {
        $startDate = Carbon::parse(
            $filters['start_date'] ?? now()->startOfMonth()->toDateString()
        )->startOfDay();

        $endDate = Carbon::parse(
            $filters['end_date'] ?? now()->toDateString()
        )->endOfDay();

        $days = $startDate->diffInDays($endDate) + 1;

        $previousEnd = $startDate->copy()->subDay();
        $previousStart = $previousEnd->copy()->subDays($days - 1);

        $current = $this->calculatePeriod(
            $userId,
            $startDate,
            $endDate
        );

        $previous = $this->calculatePeriod(
            $userId,
            $previousStart,
            $previousEnd
        );

        return [
            'current_period' => [
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                ...$current,
            ],
            'previous_period' => [
                'start_date' => $previousStart->toDateString(),
                'end_date' => $previousEnd->toDateString(),
                ...$previous,
            ],
            'changes' => [
                'income' => $this->calculatePercentageChange(
                    $current['total_income'],
                    $previous['total_income']
                ),
                'expense' => $this->calculatePercentageChange(
                    $current['total_expense'],
                    $previous['total_expense']
                ),
                'net_income' => $this->calculatePercentageChange(
                    $current['net_income'],
                    $previous['net_income']
                ),
            ],
        ];
    }

    /**
     * Menghitung statistik untuk satu periode.
     */
    private function calculatePeriod(
        int $userId,
        Carbon $startDate,
        Carbon $endDate
    ): array {
        $filters = [
            'start_date' => $startDate->toDateString(),
            'end_date' => $endDate->toDateString(),
        ];

        $transactions = $this->transactionQuery($userId, $filters);

        $income = (float) (clone $transactions)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (float) (clone $transactions)
            ->where('type', 'expense')
            ->sum('amount');

        return [
            'total_income' => $income,
            'total_expense' => $expense,
            'net_income' => $income - $expense,
        ];
    }

    /**
     * Menghitung perubahan persentase.
     */
    private function calculatePercentageChange(
        float $current,
        float $previous
    ): ?float {
        if ($previous == 0.0) {
            return $current == 0.0 ? 0 : null;
        }

        return round((($current - $previous) / $previous) * 100, 2);
    }

    /**
     * Query transaksi milik user.
     */
    private function transactionQuery(
        int $userId,
        array $filters = []
    ): Builder {
        $startDate = $filters['start_date']
            ?? now()->startOfMonth()->toDateString();

        $endDate = $filters['end_date']
            ?? now()->toDateString();

        return Transaction::query()
            ->whereHas('wallet', function (Builder $query) use ($userId) {
                $query->where('user_id', $userId);
            })
            ->whereDate('transaction_date', '>=', $startDate)
            ->whereDate('transaction_date', '<=', $endDate);
    }
}
