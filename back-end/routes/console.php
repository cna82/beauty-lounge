<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Create in-app notifications for personnel contracts ending in N days.
// Runs every morning; idempotent thanks to the unique dedupe key.
Schedule::command('notifications:contract-expiry')
    ->dailyAt('08:00')
    ->timezone('Asia/Tehran');

// Materialise today's occurrences of every recurring task so the experts get
// their daily list without the manager doing anything.
Schedule::command('tasks:generate-occurrences')
    ->dailyAt('00:05')
    ->timezone('Asia/Tehran');
