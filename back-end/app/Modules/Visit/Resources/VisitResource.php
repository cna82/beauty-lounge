<?php

namespace App\Modules\Visit\Resources;

use App\Modules\Visit\Models\Visit;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Visit
 */
class VisitResource extends JsonResource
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
            'expert_id' => $this->expert_id,
            'expert' => $this->whenLoaded('expert', fn () => $this->expert ? [
                'id' => $this->expert->id,
                'name' => $this->expert->name,
            ] : null),
            'service_id' => $this->service_id,
            'service' => $this->whenLoaded('service', fn () => $this->service ? [
                'id' => $this->service->id,
                'name' => $this->service->name,
            ] : null),
            'service_line' => $this->whenLoaded('serviceLine', fn () => $this->serviceLine ? [
                'id' => $this->serviceLine->id,
                'name' => $this->serviceLine->name,
            ] : null),
            'price' => $this->price,
            'material_cost' => $this->material_cost,
            'profit' => $this->price - $this->material_cost,
            'performed_at' => CarbonImmutable::parse((string) $this->performed_at)->toIso8601String(),
            'notes' => $this->notes,
        ];
    }
}
