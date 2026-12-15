
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('wallet_id')
                ->constrained('wallets')
                ->restrictOnDelete();

            $table->foreignId('category_id')
                ->nullable()
                ->constrained('categories')
                ->nullOnDelete();

            $table->enum('type', [
                'income',
                'expense',
                'transfer',
                'adjustment'
            ]);

            $table->decimal('amount', 18, 2);

            $table->enum('adjustment_direction', [
                'increase',
                'decrease'
            ])->nullable();

            $table->text('description')->nullable();

            $table->dateTime('transaction_date');

            $table->timestamps();
            $table->softDeletes();

            $table->index([
                'wallet_id',
                'transaction_date'
            ]);

            $table->index([
                'category_id',
                'transaction_date'
            ]);

            $table->index([
                'type',
                'transaction_date'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
