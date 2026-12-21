<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            'source_wallet_id' => $this->source_wallet_id,
            'destination_wallet_id' => $this->destination_wallet_id,

            'source_wallet' => $this->whenLoaded('sourceWallet', function () {
                return [
                    'id' => $this->sourceWallet->id,
                    'name' => $this->sourceWallet->name,
                    'type' => $this->sourceWallet->type,
                ];
            }),

            'destination_wallet' => $this->whenLoaded('destinationWallet', function () {
                return [
                    'id' => $this->destinationWallet->id,
                    'name' => $this->destinationWallet->name,
                    'type' => $this->destinationWallet->type,
                ];
            }),

            'amount' => $this->amount,
            'description' => $this->description,
            'transfer_date' => $this->transfer_date,

            'transaction_out_id' => $this->transaction_out_id,
            'transaction_in_id' => $this->transaction_in_id,

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
