<?php

namespace App\Modules\Notification\Controllers\Admin;

use App\Modules\Notification\Resources\NotificationResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController
{
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->notifications()->getQuery();

        $filter = $request->query('filter');
        if ($filter === 'unread') {
            $query->whereNull('read_at');
        } elseif ($filter === 'read') {
            $query->whereNotNull('read_at');
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);
        $notifications = $query->orderByDesc('created_at')->paginate($perPage)->withQueryString();

        return NotificationResource::collection($notifications)->response();
    }

    public function unreadCount(Request $request): JsonResponse
    {
        return response()->json([
            'count' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    public function markRead(Request $request, string $notification): JsonResponse
    {
        $model = $request->user()->notifications()->whereKey($notification)->firstOrFail();
        $model->markAsRead();

        return (new NotificationResource($model))->response();
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->json(['count' => 0]);
    }
}
