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
