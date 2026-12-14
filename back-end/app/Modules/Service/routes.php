<?php

use App\Modules\Service\Controllers\Admin\ServiceController;
use App\Modules\Service\Controllers\Admin\ServiceLineController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::apiResource('service-lines', ServiceLineController::class)->except(['show']);
    Route::apiResource('services', ServiceController::class);
});
