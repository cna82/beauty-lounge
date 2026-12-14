<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('personnel', function (Blueprint $table) {
            $table->id();
            $table->string('type', 20);
            $table->string('first_name');
            $table->string('last_name');
            $table->string('national_id', 10)->unique();
            $table->text('address')->nullable();
            $table->date('birth_date')->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();

            // عکس سفته — stored on the private disk, referenced by id.
            $table->foreignId('safte_file_id')->nullable()->constrained('secure_files')->nullOnDelete();

            // Operator counters.
            $table->unsignedInteger('happy_customers')->nullable();
            $table->unsignedInteger('unhappy_customers')->nullable();
            // Doctor counter.
            $table->unsignedInteger('referral_count')->nullable();

            // Salary & benefits (Toman, integer). The total is always recomputed
            // server-side and stored so reports stay consistent.
            $table->unsignedBigInteger('base_salary')->default(0);
            $table->unsignedInteger('overtime_hours')->default(0);
            $table->unsignedBigInteger('overtime_rate')->default(0);
            $table->unsignedInteger('full_shifts')->default(0);
            $table->unsignedBigInteger('commission')->default(0);
            $table->unsignedBigInteger('bonus')->default(0);
            $table->unsignedBigInteger('deduction')->default(0);
            $table->bigInteger('total_salary')->default(0);

            $table->timestamps();
            $table->softDeletes();

            $table->index('type');
            $table->index(['last_name', 'first_name']);
            $table->index('start_date');
            $table->index('end_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personnel');
    }
};
