<?php

namespace App\Modules\Scheduling\Controllers\Admin;

use App\Modules\Scheduling\Models\Holiday;
use App\Modules\Scheduling\Requests\StoreHolidayRequest;
use App\Modules\Scheduling\Resources\HolidayResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HolidayController
{
    public function index(Request $request): JsonResponse
    {
        $query = Holiday::query()->with('expert');

        $kind = $request->query('kind');
        if (is_string($kind) && $kind !== '') {
            $query->where('kind', $kind);
        }

        $expertId = $request->integer('expert_id');
        if ($expertId > 0) {
            $query->where(function ($q) use ($expertId): void {
                $q->where('expert_id', $expertId)->orWhereNull('expert_id');
            });
        }

        if ($from = $request->query('from')) {
            $query->whereDate('date', '>=', $from);
        }
        if ($to = $request->query('to')) {
            $query->whereDate('date', '<=', $to);
        }

        $holidays = $query->orderBy('date')->get();

        return HolidayResource::collection($holidays)->response();
    }

    public function store(StoreHolidayRequest $request): JsonResponse
    {
        $holiday = Holiday::query()->create($request->validated());

        return (new HolidayResource($holiday->load('expert')))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Holiday $holiday): JsonResponse
    {
        $holiday->delete();

        return response()->json(['message' => 'تعطیلی حذف شد.']);
    }
}
