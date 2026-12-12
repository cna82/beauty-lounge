<?php

use App\Modules\Identity\Controllers\Admin\AdminController;
use App\Modules\Identity\Controllers\Admin\ExpertController;
use App\Modules\Identity\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/request-otp', [AuthController::class, 'requestOtp'])->middleware('throttle:20,1');
    Route::post('/verify-otp', [AuthController::class, 'verifyOtp'])->middleware('throttle:20,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/me', [AdminController::class, 'me']);
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
    Route::get('/experts', [ExpertController::class, 'index']);
});
