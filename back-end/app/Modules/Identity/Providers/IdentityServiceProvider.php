<?php

namespace App\Modules\Identity\Providers;

use App\Modules\Identity\Services\Sms\LogSmsSender;
use App\Modules\Identity\Services\Sms\SmsSender;
use Illuminate\Support\ServiceProvider;

class IdentityServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Bind the development SMS sender. Swap this binding when the real
        // provider driver is implemented.
        $this->app->bind(SmsSender::class, LogSmsSender::class);
    }
}
