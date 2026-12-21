<?php

namespace App\Services\Category;

use App\Models\Budget;
use App\Models\Category;
use App\Models\RecurringTransaction;
use App\Models\Transaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CategoryService
{
    public function getAll(int $userId, array $filters = [])
    {
        return Category::query()
            ->where(function (Builder $query) use ($userId) {
                $query->whereNull('user_id')
                    ->orWhere('user_id', $userId);
            })
            ->when(
                isset($filters['type']),
                fn (Builder $query) => $query->where('type', $filters['type'])
            )
            ->orderBy('type')
            ->orderBy('name')
            ->paginate($filters['per_page'] ?? 10);
    }

    public function create(int $userId, array $data): Category
    {
        return Category::create([
            'user_id' => $userId,
            'name' => $data['name'],
            'type' => $data['type'],
            'icon' => $data['icon'] ?? null,
            'color' => $data['color'] ?? null,
            'description' => $data['description'] ?? null,
        ]);
    }

    public function getById(int $userId, int $categoryId): Category
    {
        return Category::query()
            ->whereKey($categoryId)
            ->where(function (Builder $query) use ($userId) {
                $query->whereNull('user_id')
                    ->orWhere('user_id', $userId);
            })
            ->firstOrFail();
    }

    public function update(
        int $userId,
        int $categoryId,
        array $data
    ): Category {
        return DB::transaction(function () use ($userId, $categoryId, $data) {
            $category = Category::query()
                ->where('user_id', $userId)
                ->whereKey($categoryId)
                ->lockForUpdate()
                ->firstOrFail();

            if (empty($data)) {
                throw ValidationException::withMessages([
                    'category' => ['At least one field must be provided.'],
                ]);
            }

            $category->fill($data);
            $category->save();

            return $category->fresh();
        });
    }

    public function delete(int $userId, int $categoryId): Category
    {
        return DB::transaction(function () use ($userId, $categoryId) {
            $category = Category::query()
                ->where('user_id', $userId)
                ->whereKey($categoryId)
                ->lockForUpdate()
                ->firstOrFail();

            $isUsed = Transaction::withTrashed()
                ->where('category_id', $categoryId)
                ->exists()
                || Budget::withTrashed()
                    ->where('category_id', $categoryId)
                    ->exists()
                || RecurringTransaction::query()
                    ->where('category_id', $categoryId)
                    ->exists();

            if ($isUsed) {
                throw ValidationException::withMessages([
                    'category' => [
                        'This category cannot be deleted because it is used by a transaction, budget, or recurring transaction.',
                    ],
                ]);
            }

            $category->delete();

            return $category;
        });
    }
}