<?php

namespace App\Modules\PublicSite\Notifications;

use App\Modules\Notification\Support\Jalali;
use App\Modules\PublicSite\Models\BookingRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewBookingRequestNotification extends Notification
{
    use Queueable;

    public function __construct(public readonly BookingRequest $booking) {}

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
        $date = Jalali::format($this->booking->preferred_date);
        $service = $this->booking->service_name ?? $this->booking->service;

        return [
            'title' => 'درخواست نوبت جدید',
            'body' => "{$this->booking->name} برای «{$service}» در {$date} ساعت {$this->booking->preferred_time} درخواست ثبت کرده است.",
            'type' => 'booking_request',
            'booking_request_id' => $this->booking->id,
            'contact_name' => $this->booking->name,
            'url' => '/admin/booking-requests',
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
