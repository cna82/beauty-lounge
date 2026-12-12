<?php

namespace App\Modules\Identity\Services\Sms;

use Illuminate\Support\Facades\Log;

/**
 * Development SMS sender. Writes messages to the application log instead of
 * contacting a real provider. Replace with the production provider driver.
 */
class LogSmsSender implements SmsSender
{
    public function send(string $phone, string $message): void
    {
        Log::info('[SMS]', ['to' => $phone, 'message' => $message]);
    }
}
