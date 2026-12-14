<?php

use App\Modules\Scheduling\Controllers\Admin\ClinicScheduleController;
use App\Modules\Scheduling\Controllers\Admin\HolidayController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    // Clinic-wide working hours (apply to all service lines for booking).
    Route::get('working-hours', [ClinicScheduleController::class, 'show']);
    Route::put('working-hours', [ClinicScheduleController::class, 'update']);

    // Holidays (full-day) and blocked times (hourly), selected by ?kind=.
    Route::get('holidays', [HolidayController::class, 'index']);
    Route::post('holidays', [HolidayController::class, 'store']);
    Route::delete('holidays/{holiday}', [HolidayController::class, 'destroy']);
});
