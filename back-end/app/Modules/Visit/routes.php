<?php

use App\Modules\Visit\Controllers\Admin\VisitController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::apiResource('visits', VisitController::class);
});
