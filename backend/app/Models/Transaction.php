<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Transaction extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'wallet_id',
        'category_id',
        'type',
        'amount',
        'adjustment_direction',
        'description',
        'transaction_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transaction_date' => 'datetime',
    ];

    public function wallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function media(): BelongsToMany
    {
        return $this->belongsToMany(
            Media::class,
            'transaction_media'
        )->withTimestamps();
    }

    public function outgoingTransfer(): HasOne
    {
        return $this->hasOne(Transfer::class, 'transaction_out_id');
    }

    public function incomingTransfer(): HasOne
    {
        return $this->hasOne(Transfer::class, 'transaction_in_id');
    }
}