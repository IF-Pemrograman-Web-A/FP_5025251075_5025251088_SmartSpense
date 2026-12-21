<?php

namespace App\Http\Requests\Api\V1;

class UpdateBudgetRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'amount' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:9999999999999999.99'],
            'period' => ['sometimes', 'required', 'in:weekly,monthly,yearly'],
            'start_date' => ['sometimes', 'required', 'date'],
            'end_date' => ['sometimes', 'nullable', 'date'],
            'alert_thresholds' => ['sometimes', 'nullable', 'array'],
            'alert_thresholds.*' => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }
}
