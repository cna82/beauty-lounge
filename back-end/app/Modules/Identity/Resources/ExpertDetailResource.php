<?php

namespace App\Modules\Identity\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class ExpertDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'phone' => $this->phone,
            'bio' => $this->expertProfile->bio,
            'is_active' => $this->expertProfile->is_active,
            'service_ids' => $this->services->pluck('id')->values(),
        ];
    }
}
