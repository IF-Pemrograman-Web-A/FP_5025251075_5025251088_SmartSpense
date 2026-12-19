<?php

namespace App\Http\Requests\Api\V1;

class UpdateWalletRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:100'],

            'type' => [
                'sometimes',
                'required',
                'in:cash,bank,e_wallet,savings,payment,investment,other',
            ],

            'color' => ['sometimes', 'nullable', 'string', 'max:20'],
            'icon' => ['sometimes', 'nullable', 'string', 'max:100'],
            'image_path' => ['sometimes', 'nullable', 'string', 'max:500'],
            'is_default' => ['sometimes', 'boolean'],
        ];
    }
}
