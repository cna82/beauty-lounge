<?php

namespace App\Modules\PublicSite\Controllers;

use App\Models\User;
use App\Modules\PublicSite\Models\BookingRequest;
use App\Modules\PublicSite\Notifications\NewBookingRequestNotification;
use App\Modules\PublicSite\Requests\StoreBookingRequestRequest;
use App\Modules\Service\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Throwable;

class BookingRequestController
{
    public function store(StoreBookingRequestRequest $request): JsonResponse
    {
        // Honeypot: silently accept without persisting so bots get no signal.
        if (filled($request->input('website'))) {
            return response()->json(['message' => 'درخواست شما ثبت شد؛ برای تأیید زمان تماس می‌گیریم.'], 201);
        }

        $validated = $request->validated();

        $booking = BookingRequest::query()->create([
            ...$validated,
            'service_name' => Service::query()->where('slug', $validated['service'])->value('name'),
            'status' => BookingRequest::STATUS_PENDING,
            'ip_address' => $request->ip(),
            'user_agent' => $this->userAgent($request),
        ]);

        $this->notifyAdmins($booking);

        return response()->json([
            'message' => 'درخواست شما ثبت شد؛ برای تأیید زمان تماس می‌گیریم.',
        ], 201);
    }

    private function userAgent(Request $request): ?string
    {
        $agent = $request->userAgent();

        return $agent === null ? null : Str::limit($agent, 255, '');
    }

    private function notifyAdmins(BookingRequest $booking): void
    {
        try {
            $admins = User::query()->role('admin')->get();

            if ($admins->isNotEmpty()) {
                Notification::send($admins, new NewBookingRequestNotification($booking));
            }
        } catch (Throwable $exception) {
            report($exception);
        }
    }
}
