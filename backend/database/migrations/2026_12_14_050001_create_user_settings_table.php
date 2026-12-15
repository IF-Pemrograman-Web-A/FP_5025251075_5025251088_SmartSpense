
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_settings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->unique()
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('currency', 10)->default('IDR');
            $table->string('timezone', 50)->default('Asia/Jakarta');
            $table->string('date_format', 20)->default('DD/MM/YYYY');

            $table->unsignedTinyInteger('first_day_of_week')
                ->default(1);

            $table->enum('default_transaction_date', [
                'today',
                'last_used'
            ])->default('today');

            $table->enum('theme', [
                'light',
                'dark',
                'system'
            ])->default('system');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_settings');
    }
};
