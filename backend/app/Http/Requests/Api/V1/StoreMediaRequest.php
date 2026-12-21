<?php

namespace App\Http\Requests\Api\V1;

class StoreMediaRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'transaction_id' => ['nullable', 'integer', 'exists:transactions,id'],
        ];
    }
}