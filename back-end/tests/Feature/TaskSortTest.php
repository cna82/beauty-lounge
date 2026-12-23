<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Task\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class TaskSortTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_tasks_can_be_sorted_by_due_date_title_and_status(): void
    {
        $this->actingAsAdmin();
        $assignee = User::factory()->create(['name' => 'کارشناس یک', 'phone' => '09120000001']);

        Task::query()->create([
            'title' => 'وظیفه ب',
            'assignee_id' => $assignee->id,
            'due_date' => '2026-12-22',
            'due_time' => '09:00',
        ]);
        Task::query()->create([
            'title' => 'وظیفه الف',
            'assignee_id' => $assignee->id,
            'due_date' => '2026-12-18',
            'due_time' => '10:00',
        ]);

        $this->getJson('/api/v1/admin/tasks?sort_by=due_date&sort_dir=asc')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'وظیفه الف')
            ->assertJsonPath('data.1.title', 'وظیفه ب');

        $this->getJson('/api/v1/admin/tasks?sort_by=title&sort_dir=asc')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'وظیفه الف');

        $this->getJson('/api/v1/admin/tasks?sort_by=status&status=not-a-status')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }
}
