<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Specific dated time off. A null expert_id means the whole clinic is closed.
        Schema::create('holidays', function (Blueprint $table) {
            $table->id();
            $table->foreignId('expert_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('date');
            $table->boolean('is_full_day')->default(true);
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->string('title')->nullable();
            $table->timestamps();

            $table->index('date');
            $table->index(['expert_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('holidays');
    }
};
