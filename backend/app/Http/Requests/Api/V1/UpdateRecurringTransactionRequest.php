<?php

namespace App\Http\Requests\Api\V1;

use App\Http\Requests\Api\V1\ApiFormRequest;

class UpdateRecurringTransactionRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'wallet_id' => ['sometimes', 'required', 'integer', 'exists:wallets,id'],
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'type' => ['sometimes', 'required', 'in:income,expense'],
            'amount' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:9999999999999999.99'],
            'description' => ['sometimes', 'nullable', 'string'],
            'frequency' => ['sometimes', 'required', 'in:daily,weekly,monthly,yearly'],
            'start_date' => ['sometimes', 'required', 'date'],
            'end_date' => ['sometimes', 'nullable', 'date'],
        ];
    }
}
