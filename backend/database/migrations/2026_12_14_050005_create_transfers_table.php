
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transfers', function (Blueprint $table) {
            $table->id();

            $table->foreignId('transaction_out_id')
                ->unique()
                ->constrained('transactions')
                ->restrictOnDelete();

            $table->foreignId('transaction_in_id')
                ->unique()
                ->constrained('transactions')
                ->restrictOnDelete();

            $table->foreignId('source_wallet_id')
                ->constrained('wallets')
                ->restrictOnDelete();

            $table->foreignId('destination_wallet_id')
                ->constrained('wallets')
                ->restrictOnDelete();

            $table->decimal('amount', 18, 2);

            $table->text('description')->nullable();

            $table->dateTime('transfer_date');

            $table->timestamps();

            $table->index('source_wallet_id');
            $table->index('destination_wallet_id');
            $table->index('transfer_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transfers');
    }
};
