<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DemoTransactionSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {

            // 1. Get demo user
            $user = DB::table('users')
                ->where('email', 'demo@smartspense.test')
                ->first();

            if (!$user) {
                throw new RuntimeException('Demo user not found.');
            }

            // 2. Get wallets
            $cash = DB::table('wallets')
                ->where('user_id', $user->id)
                ->where('name', 'Cash')
                ->first();

            $bank = DB::table('wallets')
                ->where('user_id', $user->id)
                ->where('name', 'Bank BCA')
                ->first();

            if (!$cash || !$bank) {
                throw new RuntimeException('Demo wallets not found.');
            }

            // 3. Get system categories
            $salary = DB::table('categories')
                ->whereNull('user_id')
                ->where('name', 'Salary')
                ->where('type', 'income')
                ->value('id');

            $food = DB::table('categories')
                ->whereNull('user_id')
                ->where('name', 'Food')
                ->where('type', 'expense')
                ->value('id');

            if (!$salary || !$food) {
                throw new RuntimeException('System categories not found.');
            }

            $date = '2026-12-15 09:00:00';

            // Helper: create or update transaction
            $saveTransaction = function (
                int $walletId,
                string $type,
                float $amount,
                ?int $categoryId,
                ?string $description,
                ?string $adjustmentDirection = null
            ) use ($date) {

                DB::table('transactions')->updateOrInsert(
                    [
                        'wallet_id' => $walletId,
                        'type' => $type,
                        'description' => $description,
                        'transaction_date' => $date,
                    ],
                    [
                        'category_id' => $categoryId,
                        'amount' => $amount,
                        'adjustment_direction' => $adjustmentDirection,
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );

                return DB::table('transactions')
                    ->where('wallet_id', $walletId)
                    ->where('type', $type)
                    ->where('description', $description)
                    ->where('transaction_date', $date)
                    ->value('id');
            };

            // 4. Income: Cash + Rp1.000.000
            $saveTransaction(
                $cash->id,
                'income',
                1000000,
                $salary,
                'Test salary income'
            );

            // 5. Expense: Cash - Rp75.000
            $saveTransaction(
                $cash->id,
                'expense',
                75000,
                $food,
                'Test food expense'
            );

            // 6. Transfer: Cash -> Bank BCA Rp200.000
            $transferOutId = $saveTransaction(
                $cash->id,
                'transfer',
                200000,
                null,
                'Test transfer to Bank BCA'
            );

            $transferInId = $saveTransaction(
                $bank->id,
                'transfer',
                200000,
                null,
                'Test transfer from Cash'
            );

            DB::table('transfers')->updateOrInsert(
                [
                    'transaction_out_id' => $transferOutId,
                ],
                [
                    'transaction_in_id' => $transferInId,
                    'source_wallet_id' => $cash->id,
                    'destination_wallet_id' => $bank->id,
                    'amount' => 200000,
                    'description' => 'Test transfer Cash to Bank BCA',
                    'transfer_date' => $date,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );

            // 7. Adjustment: Bank BCA + Rp50.000
            $saveTransaction(
                $bank->id,
                'adjustment',
                50000,
                null,
                'Test balance adjustment',
                'increase'
            );

            // 8. Update expected balances
            DB::table('wallets')
                ->where('id', $cash->id)
                ->update([
                    'current_balance' => 1225000,
                    'updated_at' => now(),
                ]);

            DB::table('wallets')
                ->where('id', $bank->id)
                ->update([
                    'current_balance' => 2250000,
                    'updated_at' => now(),
                ]);
        });
    }
}