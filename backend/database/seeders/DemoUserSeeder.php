<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create demo user
        DB::table('users')->updateOrInsert(
            ['email' => 'demo@smartspense.test'],
            [
                'name' => 'Demo User',
                'password' => Hash::make('password123'),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        $user = DB::table('users')
            ->where('email', 'demo@smartspense.test')
            ->first();

        // 2. Create user settings
        DB::table('user_settings')->updateOrInsert(
            ['user_id' => $user->id],
            [
                'currency' => 'IDR',
                'timezone' => 'Asia/Jakarta',
                'date_format' => 'DD/MM/YYYY',
                'first_day_of_week' => 1,
                'default_transaction_date' => 'today',
                'theme' => 'system',
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        // 3. Create default Cash wallet
        DB::table('wallets')->updateOrInsert(
            [
                'user_id' => $user->id,
                'name' => 'Cash',
            ],
            [
                'type' => 'cash',
                'initial_balance' => 500000,
                'current_balance' => 500000,
                'color' => '#22C55E',
                'icon' => 'wallet',
                'is_default' => true,
                'is_archived' => false,
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        // 4. Create Bank wallet
        DB::table('wallets')->updateOrInsert(
            [
                'user_id' => $user->id,
                'name' => 'Bank BCA',
            ],
            [
                'type' => 'bank',
                'initial_balance' => 2000000,
                'current_balance' => 2000000,
                'color' => '#3B82F6',
                'icon' => 'building',
                'is_default' => false,
                'is_archived' => false,
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );
    }
}
