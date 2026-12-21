<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreCategoryRequest;
use App\Http\Requests\Api\V1\UpdateCategoryRequest;
use App\Http\Resources\Api\V1\CategoryResource;
use App\Services\Category\CategoryService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function __construct(
        protected CategoryService $categoryService
    ) {}

    /**
     * GET /categories
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'type' => ['sometimes', 'in:income,expense'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $categories = $this->categoryService->getAll(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success([
            'items' => CategoryResource::collection(
                $categories->getCollection()
            )->resolve(),
            'pagination' => [
                'current_page' => $categories->currentPage(),
                'last_page' => $categories->lastPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
            ],
        ], 'Categories retrieved successfully');
    }

    /**
     * POST /categories
     */
    public function store(StoreCategoryRequest $request)
    {
        $category = $this->categoryService->create(
            (int) $request->user()->id,
            $request->validated()
        );

        return ApiResponse::success(
            CategoryResource::make($category)->resolve(),
            'Category created successfully',
            201
        );
    }

    /**
     * GET /categories/{id}
     */
    public function show(Request $request, int $id)
    {
        $category = $this->categoryService->getById(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            CategoryResource::make($category)->resolve(),
            'Category retrieved successfully'
        );
    }

    /**
     * PUT /categories/{id}
     */
    public function update(UpdateCategoryRequest $request, int $id)
    {
        $category = $this->categoryService->update(
            (int) $request->user()->id,
            $id,
            $request->validated()
        );

        return ApiResponse::success(
            CategoryResource::make($category)->resolve(),
            'Category updated successfully'
        );
    }

    /**
     * DELETE /categories/{id}
     */
    public function destroy(Request $request, int $id)
    {
        $category = $this->categoryService->delete(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            CategoryResource::make($category)->resolve(),
            'Category deleted successfully'
        );
    }
}