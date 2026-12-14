<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginRateLimitTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_is_rate_limited_with_retry_after(): void
    {
        config(['beautylounge.rate_limits.login' => 1]);

        $this->postJson('/api/v1/auth/request-otp', ['phone' => '09121234567'])->assertOk();

        $blocked = $this->postJson('/api/v1/auth/request-otp', ['phone' => '09121234567'])
            ->assertStatus(429);

        $this->assertNotNull($blocked->headers->get('Retry-After'));
    }
}
