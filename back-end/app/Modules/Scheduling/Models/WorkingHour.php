<?php

namespace App\Modules\Scheduling\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['expert_id', 'weekday', 'shift_type', 'start_time', 'end_time', 'is_active'])]
class WorkingHour extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'weekday' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function expert(): BelongsTo
    {
        return $this->belongsTo(User::class, 'expert_id');
    }

    /**
     * @return HasMany<BreakPeriod, $this>
     */
    public function breaks(): HasMany
    {
        return $this->hasMany(BreakPeriod::class);
    }
}
