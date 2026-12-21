<?php

namespace App\Services\Setting;

use App\Models\UserSetting;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SettingService
{
    public const DEFAULTS = [
        'currency' => 'IDR',
        'timezone' => 'Asia/Jakarta',
        'date_format' => 'DD/MM/YYYY',
        'first_day_of_week' => 1,
        'default_transaction_date' => 'today',
        'theme' => 'system',
    ];

    public function get(int $userId): UserSetting
    {
        return UserSetting::firstOrCreate(
            ['user_id' => $userId],
            self::DEFAULTS
        );
    }

    public function update(int $userId, array $data): UserSetting
    {
        if (empty($data)) {
            throw ValidationException::withMessages([
                'settings' => ['At least one setting field must be provided.'],
            ]);
        }

        return DB::transaction(function () use ($userId, $data) {
            $setting = UserSetting::firstOrCreate(
                ['user_id' => $userId],
                self::DEFAULTS
            );

            $setting->fill($data);
            $setting->save();

            return $setting->fresh();
        });
    }

    public function reset(int $userId): UserSetting
    {
        return DB::transaction(function () use ($userId) {
            $setting = UserSetting::firstOrCreate(
                ['user_id' => $userId],
                self::DEFAULTS
            );

            $setting->update(self::DEFAULTS);

            return $setting->fresh();
        });
    }
}