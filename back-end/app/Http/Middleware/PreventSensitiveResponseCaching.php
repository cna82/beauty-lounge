<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keep authentication and panel API responses out of every cache.
 *
 * Applies to the whole API group, but only marks requests under /auth or
 * /admin (and any response that sets a cookie) as `no-store`. Public showcase
 * content endpoints keep their normal headers.
 */
class PreventSensitiveResponseCaching
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if ($this->isSensitive($request, $response)) {
            $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
            $response->headers->set('Pragma', 'no-cache');
        }

        return $response;
    }

    private function isSensitive(Request $request, Response $response): bool
    {
        // The panel's authenticated API lives under /admin; login/session
        // endpoints live under /auth. Public showcase endpoints (/public/*)
        // keep their normal cache headers even when a session cookie exists.
        return $request->is('api/v1/auth/*', 'api/v1/admin', 'api/v1/admin/*')
            || $response->headers->has('Set-Cookie');
    }
}
