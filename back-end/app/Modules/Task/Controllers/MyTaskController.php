<?php

namespace App\Modules\Task\Controllers;

use App\Modules\Task\Enums\TaskStatus;
use App\Modules\Task\Models\Task;
use App\Modules\Task\Requests\UpdateTaskStatusRequest;
use App\Modules\Task\Resources\TaskResource;
use App\Modules\Task\Services\TaskService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * The expert's own task list: everything assigned to the signed-in user.
 */
class MyTaskController
{
    public function __construct(private readonly TaskService $service) {}

    public function index(Request $request): JsonResponse
    {
        $query = Task::query()
            ->with(['assignee', 'createdBy'])
            ->where('assignee_id', $request->user()?->id);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        match ($request->query('scope')) {
            'today' => $query->whereDate('due_date', now()->toDateString()),
            'upcoming' => $query->whereDate('due_date', '>', now()->toDateString()),
            'overdue' => $query->open()->whereDate('due_date', '<', now()->toDateString()),
            'open' => $query->open(),
            default => null,
        };

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $tasks = $query
            ->orderBy('due_date')
            ->orderByRaw('due_time is null')
            ->orderBy('due_time')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return TaskResource::collection($tasks)->response();
    }

    public function updateStatus(UpdateTaskStatusRequest $request, Task $task): JsonResponse
    {
        Gate::allowIf(
            $task->assignee_id === $request->user()?->id || $request->user()?->hasRole('admin'),
        );

        $task = $this->service->changeStatus(
            $task,
            TaskStatus::from((string) $request->validated('status')),
            $request->user(),
        );

        return (new TaskResource($task->load(['assignee', 'createdBy'])))->response();
    }
}
