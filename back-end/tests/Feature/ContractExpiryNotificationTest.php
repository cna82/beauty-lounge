<?php

namespace Tests\Feature;

use App\Modules\Notification\Services\ContractExpiryService;
use App\Modules\Personnel\Models\Personnel;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\DatabaseNotification;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class ContractExpiryNotificationTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_it_notifies_twenty_days_before_contract_end(): void
    {
        $this->createAdmin();
        $today = CarbonImmutable::parse('2026-03-01');

        Personnel::factory()->create([
            'type' => 'secretary',
            'first_name' => 'سارا',
            'last_name' => 'موسوی',
            'start_date' => '2025-03-01',
            'end_date' => $today->addDays(20)->toDateString(),
        ]);

        $created = app(ContractExpiryService::class)->dispatchFor($today);

        $this->assertSame(1, $created);
        $this->assertSame(1, DatabaseNotification::query()->count());

        $data = DatabaseNotification::query()->firstOrFail()->data;
        $this->assertStringContainsString('منشی سارا موسوی', $data['body']);
        $this->assertStringContainsString('قرارداد او به اتمام می‌رسد', $data['body']);
        $this->assertSame('secretary', $data['personnel_type']);
    }

    public function test_it_is_idempotent(): void
    {
        $this->createAdmin();
        $today = CarbonImmutable::parse('2026-03-01');

        Personnel::factory()->create(['end_date' => $today->addDays(20)->toDateString()]);

        $service = app(ContractExpiryService::class);
        $this->assertSame(1, $service->dispatchFor($today));
        $this->assertSame(0, $service->dispatchFor($today));
        $this->assertSame(1, DatabaseNotification::query()->count());
    }

    public function test_renewing_the_contract_starts_a_new_cycle(): void
    {
        $this->createAdmin();
        $today = CarbonImmutable::parse('2026-03-01');

        $personnel = Personnel::factory()->create(['end_date' => $today->addDays(20)->toDateString()]);

        $service = app(ContractExpiryService::class);
        $this->assertSame(1, $service->dispatchFor($today));

        // Renewal: a new end date 50 days out.
        $personnel->update(['end_date' => $today->addDays(50)->toDateString()]);

        $this->assertSame(1, $service->dispatchFor($today->addDays(30)));
        $this->assertSame(2, DatabaseNotification::query()->count());
    }

    public function test_notice_window_is_configurable(): void
    {
        config(['beautylounge.contract_expiry_notice_days' => 10]);
        $this->createAdmin();
        $today = CarbonImmutable::parse('2026-03-01');

        Personnel::factory()->create(['end_date' => $today->addDays(10)->toDateString()]);

        $this->assertSame(1, app(ContractExpiryService::class)->dispatchFor($today));
    }
}
