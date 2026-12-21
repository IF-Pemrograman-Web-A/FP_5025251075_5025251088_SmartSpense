<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $transactionIds = $this->relationLoaded('transactions')
            ? $this->transactions->pluck('id')->all()
            : [];

        return [
            'transaction' => $this->relationLoaded('transactions') && ($t = $this->transactions->first())
                ? ['amount' => $t->amount, 'type' => $t->type, 'description' => $t->description, 'wallet' => $t->wallet?->name, 'category' => $t->category?->name]
                : null,
            'id' => $this->id,
            'user_id' => $this->user_id,
            'transaction_id' => $transactionIds[0] ?? null,
            'transaction_ids' => $transactionIds,
            'file_name' => $this->file_name,
            'file_path' => $this->file_path,
            'mime_type' => $this->mime_type,
            'file_size' => $this->file_size,
            'url' => asset('storage/' . ltrim($this->file_path, '/')),
            'created_at' => $this->created_at,
        ];
    }
}