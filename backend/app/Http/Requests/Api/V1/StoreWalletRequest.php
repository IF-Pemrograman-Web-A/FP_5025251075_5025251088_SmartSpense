<?php

namespace App\Http\Requests\Api\V1;

class StoreWalletRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],

            'type' => [
                'required',
                'in:cash,bank,e_wallet,savings,payment,investment,other',
            ],

            'initial_balance' => [
                'sometimes',
                'numeric',
                'between:-9999999999999999.99,9999999999999999.99',
            ],

            'color' => ['nullable', 'string', 'max:20'],
            'icon' => ['nullable', 'string', 'max:100'],
            'image_path' => ['nullable', 'string', 'max:500'],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }
}
