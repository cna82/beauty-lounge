<?php

namespace App\Modules\PublicSite\Notifications;

use App\Modules\PublicSite\Models\ContactMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewContactMessageNotification extends Notification
{
    use Queueable;

    public function __construct(public readonly ContactMessage $message) {}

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
        return [
            'title' => 'پیام جدید از وب‌سایت',
            'body' => "{$this->message->name} دربارهٔ «{$this->message->subject}» پیام فرستاده است.",
            'type' => 'contact_message',
            'contact_message_id' => $this->message->id,
            'contact_name' => $this->message->name,
            'url' => '/admin/contact-messages',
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
