<?php

use App\Modules\PublicSite\Controllers\Admin\BookingRequestController as AdminBookingRequestController;
use App\Modules\PublicSite\Controllers\Admin\ContactMessageController as AdminContactMessageController;
use App\Modules\PublicSite\Controllers\BookingRequestController;
use App\Modules\PublicSite\Controllers\ContactMessageController;
use App\Modules\PublicSite\Controllers\PublicServiceController;
use Illuminate\Support\Facades\Route;

// Unauthenticated public showcase endpoints. Forms are throttle-protected and
// rely on a hidden honeypot; reads use the general API limiter.
Route::prefix('public')->group(function () {
    Route::get('services', [PublicServiceController::class, 'index'])->middleware('throttle:api');

    Route::middleware('throttle:public-forms')->group(function () {
        Route::post('contact-messages', [ContactMessageController::class, 'store']);
        Route::post('booking-requests', [BookingRequestController::class, 'store']);
    });
});

// Admin inbox (read/unread + booking status). Kept inside the existing admin
// guard so the panel's auth and role checks apply unchanged.
Route::middleware(['auth:sanctum', 'role:admin', 'throttle:api'])->prefix('admin')->group(function () {
    Route::get('contact-messages', [AdminContactMessageController::class, 'index']);
    Route::get('contact-messages/unread-count', [AdminContactMessageController::class, 'unreadCount']);
    Route::post('contact-messages/read-all', [AdminContactMessageController::class, 'markAllRead']);
    Route::post('contact-messages/{contactMessage}/read', [AdminContactMessageController::class, 'markRead']);

    Route::get('booking-requests', [AdminBookingRequestController::class, 'index']);
    Route::get('booking-requests/unread-count', [AdminBookingRequestController::class, 'unreadCount']);
    Route::post('booking-requests/read-all', [AdminBookingRequestController::class, 'markAllRead']);
    Route::post('booking-requests/{bookingRequest}/read', [AdminBookingRequestController::class, 'markRead']);
    Route::patch('booking-requests/{bookingRequest}/status', [AdminBookingRequestController::class, 'updateStatus']);
});
