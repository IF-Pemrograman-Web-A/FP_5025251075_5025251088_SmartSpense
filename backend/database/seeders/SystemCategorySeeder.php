<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SystemCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            // Income categories
            ['name' => 'Salary', 'type' => 'income', 'icon' => 'wallet'],
            ['name' => 'Business', 'type' => 'income', 'icon' => 'briefcase'],
            ['name' => 'Investment', 'type' => 'income', 'icon' => 'trending-up'],
            ['name' => 'Gift', 'type' => 'income', 'icon' => 'gift'],
            ['name' => 'Other Income', 'type' => 'income', 'icon' => 'plus-circle'],

            // Expense categories
            ['name' => 'Food', 'type' => 'expense', 'icon' => 'utensils'],
            ['name' => 'Transportation', 'type' => 'expense', 'icon' => 'car'],
            ['name' => 'Shopping', 'type' => 'expense', 'icon' => 'shopping-bag'],
            ['name' => 'Education', 'type' => 'expense', 'icon' => 'book-open'],
            ['name' => 'Bills', 'type' => 'expense', 'icon' => 'receipt'],
            ['name' => 'Entertainment', 'type' => 'expense', 'icon' => 'gamepad-2'],
            ['name' => 'Health', 'type' => 'expense', 'icon' => 'heart-pulse'],
            ['name' => 'Housing', 'type' => 'expense', 'icon' => 'house'],
            ['name' => 'Other Expense', 'type' => 'expense', 'icon' => 'circle-ellipsis'],
        ];

        foreach ($categories as $category) {
            DB::table('categories')->updateOrInsert(
                [
                    'user_id' => null,
                    'name' => $category['name'],
                    'type' => $category['type'],
                ],
                [
                    'icon' => $category['icon'],
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}
