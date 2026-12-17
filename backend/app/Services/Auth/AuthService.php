<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function register(array $data): array
    {
        return DB::transaction(function () use ($data) {

            $initialBalance = $data['initial_balance'] ?? 0;

            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => Hash::make($data['password']),
            ]);

            $user->settings()->create([
                'currency' => 'IDR',
                'timezone' => 'Asia/Jakarta',
                'date_format' => 'DD/MM/YYYY',
                'first_day_of_week' => 1,
                'default_transaction_date' => 'today',
                'theme' => 'system',
            ]);

            $user->wallets()->create([
                'name' => 'Cash',
                'type' => 'cash',
                'initial_balance' => $initialBalance,
                'current_balance' => $initialBalance,
                'is_default' => true,
                'is_archived' => false,
            ]);

            $token = $user->createToken('smartspense-web')->plainTextToken;

            return [
                'user' => $user,
                'token' => $token,
            ];
        });
    }

    public function login(array $credentials): array
    {
        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('smartspense-web')->plainTextToken;

        return [
            'user' => $user,
            'token' => $token,
        ];
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }
}