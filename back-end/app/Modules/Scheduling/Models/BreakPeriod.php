<?php

namespace App\Modules\Scheduling\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['working_hour_id', 'start_time', 'end_time'])]
class BreakPeriod extends Model
{
    protected $table = 'breaks';

    /**
     * @return BelongsTo<WorkingHour, $this>
     */
    public function workingHour(): BelongsTo
    {
        return $this->belongsTo(WorkingHour::class);
    }
}
