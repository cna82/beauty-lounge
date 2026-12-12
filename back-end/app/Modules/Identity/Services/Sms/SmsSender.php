<?php

namespace App\Modules\Identity\Services\Sms;

interface SmsSender
{
    public function send(string $phone, string $message): void;
}
