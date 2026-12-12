<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A recorded, performed service for a customer. Source of truth for reports.
        Schema::create('visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('expert_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('service_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('service_line_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedBigInteger('price'); // snapshot in Toman
            $table->dateTime('performed_at');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('customer_id');
            $table->index('expert_id');
            $table->index('performed_at');
            $table->index('service_line_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('visits');
    }
};
