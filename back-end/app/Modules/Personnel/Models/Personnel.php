<?php

namespace App\Modules\Personnel\Models;

use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\System\Models\SecureFile;
use Database\Factories\PersonnelFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property PersonnelType $type
 * @property Carbon|null $birth_date
 * @property Carbon|null $start_date
 * @property Carbon|null $end_date
 */
#[Fillable([
    'type',
    'first_name',
    'last_name',
    'national_id',
    'address',
    'birth_date',
    'start_date',
    'end_date',
    'safte_file_id',
    'happy_customers',
    'unhappy_customers',
    'referral_count',
    'base_salary',
    'overtime_hours',
    'overtime_rate',
    'full_shifts',
    'commission',
    'bonus',
    'deduction',
    'total_salary',
])]
class Personnel extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'personnel';

    protected static function newFactory(): PersonnelFactory
    {
        return PersonnelFactory::new();
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => PersonnelType::class,
            'birth_date' => 'date',
            'start_date' => 'date',
            'end_date' => 'date',
            'happy_customers' => 'integer',
            'unhappy_customers' => 'integer',
            'referral_count' => 'integer',
            'base_salary' => 'integer',
            'overtime_hours' => 'integer',
            'overtime_rate' => 'integer',
            'full_shifts' => 'integer',
            'commission' => 'integer',
            'bonus' => 'integer',
            'deduction' => 'integer',
            'total_salary' => 'integer',
        ];
    }

    /**
     * @return HasMany<PersonnelPhone, $this>
     */
    public function phones(): HasMany
    {
        return $this->hasMany(PersonnelPhone::class);
    }

    /**
     * @return BelongsTo<SecureFile, $this>
     */
    public function safteFile(): BelongsTo
    {
        return $this->belongsTo(SecureFile::class, 'safte_file_id');
    }

    /**
     * @return HasOne<Guarantor, $this>
     */
    public function guarantor(): HasOne
    {
        return $this->hasOne(Guarantor::class);
    }

    public function fullName(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }

    /** Operator total = satisfied + dissatisfied customers. */
    public function customersTotal(): int
    {
        return (int) ($this->happy_customers ?? 0) + (int) ($this->unhappy_customers ?? 0);
    }
}
