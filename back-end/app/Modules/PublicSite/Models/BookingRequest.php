<?php

namespace App\Modules\PublicSite\Models;

use Database\Factories\BookingRequestFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property string $service
 * @property string|null $service_name
 * @property string $name
 * @property string $phone
 * @property Carbon $preferred_date
 * @property string $preferred_time
 * @property string|null $notes
 * @property string $status
 * @property bool $is_read
 * @property Carbon|null $read_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'service',
    'service_name',
    'name',
    'phone',
    'preferred_date',
    'preferred_time',
    'notes',
    'status',
    'ip_address',
    'user_agent',
    'is_read',
    'read_at',
])]
class BookingRequest extends Model
{
    use HasFactory;

    protected static function newFactory(): BookingRequestFactory
    {
        return BookingRequestFactory::new();
    }

    public const STATUS_PENDING = 'pending';

    public const STATUS_CONFIRMED = 'confirmed';

    public const STATUS_CANCELLED = 'cancelled';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'preferred_date' => 'date',
            'is_read' => 'boolean',
            'read_at' => 'datetime',
        ];
    }

    public function markAsRead(): void
    {
        $this->forceFill([
            'is_read' => true,
            'read_at' => $this->read_at ?? now(),
        ])->save();
    }
}
