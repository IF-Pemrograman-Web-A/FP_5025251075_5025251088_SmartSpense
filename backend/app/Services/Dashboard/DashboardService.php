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
            ->map(fn ($items, $categoryName) => [
                'category' => $categoryName,
                'total' => round((float) $items->sum('amount'), 2),
            ])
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

    public function getRecentTransactions(int $userId, int $limit = 5)
    {
        return Transaction::query()
            ->whereHas('wallet', fn (Builder $query) => $query->where('user_id', $userId))
            ->with(['category', 'outgoingTransfer', 'incomingTransfer'])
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