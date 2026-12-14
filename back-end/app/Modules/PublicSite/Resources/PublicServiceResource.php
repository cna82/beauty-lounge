<?php

namespace App\Modules\PublicSite\Resources;

use App\Modules\Service\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Public-facing service shape consumed by the showcase site.
 *
 * @mixin Service
 */
class PublicServiceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->name,
            'description' => $this->description,
            'duration_minutes' => $this->duration_minutes,
            'price' => $this->price,
            'service_line' => $this->whenLoaded('serviceLine', fn () => [
                'id' => $this->serviceLine->id,
                'slug' => $this->serviceLine->slug,
                'title' => $this->serviceLine->name,
            ]),
        ];
    }
}
