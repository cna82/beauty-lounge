<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Cost of the materials/consumables used during a visit. Reported
        // separately from `price` (what the customer was charged) so the
        // financial reports can show profit, not just revenue.
        Schema::table('visits', function (Blueprint $table): void {
            $table->unsignedBigInteger('material_cost')->default(0)->after('price');
        });
    }

    public function down(): void
    {
        Schema::table('visits', function (Blueprint $table): void {
            $table->dropColumn('material_cost');
        });
    }
};
