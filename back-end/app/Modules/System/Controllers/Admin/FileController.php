<?php

namespace App\Modules\System\Controllers\Admin;

use App\Modules\System\Models\SecureFile;
use App\Modules\System\Requests\StoreFileRequest;
use App\Modules\System\Resources\SecureFileResource;
use App\Modules\System\Services\SecureFileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Secure file endpoint. Uploads go to a private disk and are only ever served
 * back through short-lived signed URLs (preview inline, download attachment).
 */
class FileController
{
    public function store(StoreFileRequest $request, SecureFileService $service): JsonResponse
    {
        $file = $service->store(
            $request->file('file'),
            $request->user()?->id,
        );

        return (new SecureFileResource($file))->response()->setStatusCode(201);
    }

    public function preview(SecureFile $file): StreamedResponse
    {
        return $this->stream($file, 'inline');
    }

    public function download(SecureFile $file): StreamedResponse
    {
        return $this->stream($file, 'attachment');
    }

    private function stream(SecureFile $file, string $disposition): StreamedResponse
    {
        $disk = Storage::disk($file->disk);

        abort_unless($disk->exists($file->path), 404);

        return $disk->response($file->path, $file->original_name, [
            'Content-Type' => $file->mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=300',
        ], $disposition);
    }
}
