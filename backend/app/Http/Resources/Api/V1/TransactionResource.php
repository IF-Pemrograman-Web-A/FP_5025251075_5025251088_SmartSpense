<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $transfer = $this->outgoingTransfer ?? $this->incomingTransfer;

        return [
            'id' => $this->id,
            'wallet_id' => $this->wallet_id,
            'category_id' => $this->category_id,
            'type' => $this->type,
            'amount' => $this->amount,
            'adjustment_direction' => $this->adjustment_direction,
            'description' => $this->description,
            'transaction_date' => $this->transaction_date,

            'category' => $this->category ? [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'type' => $this->category->type,
                'icon' => $this->category->icon,
                'color' => $this->category->color,
            ] : null,

            'transfer' => $transfer ? [
                'id' => $transfer->id,
                'source_wallet_id' => $transfer->source_wallet_id,
                'destination_wallet_id' => $transfer->destination_wallet_id,
                'amount' => $transfer->amount,
                'description' => $transfer->description,
                'transfer_date' => $transfer->transfer_date,
            ] : null,

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
