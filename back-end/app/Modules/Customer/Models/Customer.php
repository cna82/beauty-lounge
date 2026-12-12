<?php

namespace App\Modules\Customer\Models;

use App\Modules\Service\Models\ServiceLine;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'file_number',
    'first_name',
    'last_name',
    'national_id',
    'father_name',
    'address',
    'birth_date',
    'service_line_id',
    'referrer',
    'notes',
])]
class Customer extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'file_number' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<ServiceLine, $this>
     */
    public function serviceLine(): BelongsTo
    {
        return $this->belongsTo(ServiceLine::class);
    }

    /**
     * @return HasMany<CustomerPhone, $this>
     */
    public function phones(): HasMany
    {
        return $this->hasMany(CustomerPhone::class);
    }

    public function fullName(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }
}
