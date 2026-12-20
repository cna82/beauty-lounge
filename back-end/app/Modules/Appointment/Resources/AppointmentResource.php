<?php

namespace App\Modules\Appointment\Resources;

use App\Modules\Appointment\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Appointment
 */
class AppointmentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'customer_id' => $this->customer_id,
            'customer' => $this->whenLoaded('customer', fn () => $this->customer ? [
                'id' => $this->customer->id,
                'file_number' => $this->customer->file_number,
                'full_name' => $this->customer->fullName(),
            ] : null),
            'service_line_id' => $this->service_line_id,
            'service_line' => $this->whenLoaded('serviceLine', fn () => $this->serviceLine ? [
                'id' => $this->serviceLine->id,
                'name' => $this->serviceLine->name,
                'slug' => $this->serviceLine->slug,
            ] : null),
            'operator_id' => $this->operator_id,
            'operator' => $this->whenLoaded('operator', fn () => $this->operator ? [
                'id' => $this->operator->id,
                'full_name' => $this->operator->fullName(),
            ] : null),
            'service_ids' => $this->whenLoaded('services', fn () => $this->services->pluck('id')->values()),
            'services' => $this->whenLoaded('services', fn () => $this->services->map(fn ($service) => [
                'id' => $service->id,
                'name' => $service->pivot->service_name ?? $service->name,
                'price' => (int) ($service->pivot->price ?? $service->price),
                'duration_minutes' => (int) ($service->pivot->duration_minutes ?? $service->duration_minutes),
            ])->values()),
            'appointment_date' => $this->appointment_date?->toDateString(),
            'start_time' => $this->start_time,
            'end_time' => $this->end_time,
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'booking_source' => $this->booking_source?->value,
            'booking_source_label' => $this->booking_source?->label(),
            'created_by_id' => $this->created_by_id,
            'cancelled_by_id' => $this->cancelled_by_id,
            'cancel_reason' => $this->cancel_reason,
            'cancelled_at' => $this->cancelled_at?->toISOString(),
            'completed_at' => $this->completed_at?->toISOString(),
            'reminder_sent_at' => $this->reminder_sent_at?->toISOString(),
            'completion_nudge_sent_at' => $this->completion_nudge_sent_at?->toISOString(),
            'hidden_from_admin_list' => (bool) $this->hidden_from_admin_list,
            'total_amount' => $this->total_amount,
            'deposit_amount' => $this->deposit_amount,
            'deposit_date' => $this->deposit_date?->toDateString(),
            'apply_deposit' => (bool) $this->apply_deposit,
            'deposit_consumed_by_id' => $this->deposit_consumed_by_id,
            'payable_amount' => $this->payableAmount(),
            'notes' => $this->notes,
            'history' => AppointmentHistoryResource::collection($this->whenLoaded('histories')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
