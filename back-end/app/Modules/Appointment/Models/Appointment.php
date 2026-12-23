<?php

namespace App\Modules\Appointment\Models;

use App\Models\User;
use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Customer\Models\Customer;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * @property Carbon $appointment_date
 * @property Carbon|null $deposit_date
 * @property AppointmentStatus $status
 * @property BookingSource $booking_source
 * @property Carbon|null $cancelled_at
 * @property Carbon|null $completed_at
 * @property Carbon|null $reminder_sent_at
 * @property Carbon|null $completion_nudge_sent_at
 * @property bool $hidden_from_admin_list
 * @property bool $apply_deposit
 * @property int $total_amount
 * @property int $deposit_amount
 */
#[Fillable([
    'customer_id',
    'service_line_id',
    'operator_id',
    'appointment_date',
    'start_time',
    'end_time',
    'status',
    'booking_source',
    'created_by_id',
    'cancelled_by_id',
    'cancel_reason',
    'cancelled_at',
    'completed_at',
    'reminder_sent_at',
    'completion_nudge_sent_at',
    'hidden_from_admin_list',
    'total_amount',
    'deposit_amount',
    'deposit_date',
    'apply_deposit',
    'deposit_consumed_by_id',
    'notes',
])]
class Appointment extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_amount' => 'integer',
            'deposit_amount' => 'integer',
            'apply_deposit' => 'boolean',
            'deposit_consumed_by_id' => 'integer',
            'status' => AppointmentStatus::class,
            'booking_source' => BookingSource::class,
            'cancelled_at' => 'datetime',
            'completed_at' => 'datetime',
            'reminder_sent_at' => 'datetime',
            'completion_nudge_sent_at' => 'datetime',
            'hidden_from_admin_list' => 'boolean',
        ];
    }

    /**
     * Keep date-only columns as Y-m-d strings in every database driver while
     * exposing Carbon instances to the application.
     *
     * @return Attribute<Carbon, string|null>
     */
    protected function appointmentDate(): Attribute
    {
        return Attribute::make(
            get: static fn (string $value): Carbon => Carbon::parse($value)->startOfDay(),
            set: static fn (mixed $value): ?string => $value === null || $value === ''
                ? null
                : Carbon::parse($value)->toDateString(),
        );
    }

    /**
     * @return Attribute<Carbon|null, string|null>
     */
    protected function depositDate(): Attribute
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
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * @return BelongsTo<ServiceLine, $this>
     */
    public function serviceLine(): BelongsTo
    {
        return $this->belongsTo(ServiceLine::class);
    }

    /**
     * @return BelongsTo<Personnel, $this>
     */
    public function operator(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'operator_id');
    }

    /**
     * @return BelongsToMany<Service, $this>
     */
    public function services(): BelongsToMany
    {
        return $this->belongsToMany(Service::class)
            ->withPivot(['service_name', 'price', 'duration_minutes'])
            ->withTimestamps();
    }

    /**
     * @return HasMany<AppointmentHistory, $this>
     */
    public function histories(): HasMany
    {
        return $this->hasMany(AppointmentHistory::class)->orderBy('id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function cancelledBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by_id');
    }

    /**
     * @param  Builder<Appointment>  $query
     */
    public function scopeBooked(Builder $query): void
    {
        $query->where('status', AppointmentStatus::Booked->value);
    }

    public function isBooked(): bool
    {
        return $this->status === AppointmentStatus::Booked;
    }

    /** Remaining amount due for this appointment after applying the deposit. */
    public function payableAmount(): int
    {
        if (! $this->apply_deposit) {
            return $this->total_amount;
        }

        return max(0, $this->total_amount - $this->deposit_amount);
    }

    /** Total service duration in minutes, preferring booking snapshots. */
    public function durationMinutes(): int
    {
        if ($this->relationLoaded('services')) {
            return (int) $this->services->sum(
                static fn (Service $service): int => (int) ($service->pivot->duration_minutes ?? $service->duration_minutes),
            );
        }

        $snapshotSum = (int) DB::table('appointment_service')
            ->where('appointment_id', $this->id)
            ->sum('duration_minutes');

        if ($snapshotSum > 0) {
            return $snapshotSum;
        }

        return (int) DB::table('appointment_service')
            ->join('services', 'services.id', '=', 'appointment_service.service_id')
            ->where('appointment_service.appointment_id', $this->id)
            ->sum('services.duration_minutes');
    }
}
