<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserSetting extends Model
{
    protected $fillable = [
        'default_wallet_id',
        'user_id',
        'currency',
        'timezone',
        'date_format',
        'first_day_of_week',
        'default_transaction_date',
        'theme',
    ];

    protected function casts(): array
    {
        return [
            'first_day_of_week' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}