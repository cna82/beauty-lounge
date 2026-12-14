<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class PublicContactFormTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'سارا محمدی',
            'phone' => '۰۹۱۲۱۲۳۴۵۶۷',
            'subject' => config('beautylounge.public_forms.contact_subjects.0'),
            'message' => 'سلام، دربارهٔ زمان‌های مشاوره سؤال داشتم.',
            'consent' => true,
            'website' => '',
        ], $overrides);
    }

    public function test_contact_message_is_stored_and_admin_is_notified(): void
    {
        $admin = $this->actingAsAdmin();

        $this->postJson('/api/v1/public/contact-messages', $this->payload())
            ->assertCreated()
            ->assertJsonPath('message', 'پیام شما ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.');

        $this->assertDatabaseHas('contact_messages', [
            'name' => 'سارا محمدی',
            'phone' => '09121234567',
            'is_read' => false,
        ]);

        $this->assertSame(1, $admin->notifications()->count());
        $this->assertSame('contact_message', $admin->notifications()->first()->data['type']);
    }

    public function test_french_and_arabic_digits_are_normalized(): void
    {
        $this->postJson('/api/v1/public/contact-messages', $this->payload([
            'phone' => '٠٩١٢ ١٢٣ ٤٥٦٧',
        ]))->assertCreated();

        $this->assertDatabaseHas('contact_messages', ['phone' => '09121234567']);
    }

    public function test_invalid_phone_and_missing_consent_return_persian_errors(): void
    {
        $response = $this->postJson('/api/v1/public/contact-messages', $this->payload([
            'phone' => '12345',
            'consent' => false,
        ]))->assertUnprocessable();

        $response->assertJsonValidationErrors(['phone', 'consent']);
        $this->assertStringContainsString('شمارهٔ تماس', $response->json('errors.phone.0'));
        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_honeypot_submissions_are_silently_accepted_without_persisting(): void
    {
        $this->postJson('/api/v1/public/contact-messages', $this->payload([
            'website' => 'https://spam.example',
        ]))->assertCreated();

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_public_forms_are_rate_limited_per_ip(): void
    {
        config(['beautylounge.public_forms.rate_limit_per_hour' => 1]);

        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.20'])
            ->postJson('/api/v1/public/contact-messages', $this->payload())
            ->assertCreated();

        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.20'])
            ->postJson('/api/v1/public/contact-messages', $this->payload())
            ->assertStatus(429)
            ->assertJsonPath('message', 'تعداد درخواست‌ها زیاد است. لطفاً کمی بعد دوباره تلاش کنید.');
    }
}
