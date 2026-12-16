<?php

namespace App\Modules\Task\Services;

use App\Models\User;
use App\Modules\Task\Enums\TaskPriority;
use App\Modules\Task\Enums\TaskRecurrence;
use App\Modules\Task\Enums\TaskStatus;
use App\Modules\Task\Models\Task;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Arr;

class TaskService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?User $actor = null): Task
    {
        $data['created_by_id'] ??= $actor?->id;
        // Eloquent does not know about the database defaults, so seed them here
        // and the freshly created model is always safe to serialise.
        $data['recurrence'] ??= TaskRecurrence::None->value;
        $data['priority'] ??= TaskPriority::Normal->value;
        $data['status'] ??= TaskStatus::Pending->value;

        /** @var Task $task */
        $task = Task::query()->create($this->normalise($data));

        return $task;
    }

    /**
     * Assign the same task to several experts at once (one row per expert so
     * every expert owns their own status).
     *
     * @param  array<string, mixed>  $data
     * @return array<int, Task>
     */
    public function assign(array $data, User $actor): array
    {
        $assignees = (array) ($data['assignee_ids'] ?? []);
        unset($data['assignee_ids']);

        $tasks = [];
        foreach (array_values(array_unique($assignees)) as $assigneeId) {
            $tasks[] = $this->create([...$data, 'assignee_id' => $assigneeId], $actor);
        }

        return $tasks;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Task $task, array $data): Task
    {
        $task->update($this->normalise($data));

        return $task;
    }

    public function changeStatus(Task $task, TaskStatus $status, User $actor): Task
    {
        $task->status = $status;

        if ($status === TaskStatus::Done) {
            $task->completed_at = now();
            $task->completed_by_id = $actor->id;
        } else {
            $task->completed_at = null;
            $task->completed_by_id = null;
        }

        $task->save();

        return $task;
    }

    /**
     * Spawn the dated occurrences of every recurring task up to `$until`.
     * Idempotent: an occurrence is created once per (template, due date).
     */
    public function generateOccurrences(?CarbonInterface $until = null): int
    {
        $target = CarbonImmutable::instance($until ?? CarbonImmutable::now())->startOfDay();
        $created = 0;

        $templates = Task::query()
            ->whereNull('source_task_id')
            ->where('recurrence', '!=', TaskRecurrence::None->value)
            ->where('status', '!=', TaskStatus::Cancelled->value)
            ->whereDate('due_date', '<', $target->toDateString())
            ->get();

        foreach ($templates as $template) {
            if (! $template->recurrence->repeats()) {
                continue;
            }

            $cursor = $this->nextDue($template->due_date, $template->recurrence);

            while ($cursor <= $target) {
                $due = $cursor->toDateString();

                $exists = Task::query()
                    ->where('source_task_id', $template->id)
                    ->whereDate('due_date', $due)
                    ->exists();

                if (! $exists) {
                    Task::query()->create([
                        'title' => $template->title,
                        'description' => $template->description,
                        'assignee_id' => $template->assignee_id,
                        'created_by_id' => $template->created_by_id,
                        'due_date' => $due,
                        'due_time' => $template->due_time,
                        'recurrence' => TaskRecurrence::None->value,
                        'priority' => $template->priority->value,
                        'status' => TaskStatus::Pending->value,
                        'source_task_id' => $template->id,
                        'notes' => $template->notes,
                    ]);

                    $created++;
                }

                $cursor = $this->nextDue($cursor, $template->recurrence);
            }
        }

        return $created;
    }

    private function nextDue(CarbonInterface $date, TaskRecurrence $recurrence): CarbonImmutable
    {
        $current = CarbonImmutable::instance($date);

        return match ($recurrence) {
            TaskRecurrence::Daily => $current->addDay(),
            TaskRecurrence::Weekly => $current->addWeek(),
            TaskRecurrence::Monthly => $current->addMonth(),
            TaskRecurrence::None => $current,
        };
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalise(array $data): array
    {
        $data = Arr::only($data, [
            'title',
            'description',
            'assignee_id',
            'created_by_id',
            'due_date',
            'due_time',
            'recurrence',
            'priority',
            'status',
            'source_task_id',
            'notes',
        ]);

        if (array_key_exists('due_time', $data) && ($data['due_time'] === '' || $data['due_time'] === null)) {
            $data['due_time'] = null;
        }

        return $data;
    }
}
