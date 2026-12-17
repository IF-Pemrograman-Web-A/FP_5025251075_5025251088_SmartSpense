<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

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

    public function updateProfile(User $user, array $data): User
    {
        $user->update($data);

        return $user->fresh();
    }

    public function changePassword(User $user, string $newPassword): void
    {
        $user->update([
            'password' => $newPassword,
        ]);

        // Revoke seluruh token agar semua perangkat harus login ulang.
        $user->tokens()->delete();
    }

    public function sendPasswordResetLink(string $email): string
{
    return Password::sendResetLink([
        'email' => $email,
    ]);
}

public function resetPassword(array $data): string
{
    return Password::reset(
        $data,
        function (User $user, string $password) {
            $user->forceFill([
                'password' => $password,
                'remember_token' => Str::random(60),
            ])->save();

            // Semua token login lama dicabut.
            $user->tokens()->delete();
        }
    );
}

public function deleteAccount(User $user): void
{
    $mediaPaths = DB::transaction(function () use ($user) {
        // Ambil semua wallet, termasuk yang sudah soft-deleted.
        $walletIds = DB::table('wallets')
            ->where('user_id', $user->id)
            ->pluck('id');

        // Ambil path media sebelum record database dihapus.
        $mediaPaths = DB::table('media')
            ->where('user_id', $user->id)
            ->pluck('file_path')
            ->all();

        // Hapus token Sanctum milik user.
        $user->tokens()->delete();

        // Hapus transfer terlebih dahulu karena memiliki FK RESTRICT.
        DB::table('transfers')
            ->whereIn('source_wallet_id', $walletIds)
            ->orWhereIn('destination_wallet_id', $walletIds)
            ->delete();

        // Hapus transaksi secara fisik, termasuk yang soft-deleted.
        DB::table('transactions')
            ->whereIn('wallet_id', $walletIds)
            ->delete();

        // Hapus recurring transaction agar FK wallet/category tidak terhalang.
        DB::table('recurring_transactions')
            ->where('user_id', $user->id)
            ->delete();

        // Hapus budget agar FK category tidak terhalang.
        DB::table('budgets')
            ->where('user_id', $user->id)
            ->delete();

        // Hapus user. Data lain yang memiliki ON DELETE CASCADE
        // akan ikut terhapus oleh database.
        $user->delete();

        return $mediaPaths;
    });

    // Hapus file fisik setelah transaksi database berhasil.
    if (!empty($mediaPaths)) {
        Storage::delete($mediaPaths);
    }
}
}