<?php

namespace App\Modules\Personnel\Models;

use App\Modules\System\Models\SecureFile;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property Carbon|null $birth_date
 */
#[Fillable(['personnel_id', 'first_name', 'last_name', 'national_id', 'address', 'birth_date', 'image_file_id'])]
class Guarantor extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
        ];
    }

    /**
     * @return BelongsTo<Personnel, $this>
     */
    public function personnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class);
    }

    /**
     * @return HasMany<GuarantorPhone, $this>
     */
    public function phones(): HasMany
    {
        return $this->hasMany(GuarantorPhone::class);
    }

    /**
     * @return BelongsTo<SecureFile, $this>
     */
    public function imageFile(): BelongsTo
    {
        return $this->belongsTo(SecureFile::class, 'image_file_id');
    }

    public function fullName(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }
}
