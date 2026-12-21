<?php

namespace App\Services\Budget;

use App\Models\Budget;
use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BudgetService
{
    public function getAll(int $userId, array $filters = [])
    {
        return Budget::query()
            ->where('user_id', $userId)
            ->with('category')
            ->when(
                isset($filters['category_id']),
                fn ($query) => $query->where('category_id', $filters['category_id'])
            )
            ->when(
                isset($filters['period']),
                fn ($query) => $query->where('period', $filters['period'])
            )
            ->orderByDesc('created_at')
            ->paginate($filters['per_page'] ?? 10);
    }

    public function create(int $userId, array $data): Budget
    {
        $this->validateCategory($userId, (int) $data['category_id']);

        return Budget::create([
            ...$data,
            'user_id' => $userId,
        ])->load('category');
    }

    public function getById(int $userId, int $budgetId): Budget
    {
        return Budget::query()
            ->where('user_id', $userId)
            ->with('category')
            ->findOrFail($budgetId);
    }

    public function update(int $userId, int $budgetId, array $data): Budget
    {
        return DB::transaction(function () use ($userId, $budgetId, $data) {
            $budget = Budget::query()
                ->where('user_id', $userId)
                ->lockForUpdate()
                ->findOrFail($budgetId);

            if (empty($data)) {
                throw ValidationException::withMessages([
                    'budget' => ['At least one field must be provided.'],
                ]);
            }

            if (isset($data['category_id'])) {
                $this->validateCategory($userId, (int) $data['category_id']);
            }

            $merged = array_merge($budget->toArray(), $data);

            if (
                isset($data['start_date'], $data['end_date']) &&
                Carbon::parse($data['end_date'])->lt(Carbon::parse($data['start_date']))
            ) {
                throw ValidationException::withMessages([
                    'end_date' => ['End date must be after or equal to start date.'],
                ]);
            }

            if (
                isset($data['end_date']) &&
                $data['end_date'] !== null &&
                Carbon::parse($data['end_date'])->lt(Carbon::parse($merged['start_date']))
            ) {
                throw ValidationException::withMessages([
                    'end_date' => ['End date must be after or equal to start date.'],
                ]);
            }

            $budget->fill($data);
            $budget->save();

            return $budget->fresh('category');
        });
    }

    public function delete(int $userId, int $budgetId): void
    {
        $budget = Budget::query()
            ->where('user_id', $userId)
            ->findOrFail($budgetId);

        $budget->delete();
    }

    public function getProgress(int $userId, int $budgetId): array
    {
        $budget = $this->getById($userId, $budgetId);
        $today = Carbon::today();

        $start = Carbon::parse($budget->start_date);
        $endLimit = $budget->end_date
            ? Carbon::parse($budget->end_date)
            : null;

        if ($today->lt($start) || ($endLimit && $today->gt($endLimit))) {
            $periodStart = $start->copy();
            $periodEnd = $this->nextPeriod($periodStart, $budget->period)->subDay();

            if ($endLimit && $periodEnd->gt($endLimit)) {
                $periodEnd = $endLimit->copy();
            }
        } else {
            $periodStart = $start->copy();

            while (true) {
                $next = $this->nextPeriod($periodStart, $budget->period);

                if ($next->gt($today)) {
                    break;
                }

                $periodStart = $next;
            }

            $periodEnd = $this->nextPeriod($periodStart, $budget->period)->subDay();

            if ($endLimit && $periodEnd->gt($endLimit)) {
                $periodEnd = $endLimit->copy();
            }
        }

        $spent = (float) Transaction::query()
            ->where('type', 'expense')
            ->where('category_id', $budget->category_id)
            ->whereBetween('transaction_date', [
                $periodStart->startOfDay(),
                $periodEnd->endOfDay(),
            ])
            ->whereHas('wallet', fn (Builder $query) =>
                $query->where('user_id', $userId)
            )
            ->sum('amount');

        $amount = (float) $budget->amount;
        $remaining = $amount - $spent;
        $percentage = $amount > 0 ? ($spent / $amount) * 100 : 0;

        return [
            'budget_id' => $budget->id,
            'budget_name' => $budget->name,
            'budget_amount' => $budget->amount,
            'spent' => number_format($spent, 2, '.', ''),
            'remaining' => number_format($remaining, 2, '.', ''),
            'percentage' => round($percentage, 2),
            'is_exceeded' => $spent > $amount,
            'period_start' => $periodStart->toDateString(),
            'period_end' => $periodEnd->toDateString(),
        ];
    }

    public function getSummary(int $userId): array
    {
        $budgets = Budget::query()
            ->where('user_id', $userId)
            ->with('category')
            ->get();

        $items = $budgets->map(function (Budget $budget) use ($userId) {
            return [
                'budget' => $budget,
                'progress' => $this->getProgress($userId, $budget->id),
            ];
        });

        $totalBudget = $budgets->sum(fn ($budget) => (float) $budget->amount);
        $totalSpent = $items->sum(fn ($item) => (float) $item['progress']['spent']);

        return [
            'total_budgets' => $budgets->count(),
            'total_budget_amount' => number_format($totalBudget, 2, '.', ''),
            'total_spent' => number_format($totalSpent, 2, '.', ''),
            'total_remaining' => number_format($totalBudget - $totalSpent, 2, '.', ''),
            'budgets' => $items->map(fn ($item) => [
                'budget' => $item['budget'],
                'progress' => $item['progress'],
            ])->values(),
        ];
    }

    private function validateCategory(int $userId, int $categoryId): void
    {
        $category = Category::query()
            ->whereKey($categoryId)
            ->where(function (Builder $query) use ($userId) {
                $query->whereNull('user_id')
                    ->orWhere('user_id', $userId);
            })
            ->first();

        if (!$category) {
            throw ValidationException::withMessages([
                'category_id' => ['The selected category is not available.'],
            ]);
        }

        if ($category->type !== 'expense') {
            throw ValidationException::withMessages([
                'category_id' => ['Budget category must be an expense category.'],
            ]);
        }
    }

    private function nextPeriod(Carbon $date, string $period): Carbon
    {
        return match ($period) {
            'weekly' => $date->copy()->addWeek(),
            'monthly' => $date->copy()->addMonthNoOverflow(),
            'yearly' => $date->copy()->addYearNoOverflow(),
        };
    }
}
