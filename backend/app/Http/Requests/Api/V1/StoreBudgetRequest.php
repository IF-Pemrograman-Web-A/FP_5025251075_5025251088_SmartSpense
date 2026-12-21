<?php

namespace App\Http\Requests\Api\V1;

class StoreBudgetRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:100'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999999.99'],
            'period' => ['required', 'in:weekly,monthly,yearly'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'alert_thresholds' => ['nullable', 'array'],
            'alert_thresholds.*' => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }
}
