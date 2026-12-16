<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthEndpointTest extends TestCase
{
    public function test_health_endpoint_reports_ok(): void
    {
        $this->getJson('/health')
            ->assertOk()
            ->assertExactJson([
                'status' => 'ok',
                'version' => 'v1',
            ]);
    }

    public function test_health_probe_does_not_open_a_session(): void
    {
        // Probes run every few seconds, so the route must stay outside the web
        // middleware group: a session cookie would mean a session write per hit.
        $this->get('/health')
            ->assertOk()
            ->assertCookieMissing(config('session.cookie'));
    }
}
