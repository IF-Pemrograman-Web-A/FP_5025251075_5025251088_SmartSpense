<?php

namespace App\Http\Requests\Api\V1;

class UpdateSettingRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'default_wallet_id' => ['sometimes', 'nullable', 'integer', \Illuminate\Validation\Rule::exists('wallets', 'id')->where('user_id', $this->user()->id)],
            'currency' => ['sometimes', 'string', 'size:3'],
            'timezone' => ['sometimes', 'timezone:all'],
            'date_format' => ['sometimes', 'string', 'in:DD/MM/YYYY,MM/DD/YYYY,YYYY-MM-DD'],
            'first_day_of_week' => ['sometimes', 'integer', 'between:0,6'],
            'default_transaction_date' => ['sometimes', 'string', 'in:today,last_used'],
            'theme' => ['sometimes', 'string', 'in:light,dark,system'],
        ];
    }
}