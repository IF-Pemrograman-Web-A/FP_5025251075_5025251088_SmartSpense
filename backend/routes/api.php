<?php

use Illuminate\Support\Facades\Route;
use App\Support\ApiResponse;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\WalletController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\TransactionController;
use App\Http\Controllers\Api\V1\TransferController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\StatisticsController;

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

       Route::prefix('wallets')->group(function () {
            Route::get('/', [WalletController::class, 'index']);
            Route::post('/', [WalletController::class, 'store']);

            Route::get('/{id}', [WalletController::class, 'show']);
            Route::put('/{id}', [WalletController::class, 'update']);
            Route::delete('/{id}', [WalletController::class, 'destroy']);

            Route::get('/{id}/transactions', [
                WalletController::class,
                'transactions',
            ]);

            Route::get('/{id}/balance-history', [
                WalletController::class,
                 'balanceHistory',
            ]);
        });

        Route::prefix('categories')->group(function () {
            Route::get('/', [CategoryController::class, 'index']);
            Route::post('/', [CategoryController::class, 'store']);

            Route::get('/{id}', [CategoryController::class, 'show']);
            Route::put('/{id}', [CategoryController::class, 'update']);
            Route::delete('/{id}', [CategoryController::class, 'destroy']);
        });

        Route::prefix('transactions')->group(function () {
            Route::get('/', [TransactionController::class, 'index']);
            Route::post('/', [TransactionController::class, 'store']);

            Route::get('/{id}', [TransactionController::class, 'show']);
            Route::put('/{id}', [TransactionController::class, 'update']);
            Route::delete('/{id}', [TransactionController::class, 'destroy']);
        });

        Route::prefix('transfers')->group(function () {
            Route::get('/', [TransferController::class, 'index']);
            Route::post('/', [TransferController::class, 'store']);
            Route::get('/{id}', [TransferController::class, 'show']);
            Route::put('/{id}', [TransferController::class, 'update']);
            Route::delete('/{id}', [TransferController::class, 'destroy']);
        });

        Route::prefix('dashboard')->group(function () {
            Route::get('/summary', [DashboardController::class, 'summary']);
            Route::get('/expense-breakdown', [DashboardController::class, 'expenseBreakdown']);
            Route::get('/income-expense', [DashboardController::class, 'incomeExpense']);
            Route::get('/recent-transactions', [DashboardController::class, 'recentTransactions']);
        });

        Route::prefix('media')->group(function () {
            Route::get('/', [MediaController::class, 'index']);
            Route::post('/', [MediaController::class, 'store']);
            Route::delete('/{id}', [MediaController::class, 'destroy']);
        });

        Route::prefix('statistics')->group(function () {
            Route::get('/balance-trend', [StatisticsController::class, 'balanceTrend']);
            Route::get('/spending', [StatisticsController::class, 'spending']);
            Route::get('/income', [StatisticsController::class, 'income']);
            Route::get('/cash-flow', [StatisticsController::class, 'cashFlow']);
            Route::get('/category-breakdown', [StatisticsController::class, 'categoryBreakdown']);
            Route::get('/monthly', [StatisticsController::class, 'monthly']);
            Route::get('/yearly', [StatisticsController::class, 'yearly']);
            Route::get('/compare', [StatisticsController::class, 'compare']);
        });
    });

});