<?php

namespace App\Modules\Notification\Services;

use App\Models\User;
use App\Modules\Notification\Notifications\ContractExpiryNotification;
use App\Modules\Personnel\Models\Personnel;
use Carbon\CarbonImmutable;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Str;

/**
 * Creates the "contract ends in N days" notifications. Idempotent: each
 * (personnel, contract end date, admin) triple is notified at most once via the
 * unique `dedupe_key`. Because the key includes the end date, renewing a
 * contract (changing the end date) starts a fresh cycle.
 */
class ContractExpiryService
{
    public function noticeDays(): int
    {
        return (int) config('beautylounge.contract_expiry_notice_days', 20);
    }

    /** @return int number of notifications created */
    public function dispatchFor(CarbonImmutable $today): int
    {
        $target = $today->startOfDay()->addDays($this->noticeDays())->toDateString();

        $personnel = Personnel::query()
            ->whereDate('end_date', $target)
            ->get();

        if ($personnel->isEmpty()) {
            return 0;
        }

        $admins = User::query()->role('admin')->get();
        if ($admins->isEmpty()) {
            return 0;
        }

        $created = 0;

        foreach ($personnel as $record) {
            $notification = new ContractExpiryNotification($record);
            $data = $notification->toDatabase($admins->first());
            $endDate = $record->end_date?->toDateString() ?? '';

            foreach ($admins as $admin) {
                $key = "personnel-contract:{$record->id}:{$endDate}:{$admin->id}";

                $row = DatabaseNotification::query()->firstOrCreate(
                    ['dedupe_key' => $key],
                    [
                        'id' => (string) Str::uuid(),
                        'type' => $notification::class,
                        'notifiable_type' => $admin->getMorphClass(),
                        'notifiable_id' => $admin->id,
                        'data' => $data,
                    ],
                );

                if ($row->wasRecentlyCreated) {
                    $created++;
                }
            }
        }

        return $created;
    }
}
