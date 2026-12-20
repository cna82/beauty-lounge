<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointment_service', function (Blueprint $table) {
            $table->string('service_name')->nullable()->after('service_id');
            $table->unsignedBigInteger('price')->nullable()->after('service_name');
            $table->unsignedSmallInteger('duration_minutes')->nullable()->after('price');
        });

        // Backfill snapshots for appointments created before snapshots existed.
        DB::table('appointment_service')
            ->whereNull('service_name')
            ->orderBy('id')
            ->chunkById(200, function ($rows): void {
                $serviceIds = $rows->pluck('service_id')->unique()->values();
                $services = DB::table('services')
                    ->whereIn('id', $serviceIds)
                    ->get(['id', 'name', 'price', 'duration_minutes'])
                    ->keyBy('id');

                foreach ($rows as $row) {
                    $service = $services->get($row->service_id);
                    if (! $service) {
                        continue;
                    }

                    DB::table('appointment_service')
                        ->where('id', $row->id)
                        ->update([
                            'service_name' => $service->name,
                            'price' => $service->price,
                            'duration_minutes' => $service->duration_minutes,
                        ]);
                }
            });
    }

    public function down(): void
    {
        Schema::table('appointment_service', function (Blueprint $table) {
            $table->dropColumn(['service_name', 'price', 'duration_minutes']);
        });
    }
};
