<?php

namespace App\Modules\Customer\Models;

use App\Models\User;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'file_number',
    'first_name',
    'last_name',
    'national_id',
    'father_name',
    'address',
    'birth_date',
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
     * A customer can be shared between service lines; the only unique
     * identifier of a customer is the file number.
     *
     * @return BelongsToMany<ServiceLine, $this>
     */
    public function serviceLines(): BelongsToMany
    {
        return $this->belongsToMany(ServiceLine::class)->withTimestamps();
    }

    /**
     * @return HasMany<CustomerPhone, $this>
     */
    public function phones(): HasMany
    {
        return $this->hasMany(CustomerPhone::class);
    }

    /**
     * User accounts linked to this customer by phone for online booking.
     *
     * @return HasMany<User, $this>
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function fullName(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }
}
