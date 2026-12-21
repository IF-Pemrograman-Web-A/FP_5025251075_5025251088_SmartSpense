<?php

namespace App\Http\Requests\Api\V1;

class StoreTransactionRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'wallet_id' => ['required', 'integer', 'exists:wallets,id'],
            'destination_wallet_id' => [
                'required_if:type,transfer',
                'nullable',
                'integer',
                'different:wallet_id',
                'exists:wallets,id',
            ],
            'category_id' => [
                'nullable',
                'required_if:type,income,expense',
                'integer',
                'exists:categories,id',
            ],
            'type' => [
                'required',
                'in:income,expense,transfer,adjustment',
            ],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999999.99'],
            'adjustment_direction' => [
                'required_if:type,adjustment',
                'nullable',
                'in:increase,decrease',
            ],
            'description' => ['nullable', 'string'],
            'transaction_date' => ['required', 'date'],
        ];
    }
}
