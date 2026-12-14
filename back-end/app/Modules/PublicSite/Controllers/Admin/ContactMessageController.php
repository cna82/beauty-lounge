<?php

namespace App\Modules\PublicSite\Controllers\Admin;

use App\Modules\PublicSite\Models\ContactMessage;
use App\Modules\PublicSite\Resources\ContactMessageResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController
{
    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::query();

        $filter = $request->query('filter');
        if ($filter === 'unread') {
            $query->where('is_read', false);
        } elseif ($filter === 'read') {
            $query->where('is_read', true);
        }

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $messages = $query
            ->orderByDesc('created_at')
            ->paginate($perPage)
            ->withQueryString();

        return ContactMessageResource::collection($messages)->response();
    }

    public function markRead(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->markAsRead();

        return (new ContactMessageResource($contactMessage))->response();
    }

    public function markAllRead(): JsonResponse
    {
        ContactMessage::query()->where('is_read', false)->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json(['count' => 0]);
    }

    public function unreadCount(): JsonResponse
    {
        return response()->json([
            'count' => ContactMessage::query()->where('is_read', false)->count(),
        ]);
    }
}
