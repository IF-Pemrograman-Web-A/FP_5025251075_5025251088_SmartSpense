<?php

use Illuminate\Support\Facades\Route;
use App\Support\ApiResponse;
use App\Http\Controllers\Api\V1\AuthController;

Route::prefix('v1')->group(function () {

    // Health Check
    Route::get('/health', function () {
        return ApiResponse::success(
            ['status' => 'OK'],
            'SmartSpense API is running'
        );
    });

    // Public Authentication Routes
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
        
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);

    // Protected Authentication Routes
    Route::middleware('auth:sanctum')->group(function () {
       Route::post('/logout', [AuthController::class, 'logout']);
       Route::get('/user', [AuthController::class, 'user']);

       Route::put('/user/profile', [AuthController::class, 'updateProfile']);
       Route::put('/user/password', [AuthController::class, 'changePassword']);
       Route::delete('/user', [AuthController::class, 'deleteAccount']);
    });

});