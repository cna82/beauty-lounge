<?php

namespace App\Modules\PublicSite\Controllers\Admin;

use App\Modules\PublicSite\Models\BookingRequest;
use App\Modules\PublicSite\Resources\BookingRequestResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BookingRequestController
{
    public function index(Request $request): JsonResponse
    {
        $query = BookingRequest::query();

        $filter = $request->query('filter');
        if ($filter === 'unread') {
            $query->where('is_read', false);
        } elseif ($filter === 'read') {
            $query->where('is_read', true);
        }

        $status = $request->query('status');
        if (in_array($status, [
            BookingRequest::STATUS_PENDING,
            BookingRequest::STATUS_CONFIRMED,
            BookingRequest::STATUS_CANCELLED,
        ], true)) {
            $query->where('status', $status);
        }

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('service_name', 'like', "%{$search}%")
                    ->orWhere('service', 'like', "%{$search}%");
            });
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $bookings = $query
            ->orderByDesc('created_at')
            ->paginate($perPage)
            ->withQueryString();

        return BookingRequestResource::collection($bookings)->response();
    }

    public function markRead(BookingRequest $bookingRequest): JsonResponse
    {
        $bookingRequest->markAsRead();

        return (new BookingRequestResource($bookingRequest))->response();
    }

    public function markAllRead(): JsonResponse
    {
        BookingRequest::query()->where('is_read', false)->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json(['count' => 0]);
    }

    public function updateStatus(Request $request, BookingRequest $bookingRequest): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                Rule::in([
                    BookingRequest::STATUS_PENDING,
                    BookingRequest::STATUS_CONFIRMED,
                    BookingRequest::STATUS_CANCELLED,
                ]),
            ],
        ]);

        $bookingRequest->update(['status' => $validated['status']]);

        return (new BookingRequestResource($bookingRequest))->response();
    }

    public function unreadCount(): JsonResponse
    {
        return response()->json([
            'count' => BookingRequest::query()->where('is_read', false)->count(),
        ]);
    }
}
