<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One guarantor (ضامن) per personnel record.
        Schema::create('guarantors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('personnel_id')->unique()->constrained('personnel')->cascadeOnDelete();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('national_id', 10)->nullable();
            $table->text('address')->nullable();
            $table->date('birth_date')->nullable();
            $table->foreignId('image_file_id')->nullable()->constrained('secure_files')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('guarantor_phones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('guarantor_id')->constrained('guarantors')->cascadeOnDelete();
            $table->string('phone', 20);
            $table->string('label')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->timestamps();

            $table->index('guarantor_id');
            $table->index('phone');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guarantor_phones');
        Schema::dropIfExists('guarantors');
    }
};
