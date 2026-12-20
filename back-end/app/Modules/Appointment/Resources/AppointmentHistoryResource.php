<?php

namespace App\Modules\Appointment\Resources;

use App\Modules\Appointment\Models\AppointmentHistory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AppointmentHistory
 */
class AppointmentHistoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'appointment_id' => $this->appointment_id,
            'action' => $this->action?->value,
            'action_label' => $this->action?->label(),
            'actor_user_id' => $this->actor_user_id,
            'actor' => $this->whenLoaded('actor', fn () => $this->actor ? [
                'id' => $this->actor->id,
                'name' => $this->actor->name,
            ] : null),
            'old_date' => $this->old_date?->toDateString(),
            'old_start_time' => $this->old_start_time,
            'old_end_time' => $this->old_end_time,
            'new_date' => $this->new_date?->toDateString(),
            'new_start_time' => $this->new_start_time,
            'new_end_time' => $this->new_end_time,
            'reason' => $this->reason,
            'metadata' => $this->metadata,
            'created_at' => $this->created_at,
        ];
    }
}
