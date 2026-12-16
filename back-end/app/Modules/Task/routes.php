<?php

use App\Modules\Task\Controllers\Admin\TaskController;
use App\Modules\Task\Controllers\MyTaskController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::get('tasks/meta', [TaskController::class, 'meta']);
    Route::post('tasks/assign', [TaskController::class, 'assign']);
    Route::apiResource('tasks', TaskController::class);
});

// The signed-in expert's own tasks. Admins may use it too (e.g. a manager who
// also carries a task list), but they never see other users' tasks here.
Route::middleware(['auth:sanctum', 'throttle:api'])->prefix('my')->group(function () {
    Route::get('tasks', [MyTaskController::class, 'index']);
    Route::patch('tasks/{task}/status', [MyTaskController::class, 'updateStatus']);
});
