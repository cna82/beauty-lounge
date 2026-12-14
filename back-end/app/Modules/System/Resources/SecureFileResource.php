<?php

namespace App\Modules\System\Resources;

use App\Modules\System\Models\SecureFile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin SecureFile
 */
class SecureFileResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->original_name,
            'mime' => $this->mime,
            'size' => $this->size,
            'preview_url' => $this->previewUrl(),
            'download_url' => $this->downloadUrl(),
        ];
    }

    /**
     * Resolve a file (or null) to an array for embedding in another resource.
     *
     * @return array<string, mixed>|null
     */
    public static function optional(?SecureFile $file): ?array
    {
        return $file ? (new self($file))->resolve() : null;
    }
}
