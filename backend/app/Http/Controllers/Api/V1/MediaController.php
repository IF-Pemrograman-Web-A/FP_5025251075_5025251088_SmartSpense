<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreMediaRequest;
use App\Http\Resources\Api\V1\MediaResource;
use App\Services\Media\MediaService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    public function __construct(
        protected MediaService $mediaService
    ) {}

    public function index(Request $request)
    {
        $filters = $request->validate([
            'transaction_id' => ['sometimes', 'integer', 'min:1'],
            'wallet_id' => ['sometimes', 'integer'],
            'category_id' => ['sometimes', 'integer'],
            'type' => ['sometimes', 'in:income,expense,transfer,adjustment'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $media = $this->mediaService->getAll(
            (int) $request->user()->id,
            $filters
        );

        return ApiResponse::success([
            'items' => MediaResource::collection($media->getCollection())->resolve(),
            'pagination' => [
                'current_page' => $media->currentPage(),
                'last_page' => $media->lastPage(),
                'per_page' => $media->perPage(),
                'total' => $media->total(),
            ],
        ], 'Media retrieved successfully');
    }

    public function store(StoreMediaRequest $request)
    {
        $validated = $request->validated();

        $media = $this->mediaService->upload(
            (int) $request->user()->id,
            $request->file('file'),
            isset($validated['transaction_id']) ? (int) $validated['transaction_id'] : null
        );

        return ApiResponse::success(
            MediaResource::make($media)->resolve(),
            'Media uploaded successfully',
            201
        );
    }

    public function show(Request $request, int $id)
    {
        $media = $this->mediaService->getById(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            MediaResource::make($media)->resolve(),
            'Media retrieved successfully'
        );
    }

    public function update(Request $request, int $id)
    {
        $request->validate([
            'file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $media = $this->mediaService->replace(
            (int) $request->user()->id,
            $id,
            $request->file('file')
        );

        return ApiResponse::success(
            MediaResource::make($media)->resolve(),
            'Media replaced successfully'
        );
    }

    public function transaction(Request $request, int $id)
    {
        $transaction = $this->mediaService->getTransaction(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            $transaction
                ? \App\Http\Resources\Api\V1\TransactionResource::make($transaction)->resolve()
                : null,
            'Media transaction retrieved successfully'
        );
    }

    public function destroy(Request $request, int $id)
    {
        $this->mediaService->delete(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(null, 'Media deleted successfully');
    }
}