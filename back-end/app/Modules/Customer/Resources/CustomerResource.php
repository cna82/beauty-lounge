<?php

namespace App\Modules\Customer\Resources;

use App\Modules\Customer\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Customer
 */
class CustomerResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'file_number' => $this->file_number,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->fullName(),
            'national_id' => $this->national_id,
            'father_name' => $this->father_name,
            'address' => $this->address,
            'birth_date' => $this->birth_date,
            'service_line_ids' => $this->whenLoaded('serviceLines', fn () => $this->serviceLines->pluck('id')->values()),
            'service_lines' => $this->whenLoaded('serviceLines', fn () => $this->serviceLines->map(fn ($line) => [
                'id' => $line->id,
                'name' => $line->name,
            ])->values()),
            'referrer' => $this->referrer,
            'notes' => $this->notes,
            'phones' => $this->whenLoaded('phones', fn () => $this->phones->map(fn ($phone) => [
                'id' => $phone->id,
                'phone' => $phone->phone,
                'label' => $phone->label,
                'is_primary' => $phone->is_primary,
            ])->values()),
            'created_at' => $this->created_at,
        ];
    }
}
