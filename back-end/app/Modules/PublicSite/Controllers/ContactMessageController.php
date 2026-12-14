<?php

namespace App\Modules\PublicSite\Controllers;

use App\Models\User;
use App\Modules\PublicSite\Models\ContactMessage;
use App\Modules\PublicSite\Notifications\NewContactMessageNotification;
use App\Modules\PublicSite\Requests\StoreContactMessageRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Throwable;

class ContactMessageController
{
    public function store(StoreContactMessageRequest $request): JsonResponse
    {
        // Honeypot: silently accept without persisting so bots get no signal.
        if (filled($request->input('website'))) {
            return response()->json(['message' => 'پیام شما ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.'], 201);
        }

        $message = ContactMessage::query()->create([
            ...$request->safe()->only(['name', 'phone', 'subject', 'message']),
            'ip_address' => $request->ip(),
            'user_agent' => $this->userAgent($request),
        ]);

        $this->notifyAdmins($message);

        return response()->json([
            'message' => 'پیام شما ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.',
        ], 201);
    }

    private function userAgent(Request $request): ?string
    {
        $agent = $request->userAgent();

        return $agent === null ? null : Str::limit($agent, 255, '');
    }

    private function notifyAdmins(ContactMessage $message): void
    {
        try {
            $admins = User::query()->role('admin')->get();

            if ($admins->isNotEmpty()) {
                Notification::send($admins, new NewContactMessageNotification($message));
            }
        } catch (Throwable $exception) {
            // A notification failure must never lose a visitor's message.
            report($exception);
        }
    }
}
