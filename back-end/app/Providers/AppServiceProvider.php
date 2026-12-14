<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Keep API responses consistent: resources return their data directly
        // instead of being wrapped in a top-level "data" key.
        JsonResource::withoutWrapping();

        $this->registerRateLimiters();
    }

    /**
     * Named rate limiters used across the admin API. Values are configurable.
     */
    private function registerRateLimiters(): void
    {
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(
            (int) config('beautylounge.rate_limits.api', 120),
        )->by($request->user()?->id ?: $request->ip()));

        RateLimiter::for('uploads', fn (Request $request) => Limit::perMinute(
            (int) config('beautylounge.rate_limits.uploads', 10),
        )->by($request->user()?->id ?: $request->ip()));

        // Unauthenticated public forms: 5 requests per hour per IP by default.
        RateLimiter::for('public-forms', fn (Request $request) => Limit::perHour(
            (int) config('beautylounge.public_forms.rate_limit_per_hour', 5),
        )->by($request->ip())->response(fn (Request $request, array $headers): JsonResponse => response()->json(
            ['message' => 'تعداد درخواست‌ها زیاد است. لطفاً کمی بعد دوباره تلاش کنید.'],
            429,
            $headers,
        )));

        // Login / OTP attempts: keyed by phone + IP with a temporary lockout.
        RateLimiter::for('login', function (Request $request) {
            $phone = mb_strtolower((string) $request->input('phone'));

            return Limit::perMinute((int) config('beautylounge.rate_limits.login', 5))
                ->by($phone.'|'.$request->ip())
                ->response(fn (Request $request, array $headers): JsonResponse => response()->json(
                    ['message' => 'تلاش‌های بیش‌ازحد. لطفاً کمی بعد دوباره تلاش کنید.'],
                    429,
                    $headers,
                ));
        });
    }
}
