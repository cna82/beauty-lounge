<?php

use App\Modules\Personnel\Controllers\Admin\PersonnelController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::apiResource('personnel', PersonnelController::class);
});
