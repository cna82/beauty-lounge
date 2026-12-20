<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Clinic-wide schedules are stored with a null expert_id.
        Schema::table('working_hours', function (Blueprint $table) {
            $table->foreignId('expert_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('working_hours', function (Blueprint $table) {
            $table->foreignId('expert_id')->nullable(false)->change();
        });
    }
};
