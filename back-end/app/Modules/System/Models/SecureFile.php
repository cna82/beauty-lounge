<?php

namespace App\Modules\System\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\URL;

/**
 * A file stored on a private disk. Never served directly — access is only
 * through short-lived signed URLs generated on demand.
 */
#[Fillable(['uuid', 'disk', 'path', 'original_name', 'mime', 'size', 'extension', 'created_by'])]
class SecureFile extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** Short-lived signed URL for inline preview. */
    public function previewUrl(): string
    {
        return URL::temporarySignedRoute(
            'files.preview',
            now()->addMinutes((int) config('beautylounge.files.preview_ttl_minutes', 60)),
            ['file' => $this->uuid],
        );
    }

    /** Short-lived signed URL that forces a download. */
    public function downloadUrl(): string
    {
        return URL::temporarySignedRoute(
            'files.download',
            now()->addMinutes((int) config('beautylounge.files.preview_ttl_minutes', 60)),
            ['file' => $this->uuid],
        );
    }
}
