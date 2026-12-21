<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTransferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'source_wallet_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:wallets,id',
            ],
            'destination_wallet_id' => [
                'sometimes',
                'required',
                'integer',
                'different:source_wallet_id',
                'exists:wallets,id',
            ],
            'amount' => [
                'sometimes',
                'required',
                'numeric',
                'gt:0',
                'max:9999999999999999.99',
            ],
            'description' => [
                'sometimes',
                'nullable',
                'string',
            ],
            'transfer_date' => [
                'sometimes',
                'required',
                'date',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'source_wallet_id.exists' => 'Source wallet does not exist.',
            'destination_wallet_id.different' => 'Source and destination wallets must be different.',
            'destination_wallet_id.exists' => 'Destination wallet does not exist.',
            'amount.numeric' => 'Transfer amount must be numeric.',
            'amount.gt' => 'Transfer amount must be greater than zero.',
            'transfer_date.date' => 'Transfer date must be a valid date.',
        ];
    }
}
