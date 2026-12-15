
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('budget_id')
                ->nullable()
                ->constrained('budgets')
                ->nullOnDelete();

            $table->string('title', 150);

            $table->text('message');

            $table->enum('type', [
                'budget_warning',
                'budget_exceeded',
                'system'
            ]);

            $table->boolean('is_read')->default(false);

            $table->timestamp('created_at')->useCurrent();

            $table->index([
                'user_id',
                'is_read'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
