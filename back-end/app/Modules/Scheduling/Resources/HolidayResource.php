<?php

namespace App\Modules\Scheduling\Resources;

use App\Modules\Scheduling\Models\Holiday;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Holiday
 */
class HolidayResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'expert_id' => $this->expert_id,
            'expert' => $this->whenLoaded('expert', fn () => $this->expert ? [
                'id' => $this->expert->id,
                'name' => $this->expert->name,
            ] : null),
            'date' => $this->date,
            'kind' => $this->kind,
            'is_full_day' => $this->is_full_day,
            'start_time' => $this->start_time,
            'end_time' => $this->end_time,
            'title' => $this->title,
        ];
    }
}
