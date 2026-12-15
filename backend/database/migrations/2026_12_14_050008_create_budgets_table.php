
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budgets', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('category_id')
                ->constrained('categories')
                ->restrictOnDelete();

            $table->string('name', 100);

            $table->decimal('amount', 18, 2);

            $table->enum('period', [
                'weekly',
                'monthly',
                'yearly'
            ]);

            $table->date('start_date');
            $table->date('end_date')->nullable();

            $table->json('alert_thresholds')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index([
                'user_id',
                'category_id',
                'start_date',
                'end_date'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};
