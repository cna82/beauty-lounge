<?php

namespace App\Modules\Task\Controllers\Admin;

use App\Models\User;
use App\Modules\Task\Enums\TaskPriority;
use App\Modules\Task\Enums\TaskRecurrence;
use App\Modules\Task\Enums\TaskStatus;
use App\Modules\Task\Models\Task;
use App\Modules\Task\Requests\AssignTaskRequest;
use App\Modules\Task\Requests\StoreTaskRequest;
use App\Modules\Task\Requests\UpdateTaskRequest;
use App\Modules\Task\Resources\TaskResource;
use App\Modules\Task\Services\TaskService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController
{
    public function __construct(private readonly TaskService $service) {}

    public function index(Request $request): JsonResponse
    {
        $query = Task::query()->with(['assignee', 'createdBy']);

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where('title', 'like', "%{$search}%");
        }
        if (($assigneeId = $request->integer('assignee_id')) > 0) {
            $query->where('assignee_id', $assigneeId);
        }
        if (($status = $request->query('status')) && is_string($status) && in_array($status, TaskStatus::values(), true)) {
            $query->where('status', $status);
        }
        if (($priority = $request->query('priority')) && is_string($priority) && in_array($priority, TaskPriority::values(), true)) {
            $query->where('priority', $priority);
        }
        if (($recurrence = $request->query('recurrence')) && is_string($recurrence) && in_array($recurrence, TaskRecurrence::values(), true)) {
            $query->where('recurrence', $recurrence);
        }
        if ($from = $request->query('from')) {
            $query->whereDate('due_date', '>=', $from);
        }
        if ($to = $request->query('to')) {
            $query->whereDate('due_date', '<=', $to);
        }

        match ($request->query('scope')) {
            'today' => $query->whereDate('due_date', now()->toDateString()),
            'upcoming' => $query->whereDate('due_date', '>', now()->toDateString()),
            'overdue' => $query->open()->whereDate('due_date', '<', now()->toDateString()),
            'open' => $query->open(),
            default => null,
        };

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $this->applySort($query, $request);

        $tasks = $query
            ->paginate($perPage)
            ->withQueryString();

        return TaskResource::collection($tasks)->response();
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = $this->service->create($request->validated(), $request->user());

        return (new TaskResource($task->load(['assignee', 'createdBy'])))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Send the same task to several experts at once.
     */
    public function assign(AssignTaskRequest $request): JsonResponse
    {
        $tasks = $this->service->assign($request->validated(), $request->user());

        return TaskResource::collection(
            collect($tasks)->each->load(['assignee', 'createdBy']),
        )->response()->setStatusCode(201);
    }

    public function show(Task $task): JsonResponse
    {
        return (new TaskResource($task->load(['assignee', 'createdBy'])))->response();
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $data = $request->validated();
        $status = $data['status'] ?? null;
        unset($data['status']);

        $task = $this->service->update($task, $data);

        if ($status !== null) {
            $task = $this->service->changeStatus($task, TaskStatus::from($status), $request->user());
        }

        return (new TaskResource($task->load(['assignee', 'createdBy'])))->response();
    }

    public function destroy(Task $task): JsonResponse
    {
        $task->delete();

        return response()->json(['message' => 'وظیفه حذف شد.']);
    }

    /**
     * Options for the task form: who can receive a task, and the enum labels.
     */
    public function meta(): JsonResponse
    {
        $assignees = User::query()
            ->whereHas('roles', fn (Builder $role) => $role->whereIn('name', ['expert', 'admin']))
            ->orderBy('name')
            ->get(['id', 'name', 'phone'])
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'phone' => $user->phone,
            ])
            ->values();

        return response()->json([
            'assignees' => $assignees,
            'statuses' => collect(TaskStatus::cases())
                ->map(fn (TaskStatus $status): array => ['value' => $status->value, 'label' => $status->label()])
                ->values(),
            'recurrences' => collect(TaskRecurrence::cases())
                ->map(fn (TaskRecurrence $recurrence): array => ['value' => $recurrence->value, 'label' => $recurrence->label()])
                ->values(),
            'priorities' => collect(TaskPriority::cases())
                ->map(fn (TaskPriority $priority): array => ['value' => $priority->value, 'label' => $priority->label()])
                ->values(),
        ]);
    }

    /**
     * Whitelisted server-side sorting. Unknown columns fall back to the
     * earliest due date first.
     */
    private function applySort(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'due_date');
        $dir = $request->query('sort_dir') === 'desc' ? 'desc' : 'asc';

        match ($sortBy) {
            'due_date' => $query->orderBy('due_date', $dir)->orderByRaw('due_time is null')->orderBy('due_time', $dir)->orderByDesc('id'),
            'title' => $query->orderBy('title', $dir),
            'status' => $query->orderBy('status', $dir)->orderBy('due_date'),
            'priority' => $query->orderBy('priority', $dir)->orderBy('due_date'),
            'created_at' => $query->orderBy('created_at', $dir),
            default => $query->orderBy('due_date')->orderByRaw('due_time is null')->orderBy('due_time')->orderByDesc('id'),
        };
    }
}
