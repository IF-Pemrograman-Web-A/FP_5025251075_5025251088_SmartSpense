<?php

namespace App\Http\Requests\Api\V1;

class UpdateTransactionRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'wallet_id' => ['sometimes', 'required', 'integer', 'exists:wallets,id'],
            'destination_wallet_id' => [
                'sometimes',
                'nullable',
                'integer',
                'different:wallet_id',
                'exists:wallets,id',
            ],
            'category_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:categories,id',
            ],
            'type' => [
                'sometimes',
                'required',
                'in:income,expense,transfer,adjustment',
            ],
            'amount' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:9999999999999999.99'],
            'adjustment_direction' => [
                'sometimes',
                'nullable',
                'in:increase,decrease',
            ],
            'description' => ['sometimes', 'nullable', 'string'],
            'transaction_date' => ['sometimes', 'required', 'date'],
        ];
    }
}
