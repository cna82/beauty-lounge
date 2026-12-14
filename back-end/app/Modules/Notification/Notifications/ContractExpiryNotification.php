<?php

namespace App\Modules\Notification\Notifications;

use App\Modules\Notification\Support\Jalali;
use App\Modules\Personnel\Models\Personnel;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * In-app notification created ~20 days before a personnel contract ends.
 * The 20-day window is configurable (`beautylounge.contract_expiry_notice_days`).
 */
class ContractExpiryNotification extends Notification
{
    use Queueable;

    public function __construct(public readonly Personnel $personnel) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        $type = $this->personnel->type;
        $start = Jalali::format($this->personnel->start_date);
        $end = Jalali::format($this->personnel->end_date);

        return [
            'title' => "پایان قرارداد {$type->label()}",
            'body' => "{$type->label()} {$this->personnel->fullName()} از تاریخ {$start} شروع به کار کرده و در تاریخ {$end} قرارداد او به اتمام می‌رسد.",
            'personnel_id' => $this->personnel->id,
            'personnel_name' => $this->personnel->fullName(),
            'personnel_type' => $type->value,
            'personnel_type_label' => $type->label(),
            'start_date' => $this->personnel->start_date?->toDateString(),
            'end_date' => $this->personnel->end_date?->toDateString(),
            'url' => "/admin/personnel/{$this->personnel->id}/edit",
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return $this->toDatabase($notifiable);
    }
}
