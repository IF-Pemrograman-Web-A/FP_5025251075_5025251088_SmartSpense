<?php

use Illuminate\Support\Facades\Route;
use App\Support\ApiResponse;

Route::prefix('v1')->group(function () {
    Route::get('/health', function () {
        return ApiResponse::success(
            ['status' => 'OK'],
            'SmartSpense API is running'
        );
    });
});