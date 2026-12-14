<?php

namespace App\Modules\System\Services;

use App\Modules\System\Models\SecureFile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Stores uploaded images on a private disk with a random name, re-encoding them
 * through GD. Re-encoding both strips EXIF/metadata (privacy) and guarantees the
 * stored bytes are a real image, not a disguised payload.
 */
class SecureFileService
{
    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    /** Hard guard against decompression-bomb sized images. */
    private const MAX_PIXELS = 40_000_000;

    public function store(UploadedFile $file, ?int $userId = null): SecureFile
    {
        $mime = (string) $file->getMimeType();

        if (! in_array($mime, self::ALLOWED_MIMES, true)) {
            throw ValidationException::withMessages([
                'file' => 'فقط تصویر JPG، PNG یا WebP مجاز است.',
            ]);
        }

        [$extension, $bytes] = $this->reencode($file, $mime);

        $disk = (string) config('beautylounge.files.disk', 'local');
        $uuid = (string) Str::uuid();
        $path = sprintf('secure/%s/%s/%s.%s', date('Y'), date('m'), $uuid, $extension);

        Storage::disk($disk)->put($path, $bytes);

        return SecureFile::query()->create([
            'uuid' => $uuid,
            'disk' => $disk,
            'path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'mime' => $mime,
            'size' => strlen($bytes),
            'extension' => $extension,
            'created_by' => $userId,
        ]);
    }

    public function delete(SecureFile $file): void
    {
        Storage::disk($file->disk)->delete($file->path);
        $file->delete();
    }

    /**
     * @return array{0: string, 1: string} [extension, encoded bytes]
     */
    private function reencode(UploadedFile $file, string $mime): array
    {
        $contents = file_get_contents($file->getRealPath() ?: '');
        if ($contents === false) {
            throw ValidationException::withMessages(['file' => 'فایل قابل خواندن نیست.']);
        }

        $image = @imagecreatefromstring($contents);
        if ($image === false) {
            throw ValidationException::withMessages(['file' => 'تصویر قابل پردازش نیست.']);
        }

        $width = imagesx($image);
        $height = imagesy($image);
        if ($width * $height > self::MAX_PIXELS) {
            imagedestroy($image);
            throw ValidationException::withMessages(['file' => 'ابعاد تصویر بیش از حد بزرگ است.']);
        }

        imagealphablending($image, false);
        imagesavealpha($image, true);

        ob_start();
        $extension = match ($mime) {
            'image/png' => $this->encodePng($image),
            'image/webp' => $this->encodeWebp($image),
            default => $this->encodeJpeg($image),
        };
        $bytes = (string) ob_get_clean();
        imagedestroy($image);

        if ($bytes === '') {
            throw ValidationException::withMessages(['file' => 'پردازش تصویر ناموفق بود.']);
        }

        return [$extension, $bytes];
    }

    /**
     * @param  \GdImage  $image
     */
    private function encodeJpeg($image): string
    {
        imagejpeg($image, null, 88);

        return 'jpg';
    }

    /**
     * @param  \GdImage  $image
     */
    private function encodePng($image): string
    {
        imagepng($image, null, 6);

        return 'png';
    }

    /**
     * @param  \GdImage  $image
     */
    private function encodeWebp($image): string
    {
        if (function_exists('imagewebp')) {
            imagewebp($image, null, 85);

            return 'webp';
        }

        // GD without WebP support: fall back to a re-encoded JPEG.
        imagejpeg($image, null, 88);

        return 'jpg';
    }
}
