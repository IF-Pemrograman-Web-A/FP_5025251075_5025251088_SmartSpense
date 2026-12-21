<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Validation\Rule;

class StoreCategoryRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('categories', 'name')
                    ->where(function ($query) {
                        $query->whereNull('deleted_at')
                            ->where(function ($query) {
                                $query->whereNull('user_id')
                                    ->orWhere('user_id', $this->user()->id);
                            });
                    }),
            ],
            'type' => [
                'required',
                'in:income,expense',
            ],
            'icon' => [
                'nullable',
                'string',
                'max:100',
            ],
            'color' => [
                'nullable',
                'string',
                'max:20',
            ],
            'description' => [
                'nullable',
                'string',
            ],
        ];
    }
}