<?php

namespace App\Modules\Appointment\Models;

use App\Models\User;
use App\Modules\Appointment\Enums\AppointmentAction;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property AppointmentAction $action
 * @property Carbon|null $old_date
 * @property Carbon|null $new_date
 * @property array<string, mixed>|null $metadata
 */
#[Fillable([
    'appointment_id',
    'action',
    'actor_user_id',
    'old_date',
    'old_start_time',
    'old_end_time',
    'new_date',
    'new_start_time',
    'new_end_time',
    'reason',
    'metadata',
])]
class AppointmentHistory extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'action' => AppointmentAction::class,
            'metadata' => 'array',
        ];
    }

    /**
     * @return Attribute<Carbon|null, string|null>
     */
    protected function oldDate(): Attribute
    {
        return self::dateOnlyAttribute();
    }

    /**
     * @return Attribute<Carbon|null, string|null>
     */
    protected function newDate(): Attribute
    {
        return self::dateOnlyAttribute();
    }

    /**
     * @return Attribute<Carbon|null, string|null>
     */
    private static function dateOnlyAttribute(): Attribute
    {
        return Attribute::make(
            get: static fn (?string $value): ?Carbon => $value === null
                ? null
                : Carbon::parse($value)->startOfDay(),
            set: static fn (mixed $value): ?string => $value === null || $value === ''
                ? null
                : Carbon::parse($value)->toDateString(),
        );
    }

    /**
     * @return BelongsTo<Appointment, $this>
     */
    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }
}
