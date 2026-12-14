<?php

namespace App\Modules\Notification\Console\Commands;

use App\Modules\Notification\Services\ContractExpiryService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;

class NotifyContractExpiry extends Command
{
    protected $signature = 'notifications:contract-expiry';

    protected $description = 'ایجاد اعلان پایان قرارداد پرسنل (N روز مانده)';

    public function handle(ContractExpiryService $service): int
    {
        $created = $service->dispatchFor(CarbonImmutable::now('Asia/Tehran'));

        $this->info("اعلان‌های پایان قرارداد ایجادشده: {$created}");

        return self::SUCCESS;
    }
}
