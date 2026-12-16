<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Task\Enums\TaskStatus;
use App\Modules\Task\Models\Task;
use App\Modules\Task\Services\TaskService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function createExpert(string $name = 'کارشناس'): User
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Role::findOrCreate('expert', 'web');

        $expert = User::factory()->create(['name' => $name]);
        $expert->assignRole('expert');

        return $expert;
    }

    public function test_a_guest_cannot_reach_the_task_endpoints(): void
    {
        $this->getJson('/api/v1/admin/tasks')->assertUnauthorized();
        $this->getJson('/api/v1/my/tasks')->assertUnauthorized();
    }

    public function test_the_manager_creates_a_task_for_an_expert(): void
    {
        $this->actingAsAdmin();
        $expert = $this->createExpert('نگار یوسفی');

        $response = $this->postJson('/api/v1/admin/tasks', [
            'title' => 'تماس با مشتریان فیشیال',
            'description' => 'پیگیری نتایج هفتهٔ گذشته',
            'assignee_id' => $expert->id,
            'due_date' => '2026-12-20',
            'due_time' => '10:30',
            'priority' => 'high',
            'recurrence' => 'daily',
        ]);

        $response->assertCreated()
            ->assertJsonPath('title', 'تماس با مشتریان فیشیال')
            ->assertJsonPath('assignee.id', $expert->id)
            ->assertJsonPath('status', 'pending')
            ->assertJsonPath('status_label', 'در انتظار')
            ->assertJsonPath('due_date', '2026-12-20')
            ->assertJsonPath('due_time', '10:30')
            ->assertJsonPath('recurrence_label', 'روزانه')
            ->assertJsonPath('priority_label', 'فوری');
    }

    public function test_a_task_can_be_sent_to_several_experts_at_once(): void
    {
        $this->actingAsAdmin();
        $first = $this->createExpert('کارشناس یک');
        $second = $this->createExpert('کارشناس دو');

        $this->postJson('/api/v1/admin/tasks/assign', [
            'title' => 'شارژ دستگاه لیزر',
            'assignee_ids' => [$first->id, $second->id],
            'due_date' => '2026-12-21',
        ])->assertCreated();

        $this->assertSame(2, Task::query()->count());
        $this->assertSame(1, Task::query()->where('assignee_id', $first->id)->count());
        $this->assertSame(1, Task::query()->where('assignee_id', $second->id)->count());
    }

    public function test_an_expert_sees_only_their_own_tasks_and_moves_the_status(): void
    {
        $this->actingAsAdmin();
        $coWorker = $this->createExpert('کارشناس دیگر');
        Task::query()->create([
            'title' => 'وظیفهٔ کارشناس دیگر',
            'assignee_id' => $coWorker->id,
            'due_date' => now()->toDateString(),
        ]);

        $expert = $this->createExpert('کارشناس من');
        $task = Task::query()->create([
            'title' => 'وظیفهٔ من',
            'assignee_id' => $expert->id,
            'due_date' => now()->toDateString(),
        ]);

        $this->actingAs($expert, 'sanctum');

        $this->getJson('/api/v1/my/tasks')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $task->id);

        $this->patchJson("/api/v1/my/tasks/{$task->id}/status", ['status' => 'in_progress'])
            ->assertOk()
            ->assertJsonPath('status', 'in_progress');

        $this->patchJson("/api/v1/my/tasks/{$task->id}/status", ['status' => 'done'])
            ->assertOk()
            ->assertJsonPath('status', 'done')
            ->assertJsonPath('is_overdue', false);

        $this->assertNotNull($task->fresh()->completed_at);
        $this->assertSame($expert->id, $task->fresh()->completed_by_id);
    }

    public function test_an_expert_cannot_change_another_experts_task(): void
    {
        $this->actingAsAdmin();
        $owner = $this->createExpert('صاحب وظیفه');
        $intruder = $this->createExpert('متفرقه');

        $task = Task::query()->create([
            'title' => 'وظیفهٔ محرمانه',
            'assignee_id' => $owner->id,
            'due_date' => now()->toDateString(),
        ]);

        $this->actingAs($intruder, 'sanctum');

        $this->patchJson("/api/v1/my/tasks/{$task->id}/status", ['status' => 'done'])
            ->assertForbidden();

        $this->assertSame(TaskStatus::Pending, $task->fresh()->status);
    }

    public function test_recurring_tasks_generate_one_occurrence_per_day(): void
    {
        $this->actingAsAdmin();
        $expert = $this->createExpert();

        $template = Task::query()->create([
            'title' => 'کنترل روزانهٔ یخچال مواد',
            'assignee_id' => $expert->id,
            'due_date' => '2026-12-14',
            'recurrence' => 'daily',
        ]);

        $created = app(TaskService::class)->generateOccurrences(CarbonImmutable::parse('2026-12-17'));

        $this->assertSame(3, $created);
        $this->assertSame(3, Task::query()->where('source_task_id', $template->id)->count());
        $this->assertSame(1, Task::query()
            ->where('source_task_id', $template->id)
            ->whereDate('due_date', '2026-12-15')
            ->count());

        // Running it again does not duplicate the occurrences.
        $this->assertSame(0, app(TaskService::class)->generateOccurrences(CarbonImmutable::parse('2026-12-17')));
        $this->assertSame(4, Task::query()->count());
    }

    public function test_the_manager_can_edit_and_delete_a_task(): void
    {
        $this->actingAsAdmin();
        $expert = $this->createExpert();

        $task = Task::query()->create([
            'title' => 'عنوان قدیمی',
            'assignee_id' => $expert->id,
            'due_date' => '2026-12-20',
        ]);

        $this->patchJson("/api/v1/admin/tasks/{$task->id}", [
            'title' => 'عنوان جدید',
            'status' => 'cancelled',
        ])->assertOk()
            ->assertJsonPath('title', 'عنوان جدید')
            ->assertJsonPath('status', 'cancelled');

        $this->getJson('/api/v1/admin/tasks?status=cancelled')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->deleteJson("/api/v1/admin/tasks/{$task->id}")->assertOk();
        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
    }
}
