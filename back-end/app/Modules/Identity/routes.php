<?php

use App\Modules\Identity\Controllers\Admin\AdminController;
use App\Modules\Identity\Controllers\Admin\ExpertController;
use App\Modules\Identity\Controllers\Admin\UserController;
use App\Modules\Identity\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/request-otp', [AuthController::class, 'requestOtp'])->middleware('throttle:login');
    Route::post('/verify-otp', [AuthController::class, 'verifyOtp'])->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::get('/me', [AdminController::class, 'me']);
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
    Route::get('/experts', [ExpertController::class, 'index']);
    Route::get('/experts/{expert}', [ExpertController::class, 'show']);
    Route::patch('/experts/{expert}', [ExpertController::class, 'update']);
    Route::put('/experts/{expert}/services', [ExpertController::class, 'syncServices']);
    Route::get('/roles', [UserController::class, 'roles']);

    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::patch('/users/{user}', [UserController::class, 'update']);
    Route::delete('/users/{user}', [UserController::class, 'destroy']);
});
