<?php

namespace App\Services\Dashboard;

use App\Models\Transaction;
use App\Models\Wallet;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;

class DashboardService
{
    /**
     * Ringkasan saldo, pemasukan, dan pengeluaran.
     */
    public function getSummary(int $userId, array $filters = []): array
    {
        $walletBalance = Wallet::query()
            ->where('user_id', $userId)
            ->where('is_archived', false)
            ->sum('current_balance');

        $transactions = $this->transactionQuery($userId, $filters);

        return [
            'total_balance' => (float) $walletBalance,
            'total_income' => (float) (clone $transactions)
                ->where('type', 'income')
                ->sum('amount'),
            'total_expense' => (float) (clone $transactions)
                ->where('type', 'expense')
                ->sum('amount'),
        ];
    }

    /**
     * Ringkasan setiap wallet.
     */
    public function getWallets(int $userId): array
    {
        return Wallet::query()
            ->where('user_id', $userId)
            ->where('is_archived', false)
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'type',
                'current_balance',
                'color',
                'icon',
                'is_default',
            ])
            ->map(fn (Wallet $wallet) => [
                'id' => $wallet->id,
                'name' => $wallet->name,
                'type' => $wallet->type,
                'current_balance' => (float) $wallet->current_balance,
                'color' => $wallet->color,
                'icon' => $wallet->icon,
                'is_default' => $wallet->is_default,
            ])
            ->all();
    }

    /**
     * Pengeluaran berdasarkan kategori.
     */
    public function getExpenseBreakdown(
        int $userId,
        array $filters = []
    ): array {
        return $this->transactionQuery($userId, $filters)
            ->where('transactions.type', 'expense')
            ->leftJoin(
                'categories',
                'transactions.category_id',
                '=',
                'categories.id'
            )
            ->select([
                'transactions.category_id',
                'categories.name as category_name',
                'categories.icon as category_icon',
                'categories.color as category_color',
            ])
            ->selectRaw('SUM(transactions.amount) as total_amount')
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
                'category_name' => $item->category_name ?? 'Uncategorized',
                'category_icon' => $item->category_icon,
                'category_color' => $item->category_color,
                'total_amount' => (float) $item->total_amount,
            ])
            ->all();
    }

    /**
     * Grafik pemasukan dan pengeluaran.
     */
    public function getIncomeExpense(
        int $userId,
        array $filters = []
    ): array {
        $groupBy = $filters['group_by'] ?? 'daily';

        $dateFormat = $groupBy === 'monthly'
            ? '%Y-%m'
            : '%Y-%m-%d';

        $dateExpression = "DATE_FORMAT(transactions.transaction_date, '{$dateFormat}')";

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
                'period' => $item->period,
                'income' => (float) $item->total_income,
                'expense' => (float) $item->total_expense,
            ])
            ->all();
    }

    /**
     * Daftar transaksi terbaru.
     */
    public function getRecentTransactions(
    int $userId,
    int $limit = 5
): array {
    return Transaction::query()
        ->whereHas('wallet', function (Builder $query) use ($userId) {
            $query->where('user_id', $userId);
        })
        ->with(['wallet:id,name', 'category:id,name,icon,color'])
        ->orderByDesc('transaction_date')
        ->orderByDesc('id')
        ->limit($limit)
        ->get()
        ->map(fn (Transaction $transaction) => [
            'id' => $transaction->id,
            'type' => $transaction->type,
            'amount' => (float) $transaction->amount,
            'description' => $transaction->description,
            'transaction_date' => $transaction->transaction_date,
            'wallet' => [
                'id' => $transaction->wallet?->id,
                'name' => $transaction->wallet?->name,
            ],
            'category' => $transaction->category ? [
                'id' => $transaction->category->id,
                'name' => $transaction->category->name,
                'icon' => $transaction->category->icon,
                'color' => $transaction->category->color,
            ] : null,
        ])
        ->all();
}

    /**
     * Net cash flow dan savings rate.
     */
    public function getFinancialOverview(
        int $userId,
        array $filters = []
    ): array {
        $summary = $this->getSummary($userId, $filters);

        $netCashFlow = $summary['total_income']
            - $summary['total_expense'];

        $savingsRate = $summary['total_income'] > 0
            ? ($netCashFlow / $summary['total_income']) * 100
            : 0;

        return [
            'total_income' => $summary['total_income'],
            'total_expense' => $summary['total_expense'],
            'net_cash_flow' => $netCashFlow,
            'savings_rate' => round($savingsRate, 2),
        ];
    }

    /**
     * Query transaksi milik user.
     */
    private function transactionQuery(
        int $userId,
        array $filters = []
    ): Builder {
        $startDate = $filters['start_date']
            ?? Carbon::now()->startOfMonth()->toDateString();

        $endDate = $filters['end_date']
            ?? Carbon::now()->toDateString();

        return Transaction::query()
            ->whereHas('wallet', function (Builder $query) use ($userId) {
                $query->where('user_id', $userId);
            })
            ->whereDate('transaction_date', '>=', $startDate)
            ->whereDate('transaction_date', '<=', $endDate);
    }
}
