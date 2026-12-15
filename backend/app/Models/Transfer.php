<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transfer extends Model
{
    protected $fillable = [
        'transaction_out_id',
        'transaction_in_id',
        'source_wallet_id',
        'destination_wallet_id',
        'amount',
        'description',
        'transfer_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transfer_date' => 'datetime',
    ];

    public function outgoingTransaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class, 'transaction_out_id');
    }

    public function incomingTransaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class, 'transaction_in_id');
    }

    public function sourceWallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class, 'source_wallet_id');
    }

    public function destinationWallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class, 'destination_wallet_id');
    }
}