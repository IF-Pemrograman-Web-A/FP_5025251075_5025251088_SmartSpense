<?php

namespace App\Services\Dashboard;

use App\Models\Transaction;
use App\Models\Wallet;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;

class DashboardService
{
    public function getSummary(int $userId, array $filters = []): array
    {
        $totalBalance = (float) Wallet::query()
            ->where('user_id', $userId)
            ->where('is_archived', false)
            ->sum('current_balance');

        $txQuery = $this->baseTransactionQuery($userId, $filters);

        $totalIncome = (float) (clone $txQuery)
            ->where('type', 'income')
            ->sum('amount');

        $totalExpense = (float) (clone $txQuery)
            ->where('type', 'expense')
            ->sum('amount');

        return [
            'total_balance' => round($totalBalance, 2),
            'total_income' => round($totalIncome, 2),
            'total_expense' => round($totalExpense, 2),
        ];
    }

    public function getExpenseBreakdown(int $userId, array $filters = []): array
    {
        $expenses = $this->baseTransactionQuery($userId, $filters)
            ->where('type', 'expense')
            ->with('category')
            ->get();

        return $expenses
            ->groupBy(fn ($tx) => $tx->category?->name ?? 'Lainnya')
            ->map(function ($items, $categoryName) {
                $first = $items->first();
                return [
                    'category_id' => $first?->category_id,
                    'category' => $categoryName,
                    'color' => $first?->category?->color,
                    'total' => round((float) $items->sum('amount'), 2),
                ];
            })
            ->sortByDesc('total')
            ->values()
            ->all();
    }

    public function getIncomeExpense(int $userId, array $filters = []): array
    {
        $transactions = $this->baseTransactionQuery($userId, $filters)
            ->whereIn('type', ['income', 'expense'])
            ->orderBy('transaction_date')
            ->get();

        return $transactions
            ->groupBy(fn ($tx) => Carbon::parse($tx->transaction_date)->format('Y-m'))
            ->map(fn ($items, $period) => [
                'period' => $period,
                'income' => round((float) $items->where('type', 'income')->sum('amount'), 2),
                'expense' => round((float) $items->where('type', 'expense')->sum('amount'), 2),
            ])
            ->sortKeys()
            ->values()
            ->all();
    }

    public function getWallets(int $userId): array
    {
        return Wallet::query()
            ->where('user_id', $userId)
            ->where('is_archived', false)
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get()
            ->map(fn (Wallet $w) => [
                'id' => $w->id,
                'name' => $w->name,
                'type' => $w->type,
                'initial_balance' => round((float) $w->initial_balance, 2),
                'current_balance' => round((float) $w->current_balance, 2),
                'color' => $w->color,
                'icon' => $w->icon,
                'is_default' => (bool) $w->is_default,
            ])
            ->values()
            ->all();
    }

    public function getFinancialOverview(int $userId, array $filters = []): array
    {
        $summary = $this->getSummary($userId, $filters);
        $income = (float) $summary['total_income'];
        $expense = (float) $summary['total_expense'];
        $netCashFlow = $income - $expense;
        $savingsRate = $income > 0 ? round(($netCashFlow / $income) * 100, 2) : 0.0;

        $previous = null;
        $changes = [
            'income_pct' => null,
            'expense_pct' => null,
            'net_cash_flow_pct' => null,
        ];

        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            $start = Carbon::parse($filters['start_date']);
            $end = Carbon::parse($filters['end_date']);
            $days = max(1, $start->diffInDays($end) + 1);
            $prevEnd = $start->copy()->subDay()->toDateString();
            $prevStart = $start->copy()->subDays($days)->toDateString();

            $prevSummary = $this->getSummary($userId, [
                ...$filters,
                'start_date' => $prevStart,
                'end_date' => $prevEnd,
            ]);
            $prevIncome = (float) $prevSummary['total_income'];
            $prevExpense = (float) $prevSummary['total_expense'];
            $prevNet = $prevIncome - $prevExpense;

            $previous = [
                'start_date' => $prevStart,
                'end_date' => $prevEnd,
                'total_income' => round($prevIncome, 2),
                'total_expense' => round($prevExpense, 2),
                'net_cash_flow' => round($prevNet, 2),
            ];

            $pct = fn (float $curr, float $prev) => $prev != 0.0
                ? round((($curr - $prev) / abs($prev)) * 100, 2)
                : null;

            $changes = [
                'income_pct' => $pct($income, $prevIncome),
                'expense_pct' => $pct($expense, $prevExpense),
                'net_cash_flow_pct' => $pct($netCashFlow, $prevNet),
            ];
        }

        return [
            'total_balance' => $summary['total_balance'],
            'total_income' => round($income, 2),
            'total_expense' => round($expense, 2),
            'net_cash_flow' => round($netCashFlow, 2),
            'savings_rate' => $savingsRate,
            'previous_period' => $previous,
            'changes' => $changes,
        ];
    }

    public function getRecentTransactions(int $userId, int $limit = 5, array $filters = [])
    {
        return $this->baseTransactionQuery($userId, $filters)
            ->with(['wallet', 'category', 'media', 'outgoingTransfer', 'incomingTransfer'])
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    private function baseTransactionQuery(int $userId, array $filters = []): Builder
    {
        return Transaction::query()
            ->whereHas('wallet', fn (Builder $query) => $query->where('user_id', $userId))
            ->when(
                isset($filters['wallet_id']),
                fn (Builder $query) => $query->where('wallet_id', $filters['wallet_id'])
            )
            ->when(
                isset($filters['start_date']),
                fn (Builder $query) => $query->whereDate('transaction_date', '>=', $filters['start_date'])
            )
            ->when(
                isset($filters['end_date']),
                fn (Builder $query) => $query->whereDate('transaction_date', '<=', $filters['end_date'])
            );
    }
}