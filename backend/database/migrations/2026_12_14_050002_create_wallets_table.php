
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wallets', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('name', 100);

            $table->enum('type', [
                'cash',
                'bank',
                'e_wallet',
                'savings',
                'payment',
                'investment',
                'other'
            ]);

            $table->decimal('initial_balance', 18, 2)
                ->default(0);

            $table->decimal('current_balance', 18, 2)
                ->default(0);

            $table->string('color', 20)->nullable();
            $table->string('icon', 100)->nullable();
            $table->string('image_path', 500)->nullable();

            $table->boolean('is_default')->default(false);
            $table->boolean('is_archived')->default(false);

            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'type']);
            $table->index(['user_id', 'is_default']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wallets');
    }
};
