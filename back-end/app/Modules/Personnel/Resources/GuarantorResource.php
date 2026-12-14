<?php

namespace App\Modules\Personnel\Resources;

use App\Modules\Personnel\Models\Guarantor;
use App\Modules\System\Resources\SecureFileResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Guarantor
 */
class GuarantorResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->fullName(),
            'national_id' => $this->national_id,
            'address' => $this->address,
            'birth_date' => $this->birth_date?->toDateString(),
            'image' => $this->whenLoaded('imageFile', fn () => SecureFileResource::optional($this->imageFile)),
            'phones' => $this->whenLoaded('phones', fn () => $this->phones->map(fn ($phone) => [
                'id' => $phone->id,
                'phone' => $phone->phone,
                'label' => $phone->label,
                'is_primary' => $phone->is_primary,
            ])->values()),
        ];
    }
}
