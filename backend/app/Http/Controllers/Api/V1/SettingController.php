<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UpdateSettingRequest;
use App\Http\Resources\Api\V1\SettingResource;
use App\Services\Setting\SettingService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function __construct(
        protected SettingService $settingService
    ) {}

    /**
     * GET /settings
     */
    public function show(Request $request)
    {
        $setting = $this->settingService->get((int) $request->user()->id);

        return ApiResponse::success(
            SettingResource::make($setting)->resolve(),
            'User settings retrieved successfully'
        );
    }

    /**
     * PUT /settings
     */
    public function update(UpdateSettingRequest $request)
    {
        $setting = $this->settingService->update(
            (int) $request->user()->id,
            $request->validated()
        );

        return ApiResponse::success(
            SettingResource::make($setting)->resolve(),
            'User settings updated successfully'
        );
    }

    /**
     * POST /settings/reset
     */
    public function reset(Request $request)
    {
        $setting = $this->settingService->reset((int) $request->user()->id);

        return ApiResponse::success(
            SettingResource::make($setting)->resolve(),
            'User settings reset to default successfully'
        );
    }
}