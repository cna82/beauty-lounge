<?php

use App\Modules\Scheduling\Controllers\Admin\HolidayController;
use App\Modules\Scheduling\Controllers\Admin\WorkingHourController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('experts/{expert}/working-hours', [WorkingHourController::class, 'show']);
    Route::put('experts/{expert}/working-hours', [WorkingHourController::class, 'update']);

    Route::get('holidays', [HolidayController::class, 'index']);
    Route::post('holidays', [HolidayController::class, 'store']);
    Route::delete('holidays/{holiday}', [HolidayController::class, 'destroy']);
});
