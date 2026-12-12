<?php

namespace App\Modules\Scheduling\Controllers\Admin;

use App\Modules\Scheduling\Models\WorkingHour;
use App\Modules\Scheduling\Requests\UpdateWorkingHoursRequest;
use App\Modules\Scheduling\Resources\WorkingHourResource;
use App\Modules\Scheduling\Services\WorkingHoursService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;

/**
 * Clinic-wide working hours. These apply to every service line when booking.
 */
class ClinicScheduleController
{
    public function show(): JsonResponse
    {
        return WorkingHourResource::collection($this->query())->response();
    }

    public function update(
        UpdateWorkingHoursRequest $request,
        WorkingHoursService $service,
    ): JsonResponse {
        $service->sync(null, $request->validated('days'));

        return WorkingHourResource::collection($this->query())->response();
    }

    /**
     * @return Collection<int, WorkingHour>
     */
    private function query()
    {
        return WorkingHour::query()
            ->with('breaks')
            ->whereNull('expert_id')
            ->orderBy('weekday')
            ->orderBy('start_time')
            ->get();
    }
}
