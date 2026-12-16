<?php

use App\Http\Middleware\PreventSensitiveResponseCaching;
use App\Modules\Notification\Console\Commands\NotifyContractExpiry;
use App\Modules\Task\Console\Commands\GenerateTaskOccurrences;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api/v1',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        /*
         * Infrastructure probes (the desktop app, uptime monitors) call the
         * conventional /health path, which the framework does not register.
         * Register it outside the web middleware group so a probe never opens
         * a session or writes to the database. The payload mirrors the public
         * API health check at /api/v1/health.
         */
        then: function (): void {
            Route::get('/health', fn (): JsonResponse => response()->json([
                'status' => 'ok',
                'version' => 'v1',
            ]))->name('health');
        },
    )
    ->withCommands([
        NotifyContractExpiry::class,
        GenerateTaskOccurrences::class,
    ])
    ->withMiddleware(function (Middleware $middleware): void {
        // Enable Sanctum SPA (cookie-based) authentication for stateful requests.
        $middleware->statefulApi();

        /*
         * API-only application: the framework default redirects guests to a
         * named `login` route, which does not exist here, so every
         * unauthenticated request threw RouteNotFoundException (500) instead
         * of a proper 401. API calls keep returning a 401 JSON response (see
         * withExceptions); any other guest request falls through to the SPA
         * login page.
         */
        $middleware->redirectGuestsTo(fn (Request $request): string => '/login');

        // Auth/user-specific API responses must never be stored by a browser
        // or reverse-proxy cache (important for the PWA).
        $middleware->api(append: [
            PreventSensitiveResponseCaching::class,
        ]);

        $middleware->alias([
            'role' => RoleMiddleware::class,
            'permission' => PermissionMiddleware::class,
            'role_or_permission' => RoleOrPermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
