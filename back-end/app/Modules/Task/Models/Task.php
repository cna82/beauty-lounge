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
        return $this->source_task_id === null && ($this->recurrence?->repeats() ?? false);
    }

    public function isOverdue(): bool
    {
        $status = $this->status ?? TaskStatus::Pending;

        return $status->isOpen()
            && $this->due_date !== null
            && $this->due_date->isBefore(now()->startOfDay());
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
