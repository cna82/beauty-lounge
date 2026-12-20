<?php

use App\Modules\Appointment\Controllers\Admin\AppointmentController;
use App\Modules\Appointment\Controllers\Admin\AppointmentLifecycleController;
use App\Modules\Appointment\Controllers\AvailabilityController;
use App\Modules\Appointment\Controllers\Customer\AppointmentController as CustomerAppointmentController;
use App\Modules\Appointment\Controllers\PublicAppointmentController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::get('availability', [AvailabilityController::class, 'admin']);

    Route::get('appointments/{appointment}/history', [AppointmentController::class, 'history']);
    Route::post('appointments/{appointment}/cancel', [AppointmentLifecycleController::class, 'cancel']);
    Route::post('appointments/{appointment}/reschedule', [AppointmentLifecycleController::class, 'reschedule']);
    Route::post('appointments/{appointment}/complete', [AppointmentLifecycleController::class, 'complete']);
    Route::post('appointments/{appointment}/no-show', [AppointmentLifecycleController::class, 'noShow']);
    Route::patch('appointments/{appointment}/operator', [AppointmentLifecycleController::class, 'assignOperator']);

    Route::apiResource('appointments', AppointmentController::class);
});

Route::middleware(['throttle:api'])->prefix('public')->group(function () {
    Route::get('availability', [AvailabilityController::class, 'publicSlots']);
});

Route::middleware(['throttle:public-forms'])->group(function () {
    Route::post('public/appointments', [PublicAppointmentController::class, 'store']);
});

Route::middleware(['auth:sanctum', 'role:customer', 'throttle:api'])->prefix('customer')->group(function () {
    Route::get('availability', [AvailabilityController::class, 'customerSlots']);

    Route::get('appointments', [CustomerAppointmentController::class, 'index']);
    Route::post('appointments', [CustomerAppointmentController::class, 'store']);
    Route::get('appointments/{appointment}', [CustomerAppointmentController::class, 'show']);
    Route::post('appointments/{appointment}/cancel', [CustomerAppointmentController::class, 'cancel']);
    Route::post('appointments/{appointment}/reschedule', [CustomerAppointmentController::class, 'reschedule']);
});
