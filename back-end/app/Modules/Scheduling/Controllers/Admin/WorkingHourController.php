<?php

namespace App\Modules\Scheduling\Controllers\Admin;

use App\Models\User;
use App\Modules\Scheduling\Models\WorkingHour;
use App\Modules\Scheduling\Requests\UpdateWorkingHoursRequest;
use App\Modules\Scheduling\Resources\WorkingHourResource;
use App\Modules\Scheduling\Services\WorkingHoursService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;

class WorkingHourController
{
    public function show(User $expert): JsonResponse
    {
        $this->ensureExpert($expert);

        return WorkingHourResource::collection($this->query($expert))->response();
    }

    public function update(
        UpdateWorkingHoursRequest $request,
        User $expert,
        WorkingHoursService $service,
    ): JsonResponse {
        $this->ensureExpert($expert);

        $service->sync($expert, $request->validated('days'));

        return WorkingHourResource::collection($this->query($expert))->response();
    }

    /**
     * @return Collection<int, WorkingHour>
     */
    private function query(User $expert)
    {
        return WorkingHour::query()
            ->with('breaks')
            ->where('expert_id', $expert->id)
            ->orderBy('weekday')
            ->orderBy('start_time')
            ->get();
    }

    private function ensureExpert(User $expert): void
    {
        abort_unless($expert->hasRole('expert'), 404, 'کارشناس یافت نشد.');
    }
}
