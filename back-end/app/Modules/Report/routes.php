<?php

use App\Modules\Report\Controllers\Admin\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin/reports')->group(function () {
    Route::get('summary', [ReportController::class, 'summary']);
    Route::get('trend', [ReportController::class, 'trend']);
    Route::get('lines', [ReportController::class, 'lines']);
    Route::get('services', [ReportController::class, 'services']);
    Route::get('experts', [ReportController::class, 'experts']);
    Route::get('customers', [ReportController::class, 'customers']);
    Route::get('dashboard', [ReportController::class, 'dashboard']);
    Route::get('export', [ReportController::class, 'export']);
});
