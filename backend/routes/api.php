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
use App\Http\Controllers\Api\V1\SettingController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\BudgetController;
use App\Http\Controllers\Api\V1\RecurringTransactionController;

Route::prefix('v1')->group(function () {

    // Health Check
    Route::get('/health', function () {
        return ApiResponse::success(
            ['status' => 'OK', 'environment' => config('app.env'), 'commit' => config('app.commit')],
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
            Route::get('/wallets', [DashboardController::class, 'wallets']);
            Route::get('/financial-overview', [DashboardController::class, 'financialOverview']);
            Route::get('/recent-transactions', [DashboardController::class, 'recentTransactions']);
        });

        Route::prefix('statistics')->group(function () {
            Route::get('/balance-trend', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'balanceTrend']);
            Route::get('/spending', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'spending']);
            Route::get('/income', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'income']);
            Route::get('/cash-flow', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'cashFlow']);
            Route::get('/category-breakdown', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'categoryBreakdown']);
            Route::get('/monthly', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'monthly']);
            Route::get('/yearly', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'yearly']);
            Route::get('/compare', [\App\Http\Controllers\Api\V1\StatisticsController::class, 'compare']);
        });

        Route::prefix('media')->group(function () {
            Route::get('/', [MediaController::class, 'index']);
            Route::post('/', [MediaController::class, 'store']);
            Route::get('/{id}', [MediaController::class, 'show']);
            Route::put('/{id}', [MediaController::class, 'update']);
            Route::post('/{id}', [MediaController::class, 'update']);
            Route::get('/{id}/transaction', [MediaController::class, 'transaction']);
            Route::delete('/{id}', [MediaController::class, 'destroy']);
        });

        Route::prefix('settings')->group(function () {
            Route::get('/', [SettingController::class, 'show']);
            Route::put('/', [SettingController::class, 'update']);
            Route::post('/reset', [SettingController::class, 'reset']);
        });

        Route::prefix('recurring-transactions')->group(function () {
            Route::get('/', [RecurringTransactionController::class, 'index']);
            Route::post('/', [RecurringTransactionController::class, 'store']);
            Route::post('/run-due', [RecurringTransactionController::class, 'runDue']);
            Route::get('/{id}', [RecurringTransactionController::class, 'show']);
            Route::post('/{id}/execute', [RecurringTransactionController::class, 'execute']);
            Route::put('/{id}', [RecurringTransactionController::class, 'update']);
            Route::delete('/{id}', [RecurringTransactionController::class, 'destroy']);
            Route::patch('/{id}/toggle', [RecurringTransactionController::class, 'toggle']);
        });

        Route::prefix('budgets')->group(function () {
            Route::get('/', [BudgetController::class, 'index']);
            Route::post('/', [BudgetController::class, 'store']);
            Route::get('/summary', [BudgetController::class, 'summary']);
            Route::get('/{id}', [BudgetController::class, 'show']);
            Route::put('/{id}', [BudgetController::class, 'update']);
            Route::delete('/{id}', [BudgetController::class, 'destroy']);
            Route::get('/{id}/progress', [BudgetController::class, 'progress']);
        });

        Route::prefix('notifications')->group(function () {
            Route::get('/', [NotificationController::class, 'index']);
            Route::patch('/read-all', [NotificationController::class, 'markAllAsRead']);
            Route::get('/{id}', [NotificationController::class, 'show']);
            Route::patch('/{id}/read', [NotificationController::class, 'markAsRead']);
            Route::delete('/{id}', [NotificationController::class, 'destroy']);
        });
        
    });

});