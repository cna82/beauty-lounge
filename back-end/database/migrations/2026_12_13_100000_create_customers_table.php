<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('file_number')->unique();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('national_id', 10)->nullable()->unique();
            $table->string('father_name')->nullable();
            $table->text('address')->nullable();
            $table->date('birth_date')->nullable();
            $table->foreignId('service_line_id')->nullable()->constrained()->nullOnDelete();
            $table->string('referrer')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['last_name', 'first_name']);
            $table->index('service_line_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};
