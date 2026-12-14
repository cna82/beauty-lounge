<?php

use App\Modules\System\Controllers\Admin\FileController;
use Illuminate\Support\Facades\Route;

// Upload (authenticated admin, rate limited).
Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::post('files', [FileController::class, 'store'])->middleware('throttle:uploads');
});

// Preview / download via short-lived signed URLs (no session required).
Route::get('files/{file:uuid}/preview', [FileController::class, 'preview'])
    ->middleware('signed')
    ->name('files.preview');

Route::get('files/{file:uuid}/download', [FileController::class, 'download'])
    ->middleware('signed')
    ->name('files.download');
