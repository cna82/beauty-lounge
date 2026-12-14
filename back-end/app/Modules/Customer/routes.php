<?php

use App\Modules\Customer\Controllers\Admin\CustomerController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::apiResource('customers', CustomerController::class);
});
