
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recurring_transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('wallet_id')
                ->constrained('wallets')
                ->restrictOnDelete();

            $table->foreignId('category_id')
                ->constrained('categories')
                ->restrictOnDelete();

            $table->enum('type', [
                'income',
                'expense'
            ]);

            $table->decimal('amount', 18, 2);

            $table->text('description')->nullable();

            $table->enum('frequency', [
                'daily',
                'weekly',
                'monthly',
                'yearly'
            ]);

            $table->date('start_date');
            $table->date('end_date')->nullable();

            $table->date('next_execution_date');

            $table->timestamp('last_executed_at')->nullable();

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->index([
                'next_execution_date',
                'is_active'
            ]);

            $table->index([
                'user_id',
                'wallet_id'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recurring_transactions');
    }
};
