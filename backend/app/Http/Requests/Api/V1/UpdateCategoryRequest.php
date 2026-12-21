<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends ApiFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'sometimes',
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
                    })
                    ->ignore($this->route('id')),
            ],
            'type' => [
                'sometimes',
                'required',
                'in:income,expense',
            ],
            'icon' => [
                'sometimes',
                'nullable',
                'string',
                'max:100',
            ],
            'color' => [
                'sometimes',
                'nullable',
                'string',
                'max:20',
            ],
            'description' => [
                'sometimes',
                'nullable',
                'string',
            ],
        ];
    }
}