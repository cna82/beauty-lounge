<?php

namespace App\Modules\PublicSite\Resources;

use App\Modules\Notification\Support\Jalali;
use App\Modules\PublicSite\Models\BookingRequest;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin BookingRequest
 */
class BookingRequestResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'service' => $this->service,
            'service_name' => $this->service_name,
            'name' => $this->name,
            'phone' => $this->phone,
            'preferred_date' => $this->preferred_date?->toDateString(),
            'preferred_date_jalali' => Jalali::format($this->preferred_date),
            'preferred_time' => $this->preferred_time,
            'notes' => $this->notes,
            'status' => $this->status,
            'is_read' => $this->is_read,
            'read_at' => $this->read_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'created_at_jalali' => $this->created_at ? Jalali::format($this->created_at) : null,
        ];
    }
}
