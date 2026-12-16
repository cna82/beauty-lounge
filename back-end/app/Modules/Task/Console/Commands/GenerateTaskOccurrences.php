<?php

namespace App\Modules\Task\Console\Commands;

use App\Modules\Task\Services\TaskService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;

class GenerateTaskOccurrences extends Command
{
    protected $signature = 'tasks:generate-occurrences {--until= : Generate up to this date (Y-m-d) instead of today}';

    protected $description = 'Create the dated occurrences of all recurring daily tasks';

    public function handle(TaskService $service): int
    {
        $until = $this->option('until');
        $target = $until ? CarbonImmutable::parse((string) $until) : CarbonImmutable::now();

        $created = $service->generateOccurrences($target);

        $this->info("وظایف ساخته‌شده: {$created}");

        return self::SUCCESS;
    }
}
