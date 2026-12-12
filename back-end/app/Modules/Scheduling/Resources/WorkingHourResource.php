<?php

namespace App\Modules\Scheduling\Resources;

use App\Modules\Scheduling\Models\WorkingHour;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin WorkingHour
 */
class WorkingHourResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'weekday' => $this->weekday,
            'shift_type' => $this->shift_type,
            'start_time' => $this->start_time,
            'end_time' => $this->end_time,
            'is_active' => $this->is_active,
            'breaks' => $this->whenLoaded('breaks', fn () => $this->breaks->map(fn ($break) => [
                'start_time' => $break->start_time,
                'end_time' => $break->end_time,
            ])->values()),
        ];
    }
}
