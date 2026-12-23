<?php

namespace App\Modules\Task\Models;

use App\Models\User;
use App\Modules\Task\Enums\TaskPriority;
use App\Modules\Task\Enums\TaskRecurrence;
use App\Modules\Task\Enums\TaskStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $title
 * @property string|null $description
 * @property int $assignee_id
 * @property int|null $created_by_id
 * @property Carbon $due_date
 * @property string|null $due_time
 * @property TaskRecurrence $recurrence
 * @property TaskPriority $priority
 * @property TaskStatus $status
 * @property Carbon|null $completed_at
 * @property int|null $completed_by_id
 * @property int|null $source_task_id
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'title',
    'description',
    'assignee_id',
    'created_by_id',
    'due_date',
    'due_time',
    'recurrence',
    'priority',
    'status',
    'completed_at',
    'completed_by_id',
    'source_task_id',
    'notes',
])]
class Task extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'recurrence' => TaskRecurrence::class,
            'priority' => TaskPriority::class,
            'status' => TaskStatus::class,
            'completed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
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
    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by_id');
    }

    /**
     * @return BelongsTo<Task, $this>
     */
    public function sourceTask(): BelongsTo
    {
        return $this->belongsTo(self::class, 'source_task_id');
    }

    /**
     * Occurrences generated from this recurring task.
     *
     * @return HasMany<Task, $this>
     */
    public function occurrences(): HasMany
    {
        return $this->hasMany(self::class, 'source_task_id');
    }

    /** Recurring templates are the tasks that were not generated themselves. */
    public function isTemplate(): bool
    {
        return $this->source_task_id === null && $this->recurrence->repeats();
    }

    public function isOverdue(): bool
    {
        return $this->status->isOpen() && $this->due_date->isBefore(now()->startOfDay());
    }

    /**
     * Still open and due today or earlier.
     *
     * @param  Builder<Task>  $query
     */
    public function scopeOpen(Builder $query): void
    {
        $query->whereIn('status', [TaskStatus::Pending->value, TaskStatus::InProgress->value]);
    }
}
