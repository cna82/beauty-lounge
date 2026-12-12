<?php

namespace App\Modules\Scheduling\Services;

use App\Models\User;
use App\Modules\Scheduling\Models\WorkingHour;
use Illuminate\Support\Facades\DB;

class WorkingHoursService
{
    /**
     * Replace the working hours (and their breaks) for an expert, or the whole
     * clinic when $expert is null.
     *
     * @param  array<int, array<string, mixed>>  $days
     */
    public function sync(?User $expert, array $days): void
    {
        DB::transaction(function () use ($expert, $days): void {
            // Cascade removes the related breaks.
            $query = WorkingHour::query();
            if ($expert) {
                $query->where('expert_id', $expert->id);
            } else {
                $query->whereNull('expert_id');
            }
            $query->delete();

            foreach ($days as $day) {
                if (! ($day['is_active'] ?? false)) {
                    continue;
                }

                foreach ($day['shifts'] ?? [] as $shift) {
                    $start = $shift['start_time'] ?? null;
                    $end = $shift['end_time'] ?? null;

                    if (! $start || ! $end || $start >= $end) {
                        continue;
                    }

                    $workingHour = WorkingHour::query()->create([
                        'expert_id' => $expert?->id,
                        'weekday' => $day['weekday'],
                        'start_time' => $start,
                        'end_time' => $end,
                        'shift_type' => $shift['shift_type'] ?? 'full_time',
                        'is_active' => true,
                    ]);

                    foreach ($shift['breaks'] ?? [] as $break) {
                        $breakStart = $break['start_time'] ?? null;
                        $breakEnd = $break['end_time'] ?? null;

                        if (! $breakStart || ! $breakEnd || $breakStart >= $breakEnd) {
                            continue;
                        }

                        $workingHour->breaks()->create([
                            'start_time' => $breakStart,
                            'end_time' => $breakEnd,
                        ]);
                    }
                }
            }
        });
    }
}
