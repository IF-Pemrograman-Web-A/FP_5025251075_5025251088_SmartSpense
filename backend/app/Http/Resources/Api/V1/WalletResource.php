<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WalletResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'type' => $this->type,

            'initial_balance' => $this->initial_balance,
            'current_balance' => $this->current_balance,

            'color' => $this->color,
            'icon' => $this->icon,
            'image_path' => $this->image_path,

            'is_default' => $this->is_default,
            'is_archived' => $this->is_archived,

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
