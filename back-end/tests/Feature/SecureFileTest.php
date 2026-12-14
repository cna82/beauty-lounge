<?php

namespace Tests\Feature;

use App\Modules\System\Models\SecureFile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\Concerns\InteractsWithAdmin;
use Tests\TestCase;

class SecureFileTest extends TestCase
{
    use InteractsWithAdmin, RefreshDatabase;

    public function test_admin_uploads_image_to_private_disk(): void
    {
        Storage::fake('local');
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/files', [
            'file' => UploadedFile::fake()->image('photo.jpg', 200, 200),
        ]);

        $response->assertCreated()->assertJsonStructure([
            'id', 'name', 'mime', 'size', 'preview_url', 'download_url',
        ]);

        $this->assertSame('image/jpeg', $response->json('mime'));
        $this->assertNotEmpty(Storage::disk('local')->allFiles('secure'));
        $this->assertSame(1, SecureFile::query()->count());
    }

    public function test_invalid_mime_is_rejected(): void
    {
        Storage::fake('local');
        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/files', [
            'file' => UploadedFile::fake()->create('document.pdf', 20, 'application/pdf'),
        ])->assertStatus(422)->assertJsonValidationErrors(['file']);
    }

    public function test_preview_requires_a_valid_signature(): void
    {
        Storage::fake('local');
        $this->actingAsAdmin();

        $id = $this->postJson('/api/v1/admin/files', [
            'file' => UploadedFile::fake()->image('shot.png', 60, 60),
        ])->json('id');

        $file = SecureFile::query()->findOrFail($id);

        // Unsigned request is forbidden.
        $this->getJson("/api/v1/files/{$file->uuid}/preview")->assertForbidden();

        $url = URL::temporarySignedRoute(
            'files.preview',
            now()->addMinutes(5),
            ['file' => $file->uuid],
        );

        $this->get($url)->assertOk()->assertHeader('content-type', 'image/png');
    }

    public function test_upload_rate_limit_returns_429_with_retry_after(): void
    {
        Storage::fake('local');
        config(['beautylounge.rate_limits.uploads' => 2]);
        $this->actingAsAdmin();

        foreach (range(1, 2) as $index) {
            $this->postJson('/api/v1/admin/files', [
                'file' => UploadedFile::fake()->image("image-{$index}.jpg", 20, 20),
            ])->assertCreated();
        }

        $blocked = $this->postJson('/api/v1/admin/files', [
            'file' => UploadedFile::fake()->image('blocked.jpg', 20, 20),
        ])->assertStatus(429);

        $this->assertNotNull($blocked->headers->get('Retry-After'));
    }
}
